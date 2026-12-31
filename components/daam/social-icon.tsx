import type { PakfonSocialId } from "@/lib/site";

/**
 * Small, simplified brand marks for Pakfon's social links (currentColor, 24px grid, no extra
 * dependency). Decorative only: the link next to it carries the visible name.
 */
export function SocialIcon({ id, className }: { id: PakfonSocialId; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    width: 24,
    height: 24,
    "aria-hidden": true,
    focusable: false,
    className,
  } as const;
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  switch (id) {
    case "youtube":
      return (
        <svg {...common} fill="currentColor">
          <path
            fillRule="evenodd"
            d="M6.5 4.5h11A3.5 3.5 0 0 1 21 8v8a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 16V8a3.5 3.5 0 0 1 3.5-3.5ZM10 8.75v6.5L15.5 12 10 8.75Z"
          />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common} fill="currentColor">
          <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.7v8h3.3Z" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} {...stroke}>
          <path d="M4.5 4.5 19.5 19.5M19.5 4.5 4.5 19.5" />
        </svg>
      );
    case "pinterest":
      return (
        <svg {...common} {...stroke}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M10.5 19.5 12.5 9M11.4 7.5h2.1a3 3 0 0 1 0 6h-2.3" />
        </svg>
      );
    case "medium":
      return (
        <svg {...common} fill="currentColor">
          <ellipse cx="7" cy="12" rx="5" ry="5.5" />
          <ellipse cx="16.25" cy="12" rx="2.5" ry="5.2" />
          <ellipse cx="21.25" cy="12" rx="1" ry="4.6" />
        </svg>
      );
    case "reddit":
      return (
        <svg {...common} {...stroke}>
          <ellipse cx="12" cy="14.5" rx="8" ry="5.5" />
          <path d="M12 9 13.5 3.5l4 1" />
          <circle cx="18.5" cy="4.5" r="1.25" />
          <path d="M9.5 17c1.5 1 3.5 1 5 0" />
          <circle cx="9" cy="13.5" r=".75" fill="currentColor" />
          <circle cx="15" cy="13.5" r=".75" fill="currentColor" />
        </svg>
      );
    case "producthunt":
      return (
        <svg {...common} {...stroke}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M10 17V7.5h3.25a2.75 2.75 0 0 1 0 5.5H10" />
        </svg>
      );
  }
}
