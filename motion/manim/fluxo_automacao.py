"""Teste Manim — BaronesLabs, vertical 1080x1920 @30fps.

Ideia: as ferramentas soltas que o dono de negócio usa (planilha, WhatsApp,
e-mail, retrabalho) se embaralham em linhas cruzadas e depois convergem num
único hexágono (o mesmo formato da logo): "um fluxo automático".

Render:  manim -qh --fps 30 -r 1080,1920 fluxo_automacao.py FluxoAutomacao
"""
from manim import *

BG = "#0B0C11"
CYAN = "#00F0FF"
WHITE_ = "#F4FBFF"
MUTED = "#6C7487"
FONT = "Inter Display"

config.background_color = BG
config.frame_height = 16
config.frame_width = 9


def label(txt, size, color=WHITE_, weight=BOLD):
    return Text(txt, font=FONT, font_size=size, color=color, weight=weight)


def fit(m, max_w=7.6):
    """Mantém tudo dentro da margem lateral segura (frame tem 9 de largura)."""
    if m.width > max_w:
        m.scale_to_fit_width(max_w)
    return m


class FluxoAutomacao(Scene):
    def construct(self):
        # 1. Pergunta (texto grande, dentro da zona segura)
        q1 = label("Quantas ferramentas", 92)
        q2 = label("pra fechar uma venda?", 92, CYAN)
        title = fit(VGroup(q1, q2).arrange(DOWN, buff=0.25)).move_to(UP * 5.2)
        self.play(FadeIn(q1, shift=DOWN * 0.3), run_time=0.5)
        self.play(FadeIn(q2, shift=DOWN * 0.3), run_time=0.5)

        # 2. Ferramentas soltas + emaranhado de conexões
        names = ["Planilha", "WhatsApp", "E-mail", "Retrabalho"]
        spots = [UL * 2.3 + UP * 0.6, UR * 2.3 + UP * 0.6, DL * 2.3 + DOWN * 0.4, DR * 2.3 + DOWN * 0.4]
        nodes = VGroup()
        for n, p in zip(names, spots):
            c = Circle(radius=1.05, color=MUTED, stroke_width=6).set_fill(BG, 1)
            t = label(n, 46, WHITE_, weight=SEMIBOLD)
            if t.width > 1.85:
                t.scale_to_fit_width(1.85)
            nodes.add(VGroup(c, t).move_to(p))
        links = VGroup()
        for i in range(4):
            for j in range(i + 1, 4):
                a, b = nodes[i].get_center(), nodes[j].get_center()
                links.add(ArcBetweenPoints(a, b, angle=PI / 2.2 * (1 if (i + j) % 2 else -1), color=MUTED, stroke_width=4, stroke_opacity=0.7))
        self.play(LaggedStart(*[GrowFromCenter(n) for n in nodes], lag_ratio=0.15), run_time=0.9)
        self.add(links); self.bring_to_front(nodes)
        self.play(Create(links, lag_ratio=0.1), run_time=0.9)
        self.play(*[n.animate.shift(RIGHT * 0.15 * (-1) ** k) for k, n in enumerate(nodes)], rate_func=wiggle, run_time=0.6)

        # 3. Convergem para um hexágono (forma da marca)
        hexa = RegularPolygon(6, color=CYAN, stroke_width=10).scale(2.6).rotate(PI / 6).move_to(DOWN * 0.2)
        glow = hexa.copy().set_stroke(CYAN, width=34, opacity=0.18)
        center_txt = fit(VGroup(label("1 fluxo", 84, WHITE_), label("automático", 70, CYAN)).arrange(DOWN, buff=0.15), 3.6).move_to(hexa)
        self.play(
            FadeOut(links, run_time=0.4),
            *[n.animate.scale(0.15).move_to(hexa.get_vertices()[k * 2 % 6]).set_opacity(0) for k, n in enumerate(nodes)],
            Create(hexa), FadeIn(glow),
            run_time=1.1,
        )
        new_title = fit(VGroup(label("Tudo conectado.", 96), label("Sem retrabalho.", 96, CYAN)).arrange(DOWN, buff=0.25)).move_to(title)
        self.play(Write(center_txt), Transform(title, new_title), run_time=0.9)
        self.play(Rotate(VGroup(hexa, glow), angle=PI / 3), run_time=0.7, rate_func=smooth)

        # 4. Logo real + CTA
        logo = ImageMobject("assets/logo-on-bg.png").scale_to_fit_width(7.8).move_to(UP * 0.4)
        self.play(FadeOut(VGroup(hexa, glow, center_txt), scale=0.6), FadeOut(title, shift=UP * 0.4), run_time=0.5)
        # (Manim 0.19 + Pillow novo quebra ao animar opacidade de imagem: revelamos por uma "cortina" da cor do fundo)
        cover = Rectangle(width=9, height=logo.height + 0.4, stroke_width=0).set_fill(BG, 1).move_to(logo)
        self.add(logo, cover)
        self.play(FadeOut(cover), run_time=0.6)
        cta_txt = label("Me chama no direct", 62)
        cta_box = RoundedRectangle(corner_radius=0.55, width=cta_txt.width + 1.2, height=1.25, color=CYAN, stroke_width=6)
        cta = fit(VGroup(cta_box, cta_txt)).move_to(DOWN * 3.4)
        self.play(Create(cta_box), FadeIn(cta_txt, shift=UP * 0.2), run_time=0.6)
        self.wait(1.6)
