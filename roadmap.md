# Roadmap

- [x] Replace the full-page storefront spinner with a neutral branded shell and progressive live content
- [x] Start catalog/settings together, reuse in-flight reads, and refresh in-memory content on navigation/focus/reconnection
- [x] Verify delayed settings, hidden sections, fresh content and refresh behavior with tests and browser checks (60 tests passed; live and delayed-network Chromium checks passed)

- [x] Verify listed-size ordering with tests and live/isolated product browser checks; bundle selectors share the same helper
- [x] Verify homepage/logo and product sharing tags, server-rendered product metadata, and product image accessibility (actual WhatsApp preview requires publishing)

- [x] Improve Shipping & FAQ mobile native typing and caret visibility; isolated light/dark mobile browser checks passed for editing, FAQ Save/Discard and shipping Save (real phone/admin session remains unverified below)

- [x] Add automatic profile repair and deleted-account session checks
- [ ] Verify account lifecycle tests and isolated browser behavior
- [ ] Apply supabase-account-lifecycle.sql to the original store database (requires owner's SQL Editor)
- [ ] Verify real signup, customer visibility and account deletion with the owner’s Supabase admin access

- [ ] Add optional weight in grams to admin and storefront size guides
- [ ] Add saved FAQ management with add/edit/remove/reorder controls
- [ ] Replace the normal call card with WhatsApp contact and verify the changes

- [x] Prevent hidden sections and navigation flashing on refresh for first-time visitors
- [x] Fix mobile dashboard text focus and price entry
- [x] Make visibility controls complete and clearly labelled, including Bundles
- [x] Verify these changes with tests and isolated browser checks
- [ ] Verify real-device mobile typing and live admin saves (requires owner’s phone and admin session)

- [x] Fix banner upload staging, validation and persistent failure feedback (automated tests passed)
- [x] Add saved admin controls for Singles and Bundles headings (automated tests passed)
- [ ] Verify banner and heading changes (live admin verification requires an admin session)

- [x] Confirm official social links and remove Our Story everywhere
- [x] Seamless right-to-left announcement ticker
- [x] Add light/dark switch and verify both versions

- [x] Fix logos (re-uploaded, loading correctly)
- [x] Verify whole site loads without errors (all routes clean, build OK)
- [x] Phone-screen review of all pages (no overflow, spacing fine)
- [x] WhatsApp order number set to +963 962 460 418 (from Ahmad)
- [x] Test order flow end to end: cart → checkout → WhatsApp opens with correct number
- [x] Admin Sections tab + Bundles in navigation
- [x] Admin Drops tab: covers, products, archive, close timer + blur
- [x] Product star ratings (sign-in required) — needs ratings SQL run on database
- [x] Crew banner between Drops and Singles
