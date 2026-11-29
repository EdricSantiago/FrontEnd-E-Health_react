"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./DetailDokter.module.css";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  experience: number;
  price: number;
  rating: number;
  image?: string;
  description?: string;
}

export default function DetailDokterPage() {
  const params = useParams();
  const router = useRouter();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await fetch(`/api/doctors/${params.id}`);
        if (!response.ok) throw new Error("Dokter tidak ditemukan");

        const data = await response.json();
        setDoctor(data.doctor ?? data);
      } catch (error) {
        console.error("Gagal mengambil data dokter:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [params.id]);

  if (loading) {
    return <div className={styles.loading}>Memuat profil dokter...</div>;
  }

  if (!doctor) {
    return (
      <div className={styles.notFound}>
        <h2>Dokter tidak ditemukan</h2>
        <p>Profil dokter tidak dapat ditampilkan.</p>
        <button onClick={() => router.push("/dokter")}>
          Kembali ke Daftar Dokter
        </button>
      </div>
    );
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID").format(price);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        
        <div className={styles.breadcrumb}>
          <button onClick={() => router.push("/dokter")}>Dokter</button>
          <span>/</span>
          <span>Detail Dokter</span>
        </div>

        
        <section className={styles.profileCard}>
          <div className={styles.profileTop}>
            <div className={styles.photoWrapper}>
              {doctor.image ? (
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className={styles.doctorImage}
                />
              ) : (
                <div className={styles.imagePlaceholder}>👨‍⚕️</div>
              )}

              <span className={styles.onlineBadge}></span>
            </div>

            <div className={styles.profileInfo}>
              <span className={styles.verified}>✓ Dokter terdaftar</span>

              <h1>{doctor.name}</h1>
              <p className={styles.specialty}>{doctor.specialty}</p>

              <div className={styles.rating}>
                <span className={styles.star}>★</span>
                <strong>{doctor.rating}</strong>
                <span className={styles.ratingText}>Rating dokter</span>
              </div>

              <div className={styles.location}>
                <span>🏥</span>
                <span>{doctor.hospital}</span>
              </div>
            </div>
          </div>

          
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statIcon}>🩺</span>
              <div>
                <strong>{doctor.experience} Tahun</strong>
                <small>Pengalaman</small>
              </div>
            </div>

            <div className={styles.statItem}>
              <span className={styles.statIcon}>⭐</span>
              <div>
                <strong>{doctor.rating}</strong>
                <small>Rating</small>
              </div>
            </div>

            <div className={styles.statItem}>
              <span className={styles.statIcon}>💬</span>
              <div>
                <strong>{doctor.specialty}</strong>
                <small>Spesialisasi</small>
              </div>
            </div>
          </div>
        </section>

        
        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            
            <section className={styles.sectionCard}>
              <div className={styles.sectionHeading}>
                <span className={styles.headingIcon}>👨‍⚕️</span>
                <h2>Tentang Dokter</h2>
              </div>

              <p className={styles.description}>
                {doctor.description ||
                  `${doctor.name} merupakan dokter ${doctor.specialty} yang berpraktik di ${doctor.hospital}. Dengan pengalaman ${doctor.experience} tahun, dokter siap membantu pasien mendapatkan pelayanan kesehatan yang terbaik.`}
              </p>
            </section>

            <section className={styles.sectionCard}>
              <div className={styles.sectionHeading}>
                <span className={styles.headingIcon}>📋</span>
                <h2>Informasi Praktik</h2>
              </div>

              <div className={styles.infoList}>
                <div className={styles.infoRow}>
                  <span>Spesialisasi</span>
                  <strong>{doctor.specialty}</strong>
                </div>

                <div className={styles.infoRow}>
                  <span>Rumah Sakit / Klinik</span>
                  <strong>{doctor.hospital}</strong>
                </div>

                <div className={styles.infoRow}>
                  <span>Pengalaman</span>
                  <strong>{doctor.experience} tahun</strong>
                </div>
              </div>
            </section>
          </div>

          
          <aside className={styles.bookingCard}>
            <div className={styles.bookingHeader}>
              <span className={styles.bookingLabel}>Biaya konsultasi</span>
              <h2>Rp {formatPrice(doctor.price)}</h2>
              <p>per sesi konsultasi</p>
            </div>

            <div className={styles.bookingBenefits}>
              <div>✓ Pilih jadwal sesuai kebutuhan</div>
              <div>✓ Konsultasi dengan dokter pilihan</div>
              <div>✓ Booking lebih mudah dan praktis</div>
            </div>

            <button
              className={styles.chatButton}
              onClick={() => router.push(`/chat?doctorId=${doctor.id}`)}
            >
              <span>💬 Chat Dokter</span>
              <span>→</span>
            </button>

            
            <button
              className={styles.backButton}
              onClick={() => router.push(`/dokter/${doctor.id}/jadwal`)}
            >
              Lihat Jadwal Dokter
            </button>

            <button
              className={styles.backButton}
              onClick={() => router.push("/dokter")}
            >
              Kembali ke Daftar Dokter
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}