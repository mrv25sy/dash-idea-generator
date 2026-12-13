import { createFileRoute } from "@tanstack/react-router";
import { useCatalogVersion, useCatalogReady, sectionHidden as h } from "@/data/products";
import { Hero } from "@/components/site/Hero";
import { imageMeta, logoShareImage, pageUrl } from "@/lib/share-images";
import { DropsSection, SinglesSection, BundlesSection, CommunitySection, CustomSections, CrewBanner, InstagramSection } from "@/components/site/Sections";

const title = "Vice — Street calls, we answer";
const description = "Vice is a Syrian streetwear brand. Drops, singles and bundles, shipping to all Syrian governorates.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/") },
      ...imageMeta(logoShareImage),
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/") }],
  }),
  component: Index,
});

function Index() {
  const v = useCatalogVersion();
  const ready = useCatalogReady();
  if (!ready) return <div className="grid min-h-[60svh] place-content-center" role="status" aria-label="Loading store"><span className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" /></div>;
  return (
    <div className="contents">
      <Hero />
      {!h("banner-after-hero") && <CrewBanner placement="after-hero" />}
      {!h("drops") && <DropsSection />}
      {!h("banner-after-drops") && <CrewBanner placement="after-drops" />}
      {!h("singles") && <SinglesSection />}
      {!h("banner-after-singles") && <CrewBanner placement="after-singles" />}
      {!h("custom") && <CustomSections />}
      {!h("banner-after-sections") && <CrewBanner placement="after-sections" />}
      {!h("bundles") && <BundlesSection />}
      {!h("banner-after-bundles") && <CrewBanner placement="after-bundles" />}
      {!h("community") && <CommunitySection />}
      {!h("banner-after-community") && <CrewBanner placement="after-community" />}
      {!h("instagram") && <InstagramSection />}
    </div>
  );
}
