"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    
    useEffect(() => {
        setMounted(true);
    }, []);
    
    if (!mounted) {
        return (
            <button
            type="button"
            className="hd-theme-toggle"
            disabled
            aria-label="Memuat tema"
            >
            ◐
            </button>
        );
    }
    
    const isDark = resolvedTheme === "dark";
    
    return (
        <button
        type="button"
        className="hd-theme-toggle"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        title={isDark ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
        aria-label={isDark ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
        >
        {isDark ? "☀️" : "🌙"}
        </button>
    );
}
