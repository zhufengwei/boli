"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const FOLDER_CARD_SELECTOR = ".folder-file-card--folder";
const DRAG_THRESHOLD_PX = 6;

type FiberLike = {
  return?: FiberLike | null;
  memoizedProps?: {
    item?: {
      itemKey?: string;
      relationTo?: string;
      value?: { id?: number | string };
    };
  };
};

function folderIdFromCard(card: Element): string | null {
  const fiberKey = Object.keys(card).find(
    (key) =>
      key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$"),
  );
  if (!fiberKey) return null;
  let fiber = (card as unknown as Record<string, unknown>)[fiberKey] as FiberLike | null | undefined;
  for (let depth = 0; depth < 8 && fiber; depth += 1) {
    const item = fiber.memoizedProps?.item;
    if (
      item &&
      (item.relationTo === "payload-folders" ||
        item.itemKey?.startsWith("payload-folders-"))
    ) {
      const id =
        item.value?.id ?? item.itemKey?.replace("payload-folders-", "");
      if (id !== undefined && id !== null && String(id).length > 0) {
        return String(id);
      }
    }
    fiber = fiber.return ?? null;
  }
  return null;
}

/**
 * Payload 原生文件夹视图默认为「单击选中、双击进入」。
 * 这里将媒体库文件夹卡片改为单击（或键盘 Enter）直接进入该文件夹，
 * 显示其中的子文件夹和图片。
 */
export function MediaFolderSingleClick() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!pathname?.startsWith("/admin/collections/media")) return;

    let downCard: Element | null = null;
    let downX = 0;
    let downY = 0;

    const openCard = (card: Element) => {
      const id = folderIdFromCard(card);
      if (!id) return false;
      router.push(`/admin/collections/media/payload-folders/${encodeURIComponent(id)}`);
      return true;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) {
        downCard = null;
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("button, a, input, .popup")) {
        downCard = null;
        return;
      }
      downCard = target?.closest(FOLDER_CARD_SELECTOR) ?? null;
      downX = event.clientX;
      downY = event.clientY;
    };

    const onPointerUp = (event: PointerEvent) => {
      const card = downCard;
      downCard = null;
      if (event.button !== 0 || !card || !card.isConnected) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("button, a, input, .popup")) return;
      const moved = Math.hypot(event.clientX - downX, event.clientY - downY);
      if (moved > DRAG_THRESHOLD_PX) return;
      if (openCard(card)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest(FOLDER_CARD_SELECTOR);
      if (!card) return;
      if (openCard(card)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [pathname, router]);

  return null;
}
