"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import { api, rupiah } from "@/lib/client/api";

const plans = [
    {
        id: "basic",
        title: "Basic",
        price: 99000,
        benefits: [
            "Konsultasi online demo",
            "Rawat jalan hingga Rp2 juta/tahun (ilustrasi)",
        ],
    },
    {
        id: "plus",
        title: "Plus",
        price: 199000,
        benefits: [
            "Semua manfaat Basic",
            "Rawat jalan hingga Rp5 juta/tahun (ilustrasi)",
        ],
    },
    {
        id: "premium",
        title: "Premium",
        price: 349000,
        benefits: [
            "Semua manfaat Plus",
            "Rawat inap hingga Rp100 juta/tahun (ilustrasi)",
        ],
    },
] as const;

type PlanId = (typeof plans)[number]["id"];

export default function AsuransiPage() {
    const [plan, setPlan] = useState<PlanId>("basic");
    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [participants, setParticipants] = useState(1);
    
    const [done, setDone] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    
    const selectedPlan = plans.find((item) => item.id === plan)!;
    
    const total = selectedPlan.price * participants;
    
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        
        if (busy) return;
        
        setBusy(true);
        setError("");
        
        try {
            const result = await api<{
                application: {
                    id: string;
                };
            }>("/api/insurance", {
                method: "POST",
                body: JSON.stringify({
                    name: name.trim(),
                    age: Number(age),
                    participants,
                    plan,
                }),
            });
            
            setDone(result.application.id);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal menyimpan pengajuan",
            );
        } finally {
            setBusy(false);
        }
    }
    
    return (
        <main>
        <section className="as-hero">
        <div className="as-hero-text">
        <h1>Lindungi Kesehatanmu dan Keluarga</h1>
        
        <p>Simulasi paket asuransi HeiDoc untuk project pembelajaran.</p>
        
        <a href="#paket">Lihat Paket</a>
        </div>
        </section>
        
        <section className="as-section">
        <h2>Perlindungan untuk Kebutuhanmu</h2>
        
        <p className="as-sub">
        Manfaat dan harga di bawah hanya ilustrasi, bukan produk asuransi
        aktif.
        </p>
        
        <div className="as-grid">
        {["Rawat Jalan", "Rawat Inap", "Untuk Keluarga"].map((item) => (
            <div className="as-info" key={item}>
            <h3>{item}</h3>
            <p>Pilihan perlindungan sesuai paket demo.</p>
            </div>
        ))}
        </div>
        </section>
        
        <section className="as-section" id="paket">
        <h2>Pilih Paket Asuransi</h2>
        
        <div className="as-grid">
        {plans.map((item) => (
            <article
            key={item.id}
            className={
                "as-card " + (plan === item.id ? "as-card-populer" : "")
            }
            >
            <h3>{item.title}</h3>
            
            <p className="as-harga">
            {rupiah(item.price)}
            <span>/bulan</span>
            </p>
            
            <ul>
            {item.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
            ))}
            </ul>
            
            <button
            type="button"
            className="as-btn"
            onClick={() => {
                setPlan(item.id);
                
                document.getElementById("daftar")?.scrollIntoView({
                    behavior: "smooth",
                });
            }}
            >
            Pilih {item.title}
            </button>
            </article>
        ))}
        </div>
        </section>
        
        <section className="as-section" id="daftar">
        <h2>Pengajuan Asuransi (Demo)</h2>
        
        <p className="as-sub">
        Pengajuan ini disimpan ke database, tetapi tidak mengaktifkan polis
        sungguhan.
        </p>
        
        {done ? (
            <div className="as-box as-sukses">
            <h3>Pengajuan demo tercatat</h3>
            
            <p>ID: {done.slice(0, 8).toUpperCase()}</p>
            
            <Link href="/auth/riwayat" className="as-btn">
            Lihat riwayat
            </Link>
            
            <button
            type="button"
            className="as-link"
            onClick={() => {
                setDone("");
                setError("");
            }}
            >
            Pengajuan lain
            </button>
            </div>
        ) : (
            <div className="as-box">
            <form onSubmit={submit}>
            <label htmlFor="as-nama">Nama lengkap</label>
            
            <input
            id="as-nama"
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            />
            
            <label htmlFor="as-usia">Usia</label>
            
            <input
            id="as-usia"
            type="number"
            min={1}
            max={65}
            required
            value={age}
            onChange={(event) => setAge(event.target.value)}
            />
            
            <label htmlFor="as-paket">Paket</label>
            
            <select
            id="as-paket"
            value={plan}
            onChange={(event) => setPlan(event.target.value as PlanId)}
            >
            {plans.map((item) => (
                <option key={item.id} value={item.id}>
                {item.title}
                </option>
            ))}
            </select>
            
            <label htmlFor="as-peserta">Jumlah peserta</label>
            
            <input
            id="as-peserta"
            type="number"
            min={1}
            max={6}
            required
            value={participants}
            onChange={(event) =>
                setParticipants(Number(event.target.value))
            }
            />
            
            <div className="as-total">
            <span>Total premi ilustrasi per bulan</span>
            
            <strong>{rupiah(total)}</strong>
            </div>
            
            {error && (
                <p role="alert" className="as-error">
                {error}
                </p>
            )}
            
            <button
            type="submit"
            className="as-btn as-btn-full"
            disabled={busy}
            >
            {busy ? "Menyimpan..." : "Simpan Pengajuan Demo"}
            </button>
            </form>
            </div>
        )}
        </section>
        </main>
    );
}
