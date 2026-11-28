"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client/api";
import type { HistoryRow } from "@/lib/types";
export default function RiwayatPage() {
    const [filter, setFilter] = useState("semua");
    const [rows, setRows] = useState<HistoryRow[]>([]);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);
    useEffect(() => {
        api<{ history: HistoryRow[] }>("/api/history")
        .then((x) => setRows(x.history))
        .catch((e) => setError(e.message));
    }, [refresh]);
    async function cancel(id: string) {
        if (!window.confirm("Batalkan booking demo ini?")) return;
        try {
            await api("/api/appointments/" + id, { method: "DELETE" });
            setRefresh((x) => x + 1);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Gagal membatalkan");
        }
    }
    const shown = useMemo(
        () => rows.filter((x) => filter === "semua" || x.type === filter),
        [rows, filter],
    );
    return (
        <main className="hd-main">
        <div className="riwayat-header">
        <Link href="/" className="btn-back">
        ←
        </Link>
        <h1>Riwayat</h1>
        </div>
        <div className="riwayat-tabs">
        {[
            ["semua", "Semua"],
            ["konsultasi", "Konsultasi"],
            ["pesanan", "Pesanan"],
            ["bmi", "BMI"],
            ["asuransi", "Asuransi"],
        ].map(([key, label]) => (
            <button
            type="button"
            key={key}
            className={"tab-chip " + (filter === key ? "active" : "")}
            onClick={() => setFilter(key)}
            >
            {label}
            </button>
        ))}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="riwayat-list">
        {shown.map((x) => (
            <article
            className="riwayat-card"
            key={x.id}
            style={{
                background: "white",
                padding: 16,
                marginBottom: 12,
                borderRadius: 12,
                border: "1px solid #eceef4",
            }}
            >
            <strong>{x.title}</strong>
            <p>{x.description}</p>
            <small>
            {new Date(x.date).toLocaleString("id-ID")} · {x.status}
            </small>
            {x.type === "konsultasi" && x.status !== "cancelled" && (
                <div>
                <button
                type="button"
                className="btn-logout"
                style={{ marginTop: 8 }}
                onClick={() => cancel(x.id)}
                >
                Batalkan Booking
                </button>
                </div>
            )}
            </article>
        ))}
        </div>
        {!shown.length && <p className="riwayat-kosong">Belum ada riwayat.</p>}
        </main>
    );
}
