import Storefront from "@/components/Storefront";
import { getProducts } from "@/lib/api";

export default async function HomePage() {
  const products = await getProducts();
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.slice(0, 12).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.name,
        image: product.image,
        description: product.description || product.weight,
        category: product.category,
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: Number(product.price || 0),
          availability: Number(product.stock || 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        },
      },
    })),
  };

  return (
    <>
      <Storefront initialProducts={products} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
    </>
  );
}
