# Portal promos UI preview

Open locally while `npm run dev` is running:

- Index: http://localhost:5173/dev/portal-preview
- States: `/dev/portal-preview/pre-pay-pay`, `pre-pay-voucher`, `payment-waiting`, `access-ready-internet`, `access-ready-media-only`, `access-ready-combo`

Routes exist only when `import.meta.env.DEV` or `VITE_PORTAL_PROMO_PREVIEW=true`. Production builds omit these URLs.

Mock data: [`mockAds.json`](./mockAds.json).