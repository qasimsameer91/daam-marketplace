import { useState } from "react";
import {
  Image as RNImage,
  type ImageResizeMode,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
} from "react-native";
import { fallbackImageUrl, imageUrl } from "@/lib/image-url";

type Source = string | number | { uri: string } | null | undefined;

/**
 * Photos and the logo, drawn with React Native's own image view (Android's built-in Fresco
 * loader), from the same URLs pakfon.com uses (lib/image-url.ts). Takes the few expo-image
 * props the app used, so screens only swap the import.
 */
export function Image({
  source,
  style,
  contentFit = "cover",
  accessibilityLabel,
  width,
}: {
  source: Source;
  style?: StyleProp<ImageStyle>;
  contentFit?: "cover" | "contain" | "fill";
  accessibilityLabel?: string;
  /** Slot width in px, to pick the 480 or 960 copy of a catalog photo (default 480). */
  width?: number;
  // Accepted for compatibility, not used by the native view.
  transition?: number;
  recyclingKey?: string;
  cachePolicy?: string;
  priority?: string;
  contentPosition?: unknown;
}) {
  const raw = typeof source === "string" ? source : typeof source === "object" && source ? source.uri : null;
  // The photo whose smaller copy failed; a new photo starts on its smaller copy again.
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const failed = raw !== null && failedFor === raw;

  let img: ImageSourcePropType | null = null;
  if (typeof source === "number") img = source;
  else if (raw) {
    const fallback = fallbackImageUrl(raw, width);
    img = { uri: failed && fallback ? fallback : imageUrl(raw, width) };
  }
  if (!img) return null;

  const resizeMode: ImageResizeMode = contentFit === "fill" ? "stretch" : contentFit;
  return (
    <RNImage
      source={img}
      style={style}
      resizeMode={resizeMode}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      onError={() => {
        if (!failed && raw && fallbackImageUrl(raw, width)) setFailedFor(raw);
      }}
    />
  );
}
