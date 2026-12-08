import { useCallback, useId, useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { logos } from '@/data/site'

type Props = {
  antes: string
  depois: string
  alt: string
  procedimento: string
}

/**
 * Comparador antes/depois. Arraste com mouse ou toque (rolagem vertical
 * continua livre). Pelo teclado, o input range oculto recebe o foco e
 * responde às setas, Home e End.
 */
export function CompareSlider({ antes, depois, alt, procedimento }: Props) {
  const [pos, setPos] = useState(50)
  const [focused, setFocused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const id = useId()

  const update = useCallback((clientX: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const pct = ((clientX - r.left) / r.width) * 100
    setPos(Math.min(100, Math.max(0, pct)))
  }, [])

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    update(e.clientX)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) update(e.clientX)
  }
  const onUp = () => {
    dragging.current = false
  }

  return (
    <figure className="m-0">
      <div className="relative mb-2.5 mr-2.5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-sm border border-champagne" />
      <div
        ref={ref}
        data-sem-swipe
        className="relative aspect-square cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-sm bg-areia"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <img
          src={depois}
          alt={`${alt}: depois`}
          width={800}
          height={800}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img
            src={antes}
            alt={`${alt}: antes`}
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 size-full object-cover"
          />
        </div>

        <span className="label pointer-events-none absolute bottom-4 left-4 rounded-full bg-offwhite/90 px-3 py-1.5 !text-tinta">
          Antes
        </span>
        <span className="label pointer-events-none absolute bottom-4 right-4 rounded-full bg-petroleo/90 px-3 py-1.5 !text-offwhite">
          Depois
        </span>

        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-offwhite" style={{ left: `${pos}%` }}>
          <span
            className={`absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-champagne bg-offwhite text-petroleo shadow-md ${
              focused ? 'outline-2 outline-offset-2 outline-petroleo' : ''
            }`}
          >
            <img src={logos.monoClaro} alt="" width={160} height={156} draggable={false} className="w-[74%] -translate-y-[1.5px]" />
            <ChevronLeft className="absolute -left-4 size-4 text-offwhite drop-shadow" strokeWidth={2} />
            <ChevronRight className="absolute -right-4 size-4 text-offwhite drop-shadow" strokeWidth={2} />
          </span>
        </div>

        <label htmlFor={id} className="sr-only">
          Comparar antes e depois: {procedimento}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-valuetext={`${Math.round(pos)}% da imagem de antes visível`}
          className="sr-only"
        />
      </div>
      </div>
      <figcaption className="mt-4 text-center font-serif text-[22px] font-semibold text-tinta">{procedimento}</figcaption>
    </figure>
  )
}
