import { describe, expect, it, vi } from "vitest";
import { collectAllPages, relationId } from "../product-category-counts";

describe("collectAllPages", () => {
  it("reads every page and preserves the server-reported total", async () => {
    const fetchPage = vi.fn(async (page: number) => {
      const pages = [
        { docs: ["a", "b"], totalPages: 3, totalDocs: 5 },
        { docs: ["c", "d"], totalPages: 3, totalDocs: 5 },
        { docs: ["e"], totalPages: 3, totalDocs: 5 },
      ];
      return pages[page - 1];
    });

    await expect(collectAllPages(fetchPage)).resolves.toEqual({
      docs: ["a", "b", "c", "d", "e"],
      totalDocs: 5,
    });
    expect(fetchPage).toHaveBeenNthCalledWith(1, 1);
    expect(fetchPage).toHaveBeenNthCalledWith(2, 2);
    expect(fetchPage).toHaveBeenNthCalledWith(3, 3);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it("handles a collection with no documents", async () => {
    const fetchPage = vi.fn(async () => ({
      docs: [],
      totalPages: 0,
      totalDocs: 0,
    }));

    await expect(collectAllPages(fetchPage)).resolves.toEqual({
      docs: [],
      totalDocs: 0,
    });
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });
});

describe("relationId", () => {
  it("normalizes scalar and populated relationship IDs", () => {
    expect(relationId(42)).toBe("42");
    expect(relationId("series-a")).toBe("series-a");
    expect(relationId({ id: 42 })).toBe("42");
    expect(relationId(null)).toBeNull();
    expect(relationId(undefined)).toBeNull();
  });
});
