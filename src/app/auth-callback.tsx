import { Redirect } from "expo-router";

/**
 * Landing route for pakfon://auth-callback. Google sign-in finishes inside openAuthSessionAsync
 * (src/app/account.tsx); if Android also delivers the link to the router, just go to Account.
 */
export default function AuthCallback() {
  return <Redirect href="/account" />;
}
