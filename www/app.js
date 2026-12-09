'use strict';
// NØ·FIN: controle financeiro offline. Os dados ficam cifrados no aparelho (AES-GCM),
// com a chave protegida pela senha (PBKDF2) e por um código de recuperação.
const $ = (s, r = document) => r.querySelector(s);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- datas e dinheiro ---------- */
const td = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }; // data local, não UTC
const ym = () => td().slice(0, 7);
const diff = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
const sh = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const dim = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
const dd = (m, d) => m + '-' + String(Math.min(d, dim(m))).padStart(2, '0');
const mname = (m, o = { month: 'long' }) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15).toLocaleDateString('pt-BR', o);
const lb = m => mname(m, { month: 'short', year: '2-digit' }).replace('.', '');
const M = v => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const NR = v => (v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nm = t => { t = String(t ?? '').replace(/[^\d.,-]/g, ''); return parseFloat(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); };
const nz = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const dok = d => Number.isInteger(d) && d >= 1 && d <= 31;
let last = 0; const uid = () => (last = Math.max(Date.now(), last + 1));
// shortcut: reais como número decimal; somas podem errar frações de centavo, guardar em centavos se isso aparecer
const sm = (g, m, t, c) => g.tx.reduce((a, x) => x.date.startsWith(m) && x.t == t && (!c || x.c == c) ? a + x.v : a, 0);
const fxm = (g, m) => g.fx.filter(f => diff(f.s, m) >= 0).map(f => ({ ...f, k: f.id + ':' + m, ok: g.fp[f.id + ':' + m] }));
const dvm = (g, m) => g.dv.filter(x => { const k = diff(x.s, m); return k >= 0 && k < x.p; })
  .map(x => { const ok = g.dp[x.id + ':' + m], t = ok && g.tx.find(y => y.id == ok); return { ...x, i: diff(x.s, m) + 1, k: x.id + ':' + m, ok, v: t ? t.v : x.v }; });
const dvs = (g, x) => { const ks = Object.keys(g.dp).filter(k => k.split(':')[0] == x.id); return { k: ks.length, s: ks.reduce((a, k) => { const t = g.tx.find(y => y.id == g.dp[k]); return a + (t ? t.v : x.v); }, 0) }; };
const bump = (g, x, v) => { const st = dvs(g, x), un = x.p - st.k; x.tot = +(x.tot + v).toFixed(2); if (un <= 0) { x.p += 1; x.v = v; } else x.v = +((x.tot - st.s) / un).toFixed(2); };
const lim = (g, m) => g.lp > 0 ? +(sm(g, m, 'r') * g.lp / 100).toFixed(2) : g.lim || 0;
const fcat = (g, t, w) => { const tag = w.find(x => x[0] == '#'), pool = g.cats.filter(c => c.t == t), f = s => pool.find(c => nz(c.n).startsWith(nz(s))); return (tag && f(tag.slice(1))) || w.map(f).find(Boolean) || pool[0]; };

const CATS = [['Alimentação', 'g'], ['Moradia', 'g'], ['Transporte', 'g'], ['Lazer', 'g'], ['Salário', 'r']];
const newGroup = n => ({ id: uid(), n, lim: 0, lp: 0, cats: CATS.map(([n, t], i) => ({ i: i + 1, n, t })), tx: [], fx: [], fp: {}, dv: [], dp: {}, mt: [] });
const isN = v => typeof v == 'number' && isFinite(v), isS = v => typeof v == 'string' && v.length <= 200;
// valida um grupo vindo de fora (importação, migração); completa campos que versões antigas não tinham
function okGroup(g) {
  if (!g || typeof g != 'object' || !isN(g.id) || !isS(g.n)) return null;
  for (const k of ['cats', 'tx', 'fx', 'dv', 'mt']) g[k] = Array.isArray(g[k]) ? g[k] : [];
  for (const k of ['fp', 'dp']) g[k] = g[k] && typeof g[k] == 'object' && !Array.isArray(g[k]) ? g[k] : {};
  g.lim = isN(g.lim) ? g.lim : 0; g.lp = isN(g.lp) ? g.lp : 0;
  const ok = g.cats.every(c => isN(c.i) && isS(c.n)) && g.tx.every(t => isN(t.v) && isN(t.id) && /^\d{4}-\d{2}-\d{2}$/.test(t.date))
    && g.fx.every(f => isN(f.v) && isS(f.n) && /^\d{4}-\d{2}$/.test(f.s)) && g.dv.every(x => isN(x.tot) && isN(x.p) && /^\d{4}-\d{2}$/.test(x.s)) && g.mt.every(m => isN(m.a) && isN(m.u));
  return ok ? (({ o, m, code, ...rest }) => rest)(g) : null;
}

/* ---------- cofre: criptografia e contas ---------- */
const IT = 600000; // PBKDF2-SHA256, recomendação OWASP
const te = new TextEncoder(), tdc = new TextDecoder(), C = () => crypto.subtle;
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const kdf = async (pw, salt) => C().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: IT },
  await C().importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const enc = async (k, u) => { const iv = rnd(12); return { iv: b64(iv), ct: b64(new Uint8Array(await C().encrypt({ name: 'AES-GCM', iv }, k, u))) }; };
const dec = async (k, o) => new Uint8Array(await C().decrypt({ name: 'AES-GCM', iv: ub(o.iv) }, k, ub(o.ct)));
const wrap = async (raw, secret) => { const s = rnd(16); return { s: b64(s), ...await enc(await kdf(secret, s), raw) }; };
const unwrap = async (w, secret) => dec(await kdf(secret, ub(w.s)), w);
const aes = raw => C().importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const RC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rcode = () => [...rnd(12)].map(b => RC[b & 31]).join('').match(/..../g).join('-'); // 60 bits
const rnorm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
const seal = async (obj, pass) => { const s = rnd(16); return 'NOFIN1.' + b64(te.encode(JSON.stringify({ s: b64(s), ...await enc(await kdf(pass, s), te.encode(JSON.stringify(obj))) }))); };
const unseal = async (txt, pass) => { const t = String(txt).replace(/\s/g, ''); if (!t.startsWith('NOFIN1.')) throw 0; const o = JSON.parse(tdc.decode(ub(t.slice(7)))); return JSON.parse(tdc.decode(await dec(await kdf(pass, ub(o.s)), o))); };

const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { localStorage.setItem(k, JSON.stringify(v)); } };
const AC = () => ls.get('nofin') || {};
let K = null, U = '', V = null, q = Promise.resolve();
const save = () => (q = q.then(async () => { if (K) ls.set('nofin:v:' + U, await enc(K, te.encode(JSON.stringify(V)))); })
  .catch(() => toast('Não foi possível salvar. Libere espaço no aparelho e tente de novo.')));
const okUser = u => /^[a-z0-9._-]{2,24}$/.test(u);

async function register(u, p, groups) {
  const a = AC();
  if (!okUser(u)) return 'Use de 2 a 24 letras minúsculas, números, ponto, hífen ou _.';
  if (a[u]) return 'Esse usuário já existe neste aparelho.';
  if (!groups && p.length < 8) return 'A senha precisa de pelo menos 8 caracteres.';
  const raw = rnd(32), rc = rcode();
  K = await aes(raw); U = u; V = { groups: groups || [newGroup('Pessoal')], gid: null };
  await save(); // o cofre é gravado antes da conta, para a conta nunca apontar para um cofre vazio
  a[u] = { p: await wrap(raw, p), r: await wrap(raw, rnorm(rc)), f: 0, t: 0 };
  ls.set('nofin', a);
  return { rc };
}
const wait = x => Math.ceil((x.t - Date.now()) / 1000);
async function tryOpen(u, w, secret, bad) { // tenta abrir a chave; conta falhas e trava com espera crescente
  const a = AC(), x = a[u];
  if (x.t > Date.now()) throw 'Muitas tentativas. Espere ' + wait(x) + ' s.';
  try { const raw = await unwrap(x[w], secret); x.f = 0; x.t = 0; ls.set('nofin', a); return raw; }
  catch { x.f++; x.t = x.f >= 5 ? Date.now() + 30000 * 2 ** (x.f - 5) : 0; ls.set('nofin', a); throw bad || (w == 'p' ? 'Usuário ou senha incorretos.' : 'Usuário ou código incorretos.'); }
}
async function login(u, p) {
  if (!AC()[u]) return migrate(u, p) || 'Usuário ou senha incorretos.';
  const raw = await tryOpen(u, 'p', p);
  K = await aes(raw); U = u;
  V = JSON.parse(tdc.decode(await dec(K, ls.get('nofin:v:' + u))));
}
// dados da versão anterior (sem cifra, chave 'nf'): migra a conta na primeira entrada
function migrate(u, p) {
  const old = ls.get('nf'), ou = old?.users?.find(x => x.u == u && x.p == btoa(unescape(encodeURIComponent(p))));
  if (!ou) return null;
  const mine = g => (g.m || [g.o]).includes(u), gs = (old.groups || []).filter(mine).map(g => okGroup(structuredClone(g))).filter(Boolean);
  return register(u, p, gs.length ? gs : [newGroup('Pessoal')]).then(r => {
    if (typeof r == 'string') return r;
    old.users = old.users.filter(x => x != ou);
    old.groups = (old.groups || []).filter(g => !mine(g) || (g.m || []).some(x => x != u && old.users.some(y => y.u == x)));
    old.users.length ? ls.set('nf', old) : localStorage.removeItem('nf');
    return { rc: r.rc, weak: p.length < 8 };
  });
}
async function resetPw(u, code, np) {
  const a = AC(); if (!a[u]) return 'Usuário ou código incorretos.';
  if (np.length < 8) return 'A nova senha precisa de pelo menos 8 caracteres.';
  const raw = await tryOpen(u, 'r', rnorm(code)), rc = rcode(), b = AC();
  b[u].p = await wrap(raw, np); b[u].r = await wrap(raw, rnorm(rc)); ls.set('nofin', b); // o código usado foi exposto; gera outro
  return { rc };
}
async function rewrap(cur, np, newCode) {
  const raw = await tryOpen(U, 'p', cur, 'Senha atual incorreta.'), a = AC();
  if (np) a[U].p = await wrap(raw, np);
  if (newCode) a[U].r = await wrap(raw, rnorm(newCode));
  ls.set('nofin', a);
}
async function lock() { await q; K = null; V = null; term = ''; tt = null; paintToast(); if ($('#dlg').open) $('#dlg').close(); R(); }

/* ---------- estado da tela ---------- */
let view = { t: 'home', s: 'mes' }, mo = ym(), mode = 'in', term = '', focusCmd = false, lr = null, sheet = null, out = null;
const G = () => V.groups.find(g => g.id == V.gid) || V.groups[0];
const MS = ['Tudo calmo. Seu gato está feliz.', 'Segue o plano.', 'Ritmo acelerado. O gato está de olho.', 'Quase no limite. O gato está nervoso.', 'Limite estourado. O gato desmaiou.'];
const DS = { mes: 'Lançamentos do mês e quanto você quer gastar em cada categoria.', fix: 'Contas que se repetem todo mês, como aluguel e internet.', dv: 'Compras parceladas e valores que você deve.', met: 'Quanto você quer juntar e até quando.' };
const SY = [[['gasto', 'g'], 'gasto [valor] [nome] #categoria'], [['ganho', 'receita', 'r'], 'ganho [valor] [nome] #categoria'], [['limite'], 'limite [valor ou %]'], [['orc', 'orcamento'], 'orc [categoria] [valor]'], [['fixo'], 'fixo [valor] [nome] dia [dia] #categoria'], [['divida'], 'divida [valor total] [nome] x[parcelas] dia [dia] #categoria'], [['pagar'], 'pagar [nome]'], [['meta'], 'meta [nome] [valor]'], [['guardar'], 'guardar [meta] [valor]'], [['somar'], 'somar [dívida] [valor]'], [['saldo'], 'saldo']];
const us = k => 'Formato: ' + SY.find(x => x[0].includes(k))[1];

/* ---------- desenho ---------- */
const P = { home: '<path d="M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>', list: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', cmp: '<path d="M5 20V10M12 20V4M19 20v-7"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' };
const ico = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
// marca: Ø em matriz de pontos 9x9, com o ponto vermelho no centro (o "·" de NØ·FIN)
const MARKP = ['..#####.#', '.#.....#.', '#.....#.#', '#....#..#', '#...R...#', '#..#....#', '#.#.....#', '.#.....#.', '#.#####..'];
const MARK = `<svg class="mark" viewBox="0 0 90 90" aria-hidden="true">${MARKP.map((row, r) => [...row].map((ch, c) => ch == '.' ? '' : `<circle cx="${c * 10 + 5}" cy="${r * 10 + 5}" r="3.6" class="${ch == 'R' ? 'k2' : 'k1'}"/>`).join('')).join('')}</svg>`;
const HD = ['.#.........#.', '.##.......##.', '.###.....###.', '.###########.', '.###########.', '.###########.', '.###########.', '.###########.', '..#########..', '...#######...'];
function cat(s) { // o gato do Isaac em pontos; o estado (0 a 4) segue o quanto do limite já foi gasto
  const K2 = l => new Set(l.flatMap(([r, c]) => [r * 13 + c, r * 13 + 12 - c]));
  const A = [[[4, 3], [5, 2], [5, 4]], [[4, 3], [5, 3]], [[4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4]], [[3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4]], []][s],
    Mo = [[[6, 5], [7, 6]], [[6, 5], [7, 6]], [[7, 5], [7, 6]], [[7, 6], [8, 6]], [[7, 4], [8, 5], [7, 6]]][s],
    off = K2(A.concat(Mo)), pp = s == 2 ? K2([[5, 3]]) : new Set(), rd = K2(s == 3 ? [[4, 3]] : s == 4 ? [[3, 2], [3, 4], [4, 3], [5, 2], [5, 4]] : []),
    dr = new Set((s > 1 ? [[2, 12], [3, 12]].concat(s == 3 ? [[2, 0], [3, 0]] : []) : []).map(([r, c]) => r * 13 + c));
  let o = '';
  for (let r = 0; r < 10; r++) for (let c = 0; c < 13; c++) { const k = r * 13 + c, h = HD[r][c] == '#', f = dr.has(k) || rd.has(k) ? 'k2' : h && (!off.has(k) || pp.has(k)) ? 'k1' : h ? 'k0' : ''; if (f) o += `<circle cx="${84 + c * 11}" cy="${97 + r * 11}" r="3.8" class="${f}"/>`; }
  return `<g transform="rotate(${s == 4 ? 8 : 0} 150 150)"><g class="${s > 2 ? 'shake' : ''}">${o}</g></g>`;
}
const btn = (t, a, v = '', c = '', x = '') => `<button type="button" class="b ${c}" data-a="${a}" data-v="${E(v)}" ${x}>${t}</button>`;
const xbtn = (a, v, what) => `<button type="button" class="b ib" data-a="${a}" data-v="${v}" aria-label="Excluir ${E(what)}">${ico('x')}</button>`;
const fld = (name, label, a = '') => `<label class="f"><span>${label}</span><input name="${name}" ${a}></label>`;
const catSel = (g, t, name = 'c', label = 'Categoria') => `<label class="f"><span>${label}</span><select name="${name}">${g.cats.filter(c => !t || c.t == t).map(c => `<option value="${c.i}">${E(c.n)}</option>`).join('')}</select></label>`;
const err = '<p class="err" role="alert"></p>';
const sec = (t, body, extra = '') => `<section class="sec"><div class="sec-h"><h2>${t}</h2>${extra}</div>${body}</section>`;
const empty = t => `<p class="empty">${t}</p>`;
const bar = (p, o) => `<i class="bar${o ? ' o' : ''}" data-w="${Math.max(0, Math.min(100, p)).toFixed(1)}"></i>`;
const MONTH = () => `<div class="month"><button type="button" class="b ib" data-a="mo" data-v="-1" aria-label="Mês anterior">${ico('l')}</button><span class="dot">${mname(mo)}</span><button type="button" class="b ib" data-a="mo" data-v="1" aria-label="Próximo mês">${ico('r')}</button></div>`;
const due = (x, cur, dn) => { const ov = !x.ok && (mo < cur || (mo == cur && x.d < dn)), so = !x.ok && mo == cur && x.d - dn >= 0 && x.d - dn <= 3; return `<small class="${ov ? 'neg' : ''}">${x.ok ? 'pago' : ov ? 'atrasado, venceu dia ' + x.d : 'vence dia ' + x.d + (so ? ', em breve' : '')}</small>`; };

function HOME(g) {
  const L = lim(g, mo), e = sm(g, mo, 'g'), i = sm(g, mo, 'r'), rest = L - e, u = L ? e / L : 0, st = !L ? 1 : u > 1 ? 4 : u > .9 ? 3 : u > .7 ? 2 : u > .4 ? 1 : 0,
    f = L ? Math.max(0, Math.min(1, rest / L)) : 0, cur = ym(), dl = mo == cur ? dim(mo) - +td().slice(8) + 1 : mo < cur ? 0 : dim(mo),
    fp = fxm(g, mo).filter(x => !x.ok && x.t == 'g').reduce((a, x) => a + x.v, 0), dp = dvm(g, mo).filter(x => !x.ok).reduce((a, x) => a + x.v, 0),
    ov = g.cats.find(c => c.b && sm(g, mo, 'g', c.i) > c.b), [r0, r1] = Math.abs(rest).toFixed(2).split('.');
  let ring = ''; for (let k = 0; k < 48; k++) { const an = (135 + 270 * k / 47) * Math.PI / 180; ring += `<circle cx="${(150 + 125 * Math.cos(an)).toFixed(1)}" cy="${(150 + 125 * Math.sin(an)).toFixed(1)}" r="3.4" class="${k < Math.round(f * 48) ? (st >= 3 ? 'k2' : 'k1') : 'k0'}"/>`; }
  const status = ov && st < 3 ? 'Orçamento de ' + E(ov.n) + ' estourado.' : L ? MS[st] : g.lp > 0 ? 'Lance um ganho para liberar ' + g.lp + '% dele como limite.' : 'Defina quanto pode gastar no mês para começar.';
  const tile = (l, v, s) => `<button type="button" class="tile" data-a="sub" data-v="${s}"><span class="lbl">${l}</span><span class="dot tn">${NR(v)}</span></button>`;
  const cs = g.cats.filter(c => c.t == 'g').map(c => [c, sm(g, mo, 'g', c.i)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), mx = cs[0]?.[1] || 1;
  const rec = g.tx.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
  const steps = [[L > 0 || g.lp > 0, 'Definir quanto pode gastar no mês', 'sheet', 'lim'], [g.tx.length > 0, 'Registrar o primeiro gasto ou ganho', 'sheet', 'tx'], [g.fx.length > 0, 'Cadastrar uma conta fixa, como aluguel', 'sub', 'fix']];
  return `<div class="home"><div class="col">${MONTH()}
  <section class="hero">
    <button type="button" class="gauge" data-a="sheet" data-v="lim" aria-label="Ajustar limite"><svg viewBox="0 0 300 270" aria-hidden="true">${ring}${cat(st)}</svg></button>
    <p class="lbl">Pode gastar</p>
    <p class="hero-n dot ${rest < 0 ? 'neg' : ''}" id="amt" data-v="${rest}"><span>${rest < 0 ? '−' : ''}R$ ${(+r0).toLocaleString('pt-BR')}</span><small>,${r1}</small></p>
    <p class="sub">${L ? `limite de ${M(L)}${g.lp > 0 ? ' (' + g.lp + '% dos ganhos)' : ''}, faltam ${dl} dias` : 'sem limite definido'}</p>
    <p class="status ${st >= 3 || ov ? 'neg' : ''}">${status}</p>
    ${!L ? btn('Definir limite', 'sheet', 'lim', 'pri') : ''}
  </section></div><div class="col">
  <section class="tiles" aria-label="Resumo do mês em reais">${tile('Ganhos', i, 'mes')}${tile('Gastos', e, 'mes')}${tile('Fixos a pagar', fp, 'fix')}${tile('Parcelas a pagar', dp, 'dv')}</section>
  ${L && g.tx.length ? '' : sec('Primeiros passos', `<ul class="ls">${steps.map(([d, t, a, v]) => `<li class="li"><span class="${d ? 'done' : ''}">${d ? '✓ ' : ''}${t}</span>${d ? '' : btn('Fazer', a, v, 'sm')}</li>`).join('')}</ul>`)}
  ${sec('Gastos por categoria', cs.length ? `<ul class="ls">${cs.slice(0, 5).map(([c, v]) => `<li class="li col2"><span>${E(c.n)}</span><span class="num ${c.b && v > c.b ? 'neg' : ''}">${M(v)}${c.b ? ' de ' + M(c.b) : ''}</span>${bar(v / (c.b || mx) * 100, c.b && v > c.b)}</li>`).join('')}</ul>` : empty('Nenhum gasto neste mês.'))}
  ${sec('Últimos lançamentos', rec.length ? `<ul class="ls">${rec.map(TX(g, false)).join('')}</ul>` : empty('Toque em + para registrar o primeiro lançamento.'))}
  <form class="term" data-f="cmd" autocomplete="off"><label><span aria-hidden="true">&gt;</span><input name="q" autocapitalize="off" spellcheck="false" placeholder="digite ajuda para listar comandos" aria-label="Linha de comando"></label><p class="hint" id="hn"></p>${term ? `<pre>${E(term)}</pre>` : ''}</form>
  </div></div>`;
}
const TX = (g, del = true) => x => { const c = g.cats.find(c => c.i == x.c); return `<li class="li"><span>${E(c ? c.n : 'Sem categoria')}${x.d ? ', ' + E(x.d) : ''}<br><small>${x.date.split('-').reverse().join('/')}</small></span><span class="end"><span class="num ${x.t == 'g' ? '' : 'pos'}">${x.t == 'g' ? '−' : '+'}${M(x.v)}</span>${del ? xbtn('delTx', x.id, 'lançamento') : ''}</span></li>`; };

function GASTOS(g) {
  const seg = `<div class="seg" role="tablist">${[['mes', 'Mês'], ['fix', 'Fixos'], ['dv', 'Dívidas'], ['met', 'Metas']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${view.s == k}" data-a="sub" data-v="${k}">${n}</button>`).join('')}</div><p class="desc">${DS[view.s]}</p>`;
  return (view.s == 'met' ? '' : MONTH()) + seg + ({ mes: MES, fix: FX, dv: DV, met: MT })[view.s](g);
}
function MES(g) {
  const ts = g.tx.filter(x => x.date.startsWith(mo)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  return sec('Lançamentos', ts.length ? `<ul class="ls">${ts.map(TX(g)).join('')}</ul>` : empty('Nada neste mês.'), btn(ico('plus') + 'Lançar', 'sheet', 'tx', 'sm'))
    + sec('Categorias e orçamentos', `<ul class="ls">${g.cats.map(c => { const v = sm(g, mo, c.t, c.i), o = c.b && v > c.b; return `<li class="li col2"><span>${E(c.n)} <small>${c.t == 'g' ? 'gasto' : 'ganho'}</small></span><span class="end"><span class="num ${o ? 'neg' : ''}">${M(v)}${c.b ? ' de ' + M(c.b) + (o ? ', acima' : '') : ''}</span>${xbtn('delCat', c.i, c.n)}</span>${c.b ? bar(v / c.b * 100, o) : ''}</li>`; }).join('')}</ul>
    <form class="form" data-f="setBud"><div class="grid2">${catSel(g, 'g', 'c', 'Categoria')}${fld('v', 'Orçamento do mês (R$)', 'inputmode="decimal" required placeholder="300"')}</div>${err}<button class="b">Definir orçamento</button></form>
    <form class="form" data-f="addCat"><div class="grid2">${fld('n', 'Nova categoria', 'required maxlength="40" placeholder="Farmácia"')}<label class="f"><span>Tipo</span><select name="t"><option value="g">Gasto</option><option value="r">Ganho</option></select></label></div>${err}<button class="b">Criar categoria</button></form>`);
}
function FX(g) {
  const l = fxm(g, mo).sort((a, b) => a.d - b.d), cur = ym(), dn = +td().slice(8), pe = l.filter(f => !f.ok && f.t == 'g').reduce((a, f) => a + f.v, 0);
  return sec('Fixos do mês', l.length ? `<ul class="ls">${l.map(f => `<li class="li"><span>${E(f.n)}<br>${due(f, cur, dn)}</span><span class="end"><span class="num">${f.t == 'g' ? '−' : '+'}${M(f.v)}</span>${btn(f.ok ? 'Desfazer' : f.t == 'g' ? 'Pagar' : 'Receber', 'payFx', f.id, f.ok ? 'sm' : 'sm pri')}${xbtn('delFx', f.id, f.n)}</span></li>`).join('')}</ul>` : empty('Nenhuma conta fixa ainda.'), `<span class="num ${pe ? 'neg' : ''}">a pagar ${M(pe)}</span>`)
    + sec('Nova conta fixa', `<form class="form" data-f="addFx"><div class="grid2">${fld('n', 'Nome', 'required maxlength="40" placeholder="Aluguel"')}${fld('v', 'Valor (R$)', 'inputmode="decimal" required placeholder="1200"')}${fld('d', 'Dia do vencimento', 'inputmode="numeric" required placeholder="5"')}${catSel(g)}</div>${err}<button class="b pri">Criar conta fixa</button></form>`);
}
function DV(g) {
  const l = dvm(g, mo).sort((a, b) => a.d - b.d), cur = ym(), dn = +td().slice(8), pe = l.filter(x => !x.ok).reduce((a, x) => a + x.v, 0), tot = g.dv.reduce((a, x) => a + Math.max(0, x.tot - dvs(g, x).s), 0);
  return sec('Parcelas do mês', l.length ? `<ul class="ls">${l.map(x => `<li class="li"><span>${E(x.n)} <small>${x.i}/${x.p}</small><br>${due(x, cur, dn)}</span><span class="end"><span class="num">−${M(x.v)}</span>${btn(x.ok ? 'Desfazer' : 'Pagar', 'payDv', x.id, x.ok ? 'sm' : 'sm pri')}</span></li>`).join('')}</ul>` : empty('Nenhuma parcela vence neste mês.'), `<span class="num ${pe ? 'neg' : ''}">a pagar ${M(pe)}</span>`)
    + sec('Dívidas', g.dv.length ? `<ul class="ls">${g.dv.map(x => { const s = dvs(g, x); return `<li class="li col2"><span>${E(x.n)}<br><small>${s.k} de ${x.p} parcelas pagas, restam ${M(Math.max(0, x.tot - s.s))}</small></span><span class="end">${xbtn('delDv', x.id, x.n)}</span>${bar(s.k / x.p * 100)}<form class="inline" data-f="somar"><input type="hidden" name="id" value="${x.id}"><input name="v" inputmode="decimal" placeholder="+ valor" aria-label="Valor a somar em ${E(x.n)}"><button class="b sm">Somar</button>${err}</form></li>`; }).join('')}</ul>` : empty('Nenhuma dívida cadastrada.'), `<span class="num ${tot ? 'neg' : ''}">total ${M(tot)}</span>`)
    + sec('Nova dívida', `<form class="form" data-f="addDv"><div class="grid2">${fld('n', 'Nome', 'required maxlength="40" placeholder="Notebook"')}${fld('tot', 'Valor total (R$)', 'inputmode="decimal" required placeholder="1200"')}${fld('p', 'Parcelas', 'inputmode="numeric" placeholder="1 = pagamento único"')}${fld('d', 'Dia do vencimento', 'inputmode="numeric" required placeholder="10"')}${catSel(g, 'g')}</div>${err}<button class="b pri">Criar dívida</button></form>`);
}
function MT(g) {
  const cur = ym();
  return sec('Metas', g.mt.length ? `<ul class="ls">${g.mt.map(m => { const n = m.p ? diff(cur, m.p) : 0, tx = m.u >= m.a ? 'meta batida' : m.p ? (n > 0 ? 'guarde ' + M((m.a - m.u) / n) + ' por mês até ' + lb(m.p) : 'prazo vencido, faltam ' + M(m.a - m.u)) : 'faltam ' + M(m.a - m.u); return `<li class="li col2"><span>${E(m.n)}<br><small>${M(m.u)} de ${M(m.a)}, ${tx}</small></span><span class="end">${xbtn('delMeta', m.id, m.n)}</span>${bar(m.u / m.a * 100)}<form class="inline" data-f="guardar"><input type="hidden" name="id" value="${m.id}"><input name="v" inputmode="decimal" placeholder="+/− R$" aria-label="Valor a guardar em ${E(m.n)}"><button class="b sm">Guardar</button>${err}</form></li>`; }).join('')}</ul>` : empty('Nenhuma meta ainda.'))
    + sec('Nova meta', `<form class="form" data-f="addMeta"><div class="grid2">${fld('n', 'Nome', 'required maxlength="40" placeholder="Viagem"')}${fld('a', 'Valor alvo (R$)', 'inputmode="decimal" required placeholder="3000"')}${fld('u', 'Já guardado (opcional)', 'inputmode="decimal" placeholder="0"')}${fld('p', 'Prazo (opcional)', 'type="month"')}</div>${err}<button class="b pri">Criar meta</button></form>`);
}
function CMP(g) {
  const p = sh(mo, -1), rows = g.cats.map(c => [c.n, c.t, sm(g, p, c.t, c.i), sm(g, mo, c.t, c.i)]).filter(r => r[2] || r[3]),
    d = (a, b) => a ? ((b - a) / a * 100).toFixed(0) + '%' : '—', tr = (r, b) => `<tr class="${b ? 'tot' : ''}"><th scope="row">${E(r[0])}</th><td>${NR(r[2])}</td><td>${NR(r[3])}</td><td class="${r[1] == 'g' && r[3] > r[2] ? 'neg' : ''}">${d(r[2], r[3])}</td></tr>`;
  return MONTH() + sec('Comparar com o mês anterior', `<div class="tbl"><table><thead><tr><th scope="col">Em R$</th><th scope="col">${lb(p)}</th><th scope="col">${lb(mo)}</th><th scope="col">Variação</th></tr></thead><tbody>${tr(['Ganhos', 'r', sm(g, p, 'r'), sm(g, mo, 'r')], 1)}${tr(['Gastos', 'g', sm(g, p, 'g'), sm(g, mo, 'g')], 1)}${rows.map(r => tr(r)).join('')}</tbody></table></div>`);
}
function PRF(g) {
  const th = document.documentElement.dataset.theme || '';
  return `<div class="me">${MARK}<div><p class="dot me-n">${E(U)}</p><p class="desc">Dados cifrados neste aparelho. O app não usa internet.</p></div></div>`
    + sec('Aparência e acesso', `<div class="row">${btn('Tema: ' + ({ '': 'do sistema', light: 'claro', dark: 'escuro' })[th], 'theme')}${btn(ico('lock') + 'Bloquear agora', 'lock')}</div><p class="desc">O app se bloqueia sozinho após 5 minutos sem uso.</p>`)
    + sec('Grupos', `<ul class="ls">${V.groups.map(x => `<li class="li"><span>${E(x.n)}<br><small>${x.tx.length} lançamentos</small></span><span class="end">${g && x.id == g.id ? '<span class="pill">Ativo</span>' : btn('Abrir', 'pick', x.id, 'sm')}${xbtn('delG', x.id, x.n)}</span></li>`).join('') || empty('Nenhum grupo.')}</ul>
      <form class="form" data-f="addG"><div class="grid2">${fld('n', 'Novo grupo', 'required maxlength="40" placeholder="Casa"')}</div>${err}<button class="b pri">Criar grupo</button></form>`)
    + sec('Segurança', `<form class="form" data-f="chpw"><div class="grid2">${fld('cur', 'Senha atual', 'type="password" required autocomplete="current-password"')}${fld('np', 'Nova senha', 'type="password" required minlength="8" autocomplete="new-password"')}</div>${err}<button class="b">Trocar senha</button></form>
      <form class="form" data-f="newrc"><div class="grid2">${fld('cur', 'Senha atual', 'type="password" required autocomplete="current-password"')}</div>${err}<button class="b">Gerar novo código de recuperação</button><p class="desc">O código antigo deixa de funcionar.</p></form>`)
    + sec('Backup', `<p class="desc">Sem internet, seus dados só existem neste aparelho. Faça um backup cifrado e guarde o texto em outro lugar.</p><div class="row">${btn('Fazer backup', 'sheet', 'bak')}${btn('Restaurar backup', 'sheet', 'res')}</div>`);
}
function LOGIN() {
  const t = { in: ['Entrar', 'login', 'Abrindo o cofre…'], up: ['Criar conta', 'register', 'Criando o cofre…'], reset: ['Trocar senha', 'reset', 'Abrindo o cofre…'] }[mode];
  return `<main class="login">${MARK}<h1 class="dot brand">NØ<b>·</b>FIN</h1><p class="desc">Controle financeiro offline. Seus dados ficam cifrados neste aparelho.</p>
  <form class="form" data-f="${t[1]}" data-busy="${t[2]}">${fld('u', 'Usuário', `required autocapitalize="off" autocomplete="username" value="${E(U)}"`)}
  ${mode == 'reset' ? fld('rc', 'Código de recuperação', 'required autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX"') : ''}
  <label class="f"><span>${mode == 'reset' ? 'Nova senha' : 'Senha'}</span><span class="pw"><input name="p" type="password" required ${mode == 'in' ? 'autocomplete="current-password"' : 'minlength="8" autocomplete="new-password"'}>${btn(ico('eye'), 'peek', '', 'ib', 'aria-label="Mostrar senha" aria-pressed="false"')}</span></label>
  ${mode == 'in' ? '' : '<p class="desc">Use pelo menos 8 caracteres. Sem a senha e sem o código de recuperação, ninguém abre os dados, nem você.</p>'}
  ${err}<button class="b pri wide">${t[0]}</button></form>
  <div class="row">${mode == 'in' ? btn('Criar conta', 'mode', 'up', 'ghost') + btn('Esqueci minha senha', 'mode', 'reset', 'ghost') : btn('Voltar', 'mode', 'in', 'ghost')}</div></main>`;
}

/* ---------- folhas (dialog nativo) ---------- */
const SHEETS = {
  tx: g => `<form class="form" data-f="addTx"><h2>Novo lançamento</h2><fieldset class="seg"><legend class="sr">Tipo</legend><label><input type="radio" name="t" value="g" checked><span>Gasto</span></label><label><input type="radio" name="t" value="r"><span>Ganho</span></label></fieldset>
    ${fld('v', 'Valor (R$)', 'inputmode="decimal" required autofocus placeholder="0,00"')}${catSel(g, 'g')}${fld('date', 'Data', `type="date" required value="${td()}"`)}${fld('d', 'Descrição (opcional)', 'maxlength="60" placeholder="Almoço"')}${err}
    <div class="row end">${btn('Cancelar', 'close')}<button class="b pri">Salvar</button></div></form>`,
  lim: g => `<form class="form" data-f="setLim"><h2>Quanto pode gastar</h2><fieldset class="seg"><legend class="sr">Tipo de limite</legend><label><input type="radio" name="m" value="v" ${g.lp > 0 ? '' : 'checked'}><span>Valor fixo</span></label><label><input type="radio" name="m" value="p" ${g.lp > 0 ? 'checked' : ''}><span>% dos ganhos</span></label></fieldset>
    ${fld('v', 'Valor por mês, ou porcentagem dos ganhos', `inputmode="decimal" required autofocus value="${(g.lp > 0 ? g.lp : g.lim) || ''}" placeholder="1000 ou 70"`)}<p class="desc">Com % dos ganhos, cada ganho lançado no mês aumenta o limite.</p>${err}
    <div class="row end">${btn('Cancelar', 'close')}<button class="b pri">Salvar</button></div></form>`,
  rc: () => `<h2>Código de recuperação</h2><p class="dot code">${E(out.rc)}</p><p class="desc">Anote este código em papel ou num gerenciador de senhas. Ele é a única forma de entrar se você esquecer a senha, e não aparece de novo.</p>${out.weak ? '<p class="desc neg">Sua senha tem menos de 8 caracteres. Troque em Perfil, Segurança.</p>' : ''}<div class="row end">${btn('Anotei o código', 'close', '', 'pri')}</div>`,
  out: () => `<h2>${E(out.title)}</h2><label class="f"><span>Texto cifrado</span><textarea readonly rows="6">${E(out.text)}</textarea></label><p class="desc">${E(out.note)}</p><div class="row end">${btn('Copiar texto', 'copy')}${btn('Fechar', 'close', '', 'pri')}</div>`,
  bak: () => `<form class="form" data-f="bak" data-busy="Cifrando…"><h2>Fazer backup</h2>${fld('p', 'Senha do backup', 'type="password" required minlength="8" autocomplete="new-password"')}<p class="desc">Pode ser diferente da senha da conta. Sem ela, o backup não abre.</p>${err}<div class="row end">${btn('Cancelar', 'close')}<button class="b pri">Gerar backup</button></div></form>`,
  res: () => `<form class="form" data-f="res" data-busy="Abrindo…"><h2>Restaurar backup</h2><label class="f"><span>Texto do backup</span><textarea name="x" rows="5" required></textarea></label>${fld('p', 'Senha do backup', 'type="password" required autocomplete="off"')}<p class="desc">Os grupos atuais são substituídos. Você pode desfazer logo depois.</p>${err}<div class="row end">${btn('Cancelar', 'close')}<button class="b pri">Restaurar</button></div></form>`,
};
function openSheet(k) { sheet = k; const d = $('#dlg'); d.innerHTML = SHEETS[k](V && G()); if (!d.open) { history.pushState({ ...view, sh: 1 }, ''); d.showModal(); } $('[autofocus]', d)?.focus(); }

/* ---------- ações ---------- */
let tt = null, tk;
function paintToast() { const el = $('#toast'); el.innerHTML = tt ? `<span>${E(tt.t)}</span>${tt.snap ? btn('Desfazer', 'undo') : ''}` : ''; el.hidden = !tt; }
function toast(t, snap) { tt = { t, snap }; clearTimeout(tk); tk = setTimeout(() => { tt = null; paintToast(); }, 6000); paintToast(); }
// muda os dados, salva e redesenha; com rótulo, oferece Desfazer (outra mudança cancela o Desfazer anterior)
function ch(f, label) { const snap = label && JSON.stringify(V.groups); f(); save(); if (label) toast(label, snap); else if (tt?.snap) { tt = null; paintToast(); } R(); }
const nav = p => { Object.assign(view, p); history.pushState({ ...view }, ''); R(); };
const findG = id => V.groups.find(x => x.id == id);
const A = {
  go: v => nav({ t: v }), sub: v => nav({ t: 'gastos', s: v }), mo: v => { mo = sh(mo, +v); R(); },
  sheet: v => openSheet(v), close: () => $('#dlg').close(), mode: v => { mode = v; R(); },
  peek: (v, b) => { const i = b.previousElementSibling, on = i.type == 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Esconder senha' : 'Mostrar senha'); },
  undo: () => { if (!tt?.snap) return; V.groups = JSON.parse(tt.snap); tt = null; paintToast(); save(); R(); },
  theme: () => { const r = document.documentElement, n = { '': 'light', light: 'dark', dark: '' }[r.dataset.theme || '']; n ? r.dataset.theme = n : delete r.dataset.theme; localStorage.setItem('nofin:theme', n); R(); },
  lock: () => lock(),
  pick: v => { V.gid = +v; save(); nav({ t: 'home' }); },
  delG: v => { const x = findG(v); if (V.groups.length < 2) return toast('Crie outro grupo antes de excluir o último.'); ch(() => { V.groups = V.groups.filter(g => g != x); if (V.gid == x.id) V.gid = null; }, 'Grupo excluído'); },
  delTx: v => ch(() => G().tx = G().tx.filter(x => x.id != v), 'Lançamento excluído'),
  delCat: v => { const g = G(); if (g.tx.some(x => x.c == v) || g.fx.some(x => x.c == v) || g.dv.some(x => x.c == v)) return toast('Essa categoria tem lançamentos. Exclua-os antes.'); ch(() => g.cats = g.cats.filter(c => c.i != v), 'Categoria excluída'); },
  delFx: v => ch(() => G().fx = G().fx.filter(x => x.id != v), 'Conta fixa excluída'),
  delDv: v => ch(() => G().dv = G().dv.filter(x => x.id != v), 'Dívida excluída'),
  delMeta: v => ch(() => G().mt = G().mt.filter(x => x.id != v), 'Meta excluída'),
  payFx: v => pay(v, 'fx'), payDv: v => pay(v, 'dv'),
  copy: () => { const t = $('#dlg textarea'), no = () => toast('Selecione o texto e copie manualmente.'); t.select(); const p = navigator.clipboard?.writeText(t.value); p ? p.then(() => toast('Texto copiado'), no) : no(); },
};
function pay(id, kind) {
  const g = G(), l = kind == 'fx' ? fxm(g, mo) : dvm(g, mo), x = l.find(y => y.id == id); if (!x) return;
  ch(() => { const book = kind == 'fx' ? g.fp : g.dp;
    if (x.ok) { g.tx = g.tx.filter(t => t.id != x.ok); delete book[x.k]; }
    else { const t = uid(); g.tx.push({ id: t, t: kind == 'fx' ? x.t : 'g', v: x.v, c: x.c, d: x.n + (kind == 'dv' ? ' ' + x.i + '/' + x.p : ''), date: dd(mo, x.d) }); book[x.k] = t; } },
  x.ok ? 'Pagamento desfeito' : 'Pago: ' + x.n);
}
const done = (f, label) => { $('#dlg').open && $('#dlg').close(); ch(f, label); };
const F = { // formulários: devolvem uma mensagem de erro, ou nada quando deu certo
  async login(d) { const r = await login(nz(d.u).trim(), d.p); if (typeof r == 'string') return r; mode = 'in'; enter(r); },
  async register(d) { const r = await register(nz(d.u).trim(), d.p); if (typeof r == 'string') return r; mode = 'in'; enter(r); },
  async reset(d) { const u = nz(d.u).trim(), r = await resetPw(u, d.rc, d.p); if (typeof r == 'string') return r; U = u; mode = 'in'; R(); out = r; openSheet('rc'); toast('Senha trocada. Entre com a nova senha.'); },
  addTx(d) { const v = nm(d.v), g = G(); if (!(v > 0)) return 'Informe um valor maior que zero.'; if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return 'Informe a data.'; if (!g.cats.some(c => c.i == d.c)) return 'Crie uma categoria antes.';
    done(() => { g.tx.push({ id: uid(), t: d.t == 'r' ? 'r' : 'g', v, c: +d.c, d: d.d.trim(), date: d.date }); mo = d.date.slice(0, 7); }, (d.t == 'g' ? 'Gasto' : 'Ganho') + ' de ' + M(v) + ' registrado'); },
  setLim(d) { const v = nm(d.v), p = d.m == 'p'; if (!(v >= 0)) return 'Informe um número.'; if (p && v > 100) return 'A porcentagem vai de 0 a 100.'; done(() => { const g = G(); if (p) g.lp = v; else { g.lim = v; g.lp = 0; } }); },
  setBud(d) { const v = nm(d.v), c = G().cats.find(x => x.i == d.c); if (!c || !(v >= 0)) return 'Escolha a categoria e informe o valor.'; ch(() => c.b = v); },
  addCat(d) { const n = d.n.trim(); if (!n) return 'Dê um nome.'; if (G().cats.some(c => nz(c.n) == nz(n) && c.t == d.t)) return 'Essa categoria já existe.'; ch(() => G().cats.push({ i: uid(), n, t: d.t == 'r' ? 'r' : 'g' })); },
  addFx(d) { const v = nm(d.v), day = +d.d, c = G().cats.find(x => x.i == d.c); if (!d.n.trim() || !(v > 0) || !dok(day) || !c) return 'Informe nome, valor e um dia de 1 a 31.'; ch(() => G().fx.push({ id: uid(), n: d.n.trim(), v, d: day, c: c.i, t: c.t, s: mo })); },
  addDv(d) { const tot = nm(d.tot), p = d.p ? +d.p : 1, day = +d.d; if (!d.n.trim() || !(tot > 0) || !dok(day) || !(Number.isInteger(p) && p >= 1 && p <= 600)) return 'Informe nome, valor total, parcelas (1 a 600) e um dia de 1 a 31.'; ch(() => G().dv.push({ id: uid(), n: d.n.trim(), tot, v: +(tot / p).toFixed(2), p, d: day, c: +d.c, s: mo })); },
  somar(d) { const g = G(), x = g.dv.find(y => y.id == d.id), v = nm(d.v); if (!x || !(v > 0)) return 'Informe um valor maior que zero.'; ch(() => bump(g, x, v), M(v) + ' somado em ' + x.n); },
  addMeta(d) { const a = nm(d.a), u = Math.max(0, nm(d.u) || 0); if (!d.n.trim() || !(a > 0)) return 'Informe nome e valor alvo.'; ch(() => G().mt.push({ id: uid(), n: d.n.trim(), a, u, p: d.p || '' })); },
  guardar(d) { const m = G().mt.find(x => x.id == d.id), v = nm(d.v); if (!m || !v) return 'Informe um valor.'; ch(() => m.u = Math.max(0, m.u + v)); if (m.u >= m.a) toast('Meta batida: ' + m.n); },
  addG(d) { const n = d.n.trim(); if (!n) return 'Dê um nome.'; ch(() => { const x = newGroup(n); V.groups.push(x); V.gid = x.id; }); },
  async chpw(d) { if (d.np.length < 8) return 'A nova senha precisa de pelo menos 8 caracteres.'; await rewrap(d.cur, d.np); toast('Senha trocada.'); R(); },
  async newrc(d) { const rc = rcode(); await rewrap(d.cur, null, rc); out = { rc }; R(); openSheet('rc'); },
  async bak(d) { if (d.p.length < 8) return 'Use pelo menos 8 caracteres.'; out = { title: 'Backup pronto', text: await seal({ groups: V.groups }, d.p), note: 'Guarde este texto num lugar seguro, fora do aparelho. Para restaurar, use Restaurar backup e a senha que você escolheu.' }; openSheet('out'); },
  async res(d) { let o; try { o = await unseal(d.x, d.p); } catch { return 'Texto ou senha incorretos.'; } const gs = Array.isArray(o?.groups) ? o.groups.map(okGroup) : []; if (!gs.length || gs.some(x => !x)) return 'Esse backup não é válido.';
    done(() => { V.groups = gs; V.gid = gs[0].id; }, 'Backup restaurado'); },
  cmd(d) { const line = d.q.trim(); focusCmd = true; if (!line) return R(); const w = line.split(/\s+/), c = nz(w.shift()); let o; try { o = run(G(), c, w); } catch { o = 'Erro no comando. Digite ajuda.'; } term = '> ' + line + '\n' + o; save(); R(); },
};
function enter(r) { R(); history.replaceState({ ...view }, ''); poke(); if (r?.rc) { out = r; openSheet('rc'); } }
function run(g, c, w) {
  const T = { gasto: 'g', g: 'g', ganho: 'r', receita: 'r', r: 'r' };
  if (T[c]) { const v = nm(w.shift()); if (!(v > 0)) return us(c); const k = fcat(g, T[c], w); if (!k) return 'Crie uma categoria desse tipo antes.'; g.tx.push({ id: uid(), t: T[c], v, c: k.i, d: w.filter(x => x[0] != '#').join(' '), date: td() }); mo = ym(); return (T[c] == 'g' ? 'gasto' : 'ganho') + ' de ' + M(v) + ' em ' + k.n; }
  if (c == 'limite') { const p = /%$/.test(w[0] || ''), v = nm(w[0]); if (!(v >= 0) || p && v > 100) return us('limite'); if (p) g.lp = v; else { g.lim = v; g.lp = 0; } return p ? 'limite: ' + v + '% dos ganhos' : 'limite mensal: ' + M(v); }
  if (c == 'orcamento' || c == 'orc') { const v = nm(w.pop()), k = g.cats.find(x => x.t == 'g' && nz(x.n).startsWith(nz(w.join(' ')))); if (!k || !(v >= 0)) return us('orc'); k.b = v; return 'orçamento de ' + k.n + ': ' + M(v); }
  if (c == 'fixo') { const v = nm(w.shift()), i = w.findIndex(x => nz(x) == 'dia'), d = +w[i + 1], n = w.slice(0, i < 0 ? w.length : i).filter(x => x[0] != '#').join(' '), k = fcat(g, 'g', w); if (!(v > 0) || !n || !dok(d) || !k) return us('fixo'); g.fx.push({ id: uid(), n, v, d, c: k.i, t: 'g', s: mo }); return 'fixo criado: ' + n + ', dia ' + d + ', ' + M(v); }
  if (c == 'divida') { const tot = nm(w.shift()), i = w.findIndex(x => nz(x) == 'dia'), d = +w[i + 1], px = w.find(x => /^x\d+$/i.test(x)), p = px ? +px.slice(1) : 1, n = w.slice(0, i < 0 ? w.length : i).filter(x => x != px && x[0] != '#').join(' '), k = fcat(g, 'g', w); if (!(tot > 0) || !n || !dok(d) || !k || !(Number.isInteger(p) && p >= 1 && p <= 600)) return us('divida'); g.dv.push({ id: uid(), n, tot, v: +(tot / p).toFixed(2), p, d, c: k.i, s: mo }); return 'dívida criada: ' + n + ', ' + p + 'x de ' + M(tot / p); }
  if (c == 'pagar') { const qy = nz(w.join(' ')), f = qy && fxm(g, mo).find(x => nz(x.n).startsWith(qy) && !x.ok), x = !f && qy && dvm(g, mo).find(y => nz(y.n).startsWith(qy) && !y.ok); if (!f && !x) return 'Nenhuma conta ou parcela pendente com esse nome.'; const t = uid(), o = f || x; g.tx.push({ id: t, t: f ? f.t : 'g', v: o.v, c: o.c, d: o.n + (x ? ' ' + x.i + '/' + x.p : ''), date: dd(mo, o.d) }); (f ? g.fp : g.dp)[o.k] = t; return 'pago: ' + o.n + ', ' + M(o.v); }
  if (c == 'meta') { const a = nm(w.pop()), n = w.join(' '); if (!n || !(a > 0)) return us('meta'); g.mt.push({ id: uid(), n, a, u: 0, p: '' }); return 'meta criada: ' + n + ', alvo ' + M(a); }
  if (c == 'guardar') { const v = nm(w.pop()), qy = nz(w.join(' ')), m = qy && g.mt.find(x => nz(x.n).startsWith(qy)); if (!m || isNaN(v)) return us('guardar'); m.u = Math.max(0, m.u + v); return m.n + ': ' + M(m.u) + ' de ' + M(m.a); }
  if (c == 'somar') { const v = nm(w.pop()), qy = nz(w.join(' ')), x = qy && g.dv.find(y => nz(y.n).startsWith(qy)); if (!x || !(v > 0)) return us('somar'); bump(g, x, v); return x.n + ': total ' + M(x.tot) + ', parcela de ' + M(x.v); }
  if (c == 'saldo') { const i = sm(g, mo, 'r'), e = sm(g, mo, 'g'); return 'ganhos ' + M(i) + '\ngastos ' + M(e) + '\nsaldo ' + M(i - e); }
  if (c == 'ajuda') return SY.map(x => x[1]).join('\n');
  return 'Comando desconhecido. Digite ajuda.';
}

/* ---------- render ---------- */
const NAV = [['home', 'Início', 'home'], ['gastos', 'Gastos', 'list'], ['comparar', 'Comparar', 'cmp'], ['perfil', 'Perfil', 'user']];
let lastView = '';
function R() {
  const a = $('#app');
  if (!K) { a.innerHTML = LOGIN(); a.className = 'in'; $('#bg').hidden = true; return; }
  const g = G(); if (!g) view.t = 'perfil';
  const key = view.t + view.s + mo, h = ({ home: HOME, gastos: GASTOS, comparar: CMP, perfil: PRF })[view.t](g);
  a.innerHTML = `<header class="top">${MARK}<span class="dot brand">NØ<b>·</b>FIN</span><span class="grp">${E(g?.n || '')}</span></header>
  <main class="pg">${h}</main>
  <nav class="nav" aria-label="Principal">${btn(ico('plus') + '<span>Lançar</span>', 'sheet', 'tx', 'fab', 'aria-label="Lançar gasto ou ganho"')}${NAV.map(([k, n, i]) => `<button type="button" data-a="go" data-v="${k}" ${view.t == k ? 'aria-current="page"' : ''}>${ico(i)}<span>${n}</span></button>`).join('')}</nav>`;
  a.className = key != lastView ? 'in' : ''; lastView = key;
  a.querySelectorAll('[data-w]').forEach(e => e.style.width = e.dataset.w + '%'); // CSSOM: permitido pela CSP, ao contrário de style="" no HTML
  if (focusCmd) { focusCmd = false; $('[name=q]', a)?.focus(); }
  count(); bg(g);
}
function count() { // anima o "Pode gastar" quando o valor muda
  const e = $('#amt'); if (!e) { lr = null; return; } const v = +e.dataset.v, f0 = lr; lr = v;
  if (f0 == null || f0 == v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now(), big = e.firstElementChild, small = e.lastElementChild;
  const f = t => { const p = Math.min(1, (t - t0) / 450), x = f0 + (v - f0) * (1 - (1 - p) ** 3), [a, b] = Math.abs(x).toFixed(2).split('.'); big.textContent = (x < 0 ? '−' : '') + 'R$ ' + (+a).toLocaleString('pt-BR'); small.textContent = ',' + b; if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function bg(g) { // horizonte de pontos: gastos dos últimos meses (o atual em destaque)
  const c = $('#bg'); c.hidden = false; const r = devicePixelRatio || 1, w = innerWidth, H = innerHeight, x = c.getContext('2d');
  c.width = w * r; c.height = H * r; x.scale(r, r); x.fillStyle = getComputedStyle(document.body).color;
  const S = 16, cols = Math.floor(w / S), n = cols < 30 ? 6 : 12, v = []; for (let k = n - 1; k >= 0; k--) v.push(g ? sm(g, sh(mo, -k), 'g') : 0);
  const mx = Math.max(1, ...v), bw = Math.max(1, Math.floor(cols / n) - 1), rows = Math.max(3, Math.floor(H * .3 / S)), base = Math.floor((H - 8) / S), off = Math.max(0, Math.floor((cols - n * (bw + 1)) / 2));
  v.forEach((q, i) => { const h = q ? Math.max(1, Math.round(q / mx * rows)) : 0, cur = i == n - 1; for (let u = 0; u < bw; u++) for (let k = 0; k < h; k++) { x.globalAlpha = (cur ? .5 : .12) * (1 - k / (rows + 3)); x.beginPath(); x.arc((off + i * (bw + 1) + u) * S + S / 2, 8 + (base - k) * S, 2.1, 0, 6.2832); x.fill(); } });
}

/* ---------- início ---------- */
let idle, hid = 0;
const poke = () => { clearTimeout(idle); if (K) idle = setTimeout(lock, 5 * 60e3); };
function init() {
  const th = localStorage.getItem('nofin:theme'); if (th) document.documentElement.dataset.theme = th;
  if (!window.crypto?.subtle) { $('#app').innerHTML = '<p class="login desc">Este navegador não oferece a criptografia que o NØ·FIN precisa. Use um navegador atualizado.</p>'; return; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.v, b); });
  document.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, h = F[f.dataset.f]; if (!h) return;
    const b = $('button:not([type=button])', f), label = b?.textContent, er = $('.err', f);
    if (b) { b.disabled = true; if (f.dataset.busy) b.textContent = f.dataset.busy; }
    try { const r = await h(Object.fromEntries(new FormData(f)), f); if (r && er?.isConnected) er.textContent = r; }
    catch (x) { if (er?.isConnected) er.textContent = typeof x == 'string' ? x : 'Algo deu errado. Tente de novo.'; }
    finally { if (b?.isConnected) { b.disabled = false; b.textContent = label; } }
  });
  document.addEventListener('input', e => { if (e.target.name == 'q') { const w = nz(e.target.value.trim().split(/\s+/)[0] || ''), m = w ? SY.filter(([k]) => k.some(x => x == w || (w.length > 1 && x.startsWith(w)))).map(x => x[1]) : []; $('#hn').textContent = !w ? '' : m.length ? m.join('\n') : 'comandos: ' + SY.map(x => x[0][0]).join(', '); } });
  document.addEventListener('change', e => { if (e.target.name == 't' && e.target.form?.dataset.f == 'addTx') { const s = $('select[name=c]', e.target.form); s.outerHTML = catSel(G(), e.target.value).replace(/^<label class="f"><span>Categoria<\/span>|<\/label>$/g, ''); } });
  const dlg = $('#dlg');
  dlg.addEventListener('close', () => { sheet = null; out = null; if (history.state?.sh) history.back(); });
  addEventListener('popstate', e => { if (dlg.open) return dlg.close(); if (e.state && K) { view = { t: e.state.t, s: e.state.s }; R(); } });
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, poke, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (K && Date.now() - hid > 60e3) lock(); });
  addEventListener('resize', () => K && bg(G()));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => K && bg(G()));
  if (location.protocol == 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  history.replaceState({ ...view }, ''); R();
}
if (typeof document != 'undefined' && document.body) init();
