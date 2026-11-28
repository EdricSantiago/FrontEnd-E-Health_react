"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./DetailDokter.module.css";

interface Doctor {
  id: number;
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
        <button onClick={() => router.push("/dokter")}>
          Kembali ke Daftar Dokter
        </button>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <button className={styles.backButton} onClick={() => router.back()}>
        ← Kembali
      </button>

      <section className={styles.profileCard}>
        <div className={styles.profileImage}>
          {doctor.image ? (
            <img src={doctor.image} alt={doctor.name} />
          ) : (
            <div className={styles.placeholder}>👨‍⚕️</div>
          )}
        </div>

        <div className={styles.profileInfo}>
          <span className={styles.specialty}>{doctor.specialty}</span>
          <h1>{doctor.name}</h1>
          <p>{doctor.hospital}</p>

          <div className={styles.stats}>
            <div>
              <strong>⭐ {doctor.rating ?? 0}</strong>
              <span>Rating</span>
            </div>

            <div>
              <strong>{doctor.experience ?? 0} Tahun</strong>
              <span>Pengalaman</span>
            </div>

            <div>
              <strong>Rp {doctor.price?.toLocaleString("id-ID")}</strong>
              <span>Biaya konsultasi</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.descriptionCard}>
        <h2>Tentang Dokter</h2>
        <p>
          {doctor.description ||
            `Dokter ${doctor.specialty} yang berpengalaman dalam memberikan pelayanan dan konsultasi kesehatan kepada pasien.`}
        </p>
      </section>

      <section className={styles.bookingCard}>
        <div>
          <h2>Butuh konsultasi?</h2>
          <p>Lihat jadwal dokter dan pilih waktu konsultasi yang sesuai.</p>
        </div>

        <button onClick={() => router.push(`/jadwal?doctorId=${doctor.id}`)}>
          Lihat Jadwal
        </button>
      </section>
    </main>
  );
}