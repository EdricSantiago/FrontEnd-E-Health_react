"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { api } from "@/lib/client/api";
import { ThemeSelect } from "@/components/ThemeSelect";

type Settings = {
    language: "id" | "en";
    notifications: boolean;
    sound: boolean;
    saveHistory: boolean;
};

type BooleanSetting = "notifications" | "sound" | "saveHistory";

const DEFAULT_SETTINGS: Settings = {
    language: "id",
    notifications: true,
    sound: true,
    saveHistory: true,
};

const switches: {
    key: BooleanSetting;
    label: string;
}[] = [
    {
        key: "notifications",
        label: "Notifikasi",
    },
    {
        key: "sound",
        label: "Suara",
    },
    {
        key: "saveHistory",
        label: "Simpan Riwayat",
    },
];

export default function PengaturanPage() {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState("");
    
    useEffect(() => {
        let active = true;
        
        api<{ settings: Settings }>("/api/settings")
        .then((result) => {
            if (active) {
                setSettings(result.settings);
            }
        })
        .catch((err) => {
            if (active) {
                setError(
                    err instanceof Error ? err.message : "Gagal memuat pengaturan",
                );
            }
        })
        .finally(() => {
            if (active) {
                setLoading(false);
            }
        });
        
        return () => {
            active = false;
        };
    }, []);
    
    async function change(next: Settings) {
        if (saving) return;
        
        const previous = settings;
        
        setSettings(next);
        setSaving(true);
        setSaved("");
        setError("");
        
        try {
            await api("/api/settings", {
                method: "PUT",
                body: JSON.stringify(next),
            });
            
            setSaved("Pengaturan berhasil disimpan");
        } catch (err) {
            setSettings(previous);
            
            setError(
                err instanceof Error ? err.message : "Gagal menyimpan pengaturan",
            );
        } finally {
            setSaving(false);
        }
    }
    
    async function logout() {
        setError("");
        
        try {
            await api("/api/auth/logout", {
                method: "POST",
            });
            
            window.location.replace("/auth/login");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Gagal logout");
        }
    }
    
    return (
        <main className="settings-container">
        <div className="settings-header">
        <h1>Pengaturan</h1>
        </div>
        
        {error && (
            <p role="alert" className="hd-auth-feedback">
            {error}
            </p>
        )}
        
        {saved && (
            <p role="status" className="hd-auth-hint">
            {saved}
            </p>
        )}
        
        {loading && (
            <p role="status" className="hd-auth-hint">
            Memuat pengaturan...
            </p>
        )}
        
        <div className="settings-list">
        <ThemeSelect />
        
        <Link href="/layanan/bmi/faq" className="settings-row">
        <span className="settings-icon">❓</span>
        
        <span className="settings-label">Bantuan</span>
        </Link>
        
        <label className="settings-row">
        <span className="settings-icon">🌐</span>
        
        <span className="settings-label">Bahasa</span>
        
        <select
        aria-label="Bahasa aplikasi"
        value={settings.language}
        disabled={loading || saving}
        onChange={(event) =>
            void change({
                ...settings,
                language: event.target.value as "id" | "en",
            })
        }
        >
        <option value="id">ID</option>
        
        <option value="en">EN</option>
        </select>
        </label>
        
        {switches.map((item) => (
            <label key={item.key} className="settings-row">
            <span className="settings-icon">⚙️</span>
            
            <span className="settings-label">{item.label}</span>
            
            <input
            className="switch"
            type="checkbox"
            checked={settings[item.key]}
            disabled={loading || saving}
            onChange={(event) =>
                void change({
                    ...settings,
                    [item.key]: event.target.checked,
                })
            }
            />
            </label>
        ))}
        </div>
        
        <div className="settings-version">Versi aplikasi 2.0.0</div>
        
        <div className="logout-wrapper">
        <button
        type="button"
        className="btn-logout"
        onClick={() => void logout()}
        >
        Keluar
        </button>
        </div>
        </main>
    );
}
