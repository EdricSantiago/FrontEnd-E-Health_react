
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface FavoritesContextType {
  ids: string[];
  toggleFavorite: (doctorId: string) => void;
  isFavorite: (doctorId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(
  undefined
);

const STORAGE_KEY = "heidoc-favorite-doctors";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Simpan data favorit ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (error) {
      console.error("Gagal menyimpan data favorit:", error);
    }
  }, [ids]);

  const toggleFavorite = (doctorId: string) => {
    setIds((current) =>
      current.includes(doctorId)
        ? current.filter((id) => id !== doctorId)
        : [...current, doctorId]
    );
  };

  const isFavorite = (doctorId: string) => ids.includes(doctorId);

  return (
    <FavoritesContext.Provider
      value={{ ids, toggleFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error(
      "useFavorites harus digunakan di dalam FavoritesProvider"
    );
  }

  return context;
}

export function FavoriteButton({
  doctorId,
  className = "",
}: {
  doctorId: string;
  className?: string;
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(doctorId);

  return (
    <button
      type="button"
      className={className}
      onClick={() => toggleFavorite(doctorId)}
      aria-label={
        favorite
          ? "Hapus dokter dari favorit"
          : "Tambahkan dokter ke favorit"
      }
      aria-pressed={favorite}
      title={favorite ? "Hapus dari favorit" : "Tambah ke favorit"}
    >
      {favorite ? "♥" : "♡"}
    </button>
  );
}
