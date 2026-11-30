"use client";

import Link from "next/link";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import { api } from "@/lib/client/api";
import type { HistoryRow } from "@/lib/types";

const FILTERS = [
    { key: "semua", label: "Semua" },
    { key: "konsultasi", label: "Konsultasi" },
    { key: "pesanan", label: "Pesanan" },
    { key: "bmi", label: "BMI" },
    { key: "asuransi", label: "Asuransi" },
] as const;

type HistoryResponse = {
    history: HistoryRow[];
    partial: boolean;
    unavailableSections: HistoryRow["type"][];
};

export default function RiwayatPage() {
    const [filter, setFilter] = useState("semua");
    
    const [rows, setRows] =
    useState<HistoryRow[]>([]);
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    const [unavailable, setUnavailable] =
    useState<string[]>([]);
    
    const [refresh, setRefresh] = useState(0);
    
    const [busyId, setBusyId] =
    useState<string | null>(null);
    
    
    useEffect(() => {
        let active = true;
        
        async function loadHistory() {
            try {
                const result =
                await api<HistoryResponse>("/api/history");
                
                if (!active) return;
                
                setRows(result.history);
                setUnavailable(
                    result.unavailableSections ?? []
                );
                setError("");
            } catch (err) {
                if (!active) return;
                
                setRows([]);
                
                setUnavailable([]);
                
                setError(
                    err instanceof Error
                    ? err.message
                    : "Gagal memuat riwayat"
                );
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
            "Apakah kamu yakin ingin membatalkan booking?"
        );
        
        if (!confirmed) return;
        
        setBusyId(id);
        setError("");
        
        try {
            await api(`/api/bookings/${id}`, {
                method: "DELETE",
            });
            
            setLoading(true);
            setRefresh((current) => current + 1);
        } catch (err) {
            setError(
                err instanceof Error
                ? err.message
                : "Gagal membatalkan booking"
            );
        } finally {
            setBusyId(null);
        }
    }
    
    
    const shown = useMemo(() => {
        return rows.filter(
            (item) =>
                filter === "semua" ||
            item.type === filter
        );
    }, [rows, filter]);
    
    const unavailableLabels = unavailable.map(
        (key) =>
            FILTERS.find((item) => item.key === key)
        ?.label ?? key
    );
    
    return (
        <main className="hd-main">
        
        <div className="riwayat-header">
        <Link
        href="/"
        className="btn-back"
        aria-label="Kembali ke Beranda"
        >
        ←
        </Link>
        
        <h1>Riwayat</h1>
        </div>
        
        
        <div className="riwayat-tabs">
        {FILTERS.map((item) => (
            <button
            key={item.key}
            type="button"
            className={
                "tab-chip " +
                (
                    filter === item.key
                    ? "active"
                    : ""
                )
            }
            onClick={() =>
                setFilter(item.key)
            }
            >
            {item.label}
            </button>
        ))}
        </div>
        
        
        {loading && (
            <p
            className="riwayat-kosong"
            role="status"
            >
            Memuat riwayat dari database...
            </p>
        )}
        
        
        {!loading && error && (
            <div
            role="alert"
            style={{
                padding: 14,
                marginBottom: 16,
                borderRadius: 12,
                border: "1px solid #fda4af",
                color: "#be123c",
            }}
            >
            <strong>Gagal memuat riwayat.</strong>
            
            <p>{error}</p>
            
            <button
            type="button"
            onClick={() => {
                setLoading(true);
                setRefresh((old) => old + 1);
            }}
            style={{
                marginTop: 10,
                padding: "8px 14px",
                borderRadius: 8,
                background: "#ed2a5c",
                color: "#ffffff",
                cursor: "pointer",
            }}
            >
            Coba Lagi
            </button>
            </div>
        )}
        
        
        {!loading && unavailable.length > 0 && (
            <div
            role="status"
            style={{
                padding: 14,
                marginBottom: 16,
                borderRadius: 12,
                border: "1px solid #fbbf24",
                color: "var(--text-dark, #17304c)",
            }}
            >
            <strong>
            Sebagian riwayat belum bisa dimuat.
            </strong>
            
            <p>
            Periksa data:{" "}
            {unavailableLabels.join(", ")}.
            Riwayat lainnya tetap ditampilkan.
            </p>
            </div>
        )}
        
        
        {!loading && (
            <div className="riwayat-list">
            {shown.map((item) => {
                const canCancel =
                item.type === "konsultasi" &&
                (
                    item.status === "pending" ||
                    item.status === "confirmed"
                );
                
                return (
                    <article
                    key={`${item.type}-${item.id}`}
                    className="riwayat-card"
                    style={{
                        padding: 16,
                        marginBottom: 12,
                        borderRadius: 12,
                        background:
                        "var(--bg-card, #ffffff)",
                        color:
                        "var(--text-dark, #17304c)",
                        border:
                        "1px solid var(--border-color, #e2e8f0)",
                    }}
                    >
                    <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                        alignItems: "center",
                    }}
                    >
                    <strong>
                    {item.title}
                    </strong>
                    
                    <span className="riwayat-status">
                    {item.status}
                    </span>
                    </div>
                    
                    <p
                    style={{
                        marginTop: 8,
                        marginBottom: 8,
                    }}
                    >
                    {item.description}
                    </p>
                    
                    <small>
                    {new Date(
                        item.date
                    ).toLocaleString("id-ID", {
                        timeZone: "Asia/Jakarta",
                        dateStyle: "medium",
                        timeStyle: "short",
                    })}
                    </small>
                    
                    {canCancel && (
                        <div
                        style={{
                            marginTop: 12,
                        }}
                        >
                        <button
                        type="button"
                        className="btn-logout"
                        disabled={busyId === item.id}
                        onClick={() =>
                            void cancelBooking(item.id)
                        }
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
            
            
            {!loading &&
                !error &&
                shown.length === 0 && (
                    <div className="riwayat-kosong">
                    {unavailable.length > 0
                        ? "Belum ada data yang berhasil dimuat untuk kategori ini."
                        : "Belum ada riwayat."}
                        </div>
                    )}
                    </main>
                );
            }
            