import { BadgeCheck, Phone, PhoneOff } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminState } from "@/components/admin/admin-state";
import { StatusChip } from "@/components/admin/status-chip";
import { SuspendToggle } from "@/components/admin/suspend-toggle";
import { getAdminViewer, readMembers, type AdminMember } from "@/lib/data/admin";

export default async function AdminUsersPage() {
  const [t, format] = await Promise.all([getTranslations("Admin"), getFormatter()]);
  const viewer = await getAdminViewer();
  if (viewer.state !== "ok") return <AdminState state={viewer.state} />;
  if (!viewer.isAdmin) {
    return (
      <p className="rounded-card border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
        {t("members.adminsOnly")}
      </p>
    );
  }
  let members: AdminMember[];
  try {
    members = await readMembers(viewer.client);
  } catch {
    return <AdminState state="load_error" />;
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{t("users.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("members.intro")}</p>
      </div>
      {members.length === 0 ? (
        <p className="rounded-card border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
          {t("users.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {members.map((m) => {
            const name = m.displayName.trim() || t("members.noName");
            const staff = m.role !== "user";
            return (
              <li
                key={m.id}
                className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    <bdi className="truncate">{name}</bdi>
                    {staff ? (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <BadgeCheck aria-hidden className="size-3.5" />
                        {t(`members.role.${m.role}`)}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      {m.phoneConfirmed ? (
                        <Phone aria-hidden className="size-3.5" />
                      ) : (
                        <PhoneOff aria-hidden className="size-3.5" />
                      )}
                      {m.phoneConfirmed ? t("members.phoneYes") : t("members.phoneNo")}
                    </span>
                    <span>{t("members.liveListings", { count: m.liveListings })}</span>
                    {m.createdAt ? (
                      <span>
                        {t("members.joined", {
                          date: format.dateTime(new Date(m.createdAt), { dateStyle: "medium" }),
                        })}
                      </span>
                    ) : null}
                  </p>
                  {m.isSuspended && m.suspendedReason ? (
                    <p className="mt-1 text-xs text-warning-ink">
                      <bdi>{m.suspendedReason}</bdi>
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <StatusChip
                    kind={m.isSuspended ? "suspended" : "active"}
                    label={t(`userStatus.${m.isSuspended ? "suspended" : "active"}`)}
                  />
                  {staff || m.id === viewer.userId ? null : (
                    <SuspendToggle userId={m.id} name={name} suspended={m.isSuspended} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
