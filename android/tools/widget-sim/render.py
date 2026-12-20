"""Maquetes PNG do widget (mesma geometria do layout XML), para conferir proporções."""
import sys, math
from PIL import Image, ImageDraw, ImageFont
from plan import *

S = 3  # px por dp
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
MONOB = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def font(sp, fs, bold=False): return ImageFont.truetype(MONOB if bold else MONO, max(1, round(sp * fs * S)))
THEMES = {'claro': dict(bg='#FFFFFF', ink='#0A0A0A', mut='#5C5C59', line='#D2D2CE', red='#B3121A', ring_line='#D2D2CE', ring_red='#D71921', wall='#8aa0b8'),
          'escuro': dict(bg='#141414', ink='#E8E8E6', mut='#9B9B98', line='#2B2B2B', red='#FF5A61', ring_line='#2B2B2B', ring_red='#E5333A', wall='#1c2530')}

HD = [".#.........#.", ".##.......##.", ".###.....###.", ".###########.", ".###########.", ".###########.", ".###########.", ".###########.", "..#########..", "...#######..."]
EYES = [[(4,3),(5,2),(5,4)], [(4,3),(5,3)], [(4,2),(4,3),(4,4),(5,2),(5,3),(5,4)], [(3,2),(3,3),(3,4),(4,2),(4,3),(4,4),(5,2),(5,3),(5,4)], []]
MOUTH = [[(6,5),(7,6)], [(6,5),(7,6)], [(7,5),(7,6)], [(7,6),(8,6)], [(7,4),(8,5),(7,6)]]
PUPIL = [(5,3)]; RED3 = [(4,3)]; RED4 = [(3,2),(3,4),(4,3),(5,2),(5,4)]
def _in(l, r, c): return any(p[0] == r and (p[1] == c or 12 - p[1] == c) for p in l)

def ring_img(f, st, th, size):  # size = (w,h) em px; espelho de Widget.ring()
    W, H = 300, 270; k = 2
    im = Image.new('RGBA', (W * k, H * k), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    ink, line, red = th['ink'], th['ring_line'], th['ring_red']
    lit = round(f * 48)
    def dot(x, y, r, c): d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=c)
    for i in range(48):
        a = math.radians(135 + 270 * i / 47)
        dot(150 + 125 * math.cos(a), 150 + 125 * math.sin(a), 6, (red if st >= 3 else ink) if i < lit else line)
    for r in range(10):
        for c in range(13):
            head = HD[r][c] == '#'; off = _in(EYES[st], r, c) or _in(MOUTH[st], r, c); pupil = st == 2 and _in(PUPIL, r, c)
            drop = st > 1 and r in (2, 3) and (c == 12 or (st == 3 and c == 0))
            hot = drop or (st == 3 and _in(RED3, r, c)) or (st == 4 and _in(RED4, r, c))
            col = red if hot else ink if head and (not off or pupil) else line if head else None
            if col: dot(84 + c * 11, 97 + r * 11, 3.8, col)
    return im.resize(size, Image.LANCZOS)

def draw(w, h, fs, T, th, f=0.62, st=1, neg=False, bg_wall=True):
    P = plan(w, h, fs, T)
    pad = 24
    im = Image.new('RGB', ((w + 2 * pad) * S, (h + 2 * pad) * S), th['wall']); d = ImageDraw.Draw(im)
    X, Y = pad * S, pad * S
    d.rounded_rectangle([X, Y, X + w * S, Y + h * S], radius=24 * S, fill=th['bg'], outline=th['line'], width=S)
    dp = lambda v: round(v * S)
    ink = th['ink']; red = th['red']; mut = th['mut']
    def text(x, y, s, sp, col, bold=False):
        ft = font(sp, fs, bold)
        d.text((X + dp(x), Y + dp(y)), s, font=ft, fill=col, anchor='la')
        return d.textlength(s, font=ft) / S
    hp, pt = P['hp'], P['pt']
    ok = True
    def chk(x0, y0, x1, y1):
        nonlocal ok
        if x1 > w - 0.5 or y1 > h + 0.5 or x0 < -0.5 or y0 < -0.5: ok = False; d.rectangle([X + dp(x0), Y + dp(y0), X + dp(x1), Y + dp(y1)], outline='#ff00ff', width=2)
    def addbtn(x, y):
        cx, cy = x + 22, y + 22
        d.ellipse([X + dp(cx - 18), Y + dp(cy - 18), X + dp(cx + 18), Y + dp(cy + 18)], fill=ink)
        d.text((X + dp(cx), Y + dp(cy)), '+', font=font(24, 1, False), fill=th['bg'], anchor='mm')
        chk(x, y, x + 44, y + 44)
    def ringpaste(x, y):
        ri = ring_img(f, st, th, (dp(P['ring_w']), dp(P['ring_h']))); im.paste(ri, (X + dp(x), Y + dp(y)), ri)
        chk(x, y, x + P['ring_w'], y + P['ring_h'])
    if P['state'] != 'ok':
        y = pt
        if P['lbl']: text(hp, y, T['brand'], LBL_SP, mut); y += 14 * fs
        if P['msg']:
            cpl = max(1, int((w - 2 * hp) / (6.6 * fs)))
            lines, cur = [], ''
            for wd in P['msg'].split():
                if len(cur) + len(wd) + (1 if cur else 0) <= cpl: cur = (cur + ' ' + wd).strip()
                else: lines.append(cur); cur = wd
            lines.append(cur)
            for ln in lines: text(hp, y, ln, 11, ink); y += 15 * fs
        chk(hp, pt, w - hp, y)
        return im, P, ok
    layout = P['layout']
    lh = 14 * fs
    sp = P['val_sp']
    text_h = (lh if P['lbl'] else 0) + 1.2 * sp * fs + (lh if P['sub'] else 0) + (lh if P['day'] else 0)
    y = pt
    x0 = hp
    if layout == 'row':
        main_h = max(text_h, 44, P['ring_h'])
        if P['ring']:
            ringpaste(hp, y + (main_h - P['ring_h']) / 2); x0 = hp + P['ring_w'] + 10
        addbtn(w - hp - 44, y)
        ty = y + (main_h - text_h) / 2
        after = y + main_h
    else:
        if P['top']:
            if P['ring']: ringpaste(hp, y + (P['top_h'] - P['ring_h']) / 2)
            if P['add']: addbtn(w - hp - 44, y)
            y += P['top_h']
        ty = y
        after = ty + text_h
    col = red if neg else ink
    if P['lbl']: text(x0, ty, P['lbl'], LBL_SP, mut); ty += lh
    x = x0
    if P['cur']:
        wc = d.textlength(T['cur'], font=font(P['cur_sp'], fs)) / S
        text(x, ty + 1.2 * sp * fs - 14 * fs, T['cur'], P['cur_sp'], col); x += wc + 3
    wn = text(x, ty, P['num'], sp, col, True)
    chk(x0, ty, x + wn, ty + 1.2 * sp * fs)
    ty += 1.2 * sp * fs
    if P['sub']: text(x0, ty, P['sub'], SUB_SP, mut); chk(x0, ty, x0 + tw(P['sub'], SUB_SP, fs), ty + lh); ty += lh
    if P['day']: text(x0, ty, P['day'], SUB_SP, mut); chk(x0, ty, x0 + tw(P['day'], SUB_SP, fs), ty + lh); ty += lh
    if P['bills']:
        ty = after + 10
        text(hp, ty, T.get('bl', 'Próximas contas'), LBL_SP, mut); ty += lh
        for i in range(P['bills']):
            dd, nn, vv = T['bills'][i]
            c = red if i == 0 and T.get('late') else ink
            text(hp, ty + 3, dd, 12, c); wv = tw(vv, 12, fs)
            maxc = max(1, int((w - 2 * hp - 26 - wv - 8) / (7.2 * fs)))
            if len(nn) > maxc: nn = nn[:max(1, maxc - 1)] + '\u2026'
            text(hp + 26, ty + 3, nn, 12, c)
            text(w - hp - wv, ty + 3, vv, 12, c)
            ty += ROW_H * fs
        chk(hp, pt, w - hp, ty)
    return im, P, ok

def sheet(path, sizes, fs, T, th, **kw):
    ims = []
    for nm, (w, h) in sizes.items():
        im, P, ok = draw(w, h, fs, T, th, **kw)
        lab = Image.new('RGB', (im.width, 28), th['wall']); ImageDraw.Draw(lab).text((6, 4), f"{nm} {w}x{h}dp" + ('' if ok else '  !! CORTE'), fill='#fff' if th['wall'] != '#8aa0b8' else '#000', font=ImageFont.truetype(MONO, 18))
        c = Image.new('RGB', (im.width, im.height + 28)); c.paste(lab, (0, 0)); c.paste(im, (0, 28)); ims.append(c)
    W = 2000; x = y = 0; rowh = 0; pos = []
    for c in ims:
        if x + c.width > W: x = 0; y += rowh; rowh = 0
        pos.append((x, y)); x += c.width; rowh = max(rowh, c.height)
    out = Image.new('RGB', (W, y + rowh), th['wall'])
    for c, p in zip(ims, pos): out.paste(c, p)
    out.save(path)

if __name__ == '__main__':
    import os; os.makedirs('out', exist_ok=True)
    grp = {'pequenos': ['1x1', '1x1g', '1x2', '1x3', '2x1', '2x1g', '2x2', '2x3', '2x4'], 'largos': ['3x1', '3x2', '3x3', '3x4', '4x1', '4x2', '4x2g', '4x3', '4x4', '5x2', '5x3', '6x4']}
    for tn, th in THEMES.items():
        for gn, ks in grp.items(): sheet(f'out/{gn}-{tn}.png', {k: SIZES[k] for k in ks}, 1.0, T_(), th)
    sel = ['1x1', '1x2', '2x1', '2x1g', '2x2', '3x1', '3x2', '4x2', '4x4']
    sheet('out/desligado-claro.png', {k: SIZES[k] for k in sel}, 1.0, T_(off=True), THEMES['claro'])
    sheet('out/desatualizado-claro.png', {k: SIZES[k] for k in sel}, 1.0, T_(stale=True), THEMES['claro'])
    sheet('out/desatualizado-escuro.png', {k: SIZES[k] for k in sel}, 1.0, T_(stale=True), THEMES['escuro'])
    sheet('out/negativo-escuro.png', {k: SIZES[k] for k in sel}, 1.0, T_(num='−312', val='−R$ 312'), THEMES['escuro'], f=0.0, st=4, neg=True)
    sheet('out/fonte130-claro.png', {k: SIZES[k] for k in ['1x1g', '2x1g', '2x2', '2x3', '3x1', '3x2', '4x2', '4x3']}, 1.3, T_(), THEMES['claro'])
