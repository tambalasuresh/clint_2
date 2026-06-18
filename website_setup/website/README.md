# Sister Gold Website

SEO-friendly Next.js customer website for the Sister Gold backend.

## Run

```bash
cd website_setup/website
npm install
npm run dev
```

Website URL:

```text
http://localhost:3000
```

The website defaults to:

```text
http://localhost:4000
```

Customers can change the API URL in the shop section. The selected URL is saved in the browser.

To change the default backend URL before the app opens, create `.env.local`:

```text
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
NEXT_PUBLIC_SITE_URL=https://sistergold.example.com
```

## Included

- Next.js app router
- Server-rendered SEO metadata, canonical, Open Graph, Twitter card
- JewelryStore schema and dynamic Product schema
- Dynamic `robots.txt` and `sitemap.xml` routes
- Dynamic product catalogue from `/products/`
- Cart and order request submit to `/orders/`

The old plain static HTML files are still present as a fallback, but the main website is the Next.js app in `app/`.
