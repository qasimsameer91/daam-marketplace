import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  isFavourite,
  sanitizeFavourites,
  toggleFavourite,
  type Favourite,
  type FavouriteKind,
} from "@/lib/domain/favourites";
import { STORAGE_KEYS, readJSON, writeJSON } from "@/lib/storage";
import { useSession } from "@/hooks/use-auth";
import {
  fetchRemoteFavourites,
  mergeFavourites,
  removeRemoteFavourite,
  saveRemoteFavourite,
} from "@/lib/favourites-sync";

interface FavouritesValue {
  items: Favourite[];
  ready: boolean;
  has: (kind: FavouriteKind, id: string) => boolean;
  toggle: (item: Omit<Favourite, "savedAt">) => void;
}

const FavouritesContext = createContext<FavouritesValue | null>(null);

/**
 * Saved items. Everything is kept on the device; when signed in, marketplace listings are also
 * saved to the account (the same favourites as on pakfon.com) and the account's list is merged in.
 */
export function FavouritesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Favourite[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void readJSON<unknown>(STORAGE_KEYS.favourites, []).then((raw) => {
      setItems(sanitizeFavourites(raw));
      setReady(true);
    });
  }, []);

  const { session } = useSession();
  const userId = session?.user.id ?? null;

  // On sign-in: upload device-saved listings, then merge in the account's list.
  useEffect(() => {
    if (!ready || !userId) return;
    let alive = true;
    void (async () => {
      const local = sanitizeFavourites(await readJSON<unknown>(STORAGE_KEYS.favourites, []));
      await Promise.all(
        local.filter((f) => f.kind === "listing").map((f) => saveRemoteFavourite(userId, f.id)),
      );
      const remote = await fetchRemoteFavourites(userId);
      if (!alive) return;
      setItems((prev) => {
        const next = mergeFavourites(prev, remote);
        void writeJSON(STORAGE_KEYS.favourites, next);
        return next;
      });
    })();
    return () => {
      alive = false;
    };
  }, [ready, userId]);

  const toggle = useCallback(
    (item: Omit<Favourite, "savedAt">) => {
      setItems((prev) => {
        const removing = isFavourite(prev, item.kind, item.id);
        const next = toggleFavourite(prev, item, new Date());
        void writeJSON(STORAGE_KEYS.favourites, next);
        if (userId && item.kind === "listing") {
          void (removing
            ? removeRemoteFavourite(userId, item.id)
            : saveRemoteFavourite(userId, item.id));
        }
        return next;
      });
    },
    [userId],
  );

  const value = useMemo<FavouritesValue>(
    () => ({ items, ready, has: (kind, id) => isFavourite(items, kind, id), toggle }),
    [items, ready, toggle],
  );
  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites(): FavouritesValue {
  const v = useContext(FavouritesContext);
  if (!v) throw new Error("useFavourites outside FavouritesProvider");
  return v;
}
