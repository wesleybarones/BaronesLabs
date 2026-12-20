// Ilha de vidro líquido do Studio Suelen Romão.
// O site continua sendo HTML, CSS e JS puros. Este arquivo só troca, depois que a página abriu,
// três peças pelo vidro da Liquid Glass UI (docs/bibliotecas/liquid-glass.md):
//   1. os botões (.btn e o botão flutuante do WhatsApp) → GlassButton
//   2. o menu de serviços (#menu-list) → GlassAccordion em blocos (tiles)
//   3. o menu do topo → pílula de vidro no computador e menu suspenso de vidro no celular
// Sem WebGL2 os componentes ficam com a aparência normal do site.

import { createElement, Fragment, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'

import { setGlassTempo } from './components/liquid-glass/engine'
import { GlassButton } from './components/liquid-glass/glass-button'
import { GlassLayer } from './components/liquid-glass/glass-layer'
import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger } from './components/liquid-glass/glass-accordion'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from './components/liquid-glass/glass-dropdown-menu'
import css from './glass.css?inline'

type MenuItem = { name: string; price: string }
type MenuCat = { id: string; title: string; brands?: string; featured?: boolean; items: MenuItem[]; notes?: string[] }
declare global {
  interface Window {
    SR: { MENU: MenuCat[] }
  }
}

// ── DOM → React ─────────────────────────────────────────────────────────────

const RENAME: Record<string, string> = { class: 'className', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule', viewbox: 'viewBox' }

function propsOf(el: Element, skip: string[] = []) {
  const props: Record<string, string> = {}
  for (const attr of Array.from(el.attributes)) {
    if (skip.includes(attr.name)) continue
    props[RENAME[attr.name] ?? attr.name] = attr.value
  }
  return props
}

function toReact(node: Node, key: number): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent
  if (node.nodeType !== Node.ELEMENT_NODE) return null
  const el = node as Element
  return createElement(el.tagName.toLowerCase() === 'svg' ? 'svg' : el.localName, { key, ...propsOf(el) }, ...childrenOf(el))
}

const childrenOf = (el: Element) => Array.from(el.childNodes).map(toReact)

/** Um lugar no DOM para a ilha desenhar no lugar de `el`: um span que não ocupa espaço no layout. */
function slotFor(el: Element) {
  const slot = document.createElement('span')
  slot.style.display = 'contents'
  el.before(slot)
  return slot
}

// ── 1. Botões ───────────────────────────────────────────────────────────────

function Buttons({ targets }: { targets: { el: HTMLElement; slot: HTMLElement }[] }) {
  return (
    <>
      {targets.map(({ el, slot }, i) => {
        const ghost = el.classList.contains('btn--ghost')
        const tag = el.localName as 'a' | 'button'
        const child = createElement(tag, propsOf(el), ...childrenOf(el))
        return createPortal(
          <GlassButton asChild material={ghost ? 'clear' : 'tinted'} tint={ghost ? 0.1 : undefined} pull={!touch}>
            {child}
          </GlassButton>,
          slot,
          String(i),
        )
      })}
    </>
  )
}

// ── 2. Menu de serviços ─────────────────────────────────────────────────────

function ServicesMenu({ menu }: { menu: MenuCat[] }) {
  return (
    <GlassAccordion variant="tiles" className="glass-menu" tint={0.55}>
      {menu.map((cat, i) => {
        const num = String(i + 1).padStart(2, '0')
        const range = cat.items.length === 1 ? cat.items[0].price : `${cat.items.length} serviços`
        return (
          <GlassAccordionItem key={cat.id} value={cat.id} className={`cat-wrap${cat.featured ? ' is-featured' : ''}`} style={{ '--i': i } as CSSProperties}>
            <GlassAccordionTrigger className="cat">
              <span className="cat__num">{num}</span>
              <span className="cat__title">
                {cat.title}
                {cat.featured && (
                  <>
                    {' '}
                    <span className="badge">Destaque</span>
                  </>
                )}
              </span>
              <span className="cat__range">{range}</span>
            </GlassAccordionTrigger>
            <GlassAccordionContent className="cat__panel">
              {cat.brands && <p className="brands">{cat.brands}</p>}
              <ul className="items">
                {cat.items.map((it) => (
                  <li key={it.name}>
                    <span className="item__name">{it.name}</span>
                    <span className="item__dots" />
                    <span className="item__price">{it.price}</span>
                  </li>
                ))}
              </ul>
              {(cat.notes ?? []).map((n) => (
                <p className="note" key={n}>
                  {n}
                </p>
              ))}
            </GlassAccordionContent>
          </GlassAccordionItem>
        )
      })}
    </GlassAccordion>
  )
}

// ── 3. Menu do topo ─────────────────────────────────────────────────────────

type Link = { href: string; label: string }

function go(href: string) {
  const target = document.querySelector(href)
  if (target) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  history.replaceState(null, '', href)
}

/** Computador: os mesmos links, dentro de uma pílula de vidro claro que se curva sobre o topo. */
function DesktopNav({ links, label }: { links: Link[]; label: string }) {
  return (
    <nav data-glass-host="" className="nav__links nav__links--glass" aria-label={label}>
      <GlassLayer material="clear" tint={0.08} pull={false} />
      {links.map((l) => (
        <a key={l.href} href={l.href}>
          {l.label}
        </a>
      ))}
    </nav>
  )
}

/** Celular: um botão "Menu" de vidro que se abre na lista de seções. */
function MobileNav({ links }: { links: Link[] }) {
  return (
    <GlassDropdownMenu tempo="quick">
      <GlassDropdownMenuTrigger className="nav__menu" aria-label="Menu de seções">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
          <path d="M5 9h14M5 15h14" />
        </svg>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent className="nav__menu-list" align="end">
        {links.map((l) => (
          <GlassDropdownMenuItem key={l.href} onClick={() => go(l.href)}>
            {l.label}
          </GlassDropdownMenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  )
}

// No celular o vidro não estica atrás do dedo: no iPhone esse puxão podia ficar preso.
const touch = matchMedia('(pointer: coarse)').matches

// ── Montagem ────────────────────────────────────────────────────────────────

// No iPhone, tocar num link que leva para outra parte da página (ou segurar o dedo nele) às vezes
// não entrega o "soltou" ao vidro: o botão ficava esticado, com a imagem de antes. Quando o toque
// acaba, a página rola ou o clique acontece, avisamos ao vidro que o dedo saiu.
function releaseStuckPresses() {
  const held = new Map<number, Element>()
  const SEL = '[data-glass-host]'
  addEventListener(
    'pointerdown',
    (e) => {
      const host = e.target instanceof Element ? e.target.closest(SEL) : null
      if (host && e.pointerType !== 'mouse') held.set(e.pointerId, host)
    },
    { capture: true, passive: true },
  )
  const forget = (e: Event) => {
    if (e instanceof PointerEvent && e.isTrusted) held.delete(e.pointerId)
  }
  addEventListener('pointerup', forget, { capture: true, passive: true })
  addEventListener('pointercancel', forget, { capture: true, passive: true })
  const release = () => {
    if (!held.size) return
    const list = Array.from(held)
    held.clear()
    // Espera o navegador terminar o que estava fazendo com o toque.
    setTimeout(() => {
      for (const [pointerId, host] of list) {
        const init = { pointerId, pointerType: 'touch', isPrimary: true }
        host.dispatchEvent(new PointerEvent('pointerleave', init))
        dispatchEvent(new PointerEvent('pointercancel', init))
      }
    }, 60)
  }
  for (const type of ['touchend', 'touchcancel', 'click', 'contextmenu', 'scroll', 'pagehide', 'blur']) {
    addEventListener(type, release, { capture: true, passive: true })
  }
  document.addEventListener('visibilitychange', release)
}

function mount() {
  const style = document.createElement('style')
  style.dataset.glassIsland = ''
  style.textContent = css
  document.head.appendChild(style)
  setGlassTempo('quick')
  // O vidro reflete a página atrás dele. O botão do WhatsApp fica parado na tela enquanto o resto
  // rola, e o reflexo dele nos blocos do menu ficava para trás como um borrão laranja: fica de fora.
  document.querySelectorAll('.wa-float').forEach((el) => el.setAttribute('data-glass-skip', ''))
  releaseStuckPresses()

  const portals: ReactNode[] = []
  const done: (() => void)[] = []

  // 1. Botões
  const buttons = Array.from(document.querySelectorAll<HTMLElement>('.btn, .wa-float')).map((el) => ({ el, slot: slotFor(el) }))
  portals.push(<Buttons key="buttons" targets={buttons} />)
  done.push(() => buttons.forEach(({ el }) => el.remove()))

  // 2. Menu de serviços
  const list = document.getElementById('menu-list')
  if (list && window.SR?.MENU) {
    // Mesmo contêiner (mesmo id e classes), para a animação de entrada (is-in) continuar valendo.
    // Esvaziar e desenhar acontecem na mesma tarefa, então a tela nunca mostra a lista vazia.
    list.replaceChildren()
    list.classList.add('menu__list--glass')
    portals.push(createPortal(<ServicesMenu menu={window.SR.MENU} />, list, 'menu'))
  }

  // 3. Menu do topo
  const nav = document.querySelector<HTMLElement>('.nav__links')
  if (nav) {
    const links = Array.from(nav.querySelectorAll('a')).map((a) => ({ href: a.getAttribute('href') ?? '#', label: a.textContent ?? '' }))
    const navSlot = slotFor(nav)
    portals.push(createPortal(<DesktopNav links={links} label={nav.getAttribute('aria-label') ?? 'Seções'} />, navSlot, 'nav'))
    const mobileSlot = document.createElement('span')
    mobileSlot.className = 'nav__menu-slot'
    nav.after(mobileSlot)
    portals.push(createPortal(<MobileNav links={links} />, mobileSlot, 'nav-mobile'))
    done.push(() => nav.remove())
  }

  const host = document.createElement('div')
  host.hidden = true
  document.body.appendChild(host)
  const root = createRoot(host)
  flushSync(() => root.render(<Fragment>{portals}</Fragment>))
  done.forEach((fn) => fn())
  document.documentElement.classList.add('has-glass')
}

mount()
