import type { CollectionId } from "@/lib/catalog";

export function CollectionMark({
  id,
  label,
}: {
  id: CollectionId;
  label?: string;
}) {
  const a11y = label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true as const };
  return (
    <svg className="collection-mark" viewBox="0 0 72 72" fill="none" {...a11y} focusable="false">
      {id === "sc" && (
        <>
          <path
            d="M17 17h38l-5.4 41.2A5 5 0 0 1 44.6 63H27.4a5 5 0 0 1-5-4.8L17 17Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.06"
          />
          <ellipse cx="36" cy="17" rx="19" ry="5.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M23.5 26.5 25.7 47" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
          <path d="M43 51.5c5.4-1.8 9.8-1.3 14 .6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
        </>
      )}
      {id === "dc" && (
        <>
          <path
            d="M14 16h44l-6 42.5a5.2 5.2 0 0 1-5.15 4.5H25.15A5.2 5.2 0 0 1 20 58.5L14 16Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.05"
          />
          <path
            d="M21.5 21.5h29l-4.4 34.3a3.6 3.6 0 0 1-3.56 3.2H29.46a3.6 3.6 0 0 1-3.56-3.2L21.5 21.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.65"
            strokeLinejoin="round"
          />
          <ellipse cx="36" cy="16" rx="22" ry="5.6" stroke="currentColor" strokeWidth="1.6" />
          <ellipse cx="36" cy="21.5" rx="14.5" ry="3.6" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.55" />
          <path d="M21 32.5 22.8 49" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
        </>
      )}
      {id === "st" && (
        <>
          <rect x="21" y="15" width="30" height="9" rx="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M30 15c0-4 2-6 6-6s6 2 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M24 29c-5.3 2.4-7.4 7.3-6.9 13.6l1.6 13.7C19.3 61 23 63 28 63h16c5 0 8.7-2 9.3-6.7l1.6-13.7C55.4 36.3 53.3 31.4 48 29H24Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.06"
          />
          <path d="M23 37.5v14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          <path d="M21.5 24.5h29" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.5" />
        </>
      )}
      {id === "wk" && (
        <>
          <path
            d="M24 24c-4 7.5-5.7 17.8-4.1 28 .9 6 5.4 10.4 11.4 11h12.4c6-.6 10.5-5 11.4-11 1.6-10.2-.1-20.5-4.1-28H24Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.06"
          />
          <path d="M24 24 11.5 12.5c5.6 1.2 10.3 4 14.2 8.4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path
            d="M50 28.5c9.8-.8 15.5 6.8 12.6 18-1.5 5.8-6 9.5-12.2 10.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="38" cy="24" rx="14" ry="4" stroke="currentColor" strokeWidth="1.5" />
          <path d="M24.5 34c-1.2 7.2-1 14.5.4 21.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
        </>
      )}
    </svg>
  );
}
