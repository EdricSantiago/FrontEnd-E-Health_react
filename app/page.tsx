
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FavoriteButton, useFavorites } from "@/components/FavoritesProvider";
import { api, rupiah } from "@/lib/client/api";
import type { Doctor } from "@/lib/types";

const banners = [
    {
        url: "/layanan/kulit",
        img: "/assets/images/banner1.jpg",
        alt: "Promo konsultasi kulit",
    },
    {
        url: "/toko",
        img: "/assets/images/banner2.jpg",
        alt: "Produk kesehatan",
    },
    {
        url: "/layanan/bmi",
        img: "/assets/images/banner3.jpg",
        alt: "Kalkulator BMI",
    },
];

const services = [
    {
        url: "/dokter",
        icon: "fa-calendar-check",
        title: "Booking Dokter",
        tone: "blue",
    },
    {
        url: "/toko",
        icon: "fa-pills",
        title: "Toko Obat",
        tone: "rose",
    },
    {
        url: "/layanan/bmi",
        icon: "fa-weight-scale",
        title: "Kalkulator BMI",
        tone: "purple",
    },
    {
        url: "/layanan/kulit",
        icon: "fa-hand-dots",
        title: "Kesehatan Kulit",
        tone: "mint",
    },
    {
        url: "/layanan/hewan",
        icon: "fa-paw",
        title: "Hewan Peliharaan",
        tone: "amber",
    },
    {
        url: "/layanan/gizi",
        icon: "fa-apple-whole",
        title: "Diet dan Gizi",
        tone: "mint",
    },
    {
        url: "/layanan/kulit/info",
        icon: "fa-circle-info",
        title: "Info Kesehatan",
        tone: "sky",
    },
    {
        url: "/layanan/asuransi",
        icon: "fa-shield-heart",
        title: "Asuransi",
        tone: "pink",
    },
];

const articles = [
    {
        url: "/layanan/kulit/info",
        img: "/assets/articles/artikel1.jpg",
        title: "5 Tips Menjaga Daya Tahan Tubuh",
        desc: "Langkah sederhana menjaga kebugaran dalam rutinitas harian.",
    },
    {
        url: "/toko",
        img: "/assets/articles/artikel2.jpg",
        title: "Panduan Memilih Vitamin yang Tepat",
        desc: "Kenali kebutuhan vitamin dan cara membaca informasi produk.",
    },
    {
        url: "/layanan/bmi",
        img: "/assets/articles/artikel3.jpg",
        title: "Olahraga Ringan untuk Kesehatan",
        desc: "Mulai dengan aktivitas kecil yang bisa dilakukan setiap hari.",
    },
];

export default function HomePage() {
    const [active, setActive] = useState(0);
    const [search, setSearch] = useState("");
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [greeting, setGreeting] = useState("Selamat Datang");
    const [doctorError, setDoctorError] = useState(false);
    const [doctorLoading, setDoctorLoading] = useState(true);

    const {
        ids,
        loading: favoritesLoading,
        error: favoritesError,
    } = useFavorites();

    useEffect(() => {
        const hour = new Date().getHours();

        setGreeting(
            hour >= 5 && hour < 11
                ? "Selamat Pagi"
                : hour >= 11 && hour < 15
                  ? "Selamat Siang"
                  : hour >= 15 && hour < 18
                    ? "Selamat Sore"
                    : "Selamat Malam",
        );

        api<Doctor[]>("/api/doctors")
            .then((data) => {
                setDoctors(data);
                setDoctorError(false);
            })
            .catch(() => {
                setDoctorError(true);
            })
            .finally(() => {
                setDoctorLoading(false);
            });

        const timer = window.setInterval(
            () => setActive((i) => (i + 1) % banners.length),
            5000,
        );

        return () => window.clearInterval(timer);
    }, []);

    const q = search.trim().toLowerCase();

    const shownServices = useMemo(
        () =>
            services.filter((item) =>
                item.title.toLowerCase().includes(q),
            ),
        [q],
    );

    const shownDoctors = useMemo(
        () =>
            doctors
                .filter((item) =>
                    [item.name, item.specialty]
                        .join(" ")
                        .toLowerCase()
                        .includes(q),
                )
                .slice(0, 4),
        [doctors, q],
    );

    const shownArticles = useMemo(
        () =>
            articles.filter((item) =>
                (item.title + " " + item.desc)
                    .toLowerCase()
                    .includes(q),
            ),
        [q],
    );

    const noResults =
        !doctorLoading &&
        !doctorError &&
        q.length > 0 &&
        shownServices.length +
            shownDoctors.length +
            shownArticles.length ===
            0;

    return (
        <main className="hd-main hd-refresh-home">
            {/* HERO SECTION */}

            <section className="hd-hero">
                <div className="hd-hero-inner">
                    <div className="hd-hero-text">
                        <span className="hd-hero-kicker">
                            <span aria-hidden="true">✦</span>{" "}
                            SELAMAT DATANG DI HEIDOC
                        </span>

                        <p className="hd-hero-greeting">
                            {greeting}! 👋
                        </p>

                        <h1>
                            Langkah kecil menuju{" "}
                            <span>hidup lebih sehat.</span>
                        </h1>

                        <p className="hd-hero-sub">
                            Cari dokter, temukan produk kesehatan,
                            dan kelola kebutuhanmu dengan cara yang
                            lebih mudah.
                        </p>

                        <div className="hd-hero-actions">
                            <Link
                                href="/dokter"
                                className="hd-btn-primary"
                            >
                                Temukan Dokter{" "}
                                <span aria-hidden="true">↗</span>
                            </Link>

                            <Link
                                href="/layanan"
                                className="hd-btn-outline"
                            >
                                Lihat Layanan
                            </Link>
                        </div>

                        <div className="hd-hero-highlights">
                            <span>✓ Praktis & terorganisir</span>

                            <span>✓ Tampilan mudah digunakan</span>
                        </div>
                    </div>

                    <div className="hd-hero-visual">
                        <img
                            src="/assets/images/hero.jpg"
                            alt="Ilustrasi layanan kesehatan digital"
                        />
                    </div>
                </div>

                <div
                    className="hd-hero-glow"
                    aria-hidden="true"
                />
            </section>

            {/* SEARCH SECTION */}

            <section
                className="hd-search-section"
                aria-label="Pencarian cepat"
            >
                <div className="hd-search-bar">
                    <i
                        className="fa-solid fa-magnifying-glass"
                        aria-hidden="true"
                    />

                    <input
                        type="search"
                        placeholder="Cari layanan, dokter, atau artikel kesehatan..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        aria-label="Cari di HeiDoc"
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            aria-label="Hapus pencarian"
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className="hd-quick-links">
                    <span>Populer:</span>

                    <Link href="/dokter">
                        Konsultasi dokter
                    </Link>

                    <Link href="/layanan/bmi">
                        Cek BMI
                    </Link>

                    <Link href="/favorit">
                        ♡ Favorit (
                        {favoritesLoading ? "..." : ids.length})
                    </Link>
                </div>
            </section>

            {/* BANNER CAROUSEL */}

            <section
                className="hd-banner-carousel"
                aria-label="Pilihan layanan HeiDoc"
            >
                <div className="hd-banner-track">
                    {banners.map((banner, index) => (
                        <Link
                            href={banner.url}
                            key={banner.img}
                            className={
                                "hd-banner-slide " +
                                (index === active ? "active" : "")
                            }
                            aria-hidden={index !== active}
                            tabIndex={index === active ? 0 : -1}
                        >
                            <img
                                src={banner.img}
                                alt={banner.alt}
                            />
                        </Link>
                    ))}
                </div>

                <div className="hd-banner-dots">
                    {banners.map((banner, index) => (
                        <button
                            key={banner.img}
                            type="button"
                            aria-label={
                                "Tampilkan banner " + (index + 1)
                            }
                            aria-pressed={index === active}
                            className={
                                "hd-dot " +
                                (index === active ? "active" : "")
                            }
                            onClick={() => setActive(index)}
                        />
                    ))}
                </div>
            </section>

            {/* HEALTH SERVICES */}

            <section className="hd-services">
                <div className="hd-section-head">
                    <div>
                        <span className="hd-eyebrow">
                            JELAJAHI
                        </span>

                        <h2>Layanan Kesehatan</h2>
                    </div>

                    <Link
                        href="/layanan"
                        className="hd-see-all"
                    >
                        Lihat semua{" "}
                        <span aria-hidden="true">↗</span>
                    </Link>
                </div>

                <div className="hd-service-grid">
                    {shownServices.map((service) => (
                        <Link
                            href={service.url}
                            className={
                                "hd-svc hd-service-" + service.tone
                            }
                            key={service.url}
                        >
                            <span className="hd-service-icon">
                                <i
                                    className={
                                        "fa-solid " + service.icon
                                    }
                                    aria-hidden="true"
                                />
                            </span>

                            <span>{service.title}</span>

                            <span
                                className="hd-service-arrow"
                                aria-hidden="true"
                            >
                                ↗
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* RECOMMENDED DOCTORS */}

            <section className="hd-doctors">
                <div className="hd-section-head">
                    <div>
                        <span className="hd-eyebrow">
                            KONSULTASI
                        </span>

                        <h2>Dokter untuk Kamu</h2>
                    </div>

                    <div className="hd-section-actions">
                        <Link
                            href="/favorit"
                            className="hd-see-all"
                        >
                            ♡ Favorit
                        </Link>

                        <Link
                            href="/dokter"
                            className="hd-see-all"
                        >
                            Lihat semua ↗
                        </Link>
                    </div>
                </div>

                {doctorLoading && (
                    <p
                        role="status"
                        className="hd-inline-notice"
                    >
                        Memuat daftar dokter...
                    </p>
                )}

                {doctorError && (
                    <p
                        role="alert"
                        className="hd-inline-notice"
                    >
                        Daftar dokter belum tersedia. Silakan coba
                        kembali nanti.
                    </p>
                )}

                {favoritesError && (
                    <p
                        role="alert"
                        className="hd-inline-notice"
                    >
                        {favoritesError}
                    </p>
                )}

                {!doctorLoading &&
                    !doctorError &&
                    doctors.length === 0 && (
                        <p
                            role="status"
                            className="hd-inline-notice"
                        >
                            Belum ada dokter yang tersedia.
                        </p>
                    )}

                <div className="hd-doctor-list">
                    {shownDoctors.map((doctor) => (
                        <article
                            className="hd-doc-card"
                            key={doctor.id}
                        >
                            <FavoriteButton
                                doctorId={doctor.id}
                                className="hd-card-favorite"
                            />

                            <span className="hd-doc-status">
                                <span className="hd-status-dot" />
                                Profil dokter
                            </span>

                            {doctor.image ? (
                                <img
                                    className="hd-doc-avatar"
                                    src={doctor.image}
                                    alt={doctor.name}
                                    loading="lazy"
                                />
                            ) : (
                                <span
                                    className="hd-doc-avatar"
                                    aria-hidden="true"
                                >
                                    <i className="fa-solid fa-user-doctor" />
                                </span>
                            )}

                            <h3>{doctor.name}</h3>

                            <p className="hd-doc-spec">
                                {doctor.specialty}
                            </p>

                            <div className="hd-doc-info">
                                <span className="hd-doc-rating">
                                    ★ {doctor.rating ?? 0}
                                </span>

                                <span className="hd-doc-exp">
                                    {doctor.experience} tahun
                                </span>
                            </div>

                            <p className="hd-doctor-fee">
                                {rupiah(doctor.price)}{" "}
                                <small>/ konsultasi</small>
                            </p>

                            <Link
                                href={"/dokter/" + doctor.id}
                                className="hd-doc-btn"
                            >
                                Lihat Profil ↗
                            </Link>
                        </article>
                    ))}
                </div>
            </section>

            {/* FAVORITES FEATURE */}

            <section
                className="hd-home-feature"
                aria-label="Fitur favorit"
            >
                <div
                    className="hd-home-feature-icon"
                    aria-hidden="true"
                >
                    ♡
                </div>

                <div>
                    <span className="hd-eyebrow">
                        FITUR BARU
                    </span>

                    <h2>Simpan dokter favoritmu</h2>

                    <p>
                        Ketuk ikon hati pada dokter pilihanmu.
                        Temukan lagi dengan mudah, bahkan setelah
                        login berikutnya.
                    </p>
                </div>

                <Link
                    href="/favorit"
                    className="hd-btn-primary"
                >
                    Buka Favorit →
                </Link>
            </section>

            {/* HEALTH ARTICLES */}

            <section className="hd-articles">
                <div className="hd-section-head">
                    <div>
                        <span className="hd-eyebrow">
                            WAWASAN
                        </span>

                        <h2>Baca & Pelajari</h2>
                    </div>
                </div>

                <div className="hd-article-grid">
                    {shownArticles.map((article) => (
                        <Link
                            href={article.url}
                            className="hd-article"
                            key={article.title}
                        >
                            <img
                                src={article.img}
                                alt=""
                                className="hd-article-img"
                                loading="lazy"
                            />

                            <div className="hd-article-body">
                                <span className="hd-article-tag">
                                    Artikel pilihan
                                </span>

                                <h3>{article.title}</h3>

                                <p>{article.desc}</p>

                                <span className="hd-article-more">
                                    Baca selengkapnya →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* EMPTY SEARCH STATE */}

            {noResults && (
                <div
                    className="hd-empty-state"
                    role="status"
                >
                    <span
                        className="hd-empty-icon"
                        aria-hidden="true"
                    >
                        ⌕
                    </span>

                    <h2>
                        Tidak ada hasil untuk “{search}”
                    </h2>

                    <p>Coba gunakan kata kunci lainnya.</p>

                    <button
                        type="button"
                        className="hd-btn-outline"
                        onClick={() => setSearch("")}
                    >
                        Bersihkan pencarian
                    </button>
                </div>
            )}
        </main>
    );
}
