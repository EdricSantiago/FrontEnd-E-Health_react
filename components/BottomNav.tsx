
import Link from "next/link";

export function BottomNav({
    pathname,
}: {
    pathname: string;
}) {
    const items = [
        {
            label: "Beranda",
            href: "/",
            icon: "fa-house",
        },
        {
            label: "Riwayat",
            href: "/auth/riwayat",
            icon: "fa-clock-rotate-left",
        },
        {
            label: "Profil",
            href: "/auth/profile",
            icon: "fa-user",
        },
        {
            label: "Pengaturan",
            href: "/auth/pengaturan",
            icon: "fa-gear",
        },
    ];
    
    return (
        <nav className="bottom-nav" aria-label="Navigasi bawah">
        {items.slice(0, 2).map((item) => (
            <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${
                pathname === item.href ? "active" : ""
            }`}
            >
            <i className={`fa-solid ${item.icon}`} />
            <span>{item.label}</span>
            </Link>
        ))}
        
        <Link
        href="/dokter"
        className={`nav-item-center ${
            pathname.startsWith("/dokter") ? "active" : ""
        }`}
        aria-label="Cari dokter"
        >
        <i className="fa-solid fa-stethoscope" />
        </Link>
        
        {items.slice(2).map((item) => (
            <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${
                pathname === item.href ? "active" : ""
            }`}
            >
            <i className={`fa-solid ${item.icon}`} />
            <span>{item.label}</span>
            </Link>
        ))}
        </nav>
    );
}
