// Teste das contas e do cofre, sem dependências: node test.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const store = new Map();
const ctx = vm.createContext({ crypto, TextEncoder, TextDecoder, btoa, atob, structuredClone, console,
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } });
vm.runInContext(readFileSync(new URL('./www/imp.js', import.meta.url), 'utf8'), ctx);
vm.runInContext(readFileSync(new URL('./www/app.js', import.meta.url), 'utf8'), ctx);
const js = s => vm.runInContext(s, ctx);
let n = 0; const t = async (name, f) => { await f(); n++; console.log('ok', name); };

await t('valores em formato brasileiro', () => { assert.equal(js("nm('R$ 1.500,50')"), 1500.5); assert.equal(js("nm('32.5')"), 32.5); });
await t('datas: meses e dia 31 em fevereiro', () => { assert.equal(js("diff('2026-11','2027-02')"), 3); assert.equal(js("dd('2026-02',31)"), '2026-02-28'); assert.equal(js("sh('2026-12',1)"), '2027-01'); });
await t('somar valor numa dívida ajusta as parcelas restantes', () => {
  js("var g={tx:[{id:9,v:200}],dp:{'1:2026-01':9},dv:[]},x={id:1,n:'a',tot:1200,v:200,p:6,d:5,c:1,s:'2026-01'};g.dv.push(x);bump(g,x,120)");
  assert.equal(js('x.tot'), 1320); assert.equal(js('x.v'), 224); assert.equal(js('x.tot-dvs(g,x).s'), 1120);
  assert.equal(js("dvm(g,'2026-01')[0].v"), 200); assert.equal(js("dvm(g,'2026-02')[0].v"), 224);
});
await t('comparar até o dia N soma só os dias 1 a N, também no mês mais curto', () => {
  js("var g={tx:[{t:'g',v:10,date:'2026-02-10'},{t:'g',v:20,date:'2026-02-11'},{t:'g',v:5,date:'2026-02-28'}]}");
  assert.equal(js("sm(upto(g,10),'2026-02','g')"), 10); assert.equal(js("sm(upto(g,31),'2026-02','g')"), 35);
});
await t('limite em % dos ganhos', () => assert.equal(js("lim({lp:30,lim:0,tx:[{t:'r',v:3000,date:'2026-01-05'}]},'2026-01')"), 900));
await t('extrato OFX e CSV: valores, datas e o que ignorar', () => {
  const o = js("IMP.read('<OFX><STMTTRN><DTPOSTED>20261103<TRNAMT>-45,90<FITID>A1<MEMO>IFOOD<STMTTRN><DTPOSTED>20261110<TRNAMT>-800.00<FITID>A2<MEMO>PAGAMENTO DE FATURA')");
  assert.equal(JSON.stringify(o.rows.map(r => [r.date, r.amt, r.id])), JSON.stringify([['2026-11-03', -45.9, 'A1'], ['2026-11-10', -800, 'A2']]));
  assert.equal(js("IMP.kind('PAGAMENTO DE FATURA', -800).join()"), 'x,skip'); assert.equal(js("IMP.kind('Estorno Netflix', 39.9).join()"), 'g,refund');
  const c = js("IMP.read('Data;Descrição;Valor\\n01/11/2026;PIX RECEBIDO;1.500,00\\n03/11/2026;UBER;-23,40')");
  assert.equal(c.rows.map(r => r.amt).join(), '1500,-23.4'); assert.equal(js("IMP.num('(12,30)')"), -12.3);
});
await t('importação rejeita dados malformados', () => { assert.equal(js("okGroup({id:1,n:'x',tx:[{id:1,v:'10',date:'2026-01-01'}]})"), null); assert.ok(js("okGroup({id:1,n:'x'})")); });

await t('repetir: até 3 recentes distintos do tipo, sem pagamentos de conta', () => {
  js("var r={cats:[{i:1,n:'A',t:'g'},{i:2,n:'B',t:'r'}],fp:{'7:2026-01':6},dp:{},tx:[[1,10,'pão','01'],[2,10,'Pão','05'],[3,20,'uber','04'],[4,30,'x','03'],[5,40,'y','02'],[6,99,'aluguel','09']].map(([id,v,d,day])=>({id,v,d,t:'g',c:1,date:'2026-01-'+day}))}");
  assert.equal(js("recent(r,'g').map(x=>x.id).join()"), '2,3,4'); assert.equal(js("recent(r,'r').length"), 0);
});
await t('modo discreto mascara M e NR', () => { assert.equal(js("DISC=true; M(10)+NR(10)"), 'R$ ••••R$ ••••'); js('DISC=false'); });

await t('modo discreto: salvar sem tocar no valor mantém o original', () => {
  js("var z={id:1,n:'z',cats:[{i:1,n:'A',t:'g'}],tx:[{id:5,t:'g',v:1234.56,c:1,d:'',date:'2026-01-02'}],fx:[],fp:{},dv:[],dp:{},mt:[],lim:987.65,lp:0};V={gid:1,groups:[z]};DISC=true");
  ctx.document = { querySelector: () => ({}) }; const ch0 = js('ch'); js("ch=f=>f(); var h=SHEETS.tx(z,{x:z.tx[0]})"); assert.ok(!/1234|1\.234/.test(js('h')));
  assert.equal(js("F.addTx({id:'5',t:'g',v:'',c:'1',d:'novo',date:'2026-01-02'})"), undefined); assert.equal(js('z.tx[0].v'), 1234.56);
  js('h=SHEETS.lim(z)'); assert.ok(!js('h').includes('987')); js("F.setLim({m:'v',v:''})"); assert.equal(js('z.lim'), 987.65);
  js('DISC=false; held=null; V=null'); ctx.ch = ch0; delete ctx.document;
});

await t('cadastro cifra os dados e não guarda a senha', async () => {
  const r = await js("register('ana','senha-forte-1')");
  assert.match(r.rc, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const raw = [...store.values()].join('');
  assert.ok(!raw.includes('senha-forte-1') && !raw.includes('Pessoal'), 'nada em texto puro');
  ctx.rc = r.rc;
});
await t('senha errada falha e trava após 5 tentativas', async () => {
  for (let i = 0; i < 5; i++) await assert.rejects(js("login('ana','errada')"));
  await assert.rejects(js("login('ana','senha-forte-1')"), /Espere/);
  js("(()=>{const a=AC();a.ana.t=0;ls.set('nofin',a)})()");
  await js("login('ana','senha-forte-1')"); assert.equal(js('V.groups[0].n'), 'Pessoal');
});
await t('código de recuperação troca a senha sem perder dados', async () => {
  js("G().tx.push({id:1,t:'g',v:50,c:1,d:'',date:'2026-01-01'})"); await js('save()');
  const r = await js(`resetPw('ana','${ctx.rc.toLowerCase()}','outra-senha-2')`); assert.ok(r.rc && r.rc != ctx.rc);
  await assert.rejects(js(`resetPw('ana','${ctx.rc}','x-x-x-x-x')`)); // o código usado deixa de valer
  await js("login('ana','outra-senha-2')"); assert.equal(js('G().tx.length'), 1);
});
await t('backup: só abre com a senha certa', async () => {
  const txt = await js("seal({groups:V.groups},'backup-123')");
  assert.equal((await js(`unseal(${JSON.stringify(txt)},'backup-123')`)).groups[0].n, 'Pessoal');
  await assert.rejects(js(`unseal(${JSON.stringify(txt)},'errada')`));
});
await t('migra a conta da versão antiga e apaga o texto puro', async () => {
  store.set('nf', JSON.stringify({ users: [{ u: 'bia', p: btoa('1234') }], groups: [{ id: 5, o: 'bia', m: ['bia'], n: 'Casa', lim: 100, cats: [{ i: 1, n: 'A', t: 'g' }], tx: [{ id: 2, t: 'g', v: 10, c: 1, d: '', date: '2026-01-01' }] }] }));
  const r = await js("login('bia','1234')"); assert.ok(r.rc && r.weak);
  assert.equal(js('V.groups[0].n'), 'Casa'); assert.equal(js('V.groups[0].fx.length'), 0); assert.equal(store.has('nf'), false);
});
console.log(n + ' testes passaram');
