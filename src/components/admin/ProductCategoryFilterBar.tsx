"use client";

import { useListQuery } from "@payloadcms/ui";

export type ProductCategoryFilterItem = {
  id: string;
  name: string;
  count: number;
};

type ListQueryShape = {
  query?: { where?: unknown };
  refineListData?: (incoming: Record<string, unknown>) => Promise<void> | void;
  handleWhereChange?: (where: Record<string, unknown> | undefined) => Promise<void> | void;
};

function selectedCategoryId(where: unknown): string | null {
  if (!where || typeof where !== "object") return null;
  if (Array.isArray(where)) {
    for (const item of where) {
      const found = selectedCategoryId(item);
      if (found) return found;
    }
    return null;
  }
  const record = where as Record<string, unknown>;
  const series = record.series;
  if (series && typeof series === "object" && !Array.isArray(series)) {
    const equals = (series as Record<string, unknown>).equals;
    if (typeof equals === "string" || typeof equals === "number") return String(equals);
  }
  for (const value of Object.values(record)) {
    if (value && typeof value === "object") {
      const found = selectedCategoryId(value);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 产品管理列表顶部的分类筛选：查看全部产品，或只显示某个产品分类下的产品。
 */
export function ProductCategoryFilterBar({
  categories,
  total,
}: {
  categories: ProductCategoryFilterItem[];
  total: number;
}) {
  const listQuery = useListQuery() as ListQueryShape;
  const activeId = selectedCategoryId(listQuery.query?.where);

  const applyFilter = (categoryId: string | null) => {
    const where = categoryId ? { series: { equals: categoryId } } : undefined;
    if (typeof listQuery.refineListData === "function") {
      void listQuery.refineListData({ where, page: 1 });
    } else if (typeof listQuery.handleWhereChange === "function") {
      void listQuery.handleWhereChange(where);
    }
  };

  return (
    <section className="product-category-filter" aria-label="按产品分类筛选产品">
      <div className="product-category-filter__head">
        <span className="product-category-filter__title">按产品分类筛选</span>
        <span className="product-category-filter__hint">
          点击分类查看该分类下的产品，或选择「全部产品」查看所有产品
        </span>
      </div>
      <div className="product-category-filter__list">
        <button
          type="button"
          className={[
            "product-category-filter__button",
            "product-category-filter__button--all",
            activeId === null ? "product-category-filter__button--active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-pressed={activeId === null}
          onClick={() => applyFilter(null)}
        >
          <span className="product-category-filter__name">全部产品</span>
          <span className="product-category-filter__count">{total}</span>
        </button>
        {categories.map((category) => {
          const isActive = activeId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              className={[
                "product-category-filter__button",
                isActive ? "product-category-filter__button--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-pressed={isActive}
              onClick={() => applyFilter(category.id)}
              title={`只看「${category.name}」下的产品`}
            >
              <span className="product-category-filter__icon" aria-hidden="true" />
              <span className="product-category-filter__name">{category.name}</span>
              <span className="product-category-filter__count">{category.count}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
