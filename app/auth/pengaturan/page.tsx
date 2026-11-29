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
export default function PengaturanPage() {
    const [s, setS] = useState<Settings>({
        language: "id",
        notifications: true,
        sound: true,
        saveHistory: true,
    });
    const [error, setError] = useState("");
    const [saved, setSaved] = useState("");
    useEffect(() => {
        api<{ settings: Settings }>("/api/settings")
        .then((x) => setS(x.settings))
        .catch((e) => setError(e.message));
    }, []);
    async function change(next: Settings) {
        setS(next);
        setSaved("");
        try {
            await api("/api/settings", { method: "PUT", body: JSON.stringify(next) });
            setSaved("Tersimpan");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Gagal");
        }
    }
    async function logout() {
        await api("/api/auth/logout", { method: "POST" });
        window.location.replace("/login");
    }
    return (
        <main className="settings-container">
        <div className="settings-header">
        <h1>Pengaturan</h1>
        </div>
        {error && <p role="alert">{error}</p>}
        {saved && <p role="status">{saved}</p>}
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
        value={s.language}
        onChange={(e) =>
            change({ ...s, language: e.target.value as "id" | "en" })
        }
        >
        <option value="id">ID</option>
        <option value="en">EN</option>
        </select>
        </label>
        {[
            ["notifications", "Notifikasi"],
            ["sound", "Suara"],
            ["saveHistory", "Simpan Riwayat"],
        ].map(([key, label]) => (
            <label className="settings-row" key={key}>
            <span className="settings-icon">⚙️</span>
            <span className="settings-label">{label}</span>
            <input
            className="switch"
            type="checkbox"
            checked={
                s[
                    key as keyof Pick<
                    Settings,
                    "notifications" | "sound" | "saveHistory"
                    >
                ]
            }
            onChange={(e) => change({ ...s, [key]: e.target.checked })}
            />
            </label>
        ))}
        </div>
        <div className="settings-version">Versi aplikasi 2.0.0</div>
        <div className="logout-wrapper">
        <button type="button" className="btn-logout" onClick={logout}>
        Keluar
        </button>
        </div>
        </main>
    );
}
