
'use client';

import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { doctors } from "@/lib/doctors";
import styles from "./booking.module.css";

export default function BookingPage() {
    const params = useParams();
    const searchParams = useSearchParams();

    const id = params.id as string;
    const selectedDate = searchParams.get("date") || "";
    const selectedTime = searchParams.get("time") || "";

    const doctor = doctors.find(
        (item) => item.id.toString() === id
    );

    const [patientName, setPatientName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [complaint, setComplaint] = useState("");
    const [consultationType, setConsultationType] = useState("Online");
    const [submitted, setSubmitted] = useState(false);

    if (!doctor) {
        return (
            <div className={styles.notFound}>
                <h2>Dokter tidak ditemukan</h2>
                <Link href="/dokter">Kembali ke daftar dokter</Link>
            </div>
        );
    }

    const formattedDate = selectedDate
        ? new Date(selectedDate + "T00:00:00").toLocaleDateString(
            "id-ID",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        )
        : "-";

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedDate || !selectedTime) {
            alert("Jadwal konsultasi belum dipilih.");
            return;
        }

        setSubmitted(true);
    };

    return (
        <main className={styles.container}>
            <div className={styles.content}>

                {/* Breadcrumb */}
                <div className={styles.breadcrumb}>
                    <Link href="/">Beranda</Link>
                    <span>/</span>
                    <Link href="/dokter">Cari Dokter</Link>
                    <span>/</span>
                    <Link href={`/dokter/${doctor.id}`}>
                        Detail Dokter
                    </Link>
                    <span>/</span>
                    <span>Booking</span>
                </div>

                {/* Header */}
                <section className={styles.header}>
                    <span>HEIDOC APPOINTMENT</span>
                    <h1>Lengkapi Data Pemesanan</h1>
                    <p>
                        Isi informasi diri Anda untuk melanjutkan
                        pemesanan konsultasi dokter.
                    </p>
                </section>

                {submitted ? (
                    <section className={styles.successCard}>
                        <div className={styles.successIcon}>✓</div>

                        <h2>Data Booking Berhasil Dikirim!</h2>

                        <p>
                            Terima kasih, {patientName}. Data pemesanan
                            konsultasi Anda sudah berhasil dicatat
                            pada sesi ini.
                        </p>

                        <div className={styles.successDetails}>
                            <p><strong>Dokter:</strong> {doctor.name}</p>
                            <p><strong>Tanggal:</strong> {formattedDate}</p>
                            <p><strong>Jam:</strong> {selectedTime}</p>
                            <p><strong>Pasien:</strong> {patientName}</p>
                        </div>

                        <Link href="/dokter" className={styles.primaryButton}>
                            Kembali ke Daftar Dokter
                        </Link>
                    </section>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className={styles.bookingLayout}>

                            {/* Patient Form */}
                            <section className={styles.formCard}>
                                <div className={styles.sectionHeading}>
                                    <div className={styles.headingIcon}>👤</div>
                                    <div>
                                        <h2>Data Pasien</h2>
                                        <p>
                                            Masukkan informasi pasien dengan benar.
                                        </p>
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="patientName">
                                        Nama Lengkap <span>*</span>
                                    </label>
                                    <input
                                        id="patientName"
                                        type="text"
                                        placeholder="Masukkan nama lengkap"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label htmlFor="phone">
                                            Nomor Telepon <span>*</span>
                                        </label>
                                        <input
                                            id="phone"
                                            type="tel"
                                            placeholder="08xxxxxxxxxx"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="email">
                                            Email <span>*</span>
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            placeholder="nama@email.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="complaint">
                                        Keluhan Kesehatan <span>*</span>
                                    </label>
                                    <textarea
                                        id="complaint"
                                        placeholder="Ceritakan keluhan atau gejala yang Anda alami..."
                                        rows={5}
                                        value={complaint}
                                        onChange={(e) => setComplaint(e.target.value)}
                                        required
                                    />
                                    <small>
                                        Jelaskan keluhan Anda agar dokter
                                        dapat memahami kebutuhan konsultasi.
                                    </small>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Metode Konsultasi</label>

                                    <div className={styles.methodList}>
                                        <label
                                            className={`${styles.methodOption} ${
                                                consultationType === "Online"
                                                    ? styles.methodActive
                                                    : ""
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="consultation"
                                                value="Online"
                                                checked={consultationType === "Online"}
                                                onChange={(e) =>
                                                    setConsultationType(e.target.value)
                                                }
                                            />
                                            <span>💻</span>
                                            <div>
                                                <strong>Online</strong>
                                                <small>Konsultasi dari rumah</small>
                                            </div>
                                        </label>

                                        <label
                                            className={`${styles.methodOption} ${
                                                consultationType === "Offline"
                                                    ? styles.methodActive
                                                    : ""
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="consultation"
                                                value="Offline"
                                                checked={consultationType === "Offline"}
                                                onChange={(e) =>
                                                    setConsultationType(e.target.value)
                                                }
                                            />
                                            <span>🏥</span>
                                            <div>
                                                <strong>Offline</strong>
                                                <small>Datang ke tempat praktik</small>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <div className={styles.privacyNote}>
                                    <span>🔒</span>
                                    <p>
                                        Informasi pribadi dan keluhan kesehatan
                                        Anda digunakan untuk keperluan pemesanan
                                        konsultasi.
                                    </p>
                                </div>
                            </section>

                            {/* Booking Summary */}
                            <aside className={styles.summaryCard}>
                                <h2>Ringkasan Booking</h2>
                                <p className={styles.summarySubtitle}>
                                    Periksa kembali detail konsultasi Anda.
                                </p>

                                <div className={styles.doctorInfo}>
                                    <Image
                                        src={doctor.image}
                                        alt={doctor.name}
                                        width={75}
                                        height={75}
                                        className={styles.doctorImage}
                                    />

                                    <div>
                                        <strong>{doctor.name}</strong>
                                        <span>{doctor.specialty}</span>
                                    </div>
                                </div>

                                <div className={styles.divider}></div>

                                <div className={styles.summaryItem}>
                                    <span>📅 Tanggal Konsultasi</span>
                                    <strong>{formattedDate}</strong>
                                </div>

                                <div className={styles.summaryItem}>
                                    <span>🕒 Jam Konsultasi</span>
                                    <strong>{selectedTime || "-"}</strong>
                                </div>

                                <div className={styles.summaryItem}>
                                    <span>🏥 Tempat Praktik</span>
                                    <strong>{doctor.hospital}</strong>
                                </div>

                                <div className={styles.summaryItem}>
                                    <span>💻 Metode Konsultasi</span>
                                    <strong>{consultationType}</strong>
                                </div>

                                <div className={styles.divider}></div>

                                <div className={styles.priceRow}>
                                    <span>Biaya Konsultasi</span>
                                    <strong>
                                        Rp{doctor.price.toLocaleString("id-ID")}
                                    </strong>
                                </div>

                                <div className={styles.totalRow}>
                                    <span>Total Pembayaran</span>
                                    <strong>
                                        Rp{doctor.price.toLocaleString("id-ID")}
                                    </strong>
                                </div>

                                <button
                                    type="submit"
                                    className={styles.submitButton}
                                >
                                    Konfirmasi Booking →
                                </button>

                                <p className={styles.summaryNote}>
                                    Pastikan seluruh data sudah benar
                                    sebelum mengirim pemesanan.
                                </p>

                                <Link
                                    href={`/dokter/${doctor.id}/jadwal`}
                                    className={styles.changeSchedule}
                                >
                                    ← Ubah Jadwal Konsultasi
                                </Link>
                            </aside>
                        </div>
                    </form>
                )}
            </div>
        </main>
    );
}
