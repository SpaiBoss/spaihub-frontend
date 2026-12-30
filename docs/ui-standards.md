# SpaiHub frontend UI standards

## Spacing

- Page vertical rhythm: `space-y-6` (dashboard) or `space-y-8` (admin lists, marketing sections).
- Form pages: `max-w-2xl`; admin data pages: `max-w-6xl` or full width inside layout.
- Section gap on marketing: `mt-10` / `mt-16` between major blocks.

## Typography

- Page title: `text-xl sm:text-2xl font-semibold text-navy`
- Page lead: `text-sm text-navy/55 leading-relaxed`
- Section title: `text-lg font-semibold text-navy`
- Eyebrow: `mkt-eyebrow` or `text-xs font-semibold uppercase tracking-wide text-navy/50`

## Touch targets

- Portal promo rows and primary CTAs: `min-h-[44px]` on interactive rows.

## Captive promo links

- Store owner/catalog CTAs as **WhatsApp** or **tel** in the dashboard; the guest app chooses the link at render time.
- **`messagingMode: 'captive'`** (pay / waiting / voucher): WhatsApp numbers → `tel:+237…` (dialer).
- **`messagingMode: 'online'`** (access ready, active session): WhatsApp → `wa.me` with prefill.

## Components (`src/components/patterns/`)

- `PageHeader` — back link, title, description, actions
- `SectionBlock` — eyebrow, title, lead, children
- `PromoOfferCard` — guest-facing promo row (platform + owner preview)
- `PromoCarousel` — owner slides with controls
- `AdminDataTable` — table wrapper + mobile cards + empty state

## Sign-off checklist

1. `npm run build` in `frontend/`
2. `VITE_PORTAL_PROMOS_ENABLED=true` — live portal: pay tab promo placement + strip below card
3. `/dev/portal-preview/*` (dev) — all states match production layout
4. Owner: Dashboard promo card → Location portal promos → subscribe modal
5. Admin: Portal promos catalog + analytics tiles
6. Pricing / Features — portal promos section
7. 375px + 1280px — no horizontal scroll on above routes
8. EN + FR spot-check new strings