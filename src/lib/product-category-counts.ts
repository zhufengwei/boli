export type PaginatedResult<T> = {
  docs: T[];
  totalPages: number;
  totalDocs: number;
};

/**
 * Read every page instead of silently truncating counts at Payload's page limit.
 * Keep the page size bounded so large catalogues do not create one oversized query.
 */
export async function collectAllPages<T>(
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

export function relationId(
  value: number | string | { id: number | string } | null | undefined,
): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "object") return String(value.id);
  return String(value);
}
