#!/usr/bin/env python3
"""Monta o Reels da Barones Labs: cenas desenhadas + gravações de tela dos sites.

Uso:
  python3 reel_build.py frames  OUTDIR        # desenha quadros de teste (PNG)
  python3 reel_build.py render  OUTDIR [cena] # renderiza cenas em MP4 e junta
"""
import math
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
# Gravações de tela dos sites: coloque na pasta gravacoes/ com estes nomes.
UP = os.environ.get("GRAVACOES", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "gravacoes"))
SRC = {
    "laryssa": os.path.join(UP, "laryssa.mp4"),   # ScreenRecording_12-07-2026_22-26-06_1.mp4
    "lizano": os.path.join(UP, "lizano.mp4"),     # ScreenRecording_12-07-2026_22-27-44_1.mp4
    "papel": os.path.join(UP, "papel.mp4"),       # ScreenRecording_12-07-2026_22-29-11_1.mp4
}

BG = (10, 12, 22)
PINK = (255, 46, 136)
CYAN = (25, 230, 255)
YELLOW = (255, 212, 0)
ACCENT = CYAN      # cor de destaque da Barones Labs (a logo é ciano; o rosa fica só no glitch)
WHITE = (245, 247, 255)
GREY = (140, 146, 170)

FD = "/usr/share/fonts/truetype/google-fonts/ofl"
ANTON = f"{FD}/anton/Anton-Regular.ttf"
FIRA_B = f"{FD}/firasans/FiraSans-Bold.ttf"
FIRA_SB = f"{FD}/firasans/FiraSans-SemiBold.ttf"
FIRA_M = f"{FD}/firasans/FiraSans-Medium.ttf"
FIRA_R = f"{FD}/firasans/FiraSans-Regular.ttf"
_fc = {}


def font(path, size):
    k = (path, size)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]


def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def lerp(a, b, x):
    return a + (b - a) * x


# ---------------------------------------------------------------- fundo
def make_bg():
    im = Image.new("RGB", (W, H), BG)
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((-300, 150, 600, 1050), fill=(90, 10, 60))
    g.ellipse((500, 1000, 1400, 1900), fill=(5, 70, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    im = Image.blend(im, glow, 0.55)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 90):
        d.line((x, 0, x, H), fill=(22, 26, 44), width=1)
    for y in range(0, H, 90):
        d.line((0, y, W, y), fill=(22, 26, 44), width=1)
    return im


BGIMG = None


def bg():
    global BGIMG
    if BGIMG is None:
        BGIMG = make_bg()
    return BGIMG.copy()


# ---------------------------------------------------------------- cartão de texto
def card_img(lines, accent=()):
    """lines: lista de strings; palavras em `accent` saem em rosa."""
    f = font(ANTON, 104)
    pad_x, pad_y, gap = 44, 30, 10
    widths = [f.getlength(l) for l in lines]
    asc, desc = f.getmetrics()
    lh = asc + desc - 18
    w = int(max(widths) + pad_x * 2)
    h = int(lh * len(lines) + gap * (len(lines) - 1) + pad_y * 2)
    im = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    glow = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).rounded_rectangle((20, 20, 20 + w, 20 + h), 30, outline=CYAN + (200,), width=8)
    glow = glow.filter(ImageFilter.GaussianBlur(10))
    im.alpha_composite(glow)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, 20 + w, 20 + h), 30, fill=(8, 10, 20, 235), outline=CYAN + (255,), width=3)
    y = 20 + pad_y - 8
    for l in lines:
        x = 20 + pad_x
        for i, word in enumerate(l.split(" ")):
            col = ACCENT if word.strip(".,") in accent else WHITE
            d.text((x, y), word, font=f, fill=col)
            x += f.getlength(word + " ")
        y += lh + gap
    return im


CARD_X, CARD_Y = 50, 250   # zona segura: y >= 230, borda direita <= 850


def put_card(frame, card, t, pop=True):
    """Cola o cartão com animação de entrada nos primeiros 0.2s."""
    if card.width + CARD_X > 870:
        s = (870 - CARD_X) / card.width
        card = card.resize((int(card.width * s), int(card.height * s)), Image.LANCZOS)
    k = ease(t / 0.2) if pop else 1.0
    if k < 1:
        s = 0.88 + 0.12 * k
        c = card.resize((max(1, int(card.width * s)), max(1, int(card.height * s))), Image.LANCZOS)
        a = c.getchannel("A").point(lambda v: int(v * k))
        c.putalpha(a)
    else:
        c = card
    base = frame.convert("RGBA")
    base.alpha_composite(c, (CARD_X + (card.width - c.width) // 2, CARD_Y + (card.height - c.height) // 2))
    return base.convert("RGB")


# ---------------------------------------------------------------- peças desenhadas
def star(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=fill)


def search_bar(d, y, typed, cursor=True):
    d.rounded_rectangle((90, y, 990, y + 120), 60, fill=WHITE)
    d.ellipse((135, y + 35, 175, y + 75), outline=(90, 96, 120), width=6)
    d.line((170, y + 70, 190, y + 90), fill=(90, 96, 120), width=7)
    f = font(FIRA_M, 46)
    d.text((220, y + 33), typed, font=f, fill=(30, 32, 44))
    if cursor:
        x = 220 + f.getlength(typed) + 4
        d.line((x, y + 32, x, y + 88), fill=(30, 32, 44), width=4)


def result_row(d, y, name, has_site, highlight=0.0, dim=0.0):
    base = (24, 28, 46)
    d.rounded_rectangle((90, y, 990, y + 190), 28, fill=base, outline=(48, 54, 84), width=2)
    col = tuple(int(lerp(c, 80, dim)) for c in WHITE)
    d.text((130, y + 32), name, font=font(FIRA_B, 46), fill=col)
    for i in range(5):
        star(d, 148 + i * 40, y + 120, 16, tuple(int(lerp(c, 60, dim)) for c in YELLOW))
    d.text((360, y + 100), "5,0", font=font(FIRA_SB, 38), fill=tuple(int(lerp(c, 70, dim)) for c in GREY))
    if has_site:
        bx = (740, y + 60, 950, y + 130)
        fillc = tuple(int(lerp(c1, c2, highlight)) for c1, c2 in zip(CYAN, YELLOW))
        if highlight > 0:
            gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d.rounded_rectangle(bx, 35, fill=fillc)
        d.text((800, y + 70), "SITE", font=font(FIRA_B, 42), fill=BG)
    else:
        d.rounded_rectangle((700, y + 60, 950, y + 130), 35, outline=tuple(int(lerp(c, 50, dim)) for c in GREY), width=3)
        d.text((730, y + 72), "sem site", font=font(FIRA_M, 38), fill=tuple(int(lerp(c, 60, dim)) for c in GREY))


def tap(frame, x, y, k):
    if k <= 0:
        return frame
    o = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(o)
    r = 30 + 40 * k
    d.ellipse((x - r, y - r, x + r, y + r), outline=WHITE + (int(255 * (1 - k)),), width=6)
    d.ellipse((x - 26, y - 26, x + 26, y + 26), fill=WHITE + (200,))
    b = frame.convert("RGBA")
    b.alpha_composite(o)
    return b.convert("RGB")


# ---------------------------------------------------------------- cenas desenhadas
CARDS = {}


def C(key, lines, accent=()):
    if key not in CARDS:
        CARDS[key] = card_img(lines, accent)
    return CARDS[key]


def s_hook(t, dur):
    im = bg()
    d = ImageDraw.Draw(im)
    q = "barbearia em niterói"
    n = int(len(q) * ease(t / 0.6))
    search_bar(d, 720, q[:n], cursor=int(t * 3) % 2 == 0)
    names = ["Concorrente 1", "Concorrente 2", "Concorrente 3"]
    for i, nm in enumerate(names):
        k = ease((t - 0.65 - i * 0.12) / 0.25)
        if k > 0:
            layer = Image.new("RGB", (W, H), BG)
            result_row(ImageDraw.Draw(im), int(900 + i * 215 + (1 - k) * 60), nm, True)
    return put_card(im, C("hook", ["SEM SITE,", "NINGUÉM TE ACHA"], ("ACHA",)), t, pop=False)


def s_stars(t, dur):
    im = bg()
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((140, 700, 940, 1250), 40, fill=(20, 24, 40), outline=(48, 54, 84), width=3)
    d.text((540, 760), "5,0", font=font(ANTON, 230), fill=WHITE, anchor="mt")
    for i in range(5):
        k = ease((t - i * 0.08) / 0.18)
        if k > 0:
            star(d, 300 + i * 120, 1120, 50 * k, YELLOW)
    return put_card(im, C("stars", ["5 ESTRELAS", "NO GOOGLE"], ("5", "ESTRELAS")), t)


def s_insta(t, dur):
    im = bg()
    d = ImageDraw.Draw(im)
    palette = [PINK, CYAN, (140, 80, 255), (255, 140, 60), (60, 200, 140), (255, 90, 90)]
    x0, y0, s, g = 150, 640, 250, 15
    for r in range(3):
        for c in range(3):
            col = palette[(r * 3 + c) % len(palette)]
            col = tuple(int(v * 0.55) for v in col)
            d.rounded_rectangle((x0 + c * (s + g), y0 + r * (s + g), x0 + c * (s + g) + s, y0 + r * (s + g) + s), 18, fill=col)
    bubbles = [("Amei o resultado!", 0.15, 700), ("Tem horário amanhã?", 0.75, 930), ("Qual o valor?", 1.35, 1160)]
    for txt, at, y in bubbles:
        k = ease((t - at) / 0.25)
        if k <= 0:
            continue
        f = font(FIRA_SB, 44)
        w = f.getlength(txt) + 70
        x = 120 + (1 - k) * -80
        o = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(o)
        od.rounded_rectangle((x, y, x + w, y + 92), 46, fill=WHITE + (int(250 * k),))
        od.text((x + 35, y + 20), txt, font=f, fill=(20, 22, 34, int(255 * k)))
        b = im.convert("RGBA"); b.alpha_composite(o); im = b.convert("RGB")
    d = ImageDraw.Draw(im)
    likes = int(lerp(212, 1480, ease(t / dur)))
    star_y = 1470
    d.text((150, star_y), f"{likes:,} curtidas".replace(",", "."), font=font(FIRA_B, 50), fill=WHITE)
    return put_card(im, C("insta", ["INSTAGRAM", "BOMBANDO"], ("BOMBANDO",)), t)


def search_scene(t, dur, phase):
    im = bg()
    d = ImageDraw.Draw(im)
    q = "Sua Empresa"
    if phase == 0:
        n = int(len(q) * ease(t / 1.0))
        search_bar(d, 640, q[:n], cursor=int(t * 3) % 2 == 0)
        k1 = ease((t - 1.2) / 0.35)
        k2 = ease((t - 1.5) / 0.35)
        dim, hl, tp = 0, 0, 0
    else:
        search_bar(d, 640, q, cursor=False)
        k1 = k2 = 1
        dim = ease((t - 1.0) / 0.5)
        hl = ease((t - 0.6) / 0.3)
        tp = (t - 0.5) / 0.6 if 0.5 < t < 1.1 else 0
    if k1 > 0:
        result_row(d, int(820 + (1 - k1) * 60), "Sua Empresa", False, dim=dim * 0.8)
    if k2 > 0:
        result_row(d, int(1035 + (1 - k2) * 60), "Concorrente", True, highlight=hl)
    if phase == 1:
        im = tap(im, 845, 1130, tp)
        card = C("conc", ["E ACHA O", "CONCORRENTE"], ("CONCORRENTE",))
    else:
        card = C("pesq", ["CLIENTE PESQUISA", "SEU NOME"], ("SEU", "NOME"))
    return put_card(im, card, t)


def s_isso(t, dur):
    im = Image.new("RGB", (W, H), (4, 5, 10))
    d = ImageDraw.Draw(im)
    f = font(ANTON, 200)
    j = 8 if int(t * 20) % 3 == 0 else 3
    d.text((540 - j, 860), "E É ISSO.", font=f, fill=CYAN, anchor="mm")
    d.text((540 + j, 860), "E É ISSO.", font=f, fill=PINK, anchor="mm")
    d.text((540, 860), "E É ISSO.", font=f, fill=WHITE, anchor="mm")
    return im


def s_end(t, dur):
    im = bg()
    d = ImageDraw.Draw(im)
    d.text((540, 470), "COMENTA", font=font(ANTON, 150), fill=WHITE, anchor="mm")
    f = font(ANTON, 300)
    o = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(o)
    od.text((540, 750), "SITE", font=f, fill=ACCENT + (255,), anchor="mm")
    o = o.filter(ImageFilter.GaussianBlur(22))
    b = im.convert("RGBA"); b.alpha_composite(o); im = b.convert("RGB")
    d = ImageDraw.Draw(im)
    j = 6 if int(t * 12) % 4 == 0 else 0
    d.text((540 - j, 750), "SITE", font=f, fill=PINK, anchor="mm")      # sombra deslocada, como na logo
    d.text((540, 750), "SITE", font=f, fill=ACCENT, anchor="mm")
    k2 = ease((t - 1.15) / 0.3)
    if k2 > 0:
        d.text((540, 990), "que eu te mostro como fica", font=font(FIRA_SB, 52), fill=WHITE, anchor="mm")
        d.text((540, 1058), "o site da sua empresa", font=font(FIRA_SB, 52), fill=WHITE, anchor="mm")
    k4 = ease((t - 1.45) / 0.3)
    if k4 > 0:
        badge(im, 540, 1170, k4)
        d = ImageDraw.Draw(im)
    k3 = ease((t - 1.8) / 0.4)
    if k3 > 0:
        d.rounded_rectangle((250, 1290, 830, 1410), 60, outline=CYAN, width=4)
        d.text((540, 1325), "@wesleybarones", font=font(FIRA_B, 50), fill=WHITE, anchor="mm")
        d.text((540, 1378), "BARONES LABS", font=font(FIRA_SB, 30), fill=CYAN, anchor="mm")
    return im


def badge(im, cx, cy, k=1.0):
    """Selo "GARANTIA DE 7 DIAS" em amarelo (o ponto amarelo da logo)."""
    f = font(FIRA_B, 44)
    txt = "GARANTIA DE 7 DIAS"
    w = f.getlength(txt) + 120
    s = 0.85 + 0.15 * k
    o = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(o)
    x0, y0 = cx - w / 2, cy - 40
    d.rounded_rectangle((x0, y0, x0 + w, y0 + 80), 40, fill=(8, 10, 20, 230), outline=YELLOW + (255,), width=4)
    # escudo com check
    sx, sy = x0 + 48, cy
    d.polygon([(sx - 18, sy - 22), (sx + 18, sy - 22), (sx + 18, sy + 2), (sx, sy + 24), (sx - 18, sy + 2)], fill=YELLOW + (255,))
    d.line([(sx - 9, sy - 1), (sx - 2, sy + 7), (sx + 10, sy - 9)], fill=BG + (255,), width=5)
    d.text((x0 + 82, cy + 1), txt, font=f, fill=YELLOW + (255,), anchor="lm")
    if s < 1:
        o = o.resize((int(W * s), int(H * s)), Image.LANCZOS)
        big = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        big.alpha_composite(o, (int(cx - cx * s), int(cy - cy * s)))
        o = big
    o.putalpha(o.getchannel("A").point(lambda v: int(v * k)))
    b = im.convert("RGBA"); b.alpha_composite(o)
    im.paste(b.convert("RGB"))


# ---------------------------------------------------------------- cenas com gravação de tela
def site_frames(src, start, src_len, out_dur):
    """Lê a gravação, acelera para caber em out_dur e devolve quadros 1080x1920."""
    speed = src_len / out_dur
    vf = (f"setpts=(PTS-STARTPTS)/{speed:.4f},fps={FPS},"
          f"crop=1320:2347:0:150,scale={W}:{H}:flags=lanczos,format=rgb24")
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), "-t", f"{src_len + 0.5}", "-i", src,
           "-vf", vf, "-frames:v", str(int(round(out_dur * FPS))), "-f", "rawvideo", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = W * H * 3
    last = None
    for _ in range(int(round(out_dur * FPS))):
        buf = p.stdout.read(n)
        if len(buf) < n:
            yield last
            continue
        last = Image.frombytes("RGB", (W, H), buf)
        yield last
    p.stdout.close()
    p.wait()


SHADE = None


def shade(frame):
    """Escurece o topo para o cartão aparecer sobre o site."""
    global SHADE
    if SHADE is None:
        SHADE = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(SHADE)
        for y in range(0, 760):
            a = int(200 * (1 - y / 760) ** 1.4)
            d.line((0, y, W, y), fill=(6, 8, 16, a))
    b = frame.convert("RGBA")
    b.alpha_composite(SHADE)
    return b.convert("RGB")


# ---------------------------------------------------------------- legendas da fala
def _subs():
    # (início do clipe no vídeo, início do clipe na gravação, [(início do trecho na gravação, texto)], fim)
    clips = [
        (0.00, 0.75, [(0.83, "Sem site, ninguém te acha no Google.")], 2.40),
        (2.48, 7.57, [(7.67, "Cinco estrelas lá.")], 3.90),
        (4.02, 10.21, [(10.31, "Instagram bombando,"), (11.96, "cliente comentando,"),
                       (13.45, "tá tudo certo, né?")], 8.40),
        (8.47, 27.52, [(27.62, "Aí a pessoa pesquisa"), (28.95, "o nome da sua empresa no Google")], 11.40),
        (11.45, 30.45, [(30.55, "e cai direto no concorrente"), (31.75, "que tem site.")], 13.70),
        (14.63, 35.05, [(35.15, "Uma página resolve.")], 16.25),
        (16.33, 36.97, [(37.07, "Suas avaliações,"), (38.31, "suas fotos e o WhatsApp"), (39.55, "num botão,")], 20.15),
        (20.24, 41.26, [(41.36, "no ar em 48 horas,"), (43.29, "você só me manda as fotos.")], 24.00),
    ]
    out = []
    for c_out, c_src, parts, end in clips:
        times = [c_out + (ts - c_src) for ts, _ in parts] + [end]
        for i, (_, txt) in enumerate(parts):
            out.append((times[i] - 0.05, times[i + 1], txt))
    return out


SUBS = _subs()
SUB_Y = 1300   # base da legenda acima da área da legenda do Instagram (y <= 1440)


def put_sub(frame, gt):
    txt = next((t for a, b, t in SUBS if a <= gt < b), None)
    if not txt:
        return frame
    f = font(FIRA_B, 54)
    w = f.getlength(txt)
    if w > 760:
        f = font(FIRA_B, int(54 * 760 / w)); w = f.getlength(txt)
    cx = 460
    x0, y0 = cx - w / 2 - 28, SUB_Y
    o = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(o)
    d.rounded_rectangle((x0, y0, x0 + w + 56, y0 + 92), 22, fill=(6, 8, 16, 215))
    d.text((cx, y0 + 46), txt, font=f, fill=WHITE + (255,), anchor="mm")
    b = frame.convert("RGBA"); b.alpha_composite(o)
    return b.convert("RGB")


# ---------------------------------------------------------------- roteiro de cenas
# (nome, duração, tipo, parâmetros) — tempos do beats.py a 165 palavras/min
SCENES = [
    ("01_gancho", 2.48, "hook", None),
    ("02_estrelas", 1.54, "draw", s_stars),
    ("03_insta", 4.45, "draw", s_insta),
    ("04_pesquisa", 2.98, "draw", lambda t, d: search_scene(t, d, 0)),
    ("05_concorrente", 2.33, "draw", lambda t, d: search_scene(t, d, 1)),
    ("06_isso", 0.85, "draw", s_isso),
    ("07_resolve", 1.70, "site", ("laryssa", 0.0, 1.6, ("resolve", ["UMA PÁGINA", "RESOLVE"], ("RESOLVE",)))),
    ("08_laryssa", 3.91, "site", ("laryssa", 31.0, 10.0, ("aval", ["AVALIAÇÕES, FOTOS", "E WHATSAPP"], ("WHATSAPP",)))),
    ("09a_lizano", 1.91, "site", ("lizano", 8.5, 8.0, ("48h", ["NO AR", "EM 48H"], ("48H",)))),
    ("09b_papel", 1.91, "site", ("papel", 9.5, 8.0, ("48h", ["NO AR", "EM 48H"], ("48H",)), False)),
    ("10_fim", 4.05, "draw", s_end),
]


def frames_of(scene, t0=0.0, subs=True):
    name, dur, kind, arg = scene
    n = int(round(dur * FPS))
    for i, fr in enumerate(_frames_of(scene)):
        yield put_sub(fr, t0 + i / FPS) if subs and name not in ("06_isso", "10_fim") else fr


def _frames_of(scene):
    name, dur, kind, arg = scene
    n = int(round(dur * FPS))
    if kind == "hook":
        cut = 1.5
        nd = int(round(cut * FPS))
        for i in range(nd):
            yield s_hook(i / FPS, dur)
        card = C("hook", ["SEM SITE,", "NINGUÉM TE ACHA"], ("ACHA",))
        for fr in site_frames(SRC["lizano"], 8.5, 1.3, dur - nd / FPS):
            yield put_card(shade(fr), card, 1.0, pop=False)
        return
    if kind == "draw":
        for i in range(n):
            yield arg(i / FPS, dur)
    else:
        src, start, src_len, cardspec = arg[:4]
        pop = arg[4] if len(arg) > 4 else True
        card = C(cardspec[0], cardspec[1], cardspec[2])
        for i, fr in enumerate(site_frames(SRC[src], start, src_len, dur)):
            yield put_card(shade(fr), card, i / FPS, pop=pop)


def render_scene(scene, outdir):
    name, dur = scene[0], scene[1]
    tmp = os.path.join(outdir, f"{name}.tmp.mp4")
    out = os.path.join(outdir, f"{name}.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
           "-pix_fmt", "yuv420p", "-r", str(FPS), tmp]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fr in frames_of(scene, START[name]):
        p.stdin.write(fr.tobytes())
    p.stdin.close()
    if p.wait() == 0:
        os.replace(tmp, out)
        print("ok", name, flush=True)
    else:
        print("FALHOU", name, flush=True)


START = {}
_t = 0.0
for _sc in SCENES:
    START[_sc[0]] = _t
    _t += _sc[1]


def main():
    mode, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    only = sys.argv[3:] if len(sys.argv) > 3 else None
    if mode == "frames":
        picks = {"01_gancho": [0.0, 1.0, 2.0], "02_estrelas": [0.9], "03_insta": [1.0, 2.5], "04_pesquisa": [2.5],
                 "05_concorrente": [1.0, 2.0], "06_isso": [0.5], "07_resolve": [0.6], "08_laryssa": [0.5, 2.5],
                 "09a_lizano": [1.0], "09b_papel": [1.0], "10_fim": [3.5]}
        for sc in SCENES:
            if only and sc[0] not in only:
                continue
            frs = list(frames_of(sc, START[sc[0]]))
            for ts in picks[sc[0]]:
                fr = frs[min(len(frs) - 1, int(ts * FPS))]
                fr.convert("RGB").save(os.path.join(outdir, f"{sc[0]}_{ts}.jpg"), quality=85)
            print("ok", sc[0], flush=True)
    else:
        for sc in SCENES:
            if only and sc[0] not in only:
                continue
            render_scene(sc, outdir)


if __name__ == "__main__":
    main()
