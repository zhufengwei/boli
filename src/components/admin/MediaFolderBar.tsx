import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";

type FolderRow = {
  id: number | string;
  name: string;
  folder?: number | string | { id: number | string } | null;
};

function parentIdOf(folder: FolderRow): string | null {
  const parent = folder.folder;
  if (parent === null || parent === undefined) return null;
  if (typeof parent === "object") return String(parent.id);
  return String(parent);
}

export async function MediaFolderBar() {
  let folders: FolderRow[] = [];
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "payload-folders",
      depth: 0,
      limit: 200,
      pagination: false,
      sort: "createdAt",
    });
    folders = result.docs as unknown as FolderRow[];
  } catch (error) {
    console.warn("Unable to load media folders for the media list view.", error);
    return null;
  }

  const byId = new Map(folders.map((folder) => [String(folder.id), folder]));
  const pathFor = (folder: FolderRow) => {
    const names = [folder.name];
    const seen = new Set([String(folder.id)]);
    let parentId = parentIdOf(folder);
    while (parentId && !seen.has(parentId)) {
      seen.add(parentId);
      const parent = byId.get(parentId);
      if (!parent) break;
      names.unshift(parent.name);
      parentId = parentIdOf(parent);
    }
    return names.join(" / ");
  };
  const sorted = [...folders].sort(
    (a, b) => pathFor(a).localeCompare(pathFor(b), "zh-Hans-CN") || Number(a.id) - Number(b.id),
  );

  return (
    <nav className="media-folder-bar" aria-label="媒体分类文件夹">
      <span className="media-folder-bar__label">分类文件夹</span>
      <Link className="media-folder-chip media-folder-chip--active" href="/admin/collections/media">
        全部图片
      </Link>
      {sorted.map((folder) => {
        const label = pathFor(folder);
        return (
          <Link
            key={String(folder.id)}
            className="media-folder-chip"
            href={`/admin/collections/media/payload-folders/${folder.id}`}
            title={`查看文件夹：${label}`}
          >
            {label}
          </Link>
        );
      })}
      {sorted.length === 0 && <span className="media-folder-bar__empty">还没有文件夹</span>}
      <Link className="media-folder-bar__manage" href="/admin/collections/media/payload-folders">
        新建 / 管理文件夹
      </Link>
    </nav>
  );
}
