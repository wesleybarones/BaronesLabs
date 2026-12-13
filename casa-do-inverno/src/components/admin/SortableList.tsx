"use client";

/** Lista ordenável por botões ↑/↓ (arrastar é ruim no celular). */
export function SortableList<T extends { id: string }>({ items, disabled, onMove, children }: {
  items: T[];
  disabled?: boolean;
  onMove: (id: string, dir: "up" | "down") => void;
  children: (item: T, index: number) => React.ReactNode;
}) {
  const btn = "min-h-11 min-w-11 border border-ink/30 disabled:opacity-30";
  return (
    <ol className="divide-y divide-ink/10 border-y border-ink/10">
      {items.map((item, i) => (
        <li key={item.id} className="flex gap-3 py-4">
          <div className="flex flex-col gap-1">
            <button type="button" aria-label="Mover para cima" disabled={disabled || i === 0} onClick={() => onMove(item.id, "up")} className={btn}>↑</button>
            <button type="button" aria-label="Mover para baixo" disabled={disabled || i === items.length - 1} onClick={() => onMove(item.id, "down")} className={btn}>↓</button>
          </div>
          <div className="min-w-0 flex-1">{children(item, i)}</div>
        </li>
      ))}
    </ol>
  );
}
