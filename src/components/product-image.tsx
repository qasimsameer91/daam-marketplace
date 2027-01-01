import { Image } from "@/components/remote-image";
import { StyleSheet, View } from "react-native";
import { colors } from "@/lib/theme";
import { Icon } from "./icon";

/** Card / gallery photo. Cut-outs sit uncropped on white; missing photos get a neutral placeholder. */
export function ProductImage({
  uri,
  label,
  height = 150,
  cutout = false,
}: {
  uri: string | null;
  label: string;
  height?: number;
  cutout?: boolean;
}) {
  if (!uri) {
    return (
      <View
        style={[styles.box, styles.placeholder, { height }]}
        accessibilityLabel={label}
        accessible
      >
        <Icon name="cellphone" size={36} color="slate" />
      </View>
    );
  }
  return (
    <View style={[styles.box, { height, backgroundColor: cutout ? colors.paper : colors.pearl }]}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        transition={200}
        recyclingKey={uri}
        accessibilityLabel={label}
        cachePolicy="memory-disk"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: "100%", borderRadius: 10, overflow: "hidden" },
  placeholder: { backgroundColor: colors.pearl, alignItems: "center", justifyContent: "center" },
});
