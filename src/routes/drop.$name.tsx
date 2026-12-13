import { createFileRoute, Link } from "@tanstack/react-router";
import { dropClosed, drops, products, useCatalogVersion, loadCatalog } from "@/data/products";
import { ProductCard } from "@/components/site/Sections";
import { imageMeta, pageUrl } from "@/lib/share-images";
import { NotFoundView } from "@/components/site/NotFoundView";

export const Route = createFileRoute("/drop/$name")({
  loader: async ({ params }) => {
    await loadCatalog();
    const name = decodeURIComponent(params.name).toLowerCase();
    const info = drops.find((d) => d.name.toLowerCase() === name);
    return { cover: info?.cover ?? products.find((p) => p.type === "drop" && p.dropName?.toLowerCase() === name)?.images[0] };
  },
  head: ({ params, loaderData }) => {
    const t = `${decodeURIComponent(params.name)} Drop — Vice`;
    const d = `Shop every piece from the Vice ${decodeURIComponent(params.name)} drop.`;
    const url = pageUrl(`/drop/${encodeURIComponent(decodeURIComponent(params.name))}`);
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        ...imageMeta(loaderData?.cover),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: DropPage,
  errorComponent: () => <NotFoundView title="This drop didn't load" />,
  notFoundComponent: () => <NotFoundView />,
});

function DropPage() {
  useCatalogVersion();
  const name = decodeURIComponent(Route.useParams().name);
  const info = drops.find((d) => d.name.toLowerCase() === name.toLowerCase());
  const items = products.filter((p) => p.type === "drop" && (p.dropName ?? "").toLowerCase() === name.toLowerCase());
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-24">
      <Link to="/" className="nav-link hover:text-foreground">← Back</Link>
      <p className="nav-link mb-2 mt-6 text-primary">Drop</p>
      <h1 className="font-display text-4xl font-semibold uppercase tracking-tight md:text-6xl">{info?.name ?? name}</h1>
      {info?.tagline && <p className="mt-2 text-sm text-muted-foreground">{info.tagline}</p>}
      <p className="mt-6 text-xs text-muted-foreground">{items.length} {items.length === 1 ? "piece" : "pieces"}</p>
      {info && dropClosed(info) && <p className="mt-4 inline-block bg-primary px-3 py-2 text-xs font-semibold uppercase tracking-[.2em] text-primary-foreground">This drop is closed</p>}
      {items.length > 0 ? (
        <div className={`mt-6 ${info && dropClosed(info) ? "pointer-events-none select-none blur-sm" : ""}`}><div className=" grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div></div>
      ) : (
        <p className="py-16 text-sm text-muted-foreground">Nothing in this drop yet.</p>
      )}
    </section>
  );
}
