"""Porte em Python de Widget.plan() (Java). Decide o que aparece em cada tamanho (dp)."""
import math

CW = 0.6                       # avanço da fonte monospace, em em
LBL_SP = SUB_SP = 11
CUR_SP = 12
ROW_H = 18                     # linha de conta, dp (a 1x)
ADD_H = 44                     # área de toque do botão +
RING_ROW = (56, 50)            # anel ao lado do texto (layout largo)
RING_COL = (48, 43)            # anel na linha do topo (layout estreito)

def tw(s, sp, fs): return len(s) * CW * sp * fs
def fits(s, sp, avail, fs): return tw(s, sp, fs) <= avail + 0.01

def plan(w, h, fs, T):
    hp = 8 if w < 130 else 12
    vp = 3 if h < 56 else 6 if h < 72 else 8 if h < 84 else 12
    row = w >= 180
    av_w = w - 2 * hp
    lh = sh = 14 * fs
    P = dict(w=w, h=h, fs=fs, hp=hp, layout='row' if row else 'col', lbl=False, cur=False, val=True, sub=None, day=None,
             ring=False, add=False, bills=0, msg=None, top=False, pt=vp, pb=vp, val_dim=False, val_dash=False)
    # ---------- desligado ----------
    if T['off']:
        P.update(state='off', val=False)
        left = h - 2 * vp
        if av_w >= tw(T['brand'], LBL_SP, fs) and left >= lh: P['lbl'] = True; left -= lh
        cpl = max(1, int(av_w / (6.6 * fs)))
        lines = int(left / (15 * fs))
        if lines >= math.ceil(len(T['off_msg']) / cpl): P['msg'] = T['off_msg']
        elif lines >= 1: P['msg'] = T['off_short']
        P['msg_lines'] = max(1, lines)
        P['used'] = h - 2 * vp - left + (15 * fs * P['msg_lines'] if P['msg'] else 0); P['overflow'] = False
        return P
    stale = T['stale']
    P['state'] = 'stale' if stale else 'ok'
    ring_side = (not stale) and row and w >= 230 and h - 2 * vp >= 38
    add_top = (not row) and w >= 100
    tx_w = av_w - (66 if ring_side else 0) - (52 if row else 0)
    P['tx_w'] = tx_w
    cur_w = (len(T['cur']) * CW * CUR_SP * fs + 3) if (T['cur'] and w >= 110) else 0
    P['cur'] = cur_w > 0
    mx = 28 if row else 30
    if row and w >= 300 and h >= 130: mx = 34
    if row and w >= 400 and h >= 180: mx = 40
    num = T['num']
    sp_w = min(mx, int((tx_w - cur_w) / (len(num) * CW * fs))) if num else mx
    sub_full = T['stale'] if stale else T['sub']
    sub_short = T['stale_s'] if stale else T['ssub']
    def pick(full, short, avail):
        if fits(full, SUB_SP, avail, fs): return full
        if fits(short, SUB_SP, avail, fs): return short
    sub = pick(sub_full, sub_short, tx_w)
    lbl_ok = fits(T['lbl'], LBL_SP, tx_w, fs)
    # altura: quanto sobra para o valor depois de reservar o que é essencial
    top_h = ADD_H if add_top else 0
    pt, pb = (4, 10) if add_top else (vp, vp)
    av_h = h - pt - pb
    def room(with_sub): return av_h - top_h - (lh if lbl_ok else 0) - (sh if (with_sub and sub) else 0)
    if add_top and av_h < top_h + (lh if lbl_ok else 0) + 1.2 * 14 * fs:  # sem espaço para a linha do topo
        top_h = 0; pt, pb = vp, vp; av_h = h - 2 * vp
    sp = min(sp_w, int(room(True) / 1.2 / fs + 0.01))
    with_sub = sp >= min(sp_w, 18)
    if not with_sub: sp = min(sp_w, int(room(False) / 1.2 / fs + 0.01))
    sp = max(10, sp)
    if not lbl_ok or room(False) < 1.2 * sp * fs and False: pass
    P['val_sp'] = sp
    left = av_h - 1.2 * sp * fs
    if lbl_ok and left >= lh - 0.01: P['lbl'] = True; left -= lh
    P['top'] = top_h > 0
    if top_h and left >= -0.01: P['add'] = True; left -= top_h
    if row: P['add'] = True
    if P['top']: P['ring'] = (not stale) and av_w >= RING_COL[0] + ADD_H
    if ring_side: P['ring'] = True
    if left >= sh - 0.01 and sub: P['sub'] = sub; left -= sh
    if T['day'] and not stale and P['sub'] and left >= sh - 0.01:
        P['day'] = pick(T['day'], T['sday'], tx_w)
        if P['day']: left -= sh
    P['val_dim'] = stale
    P['val_dash'] = stale and not P['sub']
    if row and not stale and T['bills'] is not None:
        main_h = max(av_h - left, ADD_H, RING_ROW[1] if P['ring'] else 0)
        rows = int((av_h - main_h - 10 - lh) / (ROW_H * fs))
        P['bills'] = max(0, min(3, rows, max(1, len(T['bills']))))
        if P['bills']: left = av_h - main_h - 10 - lh - P['bills'] * ROW_H * fs
    P['used'] = av_h - left
    P['overflow'] = left < -0.5
    if not P['top'] and left > 0:       # centraliza na vertical o que sobrou
        P['pt'] = pt + int(left / 2); P['pb'] = pb + int(left / 2)
    else: P['pt'], P['pb'] = pt, pb
    return P

TXT = dict(off=False, stale=False, brand='NØ·FIN', lbl='Pode gastar', cur='R$', num='1.234', val='R$ 1.234',
           sub='27 dias restantes', ssub='27 dias', day='R$ 45,70 por dia', sday='R$ 45,70/dia',
           stale_s='Abra o app', off_msg='Ative o resumo em Perfil, Widgets', off_short='Desligado',
           bills=[('05', 'Aluguel', 'R$ 1.200,00'), ('10', 'Internet', 'R$ 99,90'), ('15', 'Cartao', 'R$ 350,00')])

def T_(**k):
    t = dict(TXT); t.update(k)
    if t.get('stale') is True: t['stale'] = 'Abra o app para atualizar'
    return t

SIZES = {'1x1': (57, 57), '1x1g': (73, 73), '1x2': (57, 110), '1x3': (57, 180), '2x1': (110, 50), '2x1g': (110, 73), '2x2': (110, 110),
         '2x3': (110, 180), '2x4': (110, 250), '3x1': (180, 50), '3x2': (180, 110), '3x3': (180, 180), '4x1': (250, 50), '4x2': (250, 110),
         '4x2g': (250, 140), '4x3': (250, 180), '4x4': (250, 250), '5x2': (320, 110), '5x3': (320, 180), '6x4': (400, 250)}

if __name__ == '__main__':
    import sys
    fs = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
    for nm, (w, h) in SIZES.items():
        p = plan(w, h, fs, T_())
        on = [k for k in ('lbl', 'cur', 'ring', 'add') if p[k]]
        print(f"{nm:5}{w:4}x{h:<4} {p['layout']} val{p['val_sp']:>3}sp {'+'.join(on):14} sub={p['sub']!s:18} day={p['day']!s:16} bills={p['bills']} used={p['used']:.0f}/{h} {'OVERFLOW' if p['overflow'] else ''}")
