// Curated collections: hand-grouped sets of categories, shared by the home
// page "Curated collections" tiles and the products page filter.
export type CollectionGroup = {
  key: string;
  label: string;
  categories: string[];
};

export const COLLECTION_GROUPS: CollectionGroup[] = [
  {
    key: "tech",
    label: "Tech & gear",
    categories: ["Laptops & Tablets", "Smartphones", "Tech Accessories"],
  },
  {
    key: "home",
    label: "Home & living",
    categories: ["Furniture & Decor", "Kitchen & Dining"],
  },
  {
    key: "beauty",
    label: "Beauty & wellness",
    categories: ["Beauty", "Fragrances"],
  },
  {
    key: "active",
    label: "Sports & outdoors",
    categories: ["Sports & Outdoor"],
  },
];

// The products API accepts several category names joined by commas.
export const collectionCategoryParam = (c: CollectionGroup) =>
  c.categories.join(",");

export const collectionHref = (c: CollectionGroup) =>
  `/products?category=${encodeURIComponent(collectionCategoryParam(c))}`;

export const getCollection = (key: string) =>
  COLLECTION_GROUPS.find((c) => c.key === key)!;

// Only products with a studio photo are listed on the storefront.
export const STUDIO_IMAGE_PREFIX = "https://cdn.dummyjson.com/";
