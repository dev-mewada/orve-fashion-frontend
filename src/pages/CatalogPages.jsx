import CatalogExplorer from '../components/CatalogExplorer';

const ACCESSORY_TABS = [
  { slug: 'accessories,mens-accessories,womens-accessories', label: 'All Accessories' },
  { slug: 'accessories', label: 'General Accessories' },
  { slug: 'mens-accessories', label: "Men's Accessories" },
  { slug: 'womens-accessories', label: "Women's Accessories" },
];

export function ShopAllPage() {
  return (
    <CatalogExplorer
      eyebrow="Archive & Runway"
      title="Shop All Collections"
      description="Explore the complete 120-piece ORVÉ contemporary wardrobe across Men's Fashion, Women's Fashion, Kids' Fashion, and Accessories."
      heroImage="/images/hero-runway.jpg"
    />
  );
}

export function WomenPage() {
  return (
    <CatalogExplorer
      eyebrow="01 / Women's Fashion"
      title="Women's Runway"
      description="Dresses, handloom sarees, embroidered kurtis, co-ord sets, tailoring, and outerwear crafted in contemporary silhouettes."
      fixedCategory="women"
      heroImage="/images/women-editorial.jpg"
    />
  );
}

export function MenPage() {
  return (
    <CatalogExplorer
      eyebrow="02 / Men's Fashion"
      title="Men's Runway"
      description="Oversized tees, tailored shirts, heavyweight hoodies, selvedge denim, blazers, and ethnic bandhgala ensembles."
      fixedCategory="men"
      heroImage="/images/men-editorial.jpg"
    />
  );
}

export function KidsPage() {
  return (
    <CatalogExplorer
      eyebrow="03 / Kids' Fashion"
      title="Kids' Runway"
      description="Playful contemporary essentials for children—cotton tees, party dresses, festive ethnic wear, hoodies, denim, and organic baby sets."
      fixedCategory="kids"
      heroImage="/images/kids-boys-tshirt.jpg"
    />
  );
}

export function AccessoriesPage() {
  return (
    <CatalogExplorer
      eyebrow="04 / Objects & Accents"
      title="Accessories"
      description="Watches, sunglasses, full-grain leather bags, wallets, belts, scarves, and sculptural jewellery across General, Men's, and Women's edits."
      collectionTabs={ACCESSORY_TABS}
      heroImage="/images/accessories-editorial.jpg"
    />
  );
}

export function SearchResultsPage() {
  return (
    <CatalogExplorer
      eyebrow="Digital Archive Search"
      title="Search Collection"
      description="Filter ORVÉ pieces by silhouette, material, SKU, price bracket in INR, or collection."
      enableSearchFocus
    />
  );
}
