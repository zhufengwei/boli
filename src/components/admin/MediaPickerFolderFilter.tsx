"use client";

import { useListDrawerContext, useListQuery } from "@payloadcms/ui";
import { useState } from "react";

export type MediaPickerFolderNode = {
  id: string;
  name: string;
  ownCount: number;
  totalCount: number;
  children: MediaPickerFolderNode[];
};

type FlatFolder = {
  node: MediaPickerFolderNode;
  depth: number;
};

type ListQueryShape = {
  refineListData?: (incoming: Record<string, unknown>) => Promise<void> | void;
  handleWhereChange?: (where: Record<string, unknown>) => Promise<void> | void;
};

function flattenFolders(nodes: MediaPickerFolderNode[], depth = 0): FlatFolder[] {
  const items: FlatFolder[] = [];
  for (const node of nodes) {
    items.push({ node, depth });
    items.push(...flattenFolders(node.children, depth + 1));
  }
  return items;
}

function collectFolderIds(node: MediaPickerFolderNode): string[] {
  const ids = [node.id];
  for (const child of node.children) {
    ids.push(...collectFolderIds(child));
  }
  return ids;
}

/**
 * 仅在媒体选择抽屉（产品主图/图集/款式图等上传字段的「从现有中选择」）中显示：
 * 按媒体库文件夹层级筛选图片，点击某个文件夹只显示该文件夹及其子文件夹中的图片。
 */
export function MediaPickerFolderFilter({
  folders,
}: {
  folders: MediaPickerFolderNode[];
}) {
  const { isInDrawer } = useListDrawerContext();
  const listQuery = useListQuery() as ListQueryShape;
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  if (!isInDrawer) return null;

  const flatFolders = flattenFolders(folders);
  const totalImages = folders.reduce((sum, node) => sum + node.totalCount, 0);

  const applyFilter = (node: MediaPickerFolderNode | null) => {
    setActiveFolderId(node ? node.id : null);
    const where = node ? { folder: { in: collectFolderIds(node) } } : {};
    if (typeof listQuery.refineListData === "function") {
      void listQuery.refineListData({ where, page: 1 });
    } else if (typeof listQuery.handleWhereChange === "function") {
      void listQuery.handleWhereChange(where);
    }
  };

  if (folders.length === 0) return null;

  const renderButton = (node: MediaPickerFolderNode, depth: number) => {
    const isActive = activeFolderId === node.id;
    return (
      <button
        key={node.id}
        type="button"
        className={[
          "media-picker-folders__button",
          depth > 0 ? "media-picker-folders__button--nested" : "",
          isActive ? "media-picker-folders__button--active" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-pressed={isActive}
        onClick={() => applyFilter(node)}
        title={`只看「${node.name}」文件夹中的图片`}
      >
        {depth > 0 && <span className="media-picker-folders__branch" aria-hidden="true">└</span>}
        <span className="media-picker-folders__icon" aria-hidden="true" />
        <span className="media-picker-folders__name">{node.name}</span>
        <span className="media-picker-folders__count">{node.totalCount}</span>
      </button>
    );
  };

  return (
    <section className="media-picker-folders" aria-label="按分类文件夹选择图片">
      <div className="media-picker-folders__head">
        <span className="media-picker-folders__title">按分类选择图片</span>
        <span className="media-picker-folders__hint">
          点击文件夹，只显示该分类下的图片
        </span>
      </div>
      <div className="media-picker-folders__list">
        <button
          type="button"
          className={[
            "media-picker-folders__button",
            "media-picker-folders__button--all",
            activeFolderId === null ? "media-picker-folders__button--active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-pressed={activeFolderId === null}
          onClick={() => applyFilter(null)}
        >
          <span className="media-picker-folders__name">全部图片</span>
          <span className="media-picker-folders__count">{totalImages}</span>
        </button>
        {flatFolders.map(({ node, depth }) => renderButton(node, depth))}
      </div>
    </section>
  );
}
