"use client";

import { FavoriteButton, useFavorites } from "@/components/FavoritesProvider";
import { api, rupiah } from "@/lib/client/api";
import type { Doctor } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function FavoritPage() {
    const { ids, loading: loadingFavorites, signedIn, error: favoritesError } = useFavorites();

    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<Doctor[]>("/api/doctors")
            .then(setDoctors)
            .catch(() => setError("Gagal memuat dokter"))
            .finally(() => setLoading(false));
    }, []);

    const selected = doctors.filter(doctor => ids.includes(doctor.id));

    return (
        <main className="hd-main hd-favorites-page">
            <div className="hd-page-intro">
                <div>
                    <span className="hd-eyebrow">DOKTER PILIHANMU</span>

                    <h1>
                        Dokter favorit <span aria-hidden="true">♥</span>
                    </h1>

                    <p>Simpan dokter yang ingin kamu kunjungi kembali. Favorit tersimpan di akun HeiDoc-mu.</p>
                </div>

                <Link className="hd-btn-outline" href="/dokter">
                    Jelajahi dokter
                </Link>
            </div>

            {loading || loadingFavorites ? (
                <p className="hd-empty-state" role="status">
                    Menyiapkan daftar favorit...
                </p>
            ) : error || favoritesError ? (
                <p className="hd-auth-feedback" role="alert">
                    {error || favoritesError}
                </p>
            ) : !signedIn ? (
                <div className="hd-empty-state">
                    <span className="hd-empty-icon">♡</span>

                    <h2>Silakan login terlebih dahulu</h2>

                    <p>Masuk ke akun HeiDoc untuk menyimpan dokter favoritmu.</p>

                    <Link href="/auth/login" className="hd-btn-primary">
                        Login sekarang
                    </Link>
                </div>
            ) : selected.length > 0 ? (
                <div className="hd-doctor-list hd-favorites-grid">
                    {selected.map(doctor => (
                        <article className="hd-doc-card" key={doctor.id}>
                            <FavoriteButton doctorId={doctor.id} className="hd-card-favorite" />

                            {doctor.image ? (
                                <img className="hd-doc-avatar" src={doctor.image} alt={doctor.name} loading="lazy" />
                            ) : (
                                <span className="hd-doc-avatar" aria-hidden="true">
                                    <i className="fa-solid fa-user-doctor" />
                                </span>
                            )}

                            <h2>{doctor.name}</h2>

                            <p className="hd-doc-spec">{doctor.specialty}</p>

                            <div className="hd-doc-info">
                                <span>★ {doctor.rating ?? 0}</span>

                                <span>{doctor.experience} tahun</span>
                            </div>

                            <p className="hd-doctor-fee">{rupiah(doctor.price)}</p>

                            <Link className="hd-doc-btn" href={"/dokter/" + doctor.id}>
                                Lihat profil
                            </Link>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="hd-empty-state">
                    <span className="hd-empty-icon" aria-hidden="true">
                        ♡
                    </span>

                    <h2>Belum ada dokter favorit</h2>

                    <p>Ketuk ikon hati pada kartu dokter untuk menyimpannya di sini.</p>

                    <Link href="/dokter" className="hd-btn-primary">
                        Cari dokter sekarang
                    </Link>
                </div>
            )}
        </main>
    );
}
