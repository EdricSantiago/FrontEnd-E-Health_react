import Link from "next/link";

export default function NotFound() {
    return (
        <main
        style={{
            maxWidth: 640,
            margin: "80px auto",
            textAlign: "center",
            padding: 24,
        }}
        >
        <h1>Halaman tidak ditemukan</h1>
        
        <p>Halaman yang Anda cari tidak tersedia.</p>
        
        <Link href="/" className="hd-btn-primary">
        Kembali ke HeiDoc
        </Link>
        </main>
    );
}
