'use strict';
// Leitura de extratos OFX e CSV. Tudo acontece no aparelho: o arquivo não sai dele.
// Saída: linhas { date: 'AAAA-MM-DD', desc, amt (com sinal: negativo = saída), id (FITID, se houver) }.
const IMP = (() => {
  const text = buf => { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); } };
  // número em formato brasileiro ou americano: 1.234,56 · 1,234.56 · -12,30 · (12,30) · 12,30-
  function num(s) {
    s = String(s ?? '').trim().replace(/[R$\s\u00a0]/g, '');
    const neg = /^\(.*\)$/.test(s) || /-$/.test(s) || /^-/.test(s); s = s.replace(/[()+-]/g, '');
    const c = s.lastIndexOf(','), p = s.lastIndexOf('.');
    if (c > p) s = s.replace(/\./g, '').replace(',', '.');
    else if (c < 0 && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); // 1.234 = mil duzentos e trinta e quatro
    else s = s.replace(/,/g, '');
    const v = s && /^\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN; return neg ? -v : v;
  }
  function date(s) {
    s = String(s ?? '').trim(); let m, y, mo, d;
    if ((m = s.match(/^(\d{4})-?(\d{2})-?(\d{2})/))) [, y, mo, d] = m;
    else if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})\b/))) { [, d, mo, y] = m; if (y.length == 2) y = '20' + y; }
    else return null;
    return +mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31 ? `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null;
  }
  const ent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  function ofx(t) { // aceita o OFX 1.x (SGML, sem fechamento de tags) e o 2.x (XML)
    const get = (b, k) => { const m = b.match(new RegExp('<' + k + '>([^<\\r\\n]*)', 'i')); return m ? ent(m[1].trim()) : ''; };
    const rows = t.split(/<STMTTRN>/i).slice(1).map(b => (b = b.split(/<\/STMTTRN>/i)[0], {
      date: date(get(b, 'DTPOSTED')), amt: num(get(b, 'TRNAMT')), id: get(b, 'FITID'),
      desc: [get(b, 'NAME'), get(b, 'MEMO')].filter((x, i, a) => x && a.indexOf(x) == i).join(' ').replace(/\s+/g, ' ').trim(),
    }));
    return { rows: rows.filter(r => r.date && isFinite(r.amt) && r.amt), inv: false };
  }
  function cells(t) { // CSV com aspas, separador detectado
    const head = t.split(/\r?\n/).slice(0, 8).join('\n'), sep = [';', '\t', ','].map(s => [s, head.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const out = []; let row = [], f = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch == '"') { if (t[i + 1] == '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch == '"') q = true;
      else if (ch == sep) { row.push(f); f = ''; }
      else if (ch == '\n' || ch == '\r') { if (ch == '\r' && t[i + 1] == '\n') i++; row.push(f); out.push(row); row = []; f = ''; }
      else f += ch;
    }
    if (f || row.length) { row.push(f); out.push(row); }
    return out.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
  }
  const nzs = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function csv(t) {
    const all = cells(t.replace(/^\ufeff/, '')), start = all.findIndex(r => r.some(c => date(c)));
    if (start < 0) return { rows: [], inv: false };
    const hdr = start > 0 ? all[start - 1].map(nzs) : [], data = all.slice(start).filter(r => r.some(c => date(c))), n = Math.max(...data.map(r => r.length));
    const frac = f => Array.from({ length: n }, (_, i) => data.filter(r => f(r[i] ?? '')).length / data.length);
    const fd = frac(c => !!date(c)), fn = frac(c => isFinite(num(c)) && !date(c)), h = i => hdr[i] || '';
    const pick = (re, ok) => hdr.findIndex((x, i) => re.test(x) && ok(i));
    const dc = fd.indexOf(Math.max(...fd));
    const num_ = i => i != dc && fn[i] > .5 && !/saldo|balance/.test(h(i));
    const fe = frac(c => !c || isFinite(num(c))), opt = i => i != dc && fe[i] > .8 && fn[i] > 0; // débito e crédito vêm com células vazias
    const deb = pick(/debito|saida|debit/, opt), cre = pick(/credito|entrada|credit/, opt);
    let vc = pick(/valor|amount|quantia|value|montante/, num_); if (vc < 0) vc = fn.findIndex((x, i) => num_(i));
    let tc = pick(/desc|hist|lanc|title|titulo|estab|memo|detalhe|nome|identifica/, i => i != dc && i != vc);
    if (tc < 0) { let best = -1; for (let i = 0; i < n; i++) if (i != dc && i != vc && i != deb && i != cre) { const l = data.reduce((a, r) => a + (r[i] || '').length, 0); if (l > best) { best = l; tc = i; } } }
    const rows = data.map(r => ({
      date: date(r[dc]), desc: (r[tc] || '').replace(/\s+/g, ' '), id: '',
      amt: deb >= 0 && cre >= 0 ? (num(r[cre]) || 0) - Math.abs(num(r[deb]) || 0) : num(r[vc]),
    })).filter(r => r.date && isFinite(r.amt) && r.amt);
    // fatura de cartão em CSV costuma trazer compras como valor positivo (ex.: colunas date, title, amount)
    const inv = deb < 0 && (/^title$/.test(h(tc)) || rows.filter(r => r.amt > 0).length > rows.length * .8);
    return { rows, inv };
  }
  const read = t => /<OFX>|OFXHEADER/i.test(t) ? ofx(t) : csv(t);
  // classificação inicial: transferências e faturas são ignoradas; estornos descontam dos gastos
  const SKIP = /pagamento (de )?fatura|pg?to\.? fatura|pagto cartao|pagamento recebido|pagamento efetuado|fatura (do )?cartao|aplicacao|aplic\b|resgate|mesma titularidade|transf(erencia)? (entre contas|propria)|poupanca|invest/;
  const REFUND = /estorno|reembolso|cancelamento|devolucao|chargeback/;
  const RULES = [ // índice da categoria padrão: 0 alimentação, 1 moradia, 2 transporte, 3 lazer, 4 salário
    [/ifood|rappi|restaur|lanchon|padaria|mercado|supermerc|assai|atacad|carrefour|hortifr|acougue|burger|pizza|cafe|food/, 0],
    [/aluguel|condominio|energia|equatorial|enel|cemig|sabesp|agua|internet|claro|vivo|\btim\b|\boi\b|gas\b|rent/, 1],
    [/uber|\b99\b|taxi|posto|combust|shell|ipiranga|petrobras|estaciona|onibus|metro|pedagio/, 2],
    [/netflix|spotify|cinema|ingresso|steam|playstation|xbox|prime video|disney|hbo|youtube|show/, 3],
    [/salario|folha|proventos|pro labore|remuneracao|salary|payroll/, 4],
  ];
  function kind(desc, s) { const d = nzs(desc); if (SKIP.test(d)) return ['x', 'skip']; if (s > 0 && REFUND.test(d)) return ['g', 'refund']; return [s < 0 ? 'g' : 'r', '']; }
  const rule = desc => { const d = nzs(desc); const r = RULES.find(([re]) => re.test(d)); return r ? r[1] : -1; };
  const STOP = new Set(['pix', 'compra', 'cartao', 'debito', 'credito', 'enviado', 'recebido', 'transferencia', 'pagamento', 'pag', 'ted', 'doc', 'parc', 'parcela', 'com', 'para', 'de', 'do', 'da', 'em', 'no', 'na', 'ltda', 'eireli']);
  const key = desc => nzs(desc).replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)).slice(0, 2).join(' ');
  return { text, num, date, ofx, csv, read, kind, rule, key };
})();
if (typeof module != 'undefined') module.exports = IMP;
