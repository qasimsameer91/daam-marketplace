import { StyleSheet, View } from "react-native";
import { colors, space } from "@/lib/theme";
import { Txt } from "./txt";

/** One spec row: label on the start side, value (Geist Mono unless `plain`) on the end side. */
export function KeyValue({
  label,
  value,
  plain = false,
}: {
  label: string;
  value: string;
  plain?: boolean;
}) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Txt variant="label" color="slate" style={styles.label}>
        {label}
      </Txt>
      <Txt variant={plain ? "body" : "mono"} style={styles.value}>
        {value}
      </Txt>
    </View>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: space.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  label: { width: "38%" },
  value: { flex: 1, fontSize: 14 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.mist,
    padding: space.lg,
    gap: space.sm,
    backgroundColor: colors.paper,
  },
});
