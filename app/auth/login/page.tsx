"use client";

import { useEffect, useState, type FormEvent } from "react";

import { api } from "@/lib/client/api";

type AuthResponse = {
    user: {
        id: string;
        username: string;
        role: "admin" | "user";
    };
};

export default function LoginPage() {
    const [mode, setMode] = useState<"login" | "register">("login");
    
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    
    useEffect(() => {
        api<AuthResponse>("/api/auth/me")
        .then((result) => {
            if (result.user.role === "admin") {
                window.location.replace("/admin");
            } else {
                window.location.replace("/");
            }
        })
        .catch(() => {});
    }, []);
    
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        
        if (mode === "register" && password !== confirm) {
            setError("Konfirmasi password tidak sama");
            return;
        }
        
        setBusy(true);
        
        try {
            const result = await api<AuthResponse>("/api/auth/" + mode, {
                method: "POST",
                body: JSON.stringify({
                    username,
                    password,
                }),
            });
            
            if (result.user.role === "admin") {
                window.location.replace("/admin");
            } else {
                window.location.replace("/");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Gagal masuk");
            setBusy(false);
        }
    }
    
    return (
        <div className="login-wrapper">
        <div className="login-card">
        <div className="login-header">
        <h1 className="logo">HeiDoc</h1>
        
        <p className="subtitle">
        {mode === "login" ? "Masuk ke akun Anda" : "Buat akun HeiDoc"}
        </p>
        </div>
        
        <form className="login-form" onSubmit={submit}>
        <div className="form-group">
        <input
        autoComplete="username"
        type="text"
        name="username"
        placeholder="Username"
        required
        minLength={3}
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        />
        </div>
        
        <div className="form-group password-group">
        <input
        type={showPassword ? "text" : "password"}
        autoComplete={
            mode === "login" ? "current-password" : "new-password"
        }
        name="password"
        placeholder="Password"
        required
        minLength={mode === "login" ? 1 : 8}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        />
        
        <button
        type="button"
        className="toggle-password"
        aria-label="Tampilkan password"
        onClick={() => setShowPassword(!showPassword)}
        >
        {showPassword ? "🙈" : "👁"}
        </button>
        </div>
        
        {mode === "register" && (
            <div className="form-group">
            <input
            type="password"
            placeholder="Ulangi password"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            />
            </div>
        )}
        
        <button className="btn-login" type="submit" disabled={busy}>
        {busy ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
        </button>
        </form>
        
        {error && (
            <p className="hd-auth-feedback" role="alert">
            {error}
            </p>
        )}
        
        <p className="hd-auth-extras">
        {mode === "login" ? "Belum punya akun? " : "Sudah punya akun? "}
        
        <button
        type="button"
        onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            
            setError("");
            setPassword("");
            setConfirm("");
        }}
        >
        {mode === "login" ? "Daftar di sini" : "Kembali ke login"}
        </button>
        </p>
        </div>
        </div>
    );
}
