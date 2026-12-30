export default function SectionBlock({
  eyebrow,
  title,
  lead,
  children,
  className = '',
  titleClassName = '',
}) {
  return (
    <section className={`space-y-4 ${className}`}>
      <div>
        {eyebrow ? <p className="mkt-eyebrow text-brand">{eyebrow}</p> : null}
        {title ? <h2 className={`text-lg font-semibold text-navy ${eyebrow ? 'mt-2' : ''} ${titleClassName}`}>{title}</h2> : null}
        {lead ? <p className="text-sm text-navy/55 mt-1 leading-relaxed max-w-2xl">{lead}</p> : null}
      </div>
      {children}
    </section>
  );
}