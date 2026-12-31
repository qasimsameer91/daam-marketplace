import { Platform, Text, type TextProps, type TextStyle } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, interFor, naskhFor, fonts, type ColorToken, type Weight } from "@/lib/theme";

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function textOf(children: TextProps["children"]): string {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map((c) => (typeof c === "string" || typeof c === "number" ? String(c) : "")).join("");
  return "";
}

export interface TProps extends TextProps {
  /** font-size (px, as computed on the website at 390 px). */
  s: number;
  /** line-height (px). */
  lh?: number;
  w?: Weight;
  /** letter-spacing (px). */
  ls?: number;
  c?: ColorToken;
  align?: TextStyle["textAlign"];
  /** Heading: Noto Nastaliq Urdu in Urdu (the web's h1–h3), else Naskh. */
  h?: boolean;
  /** `text-wrap: balance` (web) / balanced line breaks (Android). */
  balance?: boolean;
  upper?: boolean;
}

/**
 * Text with the website's exact metrics. Latin text is Inter (the website's face on Android);
 * Urdu text is Noto Naskh Arabic (body) or Noto Nastaliq Urdu (headings) with the taller Urdu
 * line heights the website uses (1.6 body, 1.75 headings) and no letter-spacing.
 */
export function T({ s, lh, w = 400, ls, c = "ink", align, h, balance, upper, style, children, ...rest }: TProps) {
  const { locale } = useI18n();
  const urdu = locale === "ur" && ARABIC.test(textOf(children));
  const family = urdu ? (h ? (w >= 700 ? fonts.nastaliqBold : fonts.nastaliq) : naskhFor(w)) : interFor(w);
  const lineHeight = urdu ? Math.round(s * (h ? 1.75 : 1.6) * 10) / 10 : (lh ?? Math.round(s * 1.5 * 10) / 10);
  const web = Platform.OS === "web" && balance ? ({ textWrap: "balance" } as unknown as TextStyle) : null;
  return (
    <Text
      {...rest}
      textBreakStrategy={balance ? "balanced" : rest.textBreakStrategy}
      style={[
        {
          fontFamily: family,
          fontSize: s,
          lineHeight,
          letterSpacing: urdu ? 0 : (ls ?? 0),
          color: colors[c],
          includeFontPadding: false,
          textTransform: upper ? "uppercase" : undefined,
          ...(align ? { textAlign: align } : null),
          ...(locale === "ur" ? { writingDirection: urdu ? "rtl" : "ltr" } : null),
        },
        web,
        style,
      ]}
    >
      {children}
    </Text>
  );
}
