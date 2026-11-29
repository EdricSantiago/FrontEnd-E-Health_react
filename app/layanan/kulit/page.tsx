"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const skinProblems = [
  {
    name: "Jerawat",
    icon: "😊",
    description:
      "Informasi dan penanganan masalah jerawat.",
  },
  {
    name: "Komedo",
    icon: "🔴",
    description:
      "Kenali penyebab dan cara merawat komedo.",
  },
  {
    name: "Flek Hitam",
    icon: "✨",
    description:
      "Informasi mengenai noda dan flek pada kulit.",
  },
  {
    name: "Kulit Kering",
    icon: "💧",
    description:
      "Tips menjaga kulit tetap lembap dan sehat.",
  },
];

const skinDoctors = [
  {
    name: "dr. Andini Putri",
    specialty: "Dokter Kulit",
    rating: "4.9",
    image: "/assets/doctors/andini.jpg",
  },
  {
    name: "dr. Raka Pratama",
    specialty: "Dokter Kulit",
    rating: "4.8",
    image: "/assets/doctors/raka.jpg",
  },
  {
    name: "dr. Citra Lestari",
    specialty: "Dokter Kulit",
    rating: "4.9",
    image: "/assets/doctors/citra.jpg",
  },
];

export default function KesehatanKulitHtmlPage() {
  const router = useRouter();

  const [problem, setProblem] = useState("");

  function scrollToDoctors() {
    document
      .getElementById("doctors")
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }

  function openDoctors() {
    router.push("/dokter");
  }

  return (
    <main>
      {problem && (
        <div
          aria-live="polite"
          style={{
            maxWidth: 800,
            margin: "0 auto",
            padding: "12px 20px",
          }}
        >
          <p className="hd-auth-hint">
            Informasi: {problem}. Untuk konsultasi,
            pilih dokter di bawah.
          </p>
        </div>
      )}

      <h1 className="page-title">
        Kesehatan Kulit
      </h1>

      <section className="skin-hero">
        <div className="skin-hero-text">
          <h2>
            Jaga Kesehatan Kulitmu
          </h2>

          <p>
            Temukan informasi dan layanan untuk membantu
            merawat kesehatan kulitmu.
          </p>

          <button
            type="button"
            onClick={scrollToDoctors}
          >
            Konsultasi Sekarang
          </button>
        </div>
      </section>

      <section
        className="skin-services"
        id="services"
      >
        <h2>
          Layanan Kesehatan Kulit
        </h2>

        <div className="service-list">
          <div className="service-card">
            <div className="service-icon">
              🩺
            </div>

            <h3>
              Konsultasi Dokter
            </h3>

            <p>
              Konsultasikan masalah kulit dengan dokter.
            </p>

            <button
              type="button"
              onClick={scrollToDoctors}
            >
              Konsultasi
            </button>
          </div>

          <div className="service-card">
            <div className="service-icon">
              🔍
            </div>

            <h3>
              Cek Masalah Kulit
            </h3>

            <p>
              Kenali masalah kulit yang sering terjadi.
            </p>

            <button
              type="button"
              onClick={() =>
                router.push("/layanan/kulit/info")
              }
            >
              Lihat Informasi
            </button>
          </div>

          <div className="service-card">
            <div className="service-icon">
              💊
            </div>

            <h3>
              Produk Perawatan
            </h3>

            <p>
              Temukan produk untuk membantu merawat kulit.
            </p>

            <button
              type="button"
              onClick={() => router.push("/toko")}
            >
              Lihat Produk
            </button>
          </div>
        </div>
      </section>

      <section
        className="skin-problems"
        id="problems"
      >
        <h2>
          Masalah Kulit yang Sering Dialami
        </h2>

        <div className="problem-list">
          {skinProblems.map((item) => (
            <button
              key={item.name}
              type="button"
              className="problem-card"
              onClick={() => setProblem(item.name)}
              style={{
                textAlign: "inherit",
                font: "inherit",
                cursor: "pointer",
              }}
            >
              <div className="problem-icon">
                {item.icon}
              </div>

              <h3>
                {item.name}
              </h3>

              <p>
                {item.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section
        className="skin-doctors"
        id="doctors"
      >
        <h2>
          Dokter Kulit
        </h2>

        <div className="doctor-list">
          {skinDoctors.map((doctor) => (
            <div
              className="doctor-card"
              key={doctor.name}
            >
              <img
                className="doctor-image"
                src={doctor.image}
                alt={doctor.name}
                loading="lazy"
              />

              <div className="doctor-info">
                <h3>
                  {doctor.name}
                </h3>

                <p>
                  {doctor.specialty}
                </p>

                <p className="doctor-rating">
                  ⭐ {doctor.rating}
                </p>

                <button
                  type="button"
                  onClick={openDoctors}
                >
                  Konsultasi
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
