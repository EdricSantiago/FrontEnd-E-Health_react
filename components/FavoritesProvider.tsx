"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { usePathname, useRouter } from "next/navigation";

interface FavoritesContextType {
    ids: string[];
    loading: boolean;
    busy: boolean;
    signedIn: boolean;
    error: string;
    toggleFavorite: (doctorId: string) => void;
    isFavorite: (doctorId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const [ids, setIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [signedIn, setSignedIn] = useState(false);
    const [error, setError] = useState("");

    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const controller = new AbortController();

        async function loadFavorites() {
            setLoading(true);
            setError("");
            setIds([]);
            setSignedIn(false);

            try {
                const response = await fetch("/api/favorites", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    return;
                }

                if (!response.ok) {
                    throw new Error("Gagal memuat dokter favorit");
                }

                const data = await response.json();

                if (!controller.signal.aborted) {
                    setIds(data.doctorIds ?? []);
                    setSignedIn(true);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError("Gagal memuat dokter favorit");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadFavorites();

        return () => controller.abort();
    }, [pathname]);

    const toggleFavorite = async (doctorId: string) => {
        if (loading || busy) return;

        if (!signedIn) {
            router.push("/auth/login");
            return;
        }

        const favorite = ids.includes(doctorId);

        setBusy(true);
        setError("");

        try {
            const response = await fetch("/api/favorites", {
                method: favorite ? "DELETE" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ doctorId }),
            });

            if (response.status === 401) {
                setIds([]);
                setSignedIn(false);
                router.push("/auth/login");
                return;
            }

            if (!response.ok) {
                throw new Error("Gagal memperbarui favorit");
            }

            setIds(current =>
                favorite ? current.filter(id => id !== doctorId) : [...new Set([...current, doctorId])],
            );
        } catch {
            setError("Gagal memperbarui dokter favorit");
        } finally {
            setBusy(false);
        }
    };

    const isFavorite = (doctorId: string) => ids.includes(doctorId);

    return (
        <FavoritesContext.Provider
            value={{
                ids,
                loading,
                busy,
                signedIn,
                error,
                toggleFavorite,
                isFavorite,
            }}
        >
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = useContext(FavoritesContext);

    if (!context) {
        throw new Error("useFavorites harus digunakan di dalam FavoritesProvider");
    }

    return context;
}

export function FavoriteButton({ doctorId, className = "" }: { doctorId: string; className?: string }) {
    const { isFavorite, toggleFavorite, loading, busy } = useFavorites();

    const favorite = isFavorite(doctorId);

    return (
        <button
            type="button"
            className={className}
            disabled={loading || busy}
            onClick={() => toggleFavorite(doctorId)}
            aria-label={favorite ? "Hapus dokter dari favorit" : "Tambahkan dokter ke favorit"}
            aria-pressed={favorite}
            title={favorite ? "Hapus dari favorit" : "Tambah ke favorit"}
        >
            {favorite ? "♥" : "♡"}
        </button>
    );
}
