"use client";

import { BottomNav } from "@/components/BottomNav";
import { FavoritesProvider } from "@/components/FavoritesProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { api } from "@/lib/client/api";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const MENU = [
    ["Beranda", "/"],
    ["Kesehatan Kulit", "/layanan/kulit"],
    ["Kesehatan Hewan", "/layanan/hewan"],
    ["Dokter", "/dokter"],
    ["Homecare", "/homecare"],
    ["Janji Offline", "/offline-appointment"],
    ["Toko", "/toko"],
    ["Asuransi", "/layanan/asuransi"],
    ["Diet & Gizi", "/layanan/gizi"],
    ["BMI", "/layanan/bmi"],
] as const;

const BOTTOM = new Set([
  "/",
  "/layanan",
  "/dokter",
  "/auth/profile",
  "/auth/pengaturan",
  "/auth/riwayat",
  "/toko",
  "/favorit",
  "/homecare",
  "/offline-appointment",
]);

const CHAT_ROUTES = new Set([
  "/chat",
  "/layanan/hewan/chat",
  "/layanan/gizi/chat",
]);

export function SiteChrome({ children }: { children: React.ReactNode }) {
    const path = usePathname();
    const router = useRouter();
    const isLogin = path === "/auth/login";

    const showFeatureNav =
        path === "/homecare" || path === "/offline-appointment";

    const [authorized, setAuthorized] = useState<boolean | null>(null);

    useEffect(() => {
        let cancelled = false;

        api<{
            user: {
                id: string;
                username: string;
            } | null;
        }>("/api/auth/me")
            .then(result => {
                if (cancelled) return;

                setAuthorized(Boolean(result.user));

                if (!result.user && !isLogin) {
                    router.replace("/auth/login");
                }
            })
            .catch(() => {
                if (cancelled) return;

        setAuthorized(false);

        if (!isLogin) {
          router.replace("/auth/login");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [path, isLogin, router]);

  async function logout() {
    try {
      await api("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      setAuthorized(false);
      window.location.replace("/auth/login");
    }
  }

  const hasBottomNav =
    !CHAT_ROUTES.has(path) &&
    (BOTTOM.has(path) ||
      /^\/dokter\/[0-9a-f-]{36}$/i.test(path) ||
      /^\/dokter\/[0-9a-f-]{36}\/jadwal$/i.test(path) ||
      path === "/booking");

  return (
    <FavoritesProvider>
      {!isLogin && authorized === true && (
        <header className="hd-topnav">
          <div className="hd-topnav-inner">
            <Link
              href="/"
              className="hd-logo"
              aria-label="HeiDoc Beranda"
            >

                {children}
            </div>
          </div>
        </header>
      )}

      {!isLogin && authorized !== true && (
        <div className="hd-auth-loading" role="status">
          Memeriksa sesi HeiDoc...
        </div>
      )}

      <div
        style={{
          display:
            isLogin || authorized === true
              ? "contents"
              : "none",
        }}
      >
        {showFeatureNav && authorized === true && (
          <nav className="feature-nav">
            {FEATURE_ROUTES.map((item) => (
              <Link
                href={item.href}
                key={item.href}
                className={`feature-nav-item ${
                  path === item.href ? "active" : ""
                }`}
              >
                <span className="feature-nav-icon">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        )}

        {children}
      </div>

      {!isLogin &&
        authorized === true &&
        hasBottomNav && (
          <BottomNav pathname={path} />
        )}
    </FavoritesProvider>
  );
}
