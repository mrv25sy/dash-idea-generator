import { Logo } from "./Logo";

/** Neutral shell: no speculative products, section names, prices or shop links. */
export function StorePlaceholder() {
  return (
    <div role="status" aria-label="Preparing storefront" className="relative flex min-h-[calc(100svh-6rem)] flex-col items-center justify-center px-5">
      <div aria-hidden className="hero-glow" />
      <Logo variant="red" className="relative h-[72px] w-10 shrink-0" />
      <div aria-hidden className="relative mt-7 flex w-full max-w-md flex-col items-center gap-4">
        <div className="h-8 w-4/5 rounded-sm bg-muted" />
        <div className="h-8 w-3/5 rounded-sm bg-muted" />
        <div className="mt-4 h-3 w-2/3 rounded-sm bg-muted" />
      </div>
      <span className="sr-only">Preparing storefront</span>
    </div>
  );
}

export function CatalogPlaceholder() {
  return (
    <div role="status" aria-label="Loading designs" className="mx-auto max-w-7xl px-5 py-16 md:px-8">
      <div aria-hidden className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i}>
          <div className="aspect-[4/5] rounded-sm bg-muted" />
          <div className="mt-4 h-4 w-2/3 rounded-sm bg-muted" />
        </div>)}
      </div>
      <span className="sr-only">Loading designs</span>
    </div>
  );
}