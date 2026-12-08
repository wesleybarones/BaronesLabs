#!/usr/bin/env python3
"""Telas de story (1080x1920) só de texto, no visual da marca.

Cada tela deixa um espaço vazio (o miolo de baixo) onde entra a figurinha (enquete, caixa de
perguntas ou link), que se coloca no próprio Instagram. Texto só entre
y=250 e y=1600 (em cima fica o perfil, embaixo a barra de resposta).

Uso: python3 scripts/stories.py post/stories
"""
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from reel_build import ACCENT, ANTON, FIRA_SB, PINK, WHITE, YELLOW, badge, bg, font  # noqa: E402

LOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "barones-labs-logo-transparente.png")


def title(d, y, lines, accent=(), size=150):
    f = font(ANTON, size)
    for i, line in enumerate(lines):
        words = line.split(" ")
        w = f.getlength(line)
        x = 540 - w / 2
        yy = y + i * int(size * 1.12)
        for wd in words:
            col = ACCENT if wd.strip(".,?") in accent else WHITE
            if col == ACCENT:
                d.text((x - 5, yy), wd, font=f, fill=PINK, anchor="lm")
            d.text((x, yy), wd, font=f, fill=col, anchor="lm")
            x += f.getlength(wd + " ")


def sub(d, y, lines, size=50, fill=WHITE):
    for i, line in enumerate(lines):
        d.text((540, y + i * int(size * 1.35)), line, font=font(FIRA_SB, size), fill=fill, anchor="mm")


def logo(im, y=1540, h=64):
    lg = Image.open(LOGO).convert("RGBA")
    lg = lg.crop(lg.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
    lg = lg.resize((int(lg.width * h / lg.height), h), Image.LANCZOS)
    b = im.convert("RGBA")
    b.alpha_composite(lg, (540 - lg.width // 2, y))
    im.paste(b.convert("RGB"))


def dia1_enquete():
    im = bg(); d = ImageDraw.Draw(im)
    title(d, 470, ["A SUA EMPRESA", "TEM SITE?"], ("SITE",))
    sub(d, 830, ["Responde aqui embaixo.", "É rapidinho."])
    logo(im)
    return im


def dia2_perguntas():
    im = bg(); d = ImageDraw.Draw(im)
    title(d, 440, ["O QUE TE IMPEDE", "DE TER UM SITE", "HOJE?"], ("SITE",), size=130)
    sub(d, 890, ["Pode falar a verdade.", "Amanhã eu respondo aqui."])
    logo(im)
    return im


def dia3_oferta():
    im = bg(); d = ImageDraw.Draw(im)
    title(d, 420, ["SEU SITE NO AR", "EM 48 HORAS"], ("48",), size=140)
    sub(d, 750, ["Suas avaliações, suas fotos", "e o WhatsApp num botão.", "Você só me manda as fotos."], size=46)
    badge(im, 540, 1010)
    d = ImageDraw.Draw(im)
    logo(im)
    return im


def main(out):
    os.makedirs(out, exist_ok=True)
    for name, fn in (("dia1_4_enquete", dia1_enquete), ("dia2_4_caixa_de_perguntas", dia2_perguntas),
                     ("dia3_4_link_whatsapp", dia3_oferta)):
        p = os.path.join(out, name + ".png")
        fn().save(p)
        print("ok", p)


if __name__ == "__main__":
    main(sys.argv[1])
