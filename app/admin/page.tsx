import Link from "next/link";
import type { CSSProperties } from "react";
import { count, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { users } from "@/db/schema/users";
import { doctors } from "@/db/schema/doctors";
import { bookings } from "@/db/schema/bookings";

import { isAdminLoggedIn, logoutAdmin } from "@/lib/server/admin-auth";



const STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

const STATUS_LABELS: Record<string, string> = {
    pending: "Menunggu Konfirmasi",
    confirmed: "Dikonfirmasi",
    completed: "Selesai",
    cancelled: "Dibatalkan",
};

const cardStyle: CSSProperties = {
    background: "var(--bg-card, #ffffff)",
    color: "var(--text-dark, #17304c)",
    border: "1px solid var(--border-color, #e6eaf3)",
    borderRadius: 18,
    padding: 22,
    boxShadow: "var(--hd-shadow, none)",
};

const mutedStyle: CSSProperties = {
    color: "var(--text-muted, #71819a)",
};

async function updateBookingStatus(formData: FormData) {
    "use server";
    
    const authorized = await isAdminLoggedIn();
    
    if (!authorized) {
        redirect("/auth/login");
    }
    
    const bookingId = formData.get("bookingId");
    const status = formData.get("status");
    
    const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    
    if (typeof bookingId !== "string" || !uuidPattern.test(bookingId)) {
        throw new Error("ID booking tidak valid");
    }
    
    if (typeof status !== "string" || !STATUSES.some((item) => item === status)) {
        throw new Error("Status booking tidak valid");
    }
    
    await db
    .update(bookings)
    .set({
        status,
    })
    .where(eq(bookings.id, bookingId));
    
    revalidatePath("/admin");
}

async function adminLogoutAction() {
    "use server";
    
    await logoutAdmin();
    
    redirect("/admin/login");
}

export default async function AdminPage() {
    const isAdmin = await isAdminLoggedIn();
    
    if (!isAdmin) {
        redirect("/admin/login");
    }
    
    const [totalUsers, totalDoctors, totalBookings, recentBookings] =
    await Promise.all([
        db.select({ total: count() }).from(users),
        
        db.select({ total: count() }).from(doctors),
        
        db.select({ total: count() }).from(bookings),
        
        db
        .select({
            id: bookings.id,
            patientName: bookings.patientName,
            patientPhone: bookings.patientPhone,
            status: bookings.status,
            createdAt: bookings.createdAt,
        })
        .from(bookings)
        .orderBy(desc(bookings.createdAt))
        .limit(15),
    ]);
    
    const stats = [
        {
            title: "Total Pengguna",
            value: totalUsers[0]?.total ?? 0,
            icon: "👥",
        },
        {
            title: "Total Dokter",
            value: totalDoctors[0]?.total ?? 0,
            icon: "🩺",
        },
        {
            title: "Total Booking",
            value: totalBookings[0]?.total ?? 0,
            icon: "📅",
        },
    ];
    
    return (
        <main
        style={{
            maxWidth: 1200,
            width: "100%",
            margin: "0 auto",
            padding: "32px 20px 100px",
            color: "var(--text-dark, #17304c)",
        }}
        >

        <header
        style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 30,
        }}
        >
        <div>
        <p
        style={{
            color: "var(--primary, #e92d61)",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2,
            marginBottom: 8,
        }}
        >
        HEIDOC MANAGEMENT
        </p>
        
        <h1
        style={{
            fontSize: 32,
            fontWeight: 800,
            marginBottom: 8,
        }}
        >
        Dashboard Admin
        </h1>
        
        <p style={mutedStyle}>Selamat datang, Admin HeiDoc!</p>
        </div>
        
        <div
        style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
        }}
        >
        <Link
        href="/"
        style={{
            padding: "11px 18px",
            background: "var(--bg-card, #ffffff)",
            color: "var(--text-dark, #17304c)",
            border: "1px solid var(--border-color, #e6eaf3)",
            borderRadius: 10,
            textDecoration: "none",
        }}
        >
        Beranda
        </Link>
        
        <form action={adminLogoutAction}>
        <button
        type="submit"
        style={{
            background: "#e92d61",
            color: "#ffffff",
            border: "none",
            padding: "11px 18px",
            borderRadius: 10,
            cursor: "pointer",
            fontWeight: 700,
        }}
        >
        Logout Admin
        </button>
        </form>
        </div>
        </header>
        
        <section
        style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 18,
            marginBottom: 30,
        }}
        >
        {stats.map((item) => (
            <article key={item.title} style={cardStyle}>
            <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
            }}
            >
            <p
            style={{
                ...mutedStyle,
                fontSize: 14,
                fontWeight: 600,
            }}
            >
            {item.title}
            </p>
            
            <span aria-hidden="true" style={{ fontSize: 26 }}>
            {item.icon}
            </span>
            </div>
            
            <strong
            style={{
                fontSize: 34,
                fontWeight: 800,
            }}
            >
            {item.value}
            </strong>
            </article>
        ))}
        </section>
        
        <section style={cardStyle}>
        <div style={{ marginBottom: 24 }}>
        <h2
        style={{
            fontSize: 22,
            fontWeight: 800,
            marginBottom: 8,
        }}
        >
        Manajemen Booking
        </h2>
        
        <p style={{ ...mutedStyle, fontSize: 14 }}>
        Kelola status 15 booking terbaru pasien.
        </p>
        </div>
        
        {recentBookings.length === 0 ? (
            <div
            style={{
                textAlign: "center",
                padding: 35,
                ...mutedStyle,
            }}
            >
            Belum ada booking yang tersedia.
            </div>
        ) : (
            <div
            style={{
                display: "grid",
                gap: 14,
            }}
            >
            {recentBookings.map((booking) => (
                <article
                key={booking.id}
                style={{
                    padding: 18,
                    border: "1px solid var(--border-color, #e6eaf3)",
                    borderRadius: 14,
                }}
                >
                <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 12,
                    marginBottom: 14,
                }}
                >
                <div>
                <h3
                style={{
                    fontWeight: 800,
                    fontSize: 16,
                    marginBottom: 6,
                }}
                >
                {booking.patientName}
                </h3>
                
                <p
                style={{
                    ...mutedStyle,
                    fontSize: 12,
                }}
                >
                {booking.createdAt.toLocaleString("id-ID", {
                    timeZone: "Asia/Jakarta",
                    dateStyle: "medium",
                    timeStyle: "short",
                })}
                </p>
                </div>
                
                <span
                style={{
                    alignSelf: "flex-start",
                    padding: "7px 12px",
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 700,
                    background: "var(--bg-page, #f5f7fc)",
                    color: "var(--text-dark, #17304c)",
                }}
                >
                {STATUS_LABELS[booking.status] ?? booking.status}
                </span>
                </div>
                
                <form
                action={updateBookingStatus}
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    alignItems: "center",
                }}
                >
                <input type="hidden" name="bookingId" value={booking.id} />
                
                <select
                name="status"
                defaultValue={booking.status}
                aria-label={"Status booking " + booking.patientName}
                style={{
                    flex: "1 1 180px",
                    minWidth: 0,
                    padding: "11px 14px",
                    borderRadius: 10,
                    background: "var(--bg-card, #ffffff)",
                    color: "var(--text-dark, #17304c)",
                    border: "1px solid var(--border-color, #e6eaf3)",
                }}
                >
                {STATUSES.map((status) => (
                    <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                    </option>
                ))}
                </select>
                
                <button
                type="submit"
                style={{
                    padding: "11px 20px",
                    background: "var(--primary, #e92d61)",
                    color: "#ffffff",
                    fontWeight: 700,
                    borderRadius: 10,
                    border: "none",
                    cursor: "pointer",
                }}
                >
                Simpan Status
                </button>
                </form>
                </article>
            ))}
            </div>
        )}
        </section>
        
        <footer
        style={{
            textAlign: "center",
            marginTop: 30,
            ...mutedStyle,
            fontSize: 12,
        }}
        >
        HeiDoc Admin Dashboard
        </footer>
        </main>
    );
}
