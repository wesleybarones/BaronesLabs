export function SectionTitle({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <p className="eyebrow text-ink-soft">{eyebrow}</p>
      <h2 id={id} className="title-serif mt-2 text-4xl sm:text-5xl">{title}</h2>
      <div className="rule-diamond mx-auto mt-4 max-w-[200px] text-[0.55rem]">◆</div>
    </div>
  );
}
