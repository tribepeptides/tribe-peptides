export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="tribal-etch overflow-hidden border-b border-border/70 surface-deep">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <div className="tribal-frame max-w-4xl bg-background/35 px-6 py-8 backdrop-blur-sm md:px-10 md:py-10">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            <p className="eyebrow text-primary">{eyebrow}</p>
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl leading-tight text-foreground md:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
