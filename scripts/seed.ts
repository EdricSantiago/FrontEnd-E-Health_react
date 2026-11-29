import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";

import { doctors, doctorSchedules, products } from "../db/schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL belum dikonfigurasi");
}

const db = drizzle(databaseUrl);

const fixtures = [
    {
        name: "dr. Andini Putri",
        specialty: "Dokter Kulit",
        rating: 4.9,
        experience: 8,
        price: 75000,
        description: "Berpengalaman menangani jerawat, komedo, dan masalah kulit lainnya.",
        image: "/assets/doctors/andini.jpg",
        slots: [
            [1, "09:00"],
            [1, "10:00"],
            [1, "13:00"],
            [3, "09:00"],
            [3, "11:00"],
            [5, "13:00"],
            [5, "14:00"],
        ],
    },
    {
        name: "dr. Raka Pratama",
        specialty: "Dokter Kulit",
        rating: 4.8,
        experience: 6,
        price: 70000,
        description: "Fokus pada kulit sensitif dan perawatan kulit.",
        image: "/assets/doctors/raka.jpg",
        slots: [
            [2, "10:00"],
            [2, "11:00"],
            [4, "09:00"],
            [4, "10:00"],
            [6, "10:00"],
        ],
    },
    {
        name: "dr. Citra Lestari",
        specialty: "Dokter Kulit",
        rating: 4.9,
        experience: 10,
        price: 90000,
        description: "Menangani alergi dan perawatan kulit.",
        image: "/assets/doctors/citra.jpg",
        slots: [
            [1, "14:00"],
            [3, "13:00"],
            [3, "14:00"],
            [5, "09:00"],
        ],
    },
    {
        name: "drh. Bima Saputra",
        specialty: "Dokter Hewan",
        rating: 4.7,
        experience: 7,
        price: 65000,
        description: "Perawatan kesehatan kucing dan anjing.",
        image: null,
        slots: [
            [2, "09:00"],
            [4, "13:00"],
            [4, "14:00"],
            [6, "10:00"],
        ],
    },
] as const;

const catalog = [
    ["Paracetamol 500mg", "obat", "Strip", 12000, "paracetamol.jpeg", 13500],
    ["Obat Batuk Cair", "obat", "Botol", 28500, "obhcombi.jpeg", null],
    ["Counterpain Gel 25g", "obat", "Tube", 106500, "counterpain.jpeg", 118800],
    ["Antasida Tablet", "obat", "Strip", 8000, "antasida.jpeg", null],
    ["Vitamin C 1000mg", "vitamin", "Botol", 45000, "vitaminc1000.jpeg", 53000],
    ["Vitamin D3 1000 IU", "vitamin", "Botol", 39000, "vitamind3.jpeg", 48700],
    ["Multivitamin Anak", "vitamin", "Botol", 52000, "multivitamin.jpeg", null],
    ["Hand Sanitizer 100ml", "lainnya", "Botol", 15000, "handsanitizer.jpeg", null],
    ["Masker Medis (50pcs)", "lainnya", "Box", 35000, "maskermedis.jpeg", 46700],
    ["Termometer Digital", "lainnya", "Unit", 65000, "termometerdigital.jpeg", null],
] as const;

function getScheduleDates() {
    const todayJakarta = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const today = new Date(todayJakarta + "T00:00:00Z");

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);

        date.setUTCDate(date.getUTCDate() + index + 1);

        return {
            weekday: date.getUTCDay(),
            date: date.toISOString().slice(0, 10),
        };
    });
}

function addOneHour(time: string) {
    const [hour, minute] = time.split(":").map(Number);

    return String(hour + 1).padStart(2, "0") + ":" + String(minute).padStart(2, "0") + ":00";
}

async function seed() {
    console.log("Memulai seed database HeiDoc...");

    const scheduleDates = getScheduleDates();

    for (const doctor of fixtures) {
        let [existing] = await db
            .select({ id: doctors.id })
            .from(doctors)
            .where(eq(doctors.name, doctor.name))
            .limit(1);

        if (!existing) {
            [existing] = await db
                .insert(doctors)
                .values({
                    name: doctor.name,
                    specialty: doctor.specialty,
                    rating: Math.round(doctor.rating),
                    experience: doctor.experience,
                    price: doctor.price,
                    description: doctor.description,
                    image: doctor.image,
                    isActive: true,
                })
                .returning({ id: doctors.id });

            console.log("Dokter ditambahkan:", doctor.name);
        }

        if (!existing) {
            throw new Error("Gagal mendapatkan ID dokter: " + doctor.name);
        }

        for (const [weekday, time] of doctor.slots) {
            for (const schedule of scheduleDates) {
                if (schedule.weekday !== weekday) {
                    continue;
                }

                const startTime = time + ":00";

                const [existingSchedule] = await db
                    .select({ id: doctorSchedules.id })
                    .from(doctorSchedules)
                    .where(
                        and(
                            eq(doctorSchedules.doctorId, existing.id),
                            eq(doctorSchedules.date, schedule.date),
                            eq(doctorSchedules.startTime, startTime),
                        ),
                    )
                    .limit(1);

                if (!existingSchedule) {
                    await db.insert(doctorSchedules).values({
                        doctorId: existing.id,
                        date: schedule.date,
                        startTime,
                        endTime: addOneHour(time),
                        isAvailable: true,
                    });
                }
            }
        }
    }

    for (const [name, category, unit, price, img, oldPrice] of catalog) {
        const [existing] = await db.select({ id: products.id }).from(products).where(eq(products.name, name)).limit(1);

        if (!existing) {
            await db.insert(products).values({
                name,
                category,
                unit,
                price,
                imageUrl: "/assets/images/" + img,
                oldPrice,
            });

            console.log("Produk ditambahkan:", name);
        }
    }

    console.log("Seed dokter, jadwal, dan produk selesai.");
}

seed().catch(error => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
});
