"""Porte em Python de Widget.plan() (Java). Decide o que aparece em cada tamanho (dp)."""
import math

CW = 0.6                       # avanço da fonte monospace, em em
LBL_SP = SUB_SP = 11
ROW_H = 18                     # linha de conta, dp (a 1x)
ADD_H = 44                     # área de toque do botão +
RING_ROW = (56, 50)            # anel mínimo ao lado do texto (layout largo)
RING_COL = (48, 43)            # anel mínimo na linha do topo (layout estreito e alto)
RING_MAX = 112                 # anel nunca passa disso

def tw(s, sp, fs): return len(s) * CW * sp * fs
def fits(s, sp, avail, fs): return bool(s) and tw(s, sp, fs) <= avail + 0.01

def wrap_lines(s, cpl):
    """Linhas necessárias para quebrar s por palavras em cpl caracteres (99 se uma palavra não cabe)."""
    n, cur = 1, 0
    for wd in s.split():
        if len(wd) > cpl: return 99
        if cur == 0: cur = len(wd)
        elif cur + 1 + len(wd) <= cpl: cur += 1 + len(wd)
        else: n += 1; cur = len(wd)
    return n

def compact(n):
    import re
    m = re.match(r'^(−?\d{1,3})[.,]\d{3}$', n)
    if m: return m.group(1) + 'k'
    m = re.match(r'^(−?\d{1,3})[.,]\d{3}[.,]\d{3}$', n)
    return m.group(1) + 'M' if m else n

def plan(w, h, fs, T):
    hp = 6 if w < 80 else 8 if w < 130 else 12
    vp = (3 if (w >= 180 and h < 56) else 6) if h < 84 else 12   # 3x1 e 4x1: o botão de 44 dp só cabe com 3
    layout = 'col' if w < 180 else 'tall' if (w < 300 and h >= 190) else 'row'
    av_w = w - 2 * hp
    lh = 14 * fs
    P = dict(w=w, h=h, fs=fs, hp=hp, layout=layout, lbl=None, cur=False, cur_sp=12, val=True, num=T['num'], sub=None, day=None,
             ring=False, ring_w=0, ring_h=0, add=False, bills=0, msg=None, msg_lines=1, top=False, top_h=0, pt=vp, pb=vp, val_sp=24,
             overflow=False)
    # ---------- sem valor: desligado ou desatualizado (virada do mês) ----------
    if T['off'] or T['stale_on']:
        P.update(state='off' if T['off'] else 'stale', val=False)
        msgs = [T['off_msg'], T['off_short'], T['off_tiny']] if T['off'] else [T['stale'], T['stale_s'], T['open']]
        brand_ok = fits(T['brand'], LBL_SP, av_w, fs)
        cpl = max(1, int(av_w / (6.6 * fs)))
        chosen, wb, lines = None, False, 1
        for with_brand in ([True, False] if brand_ok else [False]):
            lines = int((h - 2 * vp - (lh if with_brand else 0)) / (15 * fs))
            for m in msgs:
                if m and wrap_lines(m, cpl) <= lines: chosen = m; break
            if chosen: wb = with_brand; break
        if not chosen:
            wb = brand_ok and h - 2 * vp >= lh
        if wb: P['lbl'] = T['brand']
        P['msg'] = chosen
        P['msg_lines'] = wrap_lines(chosen, cpl) if chosen else 1
        used = (lh if wb else 0) + (15 * fs * P['msg_lines'] if chosen else 0)
        free = h - 2 * vp - used
        if free > 0: P['pt'] += int(free / 2); P['pb'] += int(free / 2)
        P['used'] = used; P['overflow'] = free < -0.5
        return P
    P['state'] = 'ok'
    row, tall = layout == 'row', layout == 'tall'
    ring_side = row and w >= 230 and h - 2 * vp >= 38
    add_top = layout == 'col' and w >= 100
    tx_w = av_w - (66 if ring_side else 0) - (52 if row else 0)
    P['tx_w'] = tx_w
    cur_sp = 12 if w >= 110 else 10
    cur_w = (len(T['cur']) * CW * cur_sp * fs + 3) if T['cur'] else 0
    P['cur'] = cur_w > 0; P['cur_sp'] = cur_sp
    mx = 30 if layout == 'col' else 34 if tall else 28
    if row and w >= 300 and h >= 130: mx = 34
    if row and w >= 400 and h >= 180: mx = 40
    num = T['num']
    if num and (tx_w - cur_w) < len(num) * CW * 12 * fs: num = compact(num)   # 1x1: 12.345 vira 12k
    P['num'] = num
    sp_w = min(mx, int((tx_w - cur_w) / (len(num) * CW * fs))) if num else mx
    def pick(full, short, avail):
        if fits(full, SUB_SP, avail, fs): return full
        if fits(short, SUB_SP, avail, fs): return short
    sub = pick(T['sub'], T['ssub'], tx_w)
    lbl = pick(T['lbl'], T['ls'], tx_w)
    top_h = ADD_H if (add_top or tall) else 0
    pt, pb = (4, 10) if top_h else (vp, vp)
    av_h = h - pt - pb
    if top_h and av_h < top_h + (lh if lbl else 0) + 1.2 * 14 * fs:
        top_h = 0; pt, pb = vp, vp; av_h = h - 2 * vp
    room = av_h - top_h - (lh if lbl else 0)
    sp = min(sp_w, int((room - (lh if sub else 0)) / 1.2 / fs + 0.01))
    if sp < min(sp_w, 18): sp = min(sp_w, int(room / 1.2 / fs + 0.01))
    sp = max(10, sp)
    P['val_sp'] = sp
    left = av_h - 1.2 * sp * fs
    if lbl and left >= lh - 0.01: P['lbl'] = lbl; left -= lh
    P['top'] = top_h > 0
    if top_h and left >= -0.01: P['add'] = True; left -= top_h
    if row: P['add'] = True
    ring = ring_side or (P['top'] and av_w >= RING_COL[0] + ADD_H)
    if left >= lh - 0.01 and sub: P['sub'] = sub; left -= lh
    if T['day'] and P['sub'] and left >= lh - 0.01:
        P['day'] = pick(T['day'], T['sday'], tx_w)
        if P['day']: left -= lh
    P['ring'] = ring
    bills_on = (row or tall) and T['bills'] is not None
    cnt = max(1, len(T['bills'])) if bills_on else 0
    bh = lambda n: 10 + lh + n * ROW_H * fs
    n_b = 0
    if row:
        rh0 = min(RING_ROW[1], int(av_h))       # 4x1: o anel não passa da altura útil
        rw0 = int(rh0 * 300 / 270)
        main0 = max(av_h - left, ADD_H, rh0 if ring else 0)
        avail = av_h - main0
    else:
        main0 = av_h - left            # alto: já inclui a linha do topo
        avail = left
    if bills_on:
        rows = int((avail - 10 - lh) / (ROW_H * fs))
        n_b = max(0, min(3, rows, cnt))
    free = avail - (bh(n_b) if n_b else 0)
    # o anel cresce com o espaço que sobra (até RING_MAX e até a largura que o texto deixa)
    main = main0
    if ring:
        if row:
            need = max(cur_w + tw(num, sp, fs), tw(P['sub'] or '', SUB_SP, fs), tw(P['lbl'] or '', LBL_SP, fs), tw(P['day'] or '', SUB_SP, fs))
            cap_w = max(rw0, int(av_w - 10 - 52 - need))
            rh = min(RING_MAX, int(main0 + free))
            rw = min(int(rh * 300 / 270), cap_w); rh = int(rw * 270 / 300)
            rw, rh = max(rw, rw0), max(rh, rh0)
            main = max(main0, rh); free -= main - main0
        elif tall:
            cap_h = int((av_w - 6 - ADD_H) * 270 / 300)
            th = max(ADD_H, min(RING_MAX, cap_h, int(top_h + free)))
            free -= th - top_h; top_h = th; rh = th; rw = int(rh * 300 / 270)
        else:
            rw, rh = RING_COL
        P['ring_w'], P['ring_h'] = rw, rh
    P['top_h'] = top_h
    if bills_on and n_b:                # sobrou ainda? mais contas (até 5)
        more = max(0, min(5, cnt, n_b + int(free / (ROW_H * fs))) - n_b)
        n_b += more; free -= more * ROW_H * fs
    P['bills'] = n_b
    P['used'] = av_h - free
    P['overflow'] = free < -0.5
    if free > 0: pt += int(free / 2); pb += int(free / 2)
    P['pt'], P['pb'] = pt, pb
    return P

TXT = dict(off=False, stale_on=False, stale='', brand='NØ·FIN', lbl='Pode gastar', ls='Livre', cur='R$', num='1.234', val='R$ 1.234',
           sub='27 dias restantes', ssub='27 dias', day='R$ 45,70 por dia', sday='R$ 45,70/dia',
           stale_s='Abra o app', open='Abrir', off_msg='Ative o resumo em Perfil, Widgets', off_short='Desligado', off_tiny='Off',
           bills=[('05', 'Aluguel', 'R$ 1.200,00'), ('10', 'Internet', 'R$ 99,90'), ('15', 'Cartão', 'R$ 350,00'),
                  ('20', 'Energia elétrica', 'R$ 210,40'), ('25', 'Academia', 'R$ 89,90')])
TXT['stale_full'] = 'Abra o app para atualizar'

def T_(**k):
    t = dict(TXT); t.update(k)
    t['stale_on'] = bool(k.get('stale'))
    t['stale'] = t['stale_full'] if t['stale_on'] else ''
    return t

SIZES = {'1x1': (57, 57), '1x1g': (73, 73), '1x2': (57, 110), '1x3': (57, 180), '2x1': (110, 50), '2x1g': (110, 73), '2x2': (110, 110),
         '2x3': (110, 180), '2x4': (110, 250), '3x1': (180, 50), '3x2': (180, 110), '3x3': (180, 180), '3x4': (180, 250), '4x1': (250, 50), '4x2': (250, 110),
         '4x2g': (250, 140), '4x3': (250, 180), '4x4': (250, 250), '5x2': (320, 110), '5x3': (320, 180), '6x4': (400, 250)}

if __name__ == '__main__':
    import sys
    fs = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
    for nm, (w, h) in SIZES.items():
        p = plan(w, h, fs, T_())
        on = [k for k in ('cur', 'ring', 'add') if p[k]]
        print(f"{nm:5}{w:4}x{h:<4} {p['layout']:4} val{p['val_sp']:>3}sp lbl={p['lbl']!s:11} {'+'.join(on):9} ring={p['ring_w']}x{p['ring_h']} sub={p['sub']!s:18} day={p['day']!s:16} bills={p['bills']} used={p['used']:.0f}/{h} {'OVERFLOW' if p['overflow'] else ''}")
