import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { ScrollView, StyleSheet, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { Card } from "@/components/key-value";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/skeleton";
import { Txt } from "@/components/txt";
import { useSession } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { isAuthConfigured } from "@/lib/config";
import { EMAIL_RE, OTP_RE, supabase } from "@/lib/supabase";
import { colors, fonts, radius, space, TAP } from "@/lib/theme";
import { PressableLink } from "@/components/pressable-link";

WebBrowser.maybeCompleteAuthSession();

/** Google sign-in through Supabase (same accounts as pakfon.com), returning to pakfon://auth-callback. */
async function signInWithGoogle(): Promise<"ok" | "cancel" | "error"> {
  const redirectTo = Linking.createURL("auth-callback");
  const { data, error } = await supabase!.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error || !data?.url) return "error";
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== "success") return "cancel";
  const params = Linking.parse(res.url).queryParams ?? {};
  const code = typeof params.code === "string" ? params.code : null;
  if (!code) return "error";
  const { error: exchangeError } = await supabase!.auth.exchangeCodeForSession(code);
  return exchangeError ? "error" : "ok";
}

function SignInForm() {
  const { t, rtl } = useI18n();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    const e = email.trim().toLowerCase();
    if (!EMAIL_RE.test(e)) return setError(t("account.errors.email"));
    setBusy(true);
    setError(null);
    try {
      const { error: err } = await supabase!.auth.signInWithOtp({
        email: e,
        options: { shouldCreateUser: true },
      });
      if (err) setError(t("account.errors.failed"));
      else setStep("code");
    } catch {
      setError(t("account.errors.network"));
    } finally {
      setBusy(false);
    }
  };
  const verify = async () => {
    const c = code.trim();
    if (!OTP_RE.test(c)) return setError(t("account.errors.code"));
    setBusy(true);
    setError(null);
    try {
      const { error: err } = await supabase!.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: c,
        type: "email",
      });
      if (err) setError(t("account.errors.failed"));
    } catch {
      setError(t("account.errors.network"));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await signInWithGoogle();
      if (r === "error") setError(t("account.errors.google"));
    } catch {
      setError(t("account.errors.network"));
    } finally {
      setBusy(false);
    }
  };

  const inputStyle = [styles.input, { textAlign: rtl ? ("right" as const) : ("left" as const) }];
  return (
    <Card>
      <Txt variant="heading" accessibilityRole="header">
        {t("account.signInTitle")}
      </Txt>
      <Txt color="slate">
        {step === "email"
          ? t("account.signInBody")
          : t("account.codeSent", { email: email.trim() })}
      </Txt>
      {step === "email" ? (
        <>
          <Button
            label={t("account.google")}
            kind="secondary"
            icon="google"
            onPress={() => void google()}
            disabled={busy}
            full
          />
          <Txt variant="caption" color="slate" style={styles.or}>
            {t("account.or")}
          </Txt>
          <Txt variant="label" nativeID="email-label">
            {t("account.email")}
          </Txt>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={t("account.emailPlaceholder")}
            placeholderTextColor={colors.slate}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            accessibilityLabelledBy="email-label"
            accessibilityLabel={t("account.email")}
            style={inputStyle}
            onSubmitEditing={() => void send()}
          />
          <Button label={t("account.sendCode")} onPress={() => void send()} loading={busy} full />
        </>
      ) : (
        <>
          <Txt variant="label" nativeID="code-label">
            {t("account.code")}
          </Txt>
          <TextInput
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 10))}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            accessibilityLabel={t("account.code")}
            style={[inputStyle, styles.code]}
            onSubmitEditing={() => void verify()}
          />
          <Button label={t("account.verify")} onPress={() => void verify()} loading={busy} full />
          <Button
            label={t("account.changeEmail")}
            kind="ghost"
            onPress={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
          />
        </>
      )}
      {error ? <StatusBadge tone="danger" icon="alert-circle-outline" label={error} /> : null}
    </Card>
  );
}

export default function AccountScreen() {
  const { t, rtl } = useI18n();
  const insets = useSafeAreaInsets();
  const { session, loading } = useSession();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space.md }]}
    >
      <Txt variant="display" accessibilityRole="header">
        {t("account.title")}
      </Txt>
      {!isAuthConfigured ? (
        <Card>
          <StatusBadge tone="info" icon="clock-outline" label={t("account.comingSoon")} />
          <Txt color="slate">{t("account.comingSoonBody")}</Txt>
        </Card>
      ) : loading ? (
        <Skeleton height={180} round={radius.card} />
      ) : session ? (
        <Card>
          <StatusBadge
            tone="success"
            icon="account-check-outline"
            label={t("account.signedInAs", { email: session.user.email ?? "" })}
          />
          <PressableLink href="/my-listings" accessibilityRole="link" style={styles.row}>
            <Icon name="format-list-bulleted" size={22} />
            <Txt variant="bodyBold" style={styles.flex}>
              {t("myListings.open")}
            </Txt>
            <Icon name={rtl ? "chevron-left" : "chevron-right"} />
          </PressableLink>
          <Button
            label={t("account.signOut")}
            kind="secondary"
            icon="logout"
            onPress={() => void supabase?.auth.signOut()}
          />
        </Card>
      ) : (
        <SignInForm />
      )}
      <Txt variant="caption" color="slate">
        {t("account.favouritesNote")}
      </Txt>
      <PressableLink href="/settings" accessibilityRole="link" style={styles.row}>
        <Icon name="cog-outline" size={22} />
        <Txt variant="bodyBold" style={styles.flex}>
          {t("account.settings")}
        </Txt>
        <Icon name={rtl ? "chevron-left" : "chevron-right"} />
      </PressableLink>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.lg },
  input: {
    minHeight: TAP + 4,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.input,
    paddingHorizontal: space.md,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper,
  },
  code: { fontFamily: fonts.mono, letterSpacing: 4, fontSize: 20 },
  or: { textAlign: "center" },
  row: {
    minHeight: TAP + 12,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.mist,
  },
  flex: { flex: 1 },
});
