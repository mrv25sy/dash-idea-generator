<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Editable site settings live in src/config.ts; product/content data goes in separate data files — owner edits placeholders without touching components.
- Lovable Cloud is connected (owner enabled it Oct 2026); new backend work uses Cloud — cart/orders currently still localStorage/WhatsApp until migrated.
- Shared site logos use tightly cropped transparent asset pointers with bundled data-URL fallbacks for external hosting; derive the local favicon from the same red source to keep branding consistent and avoid dependence on Lovable asset serving.
- Theme selection uses a root data-theme attribute and semantic CSS token overrides, with local storage only for this visual preference; keeps all pages and cart synchronized without a backend.
- The announcement ticker contains two identical padded tracks translated by half their combined width; ensures a seamless right-to-left loop.
- Use Embla for the centered Drops carousel, with content sourced from the existing drops data and presentation in semantic global CSS; this keeps swipe physics, looping, and desktop navigation consistent without duplicating catalog content.
- All store data and store sign-in (products, orders, profiles, favourites, admin) go through src/lib/store-client.ts, which targets the owner's original database; the Cloud instance holds none of the store tables or accounts.
- Dashboard-managed drops and custom homepage sections are JSON values in store_settings (drops_json, sections_json), loaded by loadCatalog; avoids schema changes on the owner-managed database.
- Built-in section headings use section_headers_json with defaults in src/data/section-headers.ts; preserves editable copy without schema changes.
- Banner uploads use src/lib/banner-upload.ts and stage only uploaded images with valid display links; preserves per-file failures and requires explicit Save before publishing.
- Product ratings live in product_ratings (one row per user+product, RLS own-write); loaded once client-side and shared by all star widgets.

- Admin payment receipts gallery (ReceiptsTab) reads receipts from orders.items (kind "receipt"); access relies on orders RLS (admin-only read), never a client check alone.

- Storefront visibility waits for successful live settings, with a stable pending SSR snapshot; do not persist store settings in browser storage or render speculative navigation defaults.
- Homepage loading uses a neutral branded placeholder, concurrent catalog/settings requests and a short in-memory cache refreshed on navigation/focus/reconnection; keeps visibility authoritative without a full-page spinner or persistent stale settings.
- Admin forms stay outside page-entry transforms and filtered glass layers; preserve native caret/focus and constrain mobile grid widths for reliable text editing.
- Shipping and FAQ text fields use native DOM drafts with input events and sync only differing external values; avoids rewriting mobile keyboard composition or caret selection while retaining staged Save/Discard.
- PriceInput preserves raw decimal drafts and normalizes localized digits before publishing numeric values; clearing a field must not force zero back into the input.
- Size guides store optional per-column units alongside existing columns in size_guides_json; missing units remain cm for compatibility.
- FAQ content uses faq_json in the original store_settings with a query-backed storefront and staged admin Save/Discard; existing store RLS governs writes without a new database.
- Store account lifecycle uses an auth signup trigger plus an authenticated insert-only profile RPC in the original store database; avoids missing profiles without overwriting saved details or assigning roles.
- Root session monitoring verifies Auth on startup, focus, reconnection and every 30 seconds while visible; clears deleted sessions only on authoritative failures, not network outages.
- Signup phone parsing lives in a dedicated schema-backed helper shared by validation and tests; strict input is checked before normalizing account metadata without changing checkout or legacy sign-in handling.
- Storefront size selectors use src/lib/sizes.ts without altering saved sizes or stock; missing sizes must never be inserted.
- Share metadata uses src/lib/share-images.ts on leaf routes with self-referencing canonical URLs; product photos come from loader data and the homepage uses the sized Vice logo.

- Quantity selectors and cart writes share src/lib/quantity.ts to prevent limits drifting; numeric displays use the semantic font-numbers token.
