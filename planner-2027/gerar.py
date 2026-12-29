"""Gera planner-2027.html (depois: node exportar.js para o PDF). Medidas em mm."""
import base64, calendar, datetime as dt, math, pathlib, random, sys
AQUI = pathlib.Path(__file__).parent
ANO = 2027
COM_SEMANAS = True                    # False: uma única página de semana, sem data
NOTAS = 4                             # páginas pontilhadas no fim
FUNDO_BRANCO = "--branco" in sys.argv # gasta menos tinta na impressora
CREME, PAPEL, MUSGO, MUSGO2, SALVIA, TERRA, OURO = "#F6F0E1", "#FCF8EE", "#4A5530", "#343D21", "#7F8A58", "#AE5637", "#C6A560"
if FUNDO_BRANCO: CREME = PAPEL = "#FFFFFF"
MESES = "Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro".split()
DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"]

# ---------- datas ----------
def pascoa(a):
    b, c = divmod(a, 100); g = a % 19
    d = (19*g + b - b//4 - (b - (b+8)//25 + 1)//3 + 15) % 30
    e = (32 + 2*(b % 4) + 2*(c//4) - d - c % 4) % 7
    f = (g + 11*d + 22*e)//451
    m, r = divmod(d + e - 7*f + 114, 31)
    return dt.date(a, m, r+1)
P = pascoa(ANO); D = lambda m, d: dt.date(ANO, m, d); mais = lambda n: P + dt.timedelta(n)
domingo2 = lambda m: D(m, 1) + dt.timedelta((6 - D(m, 1).weekday()) % 7 + 7)
FERIADOS = {D(1,1): "Ano-Novo", D(4,21): "Tiradentes", D(5,1): "Dia do Trabalho", D(9,7): "Independência",
  D(10,12): "N. Sra. Aparecida", D(11,2): "Finados", D(11,15): "República", D(11,20): "Consciência Negra", D(12,25): "Natal"}
RELIGIOSO = {mais(-2): "Sexta-feira Santa"}   # feriado por lei do município
FACULT = {mais(-47): "Carnaval, facultativo", mais(60): "Corpus Christi, facultativo"}
COMERCIO = {P: "Páscoa", domingo2(5): "Dia das Mães", D(6,12): "Dia dos Namorados", domingo2(8): "Dia dos Pais",
  D(11,1) + dt.timedelta((3 - D(11,1).weekday()) % 7 + 22): "Black Friday"}   # não são feriado
NOMES = {**FERIADOS, **RELIGIOSO, **FACULT, **COMERCIO}
def tipo(d): return next((k for k, g in (("fer", FERIADOS), ("rel", RELIGIOSO), ("fac", FACULT), ("com", COMERCIO)) if d in g), "")
cal = calendar.Calendar(firstweekday=0)
# segundas-feiras de todas as semanas que tocam o ano; cada uma pertence ao mês da sua segunda
_seg = D(1,1) - dt.timedelta(D(1,1).weekday())
SEMANAS = [d for d in (_seg + dt.timedelta(7*i) for i in range(54)) if d.year <= ANO]
mes_da = lambda seg: 1 if seg.year < ANO else seg.month
id_sem = lambda d: f"semana-{(d - _seg).days//7 + 1}" if COM_SEMANAS else "semana"

# ---------- botânica ----------
R = random.Random(27)
def pt(x, y, a, u, v):
    c, s = math.cos(a), math.sin(a); return x + u*c - v*s, y + u*s + v*c
def linha(ps): return "M" + "L".join(f"{x:.2f},{y:.2f}" for x, y in ps)
def folha(x, y, ang, L, W, tom=0, halo=0.5):
    a = math.radians(ang); b = R.uniform(-.13, .13)*L
    cl, es = [("#8A9562", "#6B7648"), ("#76824F", "#5B673B"), ("#9BA474", "#7B8656")][tom % 3]
    def borda(t, s, k=1):
        u = 3*(1-t)**2*t*.2*L + 3*(1-t)*t*t*.58*L + t**3*L
        v = s*k*(3*(1-t)**2*t*W + 3*(1-t)*t*t*.72*W)
        return pt(x, y, a, u, v + b*(u/L)**2)
    meio = lambda u: pt(x, y, a, u, b*(u/L)**2)
    ts = [i/22 for i in range(23)]; mid = [meio(L*t) for t in ts]
    cima, baixo = [borda(t, -1) for t in ts], [borda(t, 1) for t in ts]
    o = f'<path d="{linha(cima+baixo[::-1])}Z" fill="{cl}" stroke="{CREME}" stroke-width="{halo*2}" stroke-linejoin="round"/>'
    o += f'<path d="{linha(cima+baixo[::-1])}Z" fill="{cl}"/><path d="{linha(mid+baixo[::-1])}Z" fill="{es}"/>'
    v = ""
    for i in range(1, 8):
        t = .12 + i*.1; u0 = L*(t*.95-.06)
        for s in (-1, 1): v += linha([meio(u0), borda(t+.05, s, .9)])
    o += f'<path d="{v}" fill="none" stroke="{CREME}" stroke-opacity=".38" stroke-width="{L*.006:.2f}"/>'
    return o + f'<path d="{linha(mid[:-1])}" fill="none" stroke="{CREME}" stroke-opacity=".8" stroke-width="{L*.012:.2f}"/>'
def cabo(x, y, x2, y2, w):
    return f'<path d="M{x:.2f},{y:.2f}Q{(x*.25+x2*.75):.2f},{(y*.8+y2*.2):.2f} {x2:.2f},{y2:.2f}" fill="none" stroke="#6E6A3C" stroke-width="{w:.2f}" stroke-linecap="round"/>'
def fruto(x, y, dx, dy, r, halo=.5):
    X, Y = x+dx, y+dy; h = r*.86; o = cabo(x, y, X, Y-h*.8, r*.09)
    for u in (-.45, -.15, .15, .45):   # cálice
        o += f'<path d="M{X+u*r*.5-r*.13:.2f},{Y+h*.8:.2f}L{X+u*r*1.05:.2f},{Y+h*1.42:.2f}L{X+u*r*.5+r*.13:.2f},{Y+h*.8:.2f}Z" fill="{MUSGO}"/>'
    gomos = [(-.66,.34,.74,"#8F412A"),(.66,.34,.74,"#86391F"),(-.38,.4,.92,"#A84F32"),(.38,.4,.92,"#9C472C"),(0,.36,1,"#C06A48")]
    for hal in (1, 0):
        for c, rx, ry, cor in gomos:
            e = f'stroke="{CREME}" stroke-width="{halo*2}"' if hal else ""
            o += f'<ellipse cx="{X+c*r:.2f}" cy="{Y:.2f}" rx="{rx*r:.2f}" ry="{ry*h:.2f}" fill="{cor}" {e}/>'
    o += f'<path d="M{X-r*.13:.2f},{Y-h*.62:.2f}q{-r*.16:.2f},{h*.4:.2f} 0,{h*.8:.2f}" stroke="#E9B79C" stroke-width="{r*.09:.2f}" stroke-linecap="round" fill="none" opacity=".8"/>'
    return o
def flor(x, y, dx, dy, r):
    X, Y = x+dx, y+dy; o = cabo(x, y, X, Y, r*.07); g = R.uniform(0, 90)
    for i in range(4):
        o += (f'<g transform="translate({X:.2f} {Y:.2f}) rotate({g+90*i:.1f}) scale({r:.2f})"><path d="M0,0C.2,-.5 .75,-.62 .98,-.2C1.04,-.05 1.04,.05 .98,.2C.75,.62 .2,.5 0,0Z" fill="#FFFDF6" stroke="#CDBE93" stroke-width=".035"/>'
              '<path d="M.15,0L.8,0M.2,-.07Q.5,-.2 .78,-.2M.2,.07Q.5,.2 .78,.2" fill="none" stroke="#DCCFA8" stroke-width=".022"/></g>')
    for i in range(30):
        a = math.radians(i*12 + R.uniform(-5, 5)); q = r*R.uniform(.38, .72)
        u, v = X+q*math.cos(a), Y+q*math.sin(a)
        o += f'<path d="M{X:.2f},{Y:.2f}L{u:.2f},{v:.2f}" stroke="{OURO}" stroke-width="{r*.025:.2f}"/><circle cx="{u:.2f}" cy="{v:.2f}" r="{r*.05:.2f}" fill="#B38C3E"/>'
    return o + f'<circle cx="{X:.2f}" cy="{Y:.2f}" r="{r*.11:.2f}" fill="{SALVIA}"/>'
def ramo(p, nos, Lmax, esp, frutos=(), flores=(), halo=.5, fim=True):
    def B(t): return tuple((1-t)**3*p[0][k]+3*(1-t)**2*t*p[1][k]+3*(1-t)*t*t*p[2][k]+t**3*p[3][k] for k in (0, 1))
    def ang(t): a, b = B(max(0, t-.01)), B(min(1, t+.01)); return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))
    o = ""; N = 40
    for i in range(N):
        a, b = B(i/N), B((i+1)/N)
        o += f'<path d="M{a[0]:.2f},{a[1]:.2f}L{b[0]:.2f},{b[1]:.2f}" stroke="#6E6A3C" stroke-width="{esp*(1-.7*i/N):.2f}" stroke-linecap="round"/>'
    for j, t in enumerate(nos):
        x, y = B(t); L = Lmax*(1-.42*t)
        for s in (-1, 1):
            l = L*R.uniform(.85, 1.08); o += folha(x, y, ang(t)+s*R.uniform(42, 62), l, l*.3, j+(s > 0), halo)
    if fim: x, y = B(1); o += folha(x, y, ang(1), Lmax*.62, Lmax*.18, 2, halo)
    for t, dx, dy, r in frutos: o += fruto(*B(t), dx, dy, r, halo)
    for t, dx, dy, r in flores: o += flor(*B(t), dx, dy, r)
    return o
def raminho(tipo):
    """Raminho pendente no canto superior da página."""
    f = [(.4, 1, 13, 2.7), (.78, 0, 10, 2.3)] if tipo == "fruto" else []
    w = [(.42, 0, 12, 3.4), (.8, 1, 9, 2.8)] if tipo == "flor" else []
    return f'<svg class="raminho" viewBox="0 0 48 36" aria-hidden="true">{ramo([(50,-3),(38,3),(28,3),(14,13)], [.25,.5,.76], 13, .7, f, w, .25)}</svg>'

# ---------- peças ----------
ABAS = [("capa","Capa"),("ano","Ano"),("metas","Metas"),("janeiro","Meses"),("semana","Semana"),("gastos","Gastos"),("habitos","Hábitos"),("notas","Notas")]
IDS = [m.lower().replace("ç", "c") for m in MESES]
TIPOS = ("fruto", "folha", "flor")
def destino(aba, m):
    if aba == "semana": return id_sem(next(d for d in SEMANAS if mes_da(d) == m))
    return _destino(aba, m)
def _destino(aba, m):   # as abas mensais levam ao mesmo mês em que a pessoa está
    return IDS[m-1] if aba == "janeiro" else f"{aba}-{IDS[m-1]}" if aba in ("gastos", "habitos") else aba
def atalhos(aba, m):
    return '<div class="atalhos">' + "".join(f'<a href="#{destino(aba, i)}"{" class=aqui" if i == m else ""}>{n[:3]}</a>' for i, n in enumerate(MESES, 1)) + "</div>"
def pagina(id, titulo, corpo, campo="", tipo="folha", aba=None, m=1):
    aba = aba or id
    abas = "".join(f'<a href="#{destino(i, m)}"{" class=ativa" if i == aba else ""}><span>{n}</span></a>' for i, n in ABAS)
    return f'<section class="pg{" mensal" if "atalhos" in campo and aba != "janeiro" else ""}" id="{id}">{raminho(tipo)}<header><h1>{titulo}</h1>{campo}</header><div class="corpo {aba}">{corpo}</div><nav aria-label="Seções">{abas}</nav></section>'
def campo(rot, larg): return f'<span class="campo">{rot}<i style="width:{larg}mm"></i></span>'
def linhas(n, cx=False): return f'<ul class="linhas{" cx" if cx else ""}">' + "<li></li>"*n + "</ul>"

def capa():
    fundo = ramo([(-6,34),(30,22),(70,30),(112,8)], [.12,.32,.52,.72,.9], 34, 1.6)
    fundo += ramo([(216,268),(196,240),(186,200),(196,160)], [.15,.38,.6,.82], 32, 1.6)
    frente = ramo([(216,112),(160,106),(100,146),(22,121)], [.1,.25,.4,.55,.7,.86], 34, 2,
        frutos=[(.2,5,27,6.6),(.36,-3,34,8.4),(.66,-4,30,7.8),(.92,-6,22,6.2)], flores=[(.17,-4,-17,9),(.5,8,-19,10.5),(.76,-7,-17,8.5)])
    return f'''<section class="pg capa" id="capa"><h1 class="oculto">Planner 2027</h1><svg viewBox="0 0 210 297" aria-hidden="true">{fundo}
<g class="num" text-anchor="middle"><text x="105" y="116">20</text><text x="105" y="238">27</text></g>{frente}
<text x="20" y="264" class="cp1">Planner do ano</text><text x="20" y="279" class="cp2">Este planner é de</text>
<path d="M52,279.6H190" stroke="{OURO}" stroke-width=".35"/><text x="190" y="264" text-anchor="end" class="cp3">Pitangueira, Eugenia uniflora</text></svg></section>'''

def ano():
    o = '<div class="meses">'
    for m in range(1, 13):
        o += f'<div class="mes"><h2><a href="#{IDS[m-1]}">{MESES[m-1]}</a></h2><table><tr>' + "".join(f"<th>{d}</th>" for d in "STQQSSD") + "</tr>"
        for sem in cal.monthdatescalendar(ANO, m):
            o += "<tr>"
            for d in sem:
                c = tipo(d) or ("fds" if d.weekday() > 4 else "")
                o += f'<td class="{c}"><b>{d.day}</b></td>' if d.month == m else "<td></td>"
            o += "</tr>"
        o += "</table></div>"
    def grupo(t, g): return f"<div><h3>{t}</h3><ol>" + "".join(f'<li class="{tipo(d)}"><b>{d.day}/{d.month}</b> {n}</li>' for d, n in sorted(g.items())) + "</ol></div>"
    o += '</div><div class="lista-fer">' + grupo("Feriados nacionais", FERIADOS) + "<div>" + grupo("Feriado por lei do município", RELIGIOSO) + grupo("Ponto facultativo", FACULT) + "</div>" + grupo("Datas do comércio", COMERCIO)
    return pagina("ano", "Visão do ano", o + "</div>")

def metas():
    areas = ["Saúde", "Trabalho", "Dinheiro", "Família e amigos", "Estudos", "Lazer e viagens"]
    o = '<div class="palavra"><h2>Minha palavra para 2027</h2><i></i></div><div class="mapa"><svg viewBox="0 0 176 174" aria-hidden="true">'
    o += f'<path d="M88,-2C85,50 91,110 88,173" fill="none" stroke="#6E6A3C" stroke-width=".9"/>'
    for i, y in enumerate((28, 87, 146)):
        o += f'<path d="M88,{y+6}Q84,{y} 77,{y}M88,{y+6}Q92,{y} 99,{y}" fill="none" stroke="#6E6A3C" stroke-width=".5"/>'
    for y in (13, 50, 71, 109, 130, 166):
        o += folha(88, y, -145, 9, 2.8, 0, .2) + folha(88, y, -35, 9, 2.8, 1, .2)
    o += fruto(88, 53, 0, 8, 2.6, .2) + fruto(88, 112, 0, 8, 2.6, .2) + "</svg>"
    for a in areas:
        o += f'<div class="area"><h2>{a}</h2><p>Minha meta<i></i></p><i></i><p>Por que importa<i></i></p><p>Primeiro passo<i></i></p><p>Prazo<i></i></p></div>'
    o += '</div><h2>O que quero ter feito até o fim de cada trimestre</h2><div class="tri">'
    for t in ("Março", "Junho", "Setembro", "Dezembro"): o += f"<div><h3>{t}</h3>{linhas(5, True)}</div>"
    return pagina("metas", "Mapa de metas do ano", o + "</div>", tipo="flor")

def mes(m):
    semanas = cal.monthdatescalendar(ANO, m); alt = 177.5/len(semanas)   # 4, 5 ou 6 semanas na mesma altura total
    o = '<table class="grade"><tr>' + "".join(f"<th>{d}</th>" for d in DIAS) + "</tr>"
    for sem in semanas:
        o += f'<tr style="height:{alt:.2f}mm">'
        for d in sem:
            nome = NOMES.get(d) if d.month == m else None
            c = [k for k, v in (("fora", d.month != m), ("fds", d.weekday() > 4), (tipo(d), nome)) if v]
            o += f'<td class="{" ".join(c)}"><b><a href="#{id_sem(d)}">{d.day}</a></b>{f"<small>{nome}</small>" if nome else ""}</td>'
        o += "</tr>"
    prox = MESES[m].lower() if m < 12 else f"janeiro de {ANO+1}"
    o += f'</table><div class="tres"><div><h2>Prioridades do mês</h2>{linhas(7, True)}</div><div><h2>Datas para lembrar</h2>{linhas(7)}</div><div><h2>Para {prox}</h2>{linhas(7)}</div></div>'
    return pagina(IDS[m-1], MESES[m-1], o, atalhos("janeiro", m), TIPOS[(m-1) % 3], "janeiro", m)

def semana(seg=None):
    dias = [seg + dt.timedelta(i) for i in range(7)] if seg else [None]*7
    o = f'<div class="foco"><h2>Três prioridades da semana</h2>' + "".join(f"<p><b>{i}</b><i></i></p>" for i in (1, 2, 3)) + '</div><div class="dias">'
    for i, d in enumerate(dias):
        nome = NOMES.get(d)
        o += f'<div class="{"fds" if i > 4 or d in FERIADOS or d in RELIGIOSO else ""}{" com" if d in COMERCIO else ""}"><h2>{DIAS[i]}{f"<small>{nome}</small>" if nome else ""}<i>{d.day if d else ""}</i></h2>{linhas(6, True)}</div>'
    o += f'<div class="prox"><h2>Fica para a próxima</h2>{linhas(6)}</div></div>'
    if not seg: return pagina("semana", "Minha semana", o, campo("De", 20)+campo("a", 20))
    fim, m, k = dias[6], mes_da(seg), SEMANAS.index(seg)
    ab = lambda d: MESES[d.month-1][:3].lower()
    t = f"{seg.day} a {fim.day} de {MESES[fim.month-1].lower()}" if seg.month == fim.month else f"{seg.day} de {ab(seg)}. a {fim.day} de {ab(fim)}."
    nav = '<div class="atalhos sem">'
    if k: nav += f'<a href="#{id_sem(SEMANAS[k-1])}" class="seta" aria-label="Semana anterior">‹</a>'
    nav += "".join(f'<a href="#{id_sem(d)}"{" class=aqui" if d == seg else ""}>{d.day}/{d.month}</a>' for d in SEMANAS if mes_da(d) == m)
    if k < len(SEMANAS)-1: nav += f'<a href="#{id_sem(SEMANAS[k+1])}" class="seta" aria-label="Próxima semana">›</a>'
    return pagina(id_sem(seg), t, o, nav + "</div>", TIPOS[k % 3], "semana", m)

def gastos(m):
    vazio = lambda n, k: ("<tr>" + "<td></td>"*k + "</tr>")*n
    o = '<div class="dois"><div><h2>Entrou</h2><table class="tab"><tr><th>De onde veio</th><th class="v">Valor (R$)</th></tr>' + vazio(4, 2) + '</table>'
    o += '<table class="resumo">' + "".join(f"<tr><td>{r}</td><td></td></tr>" for r in ("Total que entrou", "Contas fixas", "Gastos do dia a dia", "Sobrou")) + "</table></div>"
    o += '<div><h2>Contas fixas</h2><table class="tab"><tr><th>Conta</th><th class="d">Vence</th><th class="v">Valor (R$)</th><th class="p">Paga</th></tr>' + ('<tr><td></td><td></td><td></td><td class="p"><u></u></td></tr>')*9 + "</table></div></div>"
    o += '<h2>Gastos do dia a dia</h2><table class="tab dia"><tr><th class="d">Dia</th><th>O que foi</th><th class="c">Categoria</th><th class="c">Como paguei</th><th class="v">Valor (R$)</th></tr>' + vazio(24, 5)
    return pagina(f"gastos-{IDS[m-1]}", f"Gastos de {MESES[m-1].lower()}", o + '<tr class="tot"><td colspan="4">Total do dia a dia</td><td></td></tr></table>', atalhos("gastos", m), TIPOS[(m+1) % 3], "gastos", m)

def habitos(m):
    H = 7
    o = '<table class="hab"><tr><th class="n">Dia</th>' + "<th><i></i><i></i></th>"*H + '<th class="obs">Como foi o dia</th></tr>'
    n = calendar.monthrange(ANO, m)[1]
    for d in range(1, n+1):
        ds = dt.date(ANO, m, d).weekday(); c = " class=dom" if ds == 6 else ""
        o += f'<tr{c} style="height:{204.6/n:.3f}mm"><td class="n{" fds" if ds > 4 else ""}"><b>{d}</b>{DIAS[ds][:3].lower()}</td>' + "<td><u></u></td>"*H + '<td class="obs"></td></tr>'
    o += '<tr class="tot"><td class="n">Total</td>' + "<td></td>"*H + '<td class="obs"></td></tr></table>'
    return pagina(f"habitos-{IDS[m-1]}", f"Hábitos de {MESES[m-1].lower()}", '<p class="dica">Escreva um hábito em cada coluna e pinte o círculo nos dias em que cumprir.</p>' + o, atalhos("habitos", m), TIPOS[m % 3], "habitos", m)

def notas(i=1):
    c = "".join(f'<circle cx="{.5+5*i}" cy="{.5+5*j}" r=".26"/>' for j in range(48) for i in range(36))
    return pagina("notas" if i == 1 else f"notas-{i}", "Anotações", f'<svg viewBox="0 0 176 236" fill="#A08C58" aria-hidden="true">{c}</svg>', campo("Data", 30), aba="notas")

# ---------- estilo ----------
def fonte(fam, arq, peso, est="normal"):
    b = base64.b64encode((AQUI/"fontes"/arq).read_bytes()).decode()
    return f"@font-face{{font-family:{fam};font-weight:{peso};font-style:{est};src:url(data:font/woff2;base64,{b}) format('woff2')}}"
F = "".join(fonte("Cormorant", f"cormorant-latin-{p}-normal.woff2", p) for p in (500, 600)) + fonte("Cormorant", "cormorant-latin-500-italic.woff2", 500, "italic")
F += "".join(fonte("Figtree", f"figtree-latin-{p}-normal.woff2", p) for p in (400, 500, 600))
CSS = F + f"""
@page{{size:210mm 297mm;margin:0}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#DDD5C0}}
body{{font:400 8.5pt/1.35 Figtree,sans-serif;color:{MUSGO2}}}
.pg{{position:relative;width:210mm;height:297mm;background:{CREME};overflow:hidden;break-after:page;break-inside:avoid}}
.pg:last-child{{break-after:auto}}
@media screen{{.pg{{margin:8mm auto;box-shadow:0 2mm 8mm #4a553033}}}}
h1,h2,h3{{font-family:Cormorant,serif;font-weight:600;font-variant-numeric:lining-nums;color:{MUSGO}}}
h2{{font-size:14pt;line-height:1.1}} h3{{font-size:12.5pt;line-height:1.1}}
a{{color:inherit;text-decoration:none}} i,u{{font-style:normal;text-decoration:none}}
header{{position:absolute;left:16mm;top:15mm;width:150mm;height:16mm;display:flex;align-items:flex-end;gap:5mm}}
header h1{{font-size:35pt;line-height:14mm;letter-spacing:-.01em;margin-right:5mm;white-space:nowrap}}
.campo{{display:flex;align-items:flex-end;gap:2mm;padding-bottom:2.4mm;font-weight:500}} .campo i{{border-bottom:.3mm solid {OURO};height:5mm}}
.corpo{{position:absolute;left:16mm;top:39mm;width:176mm;height:244mm}}
.raminho{{position:absolute;right:0;top:0;width:48mm;height:36mm;overflow:visible}}
nav{{position:absolute;right:0;top:39mm;width:11.5mm;height:244mm;display:flex;flex-direction:column;gap:1mm}}
nav a{{flex:1;background:#E9E0C8;border-radius:2.4mm 0 0 2.4mm;display:flex;align-items:center;justify-content:center;padding-right:1.5mm;font-weight:500;color:{MUSGO}}}
nav a span{{writing-mode:vertical-rl}} nav a.ativa{{background:{MUSGO};color:{PAPEL}}}
table{{border-collapse:collapse;width:100%;table-layout:fixed}} th{{font-weight:500;text-align:left}}
.linhas{{list-style:none}} .linhas li{{height:6.6mm;border-bottom:.2mm solid #CDBB8A;position:relative}}
.cx li::before{{content:"";position:absolute;left:0;bottom:1.3mm;width:3.1mm;height:3.1mm;border:.28mm solid {SALVIA};border-radius:.7mm;background:{PAPEL}}}
.capa svg{{width:210mm;height:297mm;display:block}} .oculto{{position:absolute;font-size:1pt;color:{CREME}}}
.num text{{font:600 163px Cormorant;font-variant-numeric:lining-nums;fill:{MUSGO};letter-spacing:-2px}}
.cp1{{font:600 11.5px Cormorant;fill:{MUSGO}}} .cp2{{font:500 3.6px Figtree;fill:{MUSGO2}}} .cp3{{font:italic 500 4.6px Cormorant;fill:{MUSGO2}}}
.meses{{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,49mm);column-gap:10mm;row-gap:1.5mm}}
.mes h2{{font-size:16pt;border-bottom:.3mm solid {OURO};padding-bottom:.8mm;margin-bottom:.8mm}}
.mes th,.mes td{{text-align:center;height:5.5mm;font-size:8pt;line-height:5mm}} .mes th{{color:#6A7047;font-size:7.5pt}}
.mes b{{display:inline-block;width:5mm;height:5mm;border-radius:50%;font-weight:400}} .mes .fds b{{color:{TERRA}}}
.mes .fer b{{background:{TERRA};color:#fff;font-weight:600}} .mes .rel b{{box-shadow:inset 0 0 0 .4mm {TERRA};color:{TERRA};font-weight:600}} .mes .com b{{background:#D3D8B8;font-weight:600}} .mes .fac b{{background:#E2CB93;color:{MUSGO2};font-weight:600}}
.lista-fer{{position:absolute;bottom:0;left:0;right:0;background:{PAPEL};border-radius:3mm;padding:3.5mm 4mm;display:grid;grid-template-columns:77mm 50mm 36mm;justify-content:space-between}}
.lista-fer ol{{list-style:none;margin-top:1mm}} .lista-fer>div:first-child ol{{columns:2;column-gap:2mm}} .lista-fer>div>div+div{{margin-top:1.8mm}} .lista-fer li{{line-height:4.7mm;break-inside:avoid;font-size:8pt;white-space:nowrap}} .lista-fer b{{font-weight:600}}
.lista-fer li::before{{content:"";display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;background:{TERRA};margin-right:1.6mm;vertical-align:-.2mm}} .lista-fer .rel::before{{background:none;box-shadow:inset 0 0 0 .4mm {TERRA}}} .lista-fer .fac::before{{background:#E2CB93}} .lista-fer .com::before{{background:#D3D8B8}}
.palavra{{display:flex;align-items:flex-end;gap:4mm;margin-bottom:6mm}} .palavra i{{flex:1;border-bottom:.3mm solid {OURO}}}
.mapa{{position:relative;height:174mm;display:grid;grid-template-columns:77mm 77mm;justify-content:space-between;row-gap:4mm;margin-bottom:6mm}} .mapa svg{{position:absolute;inset:0;width:176mm;height:174mm}}
.area{{position:relative;background:{PAPEL};border-radius:3mm;padding:3.5mm 4.5mm;display:flex;flex-direction:column;justify-content:space-between}} .area h2{{font-size:16pt;color:{TERRA}}}
.area p{{display:flex;align-items:flex-end;gap:2mm;height:7.4mm;font-size:8pt}} .area p i{{flex:1}} .area i{{border-bottom:.2mm solid #CDBB8A;height:5mm}}
.tri{{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;margin-top:3mm}} .tri h3{{color:{TERRA}}}
.grade th{{text-align:center;padding-bottom:2mm}} .grade td{{border:.25mm solid #D3C294;vertical-align:top;padding:1.6mm 2mm;background:{PAPEL}}}
.grade b{{font:600 17pt/1 Cormorant;font-variant-numeric:lining-nums;color:{MUSGO};display:block}} .grade .fds{{background:#F1E8D0}} .grade .fds b,.grade .fer b,.grade .rel b{{color:{TERRA}}}
.grade td.fora{{background:none}} .grade td.fora b{{color:#A39C7C;font-weight:500}} .grade small{{font-size:7pt;line-height:1.2;display:block;margin-top:.8mm;color:#8E4229}} .grade .com small,.dias .com small{{color:{MUSGO}!important}}
.atalhos{{position:absolute;left:78mm;width:98mm;bottom:1mm;display:flex}} .atalhos a{{flex:1;height:7mm;line-height:7mm;text-align:center;font-size:8pt;font-weight:500;border-radius:1.5mm;color:#6A7047}} .atalhos .aqui{{background:{MUSGO};color:{PAPEL}}}
.atalhos.sem{{justify-content:flex-end}} .atalhos.sem a{{flex:0 0 11.5mm}} .atalhos.sem .seta{{flex-basis:8mm;font-size:13pt;line-height:6mm}}
.dias h2 small{{font:400 7.5pt Figtree;color:#8E4229;flex:1;padding:0 2mm .4mm}} .dias h2 i{{text-align:center;font-size:13pt;line-height:4.4mm}}
.mensal h1{{font-size:29pt}} .mensal .atalhos{{left:91mm;width:85mm}}
.tres{{position:absolute;bottom:0;left:0;right:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8mm}}
.foco{{background:{MUSGO};border-radius:3mm;padding:4mm 6mm 6mm;display:grid;grid-template-columns:repeat(3,1fr);column-gap:7mm;height:27mm}} .foco h2{{grid-column:1/-1;color:{PAPEL}}}
.foco p{{display:flex;gap:2mm;align-items:flex-end}} .foco b{{font:600 15pt/1 Cormorant;font-variant-numeric:lining-nums;color:#E2CB93}} .foco i{{flex:1;border-bottom:.25mm solid #E2CB93}}
.dias{{position:absolute;top:33mm;bottom:0;left:0;right:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);gap:4.5mm 8mm}}
.dias h2{{display:flex;justify-content:space-between;align-items:flex-end;font-size:16pt}} .dias h2 i{{width:11mm;height:5mm;border-radius:1.2mm;border:.28mm solid {OURO};background:{PAPEL}}} .dias .fds h2,.dias .prox h2{{color:{TERRA}}}
.dias .linhas li{{height:6.75mm}}
.dois{{display:grid;grid-template-columns:70mm 1fr;gap:8mm;margin-bottom:6mm}} .tab{{margin-top:1.5mm}}
.tab th{{border-bottom:.3mm solid {OURO};padding:0 1.5mm 1mm;font-size:8pt}} .tab td{{height:6.2mm;border-bottom:.2mm solid #CDBB8A}} .tab td+td,.tab th+th{{border-left:.2mm solid #E0D3AE}} .tab .v{{width:27mm}} .tab .d{{width:13mm}} .tab .c{{width:32mm}} .tab .p{{width:11mm;text-align:center}}
.tab u{{display:inline-block;width:3.2mm;height:3.2mm;border:.28mm solid {SALVIA};border-radius:.7mm;background:{PAPEL};vertical-align:middle}}
.resumo{{margin-top:4mm;background:{PAPEL};border-radius:3mm}} .resumo td{{height:6.4mm;padding:0 3mm;border-bottom:.2mm solid #E0D3AE}} .resumo tr:last-child td{{border-bottom:0;font-weight:600;color:#8E4229}} .resumo td:last-child{{border-left:.2mm solid #E0D3AE}}
.tab.dia .tot td{{border-bottom:0;background:#E9E0C8;font-weight:600;padding:0 3mm;height:7mm}} .dia tr:nth-child(2n) td{{background:#FAF5E7}}
.dica{{margin-bottom:3mm}} .hab .n{{width:15mm;text-align:left;padding-left:1.5mm;white-space:nowrap}} .hab td.n b{{display:inline-block;width:5mm;font-weight:600}} .hab .fds{{color:#9A4527}} .hab .dom td{{border-bottom:.35mm solid {OURO}}}
.hab .obs{{width:42mm;text-align:left;padding-left:3mm}}
.hab th{{height:17mm;vertical-align:bottom;padding-bottom:1.5mm;border-bottom:.35mm solid {OURO}}} .hab th i{{display:block;height:6.4mm;margin:0 1.2mm;border-bottom:.2mm solid #B59A58}}
.hab td{{text-align:center;border-bottom:.2mm solid #DDCFA6;line-height:0}} .hab tr:nth-child(odd):not(:first-child) td{{background:{PAPEL}}} .hab td.n{{line-height:1}}
.hab u{{display:inline-block;width:4.6mm;height:4.6mm;border:.28mm solid {SALVIA};border-radius:50%;vertical-align:middle}} .hab .tot td{{background:#E9E0C8!important;height:8mm;border-left:.2mm solid {CREME}}}
.notas svg{{width:176mm;height:236mm}}
"""
html = f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Planner 2027</title><style>{CSS}</style></head><body>' + "".join([capa(), ano(), metas(), 
    *(p for m in range(1, 13) for p in [mes(m), *(semana(d) for d in SEMANAS if COM_SEMANAS and mes_da(d) == m), gastos(m), habitos(m)]),
    *([] if COM_SEMANAS else [semana()]), *(notas(i+1) for i in range(NOTAS))]) + "</body></html>"
(AQUI/f"planner-2027{'-branco' if FUNDO_BRANCO else ''}.html").write_text(html, encoding="utf-8")
