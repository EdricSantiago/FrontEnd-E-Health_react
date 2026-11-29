"use client";

import { useEffect, useState } from "react";
import styles from "./Homecare.module.css";

type HomecareRequest = {
  id: string;
  patientName: string;
  patientPhone: string;
  serviceType: string;
  address: string;
  date: string;
  time: string;
  notes?: string | null;
  status: string;
};

type FormData = {
  patientName: string;
  patientPhone: string;
  serviceType: string;
  address: string;
  date: string;
  time: string;
  notes: string;
};

const initialForm: FormData = {
  patientName: "",
  patientPhone: "",
  serviceType: "",
  address: "",
  date: "",
  time: "",
  notes: "",
};

const services = [
  {
    symbol: "01",
    title: "Dokter ke Rumah",
    description: "Konsultasi dan pemeriksaan langsung oleh dokter.",
  },
  {
    symbol: "02",
    title: "Perawat ke Rumah",
    description: "Perawatan pasien dengan tenaga kesehatan profesional.",
  },
  {
    symbol: "03",
    title: "Perawatan Luka",
    description: "Perawatan luka dan penggantian perban.",
  },
  {
    symbol: "04",
    title: "Perawatan Lansia",
    description: "Pendampingan dan perawatan bagi orang tua.",
  },
];

const serviceOptions = [
  "Dokter ke Rumah",
  "Perawat ke Rumah",
  "Pemeriksaan Umum",
  "Perawatan Lansia",
  "Perawatan Luka",
  "Layanan Infus",
  "Pemeriksaan Laboratorium",
];

function formatDate(dateString: string) {
  if (!dateString) return "-";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(timeString: string) {
  if (!timeString) return "-";
  return timeString.slice(0, 5);
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "Menunggu Konfirmasi",
    confirmed: "Dikonfirmasi",
    completed: "Selesai",
    cancelled: "Dibatalkan",
  };

  return labels[status.toLowerCase()] || status;
}

export default function HomecarePage() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [requests, setRequests] = useState<HomecareRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    let active = true;

    async function loadRequests() {
      try {
        const response = await fetch("/api/homecare");
        const data = await response.json();

        if (active && response.ok) {
          setRequests(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Gagal mengambil permintaan homecare:", err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      active = false;
    };
  }, []);

  async function fetchRequests() {
    try {
      const response = await fetch("/api/homecare");
      const data = await response.json();

      if (response.ok) {
        setRequests(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Gagal mengambil permintaan homecare:", err);
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.patientName.trim() ||
      !form.patientPhone.trim() ||
      !form.serviceType ||
      !form.address.trim() ||
      !form.date ||
      !form.time
    ) {
      setError("Mohon lengkapi seluruh data yang wajib diisi.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/homecare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal membuat permintaan.");
      }

      setSuccess("Permintaan homecare berhasil dibuat.");
      setForm(initialForm);
      await fetchRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan. Coba kembali."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.homecarePage}>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroDecorOne} />
        <div className={styles.heroDecorTwo} />

        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <div className={styles.heroLabel}>
              <span className={styles.labelLine} />
              HOMECARE SERVICE
            </div>

            <h1>
              Perawatan kesehatan,
              <br />
              <span>lebih dekat dengan Anda.</span>
            </h1>

            <p>
              Dapatkan layanan kesehatan profesional langsung di rumah. Lebih
              nyaman, praktis, dan mudah untuk Anda serta keluarga.
            </p>

            <div className={styles.heroButtons}>
              <a href="#booking" className={styles.heroPrimaryButton}>
                Pesan layanan <span>→</span>
              </a>

              <a href="#services" className={styles.heroSecondaryButton}>
                Lihat layanan
              </a>
            </div>

            <div className={styles.heroFeatures}>
              <div>
                <span className={styles.featureCheck}>✓</span>
                Tenaga profesional
              </div>
              <div>
                <span className={styles.featureCheck}>✓</span>
                Perawatan di rumah
              </div>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.visualOuter}>
              <div className={styles.visualMiddle}>
                <div className={styles.visualInner}>
                  <div className={styles.medicalSymbol}>+</div>
                  <div className={styles.visualText}>
                    <span>HEIDOC</span>
                    <strong>Homecare</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.visualCard}>
              <div className={styles.visualCardIcon}>+</div>
              <div>
                <strong>Professional Care</strong>
                <span>Perawatan terpercaya</span>
              </div>
            </div>

            <div className={styles.visualSmallCard}>
              <span className={styles.smallCardCheck}>✓</span>
              <span>Easy Booking</span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className={styles.servicesSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionLabel}>OUR SERVICES</div>
            <h2>Layanan kesehatan untuk setiap kebutuhan</h2>
            <p>
              Berbagai layanan homecare yang dirancang untuk memberikan
              perawatan terbaik bagi Anda.
            </p>
          </div>

          <div className={styles.serviceGrid}>
            {services.map((service) => (
              <article className={styles.serviceCard} key={service.title}>
                <div className={styles.serviceTop}>
                  <div className={styles.serviceNumber}>{service.symbol}</div>
                  <span className={styles.serviceArrow}>↗</span>
                </div>

                <div className={styles.serviceAccent} />

                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <section id="booking" className={styles.bookingSection}>
        <div className={styles.bookingContainer}>
          <div className={styles.bookingLeft}>
            <div className={styles.sectionLabel}>BOOK YOUR SERVICE</div>

            <h2>
              Perawatan terbaik
              <br />
              <span>dimulai dari sini.</span>
            </h2>

            <p className={styles.bookingDescription}>
              Buat permintaan layanan homecare dengan mengisi formulir di
              samping. Kami akan membantu proses selanjutnya.
            </p>

            <div className={styles.infoCard}>
              <div className={styles.infoCardSymbol}>01</div>
              <div>
                <h3>Pilih layanan</h3>
                <p>
                  Tentukan jenis layanan kesehatan sesuai kebutuhan Anda.
                </p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <div className={styles.infoCardSymbol}>02</div>
              <div>
                <h3>Tentukan jadwal</h3>
                <p>
                  Pilih tanggal dan waktu yang paling nyaman untuk Anda.
                </p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <div className={styles.infoCardSymbol}>03</div>
              <div>
                <h3>Tunggu konfirmasi</h3>
                <p>
                  Permintaan Anda akan diproses oleh tim HeiDoc.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.formCard}>
            <div className={styles.formHeader}>
              <div className={styles.formHeaderMark}>+</div>
              <div>
                <h3>Formulir Homecare</h3>
                <p>Lengkapi informasi berikut</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="patientName">
                  Nama pasien <span>*</span>
                </label>
                <input
                  id="patientName"
                  name="patientName"
                  type="text"
                  placeholder="Nama lengkap pasien"
                  value={form.patientName}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="patientPhone">
                  Nomor telepon <span>*</span>
                </label>
                <input
                  id="patientPhone"
                  name="patientPhone"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={form.patientPhone}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="serviceType">
                  Jenis layanan <span>*</span>
                </label>
                <select
                  id="serviceType"
                  name="serviceType"
                  value={form.serviceType}
                  onChange={handleChange}
                >
                  <option value="">Pilih jenis layanan</option>
                  {serviceOptions.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="address">
                  Alamat perawatan <span>*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  placeholder="Alamat lengkap lokasi perawatan"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="date">
                    Tanggal <span>*</span>
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    min={minDate}
                    value={form.date}
                    onChange={handleChange}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="time">
                    Waktu <span>*</span>
                  </label>
                  <input
                    id="time"
                    name="time"
                    type="time"
                    value={form.time}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="notes">Catatan tambahan</label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  placeholder="Keluhan atau informasi tambahan"
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>

              {error && <div className={styles.errorMessage}>{error}</div>}

              {success && (
                <div className={styles.successMessage}>
                  <span>✓</span> {success}
                </div>
              )}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={submitting}
              >
                {submitting ? "Mengirim permintaan..." : "Buat Permintaan"}
                {!submitting && <span>→</span>}
              </button>

              <p className={styles.disclaimer}>
                Data Anda digunakan untuk kebutuhan pemrosesan layanan homecare.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* REQUEST HISTORY */}
      <section className={styles.historySection}>
        <div className={styles.historyContainer}>
          <div className={styles.historyHeader}>
            <div>
              <div className={styles.sectionLabel}>BOOKING HISTORY</div>
              <h2>Permintaan Homecare</h2>
              <p>Daftar permintaan layanan yang telah dibuat.</p>
            </div>

            <div className={styles.totalCard}>
              <strong>{requests.length}</strong>
              <span>Total permintaan</span>
            </div>
          </div>

          {loading ? (
            <div className={styles.loadingBox}>
              <div className={styles.spinner} />
              <p>Memuat data permintaan...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyMark}>+</div>
              <h3>Belum ada permintaan</h3>
              <p>
                Permintaan homecare yang Anda buat akan ditampilkan di bagian ini.
              </p>
              <a href="#booking">Buat permintaan sekarang →</a>
            </div>
          ) : (
            <div className={styles.requestList}>
              {requests.map((request) => (
                <article className={styles.requestCard} key={request.id}>
                  <div className={styles.requestHeader}>
                    <div className={styles.requestMark}>+</div>

                    <div className={styles.requestTitle}>
                      <h3>{request.serviceType}</h3>
                      <p>{request.patientName}</p>
                    </div>

                    <span
                      className={`${styles.statusBadge} ${
                        styles[`status_${request.status}`] ||
                        styles.status_default
                      }`}
                    >
                      {statusLabel(request.status)}
                    </span>
                  </div>

                  <div className={styles.requestGrid}>
                    <div className={styles.requestDetail}>
                      <span className={styles.detailLabel}>TANGGAL</span>
                      <strong>{formatDate(request.date)}</strong>
                    </div>

                    <div className={styles.requestDetail}>
                      <span className={styles.detailLabel}>WAKTU</span>
                      <strong>{formatTime(request.time)}</strong>
                    </div>

                    <div className={styles.requestDetail}>
                      <span className={styles.detailLabel}>TELEPON</span>
                      <strong>{request.patientPhone}</strong>
                    </div>

                    <div className={styles.requestDetail}>
                      <span className={styles.detailLabel}>ALAMAT</span>
                      <strong>{request.address}</strong>
                    </div>
                  </div>

                  {request.notes && (
                    <div className={styles.requestNotes}>
                      <span className={styles.detailLabel}>CATATAN</span>
                      <p>{request.notes}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className={styles.bottomCTA}>
        <div className={styles.bottomCTAContainer}>
          <div>
            <span className={styles.ctaLabel}>HEIDOC HOMECARE</span>
            <h2>Kesehatan lebih mudah, dari rumah.</h2>
            <p>Perawatan nyaman untuk Anda dan keluarga.</p>
          </div>

          <a href="#booking" className={styles.ctaButton}>
            Pesan layanan <span>→</span>
          </a>
        </div>
      </section>
    </main>
  );
}