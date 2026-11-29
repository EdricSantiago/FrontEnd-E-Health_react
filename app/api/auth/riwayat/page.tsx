"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { api } from "@/lib/client/api";
import type { HistoryRow } from "@/lib/types";

const FILTERS = [
    ["semua", "Semua"],
    ["konsultasi", "Konsultasi"],
    ["pesanan", "Pesanan"],
    ["bmi", "BMI"],
    ["asuransi", "Asuransi"],
] as const;

export default function RiwayatPage() {
    const [filter, setFilter] = useState("semua");
    
    const [rows, setRows] = useState<HistoryRow[]>([]);
    
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [refresh, setRefresh] = useState(0);
    
    useEffect(() => {
        let active = true;
        
        async function loadHistory() {
            setLoading(true);
            setError("");
            
            try {
                const result = await api<{
                    history: HistoryRow[];
                }>("/api/history");
                
                if (active) {
                    setRows(result.history);
                }
            } catch (err) {
                if (active) {
                    setError(err instanceof Error ? err.message : "Gagal memuat riwayat");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }
        
        void loadHistory();
        
        return () => {
            active = false;
        };
    }, [refresh]);
    
    async function cancelBooking(id: string) {
        const confirmed = window.confirm(
            "Apakah kamu yakin ingin membatalkan booking?",
        );
        
        if (!confirmed) return;
        
        setBusyId(id);
        setError("");
        
        try {
            await api("/api/bookings/" + id, {
                method: "DELETE",
            });
            
            setRefresh((current) => current + 1);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal membatalkan booking",
            );
        } finally {
            setBusyId(null);
        }
    }
    
    const shown = useMemo(() => {
        return rows.filter((item) => filter === "semua" || item.type === filter);
    }, [rows, filter]);
    
    return (
        <main className="hd-main">
        <div className="riwayat-header">
        <Link href="/" className="btn-back" aria-label="Kembali ke beranda">
        ←
        </Link>
        
        <h1>Riwayat</h1>
        </div>
        
        <div className="riwayat-tabs">
        {FILTERS.map(([key, label]) => (
            <button
            key={key}
            type="button"
            className={"tab-chip " + (filter === key ? "active" : "")}
            onClick={() => setFilter(key)}
            >
            {label}
            </button>
        ))}
        </div>
        
        {loading && (
            <p role="status" className="riwayat-kosong">
            Memuat riwayat...
            </p>
        )}
        
        {error && (
            <p
            role="alert"
            style={{
                color: "#e92d61",
                margin: "16px 0",
            }}
            >
            {error}
            </p>
        )}
        
        {!loading && (
            <div className="riwayat-list">
            {shown.map((item) => {
                const canCancel =
                item.type === "konsultasi" &&
                (item.status === "pending" || item.status === "confirmed");
                
                return (
                    <article
                    className="riwayat-card"
                    key={`${item.type}-${item.id}`}
                    style={{
                        background: "var(--bg-card, #ffffff)",
                        color: "var(--text-dark, #17304c)",
                        padding: 16,
                        marginBottom: 12,
                        borderRadius: 12,
                        border: "1px solid var(--border-color, #eceef4)",
                    }}
                    >
                    <strong>{item.title}</strong>
                    
                    <p>{item.description}</p>
                    
                    <small>
                    {new Date(item.date).toLocaleString("id-ID", {
                        timeZone: "Asia/Jakarta",
                        dateStyle: "medium",
                        timeStyle: "short",
                    })}
                    
                    {" · "}
                    {item.status}
                    </small>
                    
                    {canCancel && (
                        <div style={{ marginTop: 12 }}>
                        <button
                        type="button"
                        className="btn-logout"
                        disabled={busyId === item.id}
                        onClick={() => void cancelBooking(item.id)}
                        >
                        {busyId === item.id
                            ? "Membatalkan..."
                            : "Batalkan Booking"}
                            </button>
                            </div>
                        )}
                        </article>
                    );
                })}
                </div>
            )}
            
            {!loading && !error && shown.length === 0 && (
                <p className="riwayat-kosong">Belum ada riwayat.</p>
            )}
            </main>
        );
    }
    