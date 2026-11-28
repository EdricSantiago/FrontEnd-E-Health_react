"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./Dokter.module.css";

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  hospital?: string | null;
  experience: number;
  price: number;
  rating?: number | null;
  image?: string | null;
  description?: string | null;
};

const categories = [
  { name: "Semua Dokter", icon: "✦" },
  { name: "Umum", icon: "＋" },
  { name: "Anak", icon: "♧" },
  { name: "Kandungan", icon: "♡" },
  { name: "Kulit", icon: "✧" },
  { name: "Jantung", icon: "♥" },
  { name: "Gigi", icon: "☼" },
  { name: "Mata", icon: "◉" },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID").format(price);

export default function DokterPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua Dokter");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch("/api/doctors");

        if (!response.ok) {
          throw new Error("Gagal mengambil data dokter");
        }

        const result = await response.json();

        const data = Array.isArray(result)
          ? result
          : result.doctors ?? result.data ?? [];

        setDoctors(data);
      } catch (err) {
        console.error(err);
        setError("Data dokter belum dapat dimuat.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        doctor.name.toLowerCase().includes(keyword) ||
        doctor.specialty.toLowerCase().includes(keyword) ||
        (doctor.hospital ?? "").toLowerCase().includes(keyword);

      const categoryKeyword = activeCategory
        .replace("Semua Dokter", "")
        .replace("Umum", "Dokter Umum")
        .toLowerCase();

      const matchesCategory =
        activeCategory === "Semua Dokter" ||
        doctor.specialty.toLowerCase().includes(categoryKeyword);

      return matchesSearch && matchesCategory;
    });
  }, [doctors, search, activeCategory]);

  return (
    <main className={styles.page}>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              YOUR HEALTH, OUR PRIORITY
            </div>

            <h1>
              Kesehatanmu,
              <br />
              <span>prioritas kami.</span>
            </h1>

            <p>
              Temukan dokter terbaik untukmu. Konsultasi lebih mudah,
              nyaman, dan terpercaya bersama HeiDoc.
            </p>

            <a href="#doctor-list" className={styles.heroButton}>
              Temukan Dokter
              <span>→</span>
            </a>

            <div className={styles.heroStats}>
              <div>
                <strong>Profesional</strong>
                <span>Dokter terpercaya</span>
              </div>

              <div className={styles.statDivider} />

              <div>
                <strong>Praktis</strong>
                <span>Booking online</span>
              </div>

              <div className={styles.statDivider} />

              <div>
                <strong>Nyaman</strong>
                <span>Untuk semua</span>
              </div>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.visualBlob} />
            <div className={styles.visualCircle}>
              <div className={styles.visualCross}>✚</div>
              <div className={styles.visualText}>
                <span>HEIDOC</span>
                <strong>Care for you</strong>
              </div>
            </div>

            <div className={styles.floatingCard}>
              <div className={styles.floatingIcon}>✦</div>
              <div>
                <strong>Care you can trust</strong>
                <span>Temukan dokter pilihanmu</span>
              </div>
            </div>

            <div className={styles.floatingBadge}>
              <span>✓</span>
              Healthcare made easy
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <section className={styles.searchSection}>
        <div className={styles.searchBox}>
          <div className={styles.searchIcon}>⌕</div>

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari dokter, spesialisasi, atau rumah sakit..."
          />

          {search && (
            <button
              className={styles.clearButton}
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
            >
              ×
            </button>
          )}

          <button className={styles.searchButton}>Cari</button>
        </div>
      </section>

      {/* CONTENT */}
      <section className={styles.content} id="doctor-list">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>HEIDOC SPECIALISTS</span>
            <h2>Jelajahi dokter</h2>
            <p>
              Pilih dokter sesuai kebutuhan kesehatanmu.
            </p>
          </div>

          <div className={styles.headingDecoration}>✚</div>
        </div>

        {/* CATEGORY */}
        <div className={styles.categoryWrapper}>
          <div className={styles.categoryList}>
            {categories.map((category) => (
              <button
                key={category.name}
                className={`${styles.categoryButton} ${
                  activeCategory === category.name ? styles.categoryActive : ""
                }`}
                onClick={() => setActiveCategory(category.name)}
              >
                <span className={styles.categoryIcon}>{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* LIST HEADER */}
        <div className={styles.listHeader}>
          <div>
            <h3>Dokter pilihan</h3>
            <p>
              {loading
                ? "Sedang memuat dokter..."
                : `${filteredDoctors.length} dokter tersedia`}
            </p>
          </div>

          <div className={styles.recommendation}>
            <span>Diurutkan berdasarkan</span>
            <strong>Rekomendasi</strong>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className={styles.doctorGrid}>
            {[1, 2, 3].map((item) => (
              <div className={styles.skeletonCard} key={item}>
                <div className={styles.skeletonTop} />
                <div className={styles.skeletonLine} />
                <div className={styles.skeletonLineShort} />
                <div className={styles.skeletonLine} />
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>!</div>
            <h3>Oops, terjadi kendala</h3>
            <p>{error}</p>
          </div>
        )}

        {/* DOCTORS */}
        {!loading && !error && filteredDoctors.length > 0 && (
          <div className={styles.doctorGrid}>
            {filteredDoctors.map((doctor) => (
              <article className={styles.doctorCard} key={doctor.id}>
                <div className={styles.cardTop}>
                  <div className={styles.doctorImage}>
                    {doctor.image ? (
                      <img src={doctor.image} alt={doctor.name} />
                    ) : (
                      <div className={styles.doctorPlaceholder}>
                        <span>✚</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.doctorInfo}>
                    <span className={styles.specialtyBadge}>
                      {doctor.specialty}
                    </span>

                    <h3>{doctor.name}</h3>

                    <div className={styles.rating}>
                      <span>★</span>
                      <strong>
                        {doctor.rating && doctor.rating > 0
                          ? doctor.rating
                          : "Baru"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className={styles.cardDetails}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailIcon}>◷</span>
                    <span>
                      <strong>{doctor.experience} tahun</strong> pengalaman
                    </span>
                  </div>

                  <div className={styles.detailItem}>
                    <span className={styles.detailIcon}>⌂</span>
                    <span>{doctor.hospital || "Klinik HeiDoc"}</span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <div className={styles.priceInfo}>
                    <span>Biaya konsultasi</span>
                    <strong>Rp{formatPrice(doctor.price)}</strong>
                  </div>

                  <a
                    href={`/dokter/${doctor.id}`}
                    className={styles.profileButton}
                  >
                    Lihat profil <span>→</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredDoctors.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>✚</div>

            <h3>
              {doctors.length === 0
                ? "Dokter belum tersedia"
                : "Dokter tidak ditemukan"}
            </h3>

            <p>
              {doctors.length === 0
                ? "Data dokter akan ditampilkan di sini setelah tersedia."
                : "Coba ubah kata pencarian atau kategori spesialisasi."}
            </p>

            {doctors.length > 0 && (
              <button
                className={styles.resetButton}
                onClick={() => {
                  setSearch("");
                  setActiveCategory("Semua Dokter");
                }}
              >
                Reset filter
              </button>
            )}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className={styles.bottomBanner}>
        <div className={styles.bannerText}>
          <span>HEIDOC · HEALTHCARE</span>
          <h2>Mulai langkah sehatmu hari ini.</h2>
          <p>
            Kesehatan yang lebih baik dimulai dari pilihan yang tepat.
          </p>
        </div>

        <div className={styles.bannerDecoration}>✚</div>
      </section>
    </main>
  );
}