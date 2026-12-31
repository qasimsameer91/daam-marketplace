import { StyleSheet, View } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import {
  NETWORK_LOCK_META,
  PTA_STATUS_META,
  type NetworkLock,
  type PtaStatus,
} from "@/lib/domain/pta";
import { StatusBadge } from "./status-badge";

/** PTA is two facts: PTA status and network lock. Shown as two badges, never merged into "verified". */
export function PtaBadges({
  status,
  lock,
  compact = false,
  showLock = true,
}: {
  status: PtaStatus;
  lock: NetworkLock;
  compact?: boolean;
  showLock?: boolean;
}) {
  const { t } = useI18n();
  const s = PTA_STATUS_META[status];
  const l = NETWORK_LOCK_META[lock];
  return (
    <View style={styles.row}>
      <StatusBadge tone={s.tone} icon={s.icon} label={t(s.labelKey)} compact={compact} />
      {showLock && lock !== "unknown" ? (
        <StatusBadge tone={l.tone} icon={l.icon} label={t(l.labelKey)} compact={compact} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", flexWrap: "wrap", gap: 6 } });
