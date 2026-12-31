import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, fonts, type ColorToken } from "@/lib/theme";

export type TxtVariant =
  "display" | "title" | "heading" | "body" | "bodyBold" | "caption" | "mono" | "monoBold" | "label";

interface TxtProps extends TextProps {
  variant?: TxtVariant;
  color?: ColorToken;
  align?: TextStyle["textAlign"];
}

const SIZES: Record<TxtVariant, { size: number; line: number }> = {
  display: { size: 30, line: 34 },
  title: { size: 22, line: 28 },
  heading: { size: 17, line: 22 },
  body: { size: 15, line: 21 },
  bodyBold: { size: 15, line: 21 },
  caption: { size: 12, line: 16 },
  label: { size: 13, line: 18 },
  mono: { size: 15, line: 20 },
  monoBold: { size: 17, line: 22 },
};

function family(variant: TxtVariant, urdu: boolean): string {
  // Prices, specs, grades and IMEI digits are always Geist Mono.
  if (variant === "mono") return fonts.mono;
  if (variant === "monoBold") return fonts.monoBold;
  if (urdu)
    return variant === "body" || variant === "caption" || variant === "label"
      ? fonts.urdu
      : fonts.urduBold;
  switch (variant) {
    case "display":
      return fonts.display;
    case "title":
    case "heading":
    case "bodyBold":
      return fonts.sansBold;
    case "label":
      return fonts.sansMedium;
    default:
      return fonts.sans;
  }
}

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Text with no Urdu letters (product names, specs) keeps Geist even in Urdu mode. */
function hasUrdu(children: TextProps["children"]): boolean {
  if (typeof children === "string") return ARABIC_SCRIPT.test(children);
  if (Array.isArray(children))
    return children.some((c) => typeof c === "string" && ARABIC_SCRIPT.test(c));
  return true;
}

/** All app text. Picks Geist / Geist Mono / Noto Nastaliq Urdu from the variant and language. */
export function Txt({
  variant = "body",
  color = "ink",
  align,
  style,
  children,
  ...rest
}: TxtProps) {
  const { locale } = useI18n();
  const urduText = locale === "ur" && hasUrdu(children);
  const urdu = urduText && variant !== "mono" && variant !== "monoBold";
  const s = SIZES[variant];
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        {
          fontFamily: family(variant, urdu),
          fontSize: urdu ? s.size - 1 : s.size,
          // Nastaliq needs much taller lines.
          lineHeight: urdu ? Math.round(s.size * 2.1) : s.line,
          color: colors[color],
          textAlign: align ?? "auto",
          // Latin text (names, specs, prices) keeps LTR so it truncates at the end, not the start.
          writingDirection: urduText ? "rtl" : "ltr",
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ base: { includeFontPadding: false } });
