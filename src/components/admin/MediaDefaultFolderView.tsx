"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const MEDIA_ROOT = "/admin/collections/media/payload-folders";

/**
 * 管理员尚未手动切换过媒体库视图时，默认进入「按文件夹」视图，
 * 以文件夹层级浏览图片；仍然可以点击「所有媒体库」切回平铺列表。
 */
export function MediaDefaultFolderView() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname !== "/admin/collections/media") return;
    let cancelled = false;
    const ensureFolderView = async () => {
      try {
        const response = await fetch(
          "/api/payload-preferences/collection-media?depth=0",
          { credentials: "include" },
        );
        if (!response.ok) return;
        const preference = (await response.json()) as {
          value?: { listViewType?: string } | null;
        };
        const listViewType = preference?.value?.listViewType;
        if (cancelled) return;
        if (!listViewType || listViewType === "folders") {
          router.replace(MEDIA_ROOT);
        }
      } catch {
        // 忽略偏好读取失败，保留 Payload 默认列表视图。
      }
    };
    void ensureFolderView();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  return null;
}
