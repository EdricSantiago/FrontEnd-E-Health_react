"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeSelect() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    
    useEffect(() => {
        setMounted(true);
    }, []);
    
    return (
        <label className="settings-row">
        <span className="settings-icon">🎨</span>
        <span className="settings-label">Tema Tampilan</span>
        
        <select
        value={mounted ? (theme ?? "light") : "light"}
        disabled={!mounted}
        onChange={(e) => setTheme(e.target.value)}
        aria-label="Pilih tema HeiDoc"
        >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
        </select>
        </label>
    );
}
