"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { api } from "@/lib/client/api";
type Profile = { fullName: string; gender: string | null; age: number | null };
export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile>({
        fullName: "",
        gender: null,
        age: null,
    });
    const [edit, setEdit] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    useEffect(() => {
        api<{ profile: Profile }>("/api/profile")
        .then((x) => setProfile(x.profile))
        .catch((e) => setError(e.message));
    }, []);
    async function save(e: FormEvent) {
        e.preventDefault();
        setError("");
        try {
            const v = await api<{ profile: Profile }>("/api/profile", {
                method: "PUT",
                body: JSON.stringify(profile),
            });
            setProfile(v.profile);
            setEdit(false);
            setSuccess("Profil tersimpan di database");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Gagal menyimpan");
        }
    }
    return (
        <main className="profile-container">
        <div className="profile-header-banner">
        <h1 className="profile-header-title">Profil Saya</h1>
        </div>
        {error && (
            <p role="alert" className="hd-auth-feedback">
            {error}
            </p>
        )}
        {success && <p role="status">{success}</p>}
        <div className="profile-card-user">
        <div className="profile-card-top">
        <div>
        <h2 className="user-name">{profile.fullName || "Memuat..."}</h2>
        <div className="user-meta">
        <span>{profile.gender || "Belum diisi"}</span> |{" "}
        <span>
        {profile.age ? profile.age + " Tahun" : "Umur belum diisi"}
        </span>
        </div>
        </div>
        <button
        type="button"
        className="btn-ubah-outline"
        onClick={() => setEdit(true)}
        >
        Ubah
        </button>
        </div>
        </div>
        <div className="menu-section">
        <div className="menu-section-title">
        <span>Tingkatkan Kesehatanmu</span>
        </div>
        <div className="menu-grid">
        <Link href="/layanan/bmi" className="menu-card">
        <div className="menu-icon bg-amber">⚖️</div>
        <div className="menu-content">
        <div className="menu-title">Kalkulator BMI</div>
        </div>
        </Link>
        <Link href="/toko" className="menu-card">
        <div className="menu-icon bg-green">🛒</div>
        <div className="menu-content">
        <div className="menu-title">Toko Kesehatan</div>
        </div>
        </Link>
        </div>
        </div>
        {edit && (
            <div className="modal-overlay" style={{ display: "flex" }}>
            <div className="modal-card">
            <div className="modal-header">
            <h3 className="modal-title">Ubah Profil</h3>
            <button
            className="btn-close-modal"
            type="button"
            onClick={() => setEdit(false)}
            >
            ×
            </button>
            </div>
            <form onSubmit={save}>
            <div className="form-group">
            <label className="form-label">
            Nama Lengkap
            <input
            className="form-control"
            value={profile.fullName}
            required
            minLength={2}
            onChange={(e) =>
                setProfile({ ...profile, fullName: e.target.value })
            }
            />
            </label>
            </div>
            <div className="form-group">
            <label className="form-label">
            Jenis Kelamin
            <select
            className="form-control"
            value={profile.gender || ""}
            onChange={(e) =>
                setProfile({ ...profile, gender: e.target.value || null })
            }
            >
            <option value="">Pilih</option>
            <option>Laki-laki</option>
            <option>Perempuan</option>
            </select>
            </label>
            </div>
            <div className="form-group">
            <label className="form-label">
            Umur
            <input
            type="number"
            className="form-control"
            min={1}
            max={120}
            value={profile.age ?? ""}
            onChange={(e) =>
                setProfile({
                    ...profile,
                    age: e.target.value ? Number(e.target.value) : null,
                })
            }
            />
            </label>
            </div>
            <div className="modal-footer">
            <button
            type="button"
            className="btn-modal-cancel"
            onClick={() => setEdit(false)}
            >
            Batal
            </button>
            <button type="submit" className="btn-modal-save">
            Simpan
            </button>
            </div>
            </form>
            </div>
            </div>
        )}
        </main>
    );
}
