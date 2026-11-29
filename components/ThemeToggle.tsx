"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    
    const mounted = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );
    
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
        onClick={() =>
            setTheme(isDark ? "light" : "dark")
        }
        title={
            isDark
            ? "Aktifkan Light Mode"
            : "Aktifkan Dark Mode"
        }
        aria-label={
            isDark
            ? "Aktifkan Light Mode"
            : "Aktifkan Dark Mode"
        }
        >
        {isDark ? "☀️" : "🌙"}
        </button>
    );
}
