"use client";

import { BottomNav } from "@/components/BottomNav";
import { FavoritesProvider } from "@/components/FavoritesProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { api } from "@/lib/client/api";

import Link from "next/link";
import {
    usePathname,
    useRouter,
} from "next/navigation";

import {
    useEffect,
    useState,
} from "react";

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

const FEATURE_ROUTES = [
    {
        label: "Homecare",
        href: "/homecare",
        icon: "🏠",
    },
    {
        label: "Janji Temu Offline",
        href: "/offline-appointment",
        icon: "🏥",
    },
];

type SessionResponse = {
    user: {
        id: string;
        username: string;
        role?: "admin" | "user";
    } | null;
};

export function SiteChrome({
    children,
}: {
    children: React.ReactNode;
}) {
    const path = usePathname();
    const router = useRouter();
    
    const isLogin =
    path === "/auth/login";
    
    const isAdminRoute =
    path === "/admin" ||
    path.startsWith("/admin/");
    
    const showFeatureNav =
    path === "/homecare" ||
    path === "/offline-appointment";
    
    const [authorized, setAuthorized] =
    useState<boolean | null>(null);
    
    useEffect(() => {
        if (isAdminRoute) {
            return;
        }
        
        let cancelled = false;
        
        api<SessionResponse>("/api/auth/me")
        .then((result) => {
            if (cancelled) return;
            
            const loggedIn =
            Boolean(result.user);
            
            setAuthorized(loggedIn);
            
            if (
                result.user?.role === "admin" &&
                !isLogin
            ) {
                router.replace("/admin");
                return;
            }
            
            if (!loggedIn && !isLogin) {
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
    }, [
        path,
        isLogin,
        isAdminRoute,
        router,
    ]);
    
    async function logout() {
        try {
            await api("/api/auth/logout", {
                method: "POST",
            });
        } finally {
            setAuthorized(false);
            
            window.location.replace(
                "/auth/login"
            );
        }
    }
    
    const hasBottomNav =
    !CHAT_ROUTES.has(path) &&
    (
        BOTTOM.has(path) ||
        /^\/dokter\/[0-9a-f-]{36}$/i.test(path) ||
        /^\/dokter\/[0-9a-f-]{36}\/jadwal$/i.test(path) ||
        path === "/booking"
    );
    
    
    if (isAdminRoute) {
        return <>{children}</>;
    }
    
    return (
        <FavoritesProvider>
        {!isLogin &&
            authorized === true && (
                <header className="hd-topnav">
                <div className="hd-topnav-inner">
                <Link
                href="/"
                className="hd-logo"
                aria-label="HeiDoc Beranda"
                >
                <span className="hd-brand-symbol">
                ✚
                </span>
                
                {" HeiDoc"}
                
                <span className="hd-logo-dot">
                .
                </span>
                </Link>
                
                <nav
                className="hd-nav-links"
                aria-label="Navigasi utama"
                >
                {MENU.map(
                    ([label, href]) => (
                        <Link
                        href={href}
                        key={href}
                        className={
                            path === href ||
                            (
                                href !== "/" &&
                                path.startsWith(
                                    href + "/"
                                )
                            )
                            ? "active"
                            : ""
                        }
                        >
                        {label}
                        </Link>
                    )
                )}
                </nav>
                
                <div className="hd-topnav-actions">
                
                <ThemeToggle />
                
                <Link
                href="/favorit"
                className={
                    "hd-nav-favorites " +
                    (
                        path === "/favorit"
                        ? "active"
                        : ""
                    )
                }
                aria-label="Dokter favorit"
                >
                <span aria-hidden="true">
                ♡
                </span>
                
                <span>
                Favorit
                </span>
                </Link>
                
                
                <button
                className="hd-login-btn"
                type="button"
                onClick={() =>
                    void logout()
                }
                >
                Keluar
                </button>
                </div>
                </div>
                </header>
            )}
            
            
            {!isLogin &&
                authorized !== true && (
                    <div
                    className="hd-auth-loading"
                    role="status"
                    >
                    Memeriksa sesi HeiDoc...
                    </div>
                )}
                
                
                <div
                style={{
                    display:
                    isLogin ||
                    authorized === true
                    ? "contents"
                    : "none",
                }}
                >
                
                {showFeatureNav &&
                    authorized === true && (
                        <nav
                        className="feature-nav"
                        aria-label="Navigasi layanan kesehatan"
                        >
                        {FEATURE_ROUTES.map(
                            (item) => (
                                <Link
                                key={item.href}
                                href={item.href}
                                className={
                                    "feature-nav-item " +
                                    (
                                        path === item.href
                                        ? "active"
                                        : ""
                                    )
                                }
                                >
                                <span className="feature-nav-icon">
                                {item.icon}
                                </span>
                                
                                <span>
                                {item.label}
                                </span>
                                </Link>
                            )
                        )}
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
                