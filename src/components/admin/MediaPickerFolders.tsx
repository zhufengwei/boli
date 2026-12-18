import config from "@payload-config";
import { getPayload } from "payload";
import {
  MediaPickerFolderFilter,
  type MediaPickerFolderNode,
} from "./MediaPickerFolderFilter";

type FolderRow = {
  id: number | string;
  name: string;
  folder?: number | string | { id: number | string } | null;
};

type MediaRow = {
  folder?: number | string | { id: number | string } | null;
};

function relationId(value: FolderRow["folder"]): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "object") return String(value.id);
  return String(value);
}

export async function MediaPickerFolders() {
  let folders: FolderRow[] = [];
  const ownCountByFolder = new Map<string, number>();

  try {
    const payload = await getPayload({ config });
    const [folderResult, mediaResult] = await Promise.all([
      payload.find({
        collection: "payload-folders",
        depth: 0,
        limit: 200,
        pagination: false,
        sort: "createdAt",
        overrideAccess: true,
      }),
      payload.find({
        collection: "media",
        depth: 0,
        limit: 1000,
        pagination: false,
        overrideAccess: true,
      }),
    ]);
    folders = folderResult.docs as unknown as FolderRow[];
    for (const doc of mediaResult.docs as unknown as MediaRow[]) {
      const folderId = relationId(doc.folder);
      if (folderId) {
        ownCountByFolder.set(folderId, (ownCountByFolder.get(folderId) ?? 0) + 1);
      }
    }
  } catch (error) {
    console.warn("Unable to load media folders for the media picker.", error);
    return null;
  }

  const nodes = new Map<string, MediaPickerFolderNode>();
  for (const folder of folders) {
    const id = String(folder.id);
    nodes.set(id, {
      id,
      name: folder.name,
      ownCount: ownCountByFolder.get(id) ?? 0,
      totalCount: 0,
      children: [],
    });
  }

  const roots: MediaPickerFolderNode[] = [];
  for (const folder of folders) {
    const id = String(folder.id);
    const node = nodes.get(id);
    if (!node) continue;
    const parentId = relationId(folder.folder);
    const parent = parentId ? nodes.get(parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  const finalize = (list: MediaPickerFolderNode[]): number => {
    list.sort(
      (a, b) =>
        a.name.localeCompare(b.name, "zh-Hans-CN") || Number(a.id) - Number(b.id),
    );
    let total = 0;
    for (const item of list) {
      item.totalCount = item.ownCount + finalize(item.children);
      total += item.totalCount;
    }
    return total;
  };
  finalize(roots);

  return <MediaPickerFolderFilter folders={roots} />;
}
