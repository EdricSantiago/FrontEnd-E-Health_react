
"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./offlineAppointment.module.css";

type Doctor = {
  id: string;
  name?: string;
  doctor_name?: string;
  full_name?: string;
  specialty?: string;
  specialization?: string;
  hospital?: string;
  hospital_name?: string;
  clinic?: string;
};

type Appointment = {
  id: string;
  doctorId: string;
  patientName: string;
  patientPhone: string;
  hospital: string;
  date: string;
  time: string;
  complaint?: string;
  status?: string;
  createdAt?: string;
};

type FormData = {
  patientName: string;
  patientPhone: string;
  doctorId: string;
  hospital: string;
  date: string;
  time: string;
  complaint: string;
};

const initialForm: FormData = {
  patientName: "",
  patientPhone: "",
  doctorId: "",
  hospital: "",
  date: "",
  time: "",
  complaint: "",
};

export default function OfflineAppointmentPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  const [formData, setFormData] = useState<FormData>(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [appointmentError, setAppointmentError] = useState("");

  // FETCH DOCTORS
  useEffect(() => {
    const controller = new AbortController();

    async function loadDoctors() {
      try {
        const response = await fetch("/api/doctors", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Gagal mengambil data dokter");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setDoctors(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Gagal mengambil dokter:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingDoctors(false);
        }
      }
    }

    loadDoctors();

    return () => controller.abort();
  }, []);

  // FETCH APPOINTMENT HISTORY
  useEffect(() => {
    const controller = new AbortController();

    async function loadAppointments() {
      try {
        const response = await fetch("/api/offline-appointments", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Gagal mengambil riwayat appointment");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setAppointments(Array.isArray(data) ? data : []);
          setAppointmentError("");
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Gagal mengambil riwayat:", error);
          setAppointmentError("Riwayat janji offline gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingAppointments(false);
        }
      }
    }

    loadAppointments();

    return () => controller.abort();
  }, []);

  // SELECTED DOCTOR
  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor.id === formData.doctorId),
    [doctors, formData.doctorId]
  );

  // DOCTOR HELPERS
  function getDoctorName(doctor?: Doctor) {
    if (!doctor) return "Dokter";

    return (
      doctor.name ||
      doctor.doctor_name ||
      doctor.full_name ||
      "Dokter"
    );
  }

  function getDoctorSpecialty(doctor?: Doctor) {
    if (!doctor) return "Dokter";

    return doctor.specialty || doctor.specialization || "Dokter";
  }

  function getDoctorHospital(doctor?: Doctor) {
    if (!doctor) return "Lokasi klinik";

    return (
      doctor.hospital ||
      doctor.hospital_name ||
      doctor.clinic ||
      "Lokasi klinik"
    );
  }

  function getDoctorFromAppointment(appointment: Appointment) {
    return doctors.find((doctor) => doctor.id === appointment.doctorId);
  }

  // DATE
  const minDate = new Date().toISOString().split("T")[0];

  // HANDLE INPUT
  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccessMessage("");
    setErrorMessage("");
  }

  // REFRESH HISTORY
  async function refreshAppointments() {
    try {
      const response = await fetch("/api/offline-appointments");

      if (!response.ok) {
        throw new Error("Gagal mengambil riwayat appointment");
      }

      const data = await response.json();

      setAppointments(Array.isArray(data) ? data : []);
      setAppointmentError("");
    } catch (error) {
      console.error("Gagal refresh riwayat:", error);
      setAppointmentError("Riwayat janji offline gagal dimuat.");
    }
  }

  // SUBMIT BOOKING
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/offline-appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientName: formData.patientName,
          patientPhone: formData.patientPhone,
          doctorId: formData.doctorId,
          hospital: formData.hospital,
          date: formData.date,
          time: formData.time,
          complaint: formData.complaint,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Booking gagal dibuat");
      }

      setSuccessMessage(
        "Janji temu berhasil dibuat! Silakan tunggu konfirmasi."
      );

      setFormData(initialForm);

      await refreshAppointments();
    } catch (error) {
      console.error("Gagal booking:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat membuat janji."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // FORMAT DATE
  function formatDate(dateString: string) {
    if (!dateString) return "-";

    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // FORMAT TIME
  function formatTime(timeString: string) {
    if (!timeString) return "-";
    return timeString.slice(0, 5);
  }

  // FORMAT STATUS
  function formatStatus(status?: string) {
    if (!status) return "Pending";

    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  return (
    <main className={styles.page}>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroLabel}>
            <span className={styles.labelDot}></span>
            LAYANAN KESEHATAN
          </div>

          <h1>
            Buat Janji
            <br />
            <span>Temu Offline</span>
          </h1>

          <p>
            Jadwalkan konsultasi langsung dengan dokter pilihanmu.
            Isi data dengan lengkap dan pilih jadwal yang sesuai.
          </p>

          <div className={styles.heroFeatures}>
            <div className={styles.heroFeature}>
              <span className={styles.featureNumber}>01</span>
              Pilih dokter
            </div>

            <div className={styles.heroFeature}>
              <span className={styles.featureNumber}>02</span>
              Tentukan jadwal
            </div>

            <div className={styles.heroFeature}>
              <span className={styles.featureNumber}>03</span>
              Konfirmasi janji
            </div>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.visualCircle}></div>

          <div className={styles.visualCard}>
            <div className={styles.visualIcon}>+</div>

            <div className={styles.visualCardText}>
              <strong>Offline Appointment</strong>
              <span>Jadwalkan kunjungan dokter</span>
            </div>

            <div className={styles.visualCheck}>✓</div>
          </div>

          <div className={styles.visualSmallCard}>
            <div className={styles.smallCardIcon}>✓</div>
            <span>Jadwal mudah dibuat</span>
          </div>
        </div>
      </section>

      {/* BOOKING SECTION */}
      <section className={styles.bookingSection}>
        <div className={styles.sectionHeading}>
          <div>
            <div className={styles.sectionEyebrow}>FORM BOOKING</div>
            <h2>Isi Detail Janji Temu</h2>
            <p>Lengkapi informasi berikut untuk membuat janji konsultasi.</p>
          </div>

          <div className={styles.stepBadge}>STEP 01</div>
        </div>

        <div className={styles.bookingLayout}>
          {/* FORM */}
          <div className={styles.formCard}>
            <form onSubmit={handleSubmit}>
              {/* PATIENT */}
              <div className={styles.formSectionHeading}>
                <div className={styles.sectionIcon}>01</div>
                <div>
                  <h3>Informasi Pasien</h3>
                  <p>Masukkan informasi pribadi pasien.</p>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="patientName">Nama Lengkap</label>
                  <input
                    id="patientName"
                    name="patientName"
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    value={formData.patientName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="patientPhone">Nomor Telepon</label>
                  <input
                    id="patientPhone"
                    name="patientPhone"
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={formData.patientPhone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.formDivider}></div>

              {/* DOCTOR */}
              <div className={styles.formSectionHeading}>
                <div className={styles.sectionIcon}>02</div>
                <div>
                  <h3>Pilih Dokter</h3>
                  <p>Pilih dokter yang ingin dikunjungi.</p>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="doctorId">Dokter</label>

                <select
                  id="doctorId"
                  name="doctorId"
                  value={formData.doctorId}
                  onChange={handleChange}
                  required
                  disabled={loadingDoctors}
                >
                  <option value="">
                    {loadingDoctors
                      ? "Memuat daftar dokter..."
                      : "Pilih dokter"}
                  </option>

                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {getDoctorName(doctor)} - {getDoctorSpecialty(doctor)}
                    </option>
                  ))}
                </select>

                {selectedDoctor && (
                  <div className={styles.selectedDoctor}>
                    <div className={styles.doctorAvatar}>D</div>

                    <div className={styles.selectedDoctorInfo}>
                      <strong>{getDoctorName(selectedDoctor)}</strong>
                      <span>{getDoctorSpecialty(selectedDoctor)}</span>
                      <span>{getDoctorHospital(selectedDoctor)}</span>
                    </div>

                    <div className={styles.doctorSelectedBadge}>
                      Terpilih
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="hospital">Lokasi Klinik / Rumah Sakit</label>

                <input
                  id="hospital"
                  name="hospital"
                  type="text"
                  placeholder="Masukkan lokasi klinik"
                  value={formData.hospital}
                  onChange={handleChange}
                  required
                />

                <p className={styles.helperText}>
                  Masukkan lokasi tempat kamu akan melakukan konsultasi.
                </p>
              </div>

              <div className={styles.formDivider}></div>

              {/* SCHEDULE */}
              <div className={styles.formSectionHeading}>
                <div className={styles.sectionIcon}>03</div>
                <div>
                  <h3>Jadwal Konsultasi</h3>
                  <p>Pilih tanggal dan waktu kunjungan.</p>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="date">Tanggal</label>

                  <input
                    id="date"
                    name="date"
                    type="date"
                    min={minDate}
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="time">Waktu</label>

                  <input
                    id="time"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.formDivider}></div>

              {/* COMPLAINT */}
              <div className={styles.formSectionHeading}>
                <div className={styles.sectionIcon}>04</div>
                <div>
                  <h3>Keluhan Pasien</h3>
                  <p>Ceritakan keluhan yang ingin dikonsultasikan.</p>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="complaint">Keluhan</label>

                <textarea
                  id="complaint"
                  name="complaint"
                  placeholder="Tuliskan keluhan atau alasan konsultasi..."
                  rows={4}
                  value={formData.complaint}
                  onChange={handleChange}
                />
              </div>

              {/* MESSAGE */}
              {errorMessage && (
                <div className={styles.errorMessage}>
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div className={styles.successMessage}>
                  {successMessage}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                className={styles.submitButton}
                disabled={submitting}
              >
                {submitting ? "Memproses Booking..." : "Buat Janji Temu"}
              </button>

              <p className={styles.formDisclaimer}>
                Pastikan informasi yang kamu masukkan sudah benar sebelum
                mengirimkan formulir.
              </p>
            </form>
          </div>

          {/* SIDEBAR */}
          <aside className={styles.sideContent}>
            <div className={styles.summaryCard}>
              <div className={styles.summaryHeader}>
                <div>
                  <div className={styles.summaryLabel}>RINGKASAN</div>
                  <h3>Janji Temu</h3>
                </div>

                <div className={styles.summaryIcon}>+</div>
              </div>

              <div className={styles.summaryItem}>
                <span>Dokter</span>
                <strong>
                  {selectedDoctor
                    ? getDoctorName(selectedDoctor)
                    : "Belum dipilih"}
                </strong>
              </div>

              <div className={styles.summaryItem}>
                <span>Spesialisasi</span>
                <strong>
                  {selectedDoctor
                    ? getDoctorSpecialty(selectedDoctor)
                    : "-"}
                </strong>
              </div>

              <div className={styles.summaryItem}>
                <span>Lokasi</span>
                <strong>{formData.hospital || "Belum ditentukan"}</strong>
              </div>

              <div className={styles.summaryItem}>
                <span>Tanggal</span>
                <strong>
                  {formData.date
                    ? formatDate(formData.date)
                    : "Belum dipilih"}
                </strong>
              </div>

              <div className={styles.summaryItem}>
                <span>Waktu</span>
                <strong>{formData.time || "Belum dipilih"}</strong>
              </div>

              <div className={styles.summaryDivider}></div>

              <div className={styles.pendingNote}>
                <div className={styles.pendingDot}></div>
                <span>Janji temu akan menunggu konfirmasi.</span>
              </div>
            </div>

            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>i</div>

              <h3>Informasi Booking</h3>

              <ul className={styles.infoList}>
                <li>
                  <span className={styles.infoBullet}></span>
                  Isi semua informasi dengan benar.
                </li>

                <li>
                  <span className={styles.infoBullet}></span>
                  Pilih dokter dan jadwal sesuai kebutuhan.
                </li>

                <li>
                  <span className={styles.infoBullet}></span>
                  Tunggu konfirmasi janji temu.
                </li>
              </ul>
            </div>

            <div className={styles.helpCard}>
              <div className={styles.helpTop}>
                <div className={styles.helpIcon}>?</div>

                <div>
                  <h3>Butuh Bantuan?</h3>
                  <p>Pastikan semua data sudah sesuai.</p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* HISTORY */}
        <section className={styles.historySection}>
          <div className={styles.historyHeading}>
            <div>
              <div className={styles.sectionEyebrow}>RIWAYAT BOOKING</div>
              <h2>Janji Temu Offline Saya</h2>
              <p>Daftar janji temu yang sudah kamu buat.</p>
            </div>

            <div className={styles.historyCount}>
              {appointments.length} Janji Temu
            </div>
          </div>

          {loadingAppointments ? (
            <div className={styles.historyEmpty}>
              <p>Memuat riwayat janji temu...</p>
            </div>
          ) : appointmentError ? (
            <div className={styles.historyEmpty}>
              <p>{appointmentError}</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className={styles.historyEmpty}>
              <div className={styles.emptyIcon}>+</div>
              <h3>Belum Ada Janji Temu</h3>
              <p>
                Janji temu offline yang kamu buat akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className={styles.historyList}>
              {appointments.map((appointment) => {
                const doctor = getDoctorFromAppointment(appointment);

                return (
                  <div
                    className={styles.historyCard}
                    key={appointment.id}
                  >
                    <div className={styles.historyCardTop}>
                      <div className={styles.historyDoctor}>
                        <div className={styles.historyAvatar}>D</div>

                        <div>
                          <strong>{getDoctorName(doctor)}</strong>
                          <span>{getDoctorSpecialty(doctor)}</span>
                        </div>
                      </div>

                      <div className={styles.historyStatus}>
                        {formatStatus(appointment.status)}
                      </div>
                    </div>

                    <div className={styles.historyDetails}>
                      <div>
                        <span>Nama Pasien</span>
                        <strong>{appointment.patientName || "-"}</strong>
                      </div>

                      <div>
                        <span>Tanggal</span>
                        <strong>{formatDate(appointment.date)}</strong>
                      </div>

                      <div>
                        <span>Waktu</span>
                        <strong>{formatTime(appointment.time)}</strong>
                      </div>

                      <div>
                        <span>Lokasi</span>
                        <strong>{appointment.hospital || "-"}</strong>
                      </div>
                    </div>

                    {appointment.complaint && (
                      <div className={styles.historyComplaint}>
                        <span>Keluhan</span>
                        <p>{appointment.complaint}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
