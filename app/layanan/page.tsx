"use client";

import Link from "next/link";

export default function LayananHtmlPage() {
  return (
    <main className="layanan-container">
      <div className="layanan-header-row">
        <h2 className="layanan-section-title">
          Layanan Favoritmu
        </h2>

        <Link href="/" className="btn-ubah-link">
          Kembali
        </Link>
      </div>

      <div className="favorit-grid">
        <Link href="/dokter" className="favorit-item">
          <div className="favorit-icon-circle bg-sky">
            <i className="fa-solid fa-comments icon-sky" />
          </div>

          <span className="favorit-label">
            Chat dengan Dokter
          </span>
        </Link>

        <Link href="/toko" className="favorit-item">
          <div className="favorit-icon-circle bg-red">
            <i className="fa-solid fa-basket-shopping icon-red" />
          </div>

          <span className="favorit-label">
            Toko Kesehatan
          </span>
        </Link>

        <Link href="/layanan/kulit" className="favorit-item">
          <div className="favorit-icon-circle bg-pink">
            <span className="badge-text text-pink">
              haloskin
            </span>
          </div>

          <span className="favorit-label">
            Kulit Cantik &amp; Sehat
          </span>
        </Link>

        <Link href="/layanan/kulit" className="favorit-item">
          <div className="favorit-icon-circle bg-orange">
            <i className="fa-solid fa-spa icon-orange" />
          </div>

          <span className="favorit-label">
            Kesehatan Kulit
          </span>
        </Link>
      </div>

      <div className="layanan-sub-header">
        LAYANAN UTAMA
      </div>

      <div className="layanan-list">
        <Link href="/dokter" className="layanan-list-item">
          <div className="layanan-list-icon bg-sky">
            <i className="fa-solid fa-user-doctor icon-sky" />
          </div>

          <div className="layanan-list-info">
            <span className="layanan-list-title">
              Chat dengan Dokter
            </span>

            <span className="layanan-list-desc">
              Telekonsultasi terpraktis dan terpercaya
            </span>
          </div>
        </Link>

        <Link href="/toko" className="layanan-list-item">
          <div className="layanan-list-icon bg-red">
            <i className="fa-solid fa-store icon-red" />
          </div>

          <div className="layanan-list-info">
            <span className="layanan-list-title">
              Toko Kesehatan
            </span>

            <span className="layanan-list-desc">
              Apotek online andalanmu
            </span>
          </div>
        </Link>
      </div>

      <div className="layanan-sub-header">
        LAYANAN KHUSUS
      </div>

      <div className="layanan-list">
        <Link
          href="/layanan/kulit"
          className="layanan-list-item"
        >
          <div className="layanan-list-icon bg-orange">
            <i className="fa-solid fa-spa icon-orange" />
          </div>

          <div className="layanan-list-info">
            <span className="layanan-list-title">
              Kesehatan Kulit
            </span>

            <span className="layanan-list-desc">
              Dapatkan solusi perawatan kulit cantik
              dan sehat
            </span>
          </div>
        </Link>

        <Link
          href="/layanan/hewan"
          className="layanan-list-item"
        >
          <div className="layanan-list-icon bg-red">
            <i className="fa-solid fa-paw icon-red" />
          </div>

          <div className="layanan-list-info">
            <span className="layanan-list-title">
              Kesehatan Hewan
            </span>

            <span className="layanan-list-desc">
              Chat dengan dokter hewan terpercaya
            </span>
          </div>
        </Link>
      </div>

      <div className="layanan-sub-header">
        LENGKAPI KEBUTUHAN KESEHATANMU
      </div>

      <div className="layanan-list">
        <Link
          href="/layanan/bmi"
          className="layanan-list-item"
        >
          <div className="layanan-list-icon bg-amber">
            <i className="fa-solid fa-calculator icon-amber" />
          </div>

          <div className="layanan-list-info">
            <span className="layanan-list-title">
              Kalkulator BMI
            </span>

            <span className="layanan-list-desc">
              Cara mudah mengetahui BMI
            </span>
          </div>
        </Link>

        <Link
          href="/layanan/asuransi"
          className="layanan-list-item"
        >
          <div className="layanan-list-icon bg-sky">
            <i className="fa-solid fa-shield-heart icon-sky" />
          </div>

          <div className="layanan-list-info">
            <span className="layanan-list-title">
              Asuransi Kesehatan
            </span>

            <span className="layanan-list-desc">
              Lindungi dirimu dan keluarga dengan
              paket asuransi
            </span>
          </div>
        </Link>
      </div>
    </main>
  );
}
