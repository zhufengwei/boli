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

type PaginatedResult<T> = {
  docs: T[];
  totalPages: number;
  totalDocs: number;
};

/**
 * Read every page instead of silently truncating counts at Payload's page limit.
 * Keep the page size bounded so large catalogues do not create one oversized query.
 */
async function collectAllPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResult<T>>,
): Promise<{ docs: T[]; totalDocs: number }> {
  const firstPage = await fetchPage(1);
  const docs = [...firstPage.docs];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const result = await fetchPage(page);
    docs.push(...result.docs);
  }

  return { docs, totalDocs: firstPage.totalDocs };
}

function relationId(value: ProductRow["series"]): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "object") return String(value.id);
  return String(value);
}

export async function ProductCategoryFilter() {
  let categories: ProductCategoryFilterItem[];
  let total: number;

  try {
    const payload = await getPayload({ config });
    const [categoryResult, productResult] = await Promise.all([
      collectAllPages<CategoryRow>((page) =>
        payload.find({
          collection: "product-series",
          depth: 0,
          limit: 200,
          page,
          pagination: true,
          sort: "sortOrder",
          locale: "zh",
          fallbackLocale: "en",
          overrideAccess: true,
        }) as Promise<PaginatedResult<CategoryRow>>,
      ),
      collectAllPages<ProductRow>((page) =>
        payload.find({
          collection: "products",
          depth: 0,
          limit: 500,
          page,
          pagination: true,
          draft: true,
          sort: "id",
          overrideAccess: true,
        }) as Promise<PaginatedResult<ProductRow>>,
      ),
    ]);

    const counts = new Map<string, number>();
    for (const product of productResult.docs) {
      const id = relationId(product.series);
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }

    categories = categoryResult.docs.map((category) => {
      const id = String(category.id);
      return {
        id,
        name: category.name?.trim() || category.code?.trim() || `分类 ${id}`,
        count: counts.get(id) ?? 0,
      };
    });
    total = productResult.totalDocs;
  } catch (error) {
    console.warn("Unable to load product categories for the products list filter.", error);
    return null;
  }

  return <ProductCategoryFilterBar categories={categories} total={total} />;
}
