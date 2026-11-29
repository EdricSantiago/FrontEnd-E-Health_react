"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSelect() {
    const { theme, setTheme } = useTheme();
    
    const mounted = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );
    
    return (
        <label className="settings-row">
        <span className="settings-icon">🎨</span>
        
        <span className="settings-label">
        Tema Tampilan
        </span>
        
        <select
        value={mounted ? (theme ?? "light") : "light"}
        disabled={!mounted}
        onChange={(event) =>
            setTheme(event.target.value)
        }
        aria-label="Pilih tema HeiDoc"
        >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
        </select>
        </label>
    );
}
