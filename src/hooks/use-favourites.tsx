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

interface FavouritesValue {
  items: Favourite[];
  ready: boolean;
  has: (kind: FavouriteKind, id: string) => boolean;
  toggle: (item: Omit<Favourite, "savedAt">) => void;
}

const FavouritesContext = createContext<FavouritesValue | null>(null);

/** Saved items on this device (v1). Account sync is planned for v2. */
export function FavouritesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Favourite[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void readJSON<unknown>(STORAGE_KEYS.favourites, []).then((raw) => {
      setItems(sanitizeFavourites(raw));
      setReady(true);
    });
  }, []);

  const toggle = useCallback((item: Omit<Favourite, "savedAt">) => {
    setItems((prev) => {
      const next = toggleFavourite(prev, item, new Date());
      void writeJSON(STORAGE_KEYS.favourites, next);
      return next;
    });
  }, []);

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
