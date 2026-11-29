"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/client/api";
export default function BmiPage() {
    const [gender, setGender] = useState("male");
    const [height, setHeight] = useState("");
    const [weight, setWeight] = useState("");
    const [result, setResult] = useState<{
        bmi: string;
        category: string;
    } | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    
    async function calculate(e: FormEvent) {
        e.preventDefault();
        setError("");
        const h = Number(height),
        w = Number(weight);
        if (h < 50 || h > 250 || w < 2 || w > 400) {
            setError("Masukkan tinggi dan berat badan yang valid");
            return;
        }
        setBusy(true);
        try {
            const { record } = await api<{
                record: { bmi: string; category: string };
            }>("/api/bmi", {
                method: "POST",
                body: JSON.stringify({ heightCm: h, weightKg: w }),
            });
            setResult(record);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Gagal menghitung");
        } finally {
            setBusy(false);
        }
    }
    return (
        <main className="bmi-container">
        <div className="bmi-header">
        <Link href="/layanan" className="btn-back">
        ←
        </Link>
        <h1 className="bmi-header-title">Kalkulator BMI</h1>
        </div>
        <div className="bmi-banner">
        <div className="menu-icon">⚖️</div>
        <div>
        <p className="bmi-banner-text">
        Body Mass Index (BMI) adalah cara menghitung indeks massa tubuh.
        </p>
        <Link href="/layanan/bmi/faq" className="bmi-banner-link">
        SELENGKAPNYA
        </Link>
        </div>
        </div>
        <form onSubmit={calculate}>
        <div className="gender-selector">
        {[
            ["male", "Laki-laki"],
            ["female", "Perempuan"],
        ].map(([value, label]) => (
            <button
            type="button"
            key={value}
            className={"gender-option " + (gender === value ? "active" : "")}
            onClick={() => setGender(value)}
            >
            <span className="gender-avatar">
            {value === "male" ? "👨" : "👩"}
            </span>
            <span className="gender-label">{label}</span>
            </button>
        ))}
        </div>
        <div className="bmi-form-group">
        <label htmlFor="height">Tinggi (cm)*</label>
        <input
        id="height"
        className="bmi-input-line"
        type="number"
        min={50}
        max={250}
        value={height}
        onChange={(e) => setHeight(e.target.value)}
        placeholder="Masukkan tinggi badan"
        required
        />
        </div>
        <div className="bmi-form-group">
        <label htmlFor="weight">Berat (kg)*</label>
        <input
        id="weight"
        className="bmi-input-line"
        type="number"
        min={2}
        max={400}
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        placeholder="Masukkan berat badan"
        required
        />
        </div>
        {result && (
            <div className="bmi-result-box" style={{ display: "block" }}>
            <div className="bmi-result-value">{result.bmi}</div>
            <div className="bmi-result-status">{result.category}</div>
            </div>
        )}
        {error && <p role="alert">{error}</p>}
        <button
        className="btn-hitung"
        disabled={busy || !height || !weight}
        type="submit"
        >
        {busy ? "Menyimpan..." : "HITUNG BMI"}
        </button>
        </form>
        <p style={{ fontSize: 12, marginTop: 12 }}>
        Hasil BMI tersimpan ke riwayat akun. Bukan diagnosis medis.
        </p>
        </main>
    );
}