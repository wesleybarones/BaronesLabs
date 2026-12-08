#!/usr/bin/env python3
"""Capa do Reels (1080x1920), no mesmo visual do vídeo.

No perfil, o Instagram mostra a capa cortada em 3:4 (o miolo de 1080x1440, de
y=240 a y=1680). Tudo o que importa fica dentro dessa faixa.

Uso: python3 scripts/capa.py post/capa.png
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from reel_build import (ANTON, BG, CYAN, FIRA_B, FIRA_SB, PINK, WHITE, bg, font,  # noqa: E402
                        result_row, search_bar)

W, H = 1080, 1920


def glow_text(im, xy, text, f, color, blur=24, anchor="mm"):
    o = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(o).text(xy, text, font=f, fill=color + (255,), anchor=anchor)
    o = o.filter(ImageFilter.GaussianBlur(blur))
    b = im.convert("RGBA")
    b.alpha_composite(o)
    b.alpha_composite(o)
    return b.convert("RGB")


def main(out):
    im = bg()
    d = ImageDraw.Draw(im)

    # título: 4 palavras, legível em miniatura
    big = font(ANTON, 200)
    d.text((540, 420), "SEM SITE,", font=big, fill=WHITE, anchor="mm")
    d.text((540, 640), "NINGUÉM", font=big, fill=WHITE, anchor="mm")
    x0 = 540 - big.getlength("TE ACHA") / 2
    d.text((x0, 860), "TE ", font=big, fill=WHITE, anchor="lm")
    xa = x0 + big.getlength("TE ")
    im = glow_text(im, (xa, 860), "ACHA", big, PINK, anchor="lm")
    d = ImageDraw.Draw(im)
    d.text((xa, 860), "ACHA", font=big, fill=PINK, anchor="lm")

    # a cena da pesquisa: sua empresa apagada, o concorrente com site
    search_bar(d, 1030, "Sua Empresa", cursor=False)
    result_row(d, 1185, "Sua Empresa", False, dim=0.75)
    result_row(d, 1395, "Concorrente", True, highlight=1.0)

    # assinatura discreta
    d.text((540, 1630), "@wesleybarones  ·  BARONES LABS", font=font(FIRA_SB, 34), fill=CYAN, anchor="mm")

    im.save(out, quality=95)
    print("ok", out)


if __name__ == "__main__":
    main(sys.argv[1])
