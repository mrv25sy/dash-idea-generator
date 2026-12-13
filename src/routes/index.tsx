import { createFileRoute } from "@tanstack/react-router";
import { useCatalogVersion, useCatalogReady, useCatalogItemsReady, sectionHidden as h } from "@/data/products";
import { Hero } from "@/components/site/Hero";
import { StorePlaceholder, CatalogPlaceholder } from "@/components/site/StorePlaceholder";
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
  const itemsReady = useCatalogItemsReady();
  return (
    <div className="contents">
      {!ready && <StorePlaceholder />}
      <Hero />
      {!h("banner-after-hero") && <CrewBanner placement="after-hero" />}
      {ready && !itemsReady && (!h("drops") || !h("singles") || !h("custom") || !h("bundles")) && <CatalogPlaceholder />}
      {itemsReady && !h("drops") && <DropsSection />}
      {!h("banner-after-drops") && <CrewBanner placement="after-drops" />}
      {itemsReady && !h("singles") && <SinglesSection />}
      {!h("banner-after-singles") && <CrewBanner placement="after-singles" />}
      {itemsReady && !h("custom") && <CustomSections />}
      {!h("banner-after-sections") && <CrewBanner placement="after-sections" />}
      {itemsReady && !h("bundles") && <BundlesSection />}
      {!h("banner-after-bundles") && <CrewBanner placement="after-bundles" />}
      {!h("community") && <CommunitySection />}
      {!h("banner-after-community") && <CrewBanner placement="after-community" />}
      {!h("instagram") && <InstagramSection />}
    </div>
  );
}
