import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sistergold.example.com";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sister Gold | 1 Gram Gold Jewellery Online",
    template: "%s | Sister Gold",
  },
  description:
    "Shop Sister Gold 1 gram gold plated jewellery including chains, earrings, bangles, rings, and daily wear gift sets.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    title: "Sister Gold | 1 Gram Gold Jewellery Online",
    description: "Elegant 1 gram gold plated jewellery for everyday style, gifting, and festive occasions.",
    url: "/",
    images: [
      {
        url: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 800,
        alt: "Gold jewellery display",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sister Gold | 1 Gram Gold Jewellery Online",
    description: "Elegant 1 gram gold plated jewellery for everyday style, gifting, and festive occasions.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  const jewelryStoreSchema = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: "Sister Gold",
    description: "1 gram gold plated jewellery store with chains, earrings, bangles, rings, and gift-ready pieces.",
    url: siteUrl,
    priceRange: "INR",
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jewelryStoreSchema) }}
        />
      </body>
    </html>
  );
}
