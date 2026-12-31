import { Redirect } from "expo-router";

/** The Search tab opens the search sheet (see StoreTabBar); this route only redirects there. */
export default function SearchTab() {
  return <Redirect href="/search" />;
}
