import config from "@payload-config";
import { getPayload } from "payload";
import {
  ProductCategoryFilterBar,
  type ProductCategoryFilterItem,
} from "./ProductCategoryFilterBar";

type CategoryRow = {
  id: number | string;
  name?: string;
  code?: string;
};

type ProductRow = {
  series?: number | string | { id: number | string } | null;
};

function relationId(value: ProductRow["series"]): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "object") return String(value.id);
  return String(value);
}

export async function ProductCategoryFilter() {
  let items: ProductCategoryFilterItem[] = [];
  let total = 0;

  try {
    const payload = await getPayload({ config });
    const [categoryResult, productResult] = await Promise.all([
      payload.find({
        collection: "product-series",
        depth: 0,
        limit: 200,
        pagination: false,
        sort: "sortOrder",
        locale: "zh",
        fallbackLocale: "en",
        overrideAccess: true,
      }),
      payload.find({
        collection: "products",
        depth: 0,
        limit: 1000,
        pagination: false,
        draft: true,
        overrideAccess: true,
      }),
    ]);
    const categoryDocs = categoryResult.docs as unknown as CategoryRow[];
    const productDocs = productResult.docs as unknown as ProductRow[];
    total = productDocs.length;

    const counts = new Map<string, number>();
    for (const product of productDocs) {
      const id = relationId(product.series);
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }

    items = categoryDocs.map((category) => {
      const id = String(category.id);
      return {
        id,
        name: category.name?.trim() || category.code?.trim() || `分类 ${id}`,
        count: counts.get(id) ?? 0,
      };
    });
  } catch (error) {
    console.warn("Unable to load product categories for the products list filter.", error);
    return null;
  }

  return <ProductCategoryFilterBar categories={items} total={total} />;
}
