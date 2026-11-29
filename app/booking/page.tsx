
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./Booking.module.css";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  price: number;
  image?: string;
}

interface Schedule {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const doctorId = searchParams.get("doctorId") || "";
  const scheduleId = searchParams.get("scheduleId") || "";

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [complaint, setComplaint] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!doctorId || !scheduleId) {
          throw new Error("Data dokter atau jadwal tidak ditemukan.");
        }

        const [doctorResponse, scheduleResponse] = await Promise.all([
          fetch(`/api/doctors/${doctorId}`),
          fetch(`/api/schedules?doctorId=${doctorId}`),
        ]);

        if (!doctorResponse.ok || !scheduleResponse.ok) {
          throw new Error("Gagal mengambil data dokter dan jadwal.");
        }

        const doctorData = await doctorResponse.json();
        const scheduleData = await scheduleResponse.json();

        const doctorResult = doctorData.doctor ?? doctorData;

        const scheduleList = Array.isArray(scheduleData)
          ? scheduleData
          : scheduleData.schedules ?? scheduleData.data ?? [];

        const selectedSchedule = scheduleList.find(
          (item: Schedule) => item.id === scheduleId
        );

        if (!selectedSchedule) {
          throw new Error("Jadwal yang dipilih tidak ditemukan.");
        }

        setDoctor(doctorResult);
        setSchedule(selectedSchedule);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [doctorId, scheduleId]);

  const formatDate = (dateString: string) => {
    return new Date(`${dateString.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "id-ID",
      {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatTime = (time: string) => time.slice(0, 5);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID").format(price);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!doctor || !schedule) return;

    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctorId,
          scheduleId,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          complaint: complaint.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Booking gagal dibuat.");
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membuat booking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loading}>
          <div className={styles.loader} />
          <p>Menyiapkan formulir booking...</p>
        </div>
      </main>
    );
  }

  if (error && (!doctor || !schedule)) {
    return (
      <main className={styles.page}>
        <div className={styles.errorCard}>
          <div className={styles.errorIcon}>!</div>
          <h2>Booking tidak dapat dibuka</h2>
          <p>{error}</p>
          <button onClick={() => router.back()}>Kembali</button>
        </div>
      </main>
    );
  }

  if (success && doctor && schedule) {
    return (
      <main className={styles.page}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <span className={styles.eyebrow}>BOOKING BERHASIL</span>
          <h1>Booking kamu berhasil dibuat!</h1>
          <p>
            Data booking sudah berhasil dikirim. Status booking kamu saat ini
            adalah <strong>Menunggu konfirmasi</strong>.
          </p>

          <div className={styles.successDetails}>
            <div>
              <span>Dokter</span>
              <strong>{doctor.name}</strong>
            </div>
            <div>
              <span>Tanggal</span>
              <strong>{formatDate(schedule.date)}</strong>
            </div>
            <div>
              <span>Waktu</span>
              <strong>
                {formatTime(schedule.startTime)} -{" "}
                {formatTime(schedule.endTime)}
              </strong>
            </div>
            <div>
              <span>Pasien</span>
              <strong>{patientName}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong className={styles.pendingStatus}>Pending</strong>
            </div>
          </div>

          <button
            className={styles.primaryButton}
            onClick={() => router.push("/dokter")}
          >
            Kembali ke Daftar Dokter
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <button
          className={styles.backLink}
          onClick={() => router.back()}
        >
          ← Kembali ke jadwal
        </button>

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>LANGKAH TERAKHIR</span>
          <h1>Booking Konsultasi</h1>
          <p>Lengkapi data pasien untuk melanjutkan booking.</p>
        </div>

        <div className={styles.bookingLayout}>
          {/* Form */}
          <section className={styles.formCard}>
            <div className={styles.formHeader}>
              <div className={styles.formHeaderIcon}>✎</div>
              <div>
                <h2>Data Pasien</h2>
                <p>Pastikan data yang dimasukkan sudah benar.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="patientName">
                  Nama lengkap <span>*</span>
                </label>
                <input
                  id="patientName"
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={patientName}
                  onChange={(event) => setPatientName(event.target.value)}
                  maxLength={150}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="patientPhone">
                  Nomor HP <span>*</span>
                </label>
                <input
                  id="patientPhone"
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={patientPhone}
                  onChange={(event) => setPatientPhone(event.target.value)}
                  maxLength={20}
                  required
                />
                <small>
                  Gunakan nomor HP aktif yang dapat dihubungi.
                </small>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="complaint">Keluhan kesehatan</label>
                <textarea
                  id="complaint"
                  placeholder="Ceritakan keluhan yang ingin dikonsultasikan..."
                  value={complaint}
                  onChange={(event) => setComplaint(event.target.value)}
                  rows={5}
                  maxLength={2000}
                />
                <small>{complaint.length}/2000 karakter</small>
              </div>

              {error && (
                <div className={styles.errorMessage}>
                  <span>!</span>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={submitting}
              >
                {submitting ? "Memproses booking..." : "Konfirmasi Booking"}
                {!submitting && <span>→</span>}
              </button>

              <p className={styles.formNote}>
                Dengan melanjutkan, pastikan informasi pasien dan jadwal sudah
                sesuai.
              </p>
            </form>
          </section>

          {/* Booking Summary */}
          {doctor && schedule && (
            <aside className={styles.summaryCard}>
              <div className={styles.summaryHeader}>
                <span className={styles.summaryIcon}>📋</span>
                <h2>Ringkasan Booking</h2>
              </div>

              <div className={styles.doctorSummary}>
                {doctor.image ? (
                  <img src={doctor.image} alt={doctor.name} />
                ) : (
                  <div className={styles.doctorPlaceholder}>👨‍⚕️</div>
                )}

                <div>
                  <h3>{doctor.name}</h3>
                  <p>{doctor.specialty}</p>
                  <small>{doctor.hospital}</small>
                </div>
              </div>

              <div className={styles.summaryDivider} />

              <div className={styles.summaryItem}>
                <span className={styles.summaryItemIcon}>📅</span>
                <div>
                  <span>Tanggal konsultasi</span>
                  <strong>{formatDate(schedule.date)}</strong>
                </div>
              </div>

              <div className={styles.summaryItem}>
                <span className={styles.summaryItemIcon}>🕐</span>
                <div>
                  <span>Waktu konsultasi</span>
                  <strong>
                    {formatTime(schedule.startTime)} -{" "}
                    {formatTime(schedule.endTime)}
                  </strong>
                  <small>60 menit</small>
                </div>
              </div>

              <div className={styles.summaryItem}>
                <span className={styles.summaryItemIcon}>🏥</span>
                <div>
                  <span>Lokasi</span>
                  <strong>{doctor.hospital}</strong>
                </div>
              </div>

              <div className={styles.summaryDivider} />

              <div className={styles.priceSummary}>
                <span>Biaya konsultasi</span>
                <strong>Rp {formatPrice(doctor.price)}</strong>
              </div>

              <div className={styles.totalSummary}>
                <span>Total pembayaran</span>
                <strong>Rp {formatPrice(doctor.price)}</strong>
              </div>

              <div className={styles.secureNote}>
                <span>✓</span>
                Jadwal akan dicek kembali saat booking dikonfirmasi.
              </div>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <div className={styles.loading}>
            <div className={styles.loader} />
            <p>Memuat halaman booking...</p>
          </div>
        </main>
      }
    >
      <BookingForm />
    </Suspense>
  );
}
