
"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./Jadwal.module.css";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  experience: number;
  price: number;
  rating: number;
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

export default function JadwalDokterPage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = String(params.id);

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSchedule, setSelectedSchedule] =
    useState<Schedule | null>(null);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [monthNavigated, setMonthNavigated] = useState(false);

  // Fetch dokter dan jadwal
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [doctorResponse, scheduleResponse] = await Promise.all([
          fetch(`/api/doctors/${doctorId}`),
          fetch(`/api/schedules?doctorId=${doctorId}`),
        ]);

        if (!doctorResponse.ok) {
          throw new Error("Data dokter gagal dimuat.");
        }

        if (!scheduleResponse.ok) {
          throw new Error("Jadwal dokter gagal dimuat.");
        }

        const doctorData = await doctorResponse.json();
        const scheduleData = await scheduleResponse.json();

        setDoctor(doctorData.doctor ?? doctorData);

        const scheduleList = Array.isArray(scheduleData)
          ? scheduleData
          : scheduleData.schedules ?? scheduleData.data ?? [];

        setSchedules(scheduleList);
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
  }, [doctorId]);

  // Tanggal yang tersedia
  const availableDates = useMemo(() => {
    const dates = Array.from(
      new Set(
        schedules
          .filter((schedule) => schedule.isAvailable)
          .map((schedule) => schedule.date?.slice(0, 10))
          .filter(Boolean)
      )
    );

    return dates.sort();
  }, [schedules]);

  // Tanggal aktif
  const activeDate = selectedDate || availableDates[0] || "";

  // Tentukan bulan kalender
  const calendarMonth = useMemo(() => {
    // Saat pertama kali membuka halaman, langsung tampilkan
    // bulan pertama yang mempunyai jadwal
    if (
      !monthNavigated &&
      !selectedDate &&
      availableDates.length > 0
    ) {
      const firstAvailable = new Date(
        `${availableDates[0]}T00:00:00`
      );

      return new Date(
        firstAvailable.getFullYear(),
        firstAvailable.getMonth(),
        1
      );
    }

    // Jika user memilih tanggal, gunakan bulan tanggal tersebut
    if (selectedDate) {
      const selected = new Date(`${selectedDate}T00:00:00`);

      return new Date(
        selected.getFullYear(),
        selected.getMonth(),
        1
      );
    }

    // Jika user navigasi kalender, gunakan bulan yang dipilih
    return new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1
    );
  }, [availableDates, selectedDate, currentMonth, monthNavigated]);

  // Jadwal sesuai tanggal
  const selectedDateSchedules = useMemo(() => {
    return schedules
      .filter(
        (schedule) =>
          schedule.date?.slice(0, 10) === activeDate &&
          schedule.isAvailable
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedules, activeDate]);

  // Informasi bulan
  const monthYear = calendarMonth.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const firstDayOfMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  );

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate();

  // Kalender dimulai dari Senin
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

  const calendarDays = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Navigasi bulan kalender
  const changeMonth = (amount: number) => {
    setMonthNavigated(true);

    setCurrentMonth(
      new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth() + amount,
        1
      )
    );

    // Reset pilihan tanggal dan jam ketika pindah bulan
    setSelectedDate("");
    setSelectedSchedule(null);
  };

  // Format tanggal
  const formatDate = (dateString: string) => {
    const date = new Date(`${dateString}T00:00:00`);

    return {
      day: date.toLocaleDateString("id-ID", {
        day: "numeric",
      }),
      weekday: date.toLocaleDateString("id-ID", {
        weekday: "short",
      }),
      month: date.toLocaleDateString("id-ID", {
        month: "short",
      }),
      full: date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };
  };

  // Format jam
  const formatTime = (time: string) => time.slice(0, 5);

  // Format harga
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID").format(price);

  // Loading
  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loading}>
          <div className={styles.loader}></div>
          <p>Memuat jadwal dokter...</p>
        </div>
      </main>
    );
  }

  // Error
  if (error || !doctor) {
    return (
      <main className={styles.page}>
        <div className={styles.errorCard}>
          <span className={styles.errorIcon}>!</span>
          <h2>Jadwal belum dapat ditampilkan</h2>
          <p>{error || "Data dokter tidak ditemukan."}</p>
          <button onClick={() => router.back()}>Kembali</button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <button onClick={() => router.push("/dokter")}>
            Dokter
          </button>
          <span>/</span>
          <button onClick={() => router.push(`/dokter/${doctorId}`)}>
            Detail Dokter
          </button>
          <span>/</span>
          <span>Jadwal</span>
        </div>

        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>
              BOOKING KONSULTASI
            </span>
            <h1>Pilih Jadwal Dokter</h1>
            <p>
              Pilih tanggal dan waktu yang sesuai dengan kebutuhanmu.
            </p>
          </div>

          <div className={styles.headerIcon}>📅</div>
        </div>

        {/* Doctor Card */}
        <section className={styles.doctorCard}>
          <div className={styles.doctorProfile}>
            {doctor.image ? (
              <img
                src={doctor.image}
                alt={doctor.name}
                className={styles.doctorImage}
              />
            ) : (
              <div className={styles.doctorPlaceholder}>👨‍⚕️</div>
            )}

            <div className={styles.doctorInfo}>
              <span className={styles.doctorBadge}>
                ✓ Dokter terdaftar
              </span>

              <h2>{doctor.name}</h2>

              <p className={styles.specialty}>
                {doctor.specialty}
              </p>

              <p className={styles.hospital}>
                🏥 {doctor.hospital}
              </p>

              <div className={styles.rating}>
                <span>★</span>
                {doctor.rating}
                <span className={styles.experience}>
                  · {doctor.experience} tahun pengalaman
                </span>
              </div>
            </div>
          </div>

          <div className={styles.priceBox}>
            <span>Biaya konsultasi</span>
            <strong>Rp {formatPrice(doctor.price)}</strong>
            <small>per sesi</small>
          </div>
        </section>

        {/* Schedule */}
        <section className={styles.scheduleCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Jadwal Praktik</h2>
              <p>
                Pilih tanggal untuk melihat jam yang tersedia
              </p>
            </div>

            <div className={styles.availableLegend}>
              <span></span>
              Tersedia
            </div>
          </div>

          {/* Kalender */}
          {availableDates.length === 0 ? (
            <div className={styles.emptySchedule}>
              <div className={styles.emptyIcon}>🗓️</div>
              <h3>Belum ada jadwal tersedia</h3>
              <p>
                Saat ini belum ada jadwal praktik dokter yang tersedia.
                Silakan cek kembali nanti.
              </p>
            </div>
          ) : (
            <>
              <div className={styles.calendar}>
                <div className={styles.calendarHeader}>
                  <button
                    className={styles.monthNav}
                    onClick={() => changeMonth(-1)}
                    aria-label="Bulan sebelumnya"
                  >
                    ‹
                  </button>

                  <h3>{monthYear}</h3>

                  <button
                    className={styles.monthNav}
                    onClick={() => changeMonth(1)}
                    aria-label="Bulan berikutnya"
                  >
                    ›
                  </button>
                </div>

                <div className={styles.calendarGrid}>
                  {[
                    "Sen",
                    "Sel",
                    "Rab",
                    "Kam",
                    "Jum",
                    "Sab",
                    "Min",
                  ].map((day) => (
                    <div
                      key={day}
                      className={styles.calendarWeekday}
                    >
                      {day}
                    </div>
                  ))}

                  {calendarDays.map((day, index) => {
                    if (day === null) {
                      return (
                        <div
                          key={`empty-${index}`}
                          className={styles.calendarEmpty}
                        />
                      );
                    }

                    const year = calendarMonth.getFullYear();
                    const month = String(
                      calendarMonth.getMonth() + 1
                    ).padStart(2, "0");

                    const dateString = `${year}-${month}-${String(
                      day
                    ).padStart(2, "0")}`;

                    const hasSchedule =
                      availableDates.includes(dateString);

                    const isSelected = activeDate === dateString;

                    return (
                      <button
                        key={dateString}
                        disabled={!hasSchedule}
                        className={`${styles.calendarDay} ${
                          hasSchedule ? styles.hasSchedule : ""
                        } ${isSelected ? styles.selectedDay : ""}`}
                        onClick={() => {
                          setSelectedDate(dateString);
                          setSelectedSchedule(null);
                        }}
                      >
                        <span>{day}</span>

                        {hasSchedule && (
                          <span className={styles.scheduleDot} />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className={styles.calendarLegend}>
                  <span>
                    <i className={styles.legendAvailable} />
                    Jadwal tersedia
                  </span>

                  <span>
                    <i className={styles.legendSelected} />
                    Tanggal dipilih
                  </span>
                </div>
              </div>

              {/* Waktu konsultasi */}
              <div className={styles.timeSection}>
                <div className={styles.timeHeader}>
                  <h3>Waktu konsultasi</h3>

                  {activeDate && (
                    <span>{formatDate(activeDate).full}</span>
                  )}
                </div>

                {selectedDateSchedules.length === 0 ? (
                  <div className={styles.emptyTime}>
                    Tidak ada jam tersedia pada tanggal ini.
                  </div>
                ) : (
                  <div className={styles.timeGrid}>
                    {selectedDateSchedules.map((schedule) => {
                      const isSelected =
                        selectedSchedule?.id === schedule.id;

                      return (
                        <button
                          key={schedule.id}
                          className={`${styles.timeButton} ${
                            isSelected ? styles.activeTime : ""
                          }`}
                          onClick={() =>
                            setSelectedSchedule(schedule)
                          }
                        >
                          <span className={styles.timeIcon}>◷</span>

                          <span>
                            {formatTime(schedule.startTime)} -{" "}
                            {formatTime(schedule.endTime)}
                          </span>

                          {isSelected && (
                            <span className={styles.checkIcon}>
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* Jadwal terpilih */}
        {selectedSchedule && activeDate && (
          <section className={styles.selectedCard}>
            <div className={styles.selectedInfo}>
              <div className={styles.selectedIcon}>✓</div>

              <div>
                <strong>Jadwal berhasil dipilih</strong>
                <p>
                  {formatDate(activeDate).full} ·{" "}
                  {formatTime(selectedSchedule.startTime)} -{" "}
                  {formatTime(selectedSchedule.endTime)}
                </p>
              </div>
            </div>

            <div className={styles.selectedPrice}>
              <span>Total konsultasi</span>
              <strong>Rp {formatPrice(doctor.price)}</strong>
            </div>

            <button
              className={styles.bookingButton}
              onClick={() => {
                router.push(
                  `/booking?doctorId=${doctorId}&scheduleId=${selectedSchedule.id}`
                );
              }}
            >
              Lanjut Booking
              <span>→</span>
            </button>
          </section>
        )}

        {/* Kembali */}
        <button
          className={styles.backButton}
          onClick={() => router.push(`/dokter/${doctorId}`)}
        >
          ← Kembali ke Detail Dokter
        </button>
      </div>
    </main>
  );
}
