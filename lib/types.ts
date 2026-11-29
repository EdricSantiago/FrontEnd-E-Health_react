export type Doctor = {
    id: string;
    name: string;
    specialty: string;
    hospital: string | null;
    experience: number;
    price: number;
    rating: number | null;
    image: string | null;
    description: string | null;
    isActive: boolean;
    createdAt: string;
};

export type Product = {
    id: number;
    name: string;
    category: string;
    unit: string;
    price: number;
    imageUrl: string;
    oldPrice: number | null;
};

export type HistoryRow = {
    id: string;
    type: "konsultasi" | "pesanan" | "bmi" | "asuransi";
    title: string;
    description: string;
    status: string;
    date: string;
};
