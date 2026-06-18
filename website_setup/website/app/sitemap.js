export default function sitemap() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sistergold.example.com";

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      priority: 1,
    },
    {
      url: `${siteUrl}/#collections`,
      lastModified: new Date(),
      priority: 0.8,
    },
    {
      url: `${siteUrl}/#shop`,
      lastModified: new Date(),
      priority: 0.9,
    },
    {
      url: `${siteUrl}/#contact`,
      lastModified: new Date(),
      priority: 0.6,
    },
  ];
}
