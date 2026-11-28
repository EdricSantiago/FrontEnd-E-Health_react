"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { doctors } from "@/lib/doctors";
import styles from "./chat.module.css";

type Message = {
    id: number;
    text: string;
    time: string;
    sender: "doctor" | "patient";
};

export default function ChatPage() {
    const searchParams = useSearchParams();
    const doctorId = Number(searchParams.get("id")) || doctors[0].id;

    const [selectedDoctorId, setSelectedDoctorId] = useState(doctorId);
    const [messageInput, setMessageInput] = useState("");

    const selectedDoctor = doctors.find(
        (doctor) => doctor.id === selectedDoctorId
    );

    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            text: "Halo! Selamat datang di konsultasi HeiDoc 😊 Ada keluhan kesehatan yang ingin Anda ceritakan?",
            time: "09.00",
            sender: "doctor",
        },
    ]);

    const handleSelectDoctor = (id: number) => {
        setSelectedDoctorId(id);
        setMessageInput("");

        setMessages([
            {
                id: 1,
                text: "Halo! Selamat datang di konsultasi HeiDoc 😊 Ada keluhan kesehatan yang ingin Anda ceritakan?",
                time: "09.00",
                sender: "doctor",
            },
        ]);
    };

    const handleSendMessage = () => {
        if (!messageInput.trim()) return;

        const newMessage: Message = {
            id: messages.length + 1,
            text: messageInput.trim(),
            time: new Date().toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
            }),
            sender: "patient",
        };

        setMessages((previousMessages) => [
            ...previousMessages,
            newMessage,
        ]);

        setMessageInput("");
    };

    if (!selectedDoctor) {
        return (
            <main className={styles.page}>
                <h1>Dokter tidak ditemukan</h1>
            </main>
        );
    }

    return (
        <main className={styles.page}>
            <div className={styles.chatWrapper}>

                {/* Sidebar */}
                <aside className={styles.sidebar}>
                    <div className={styles.sidebarHeader}>
                        <div>
                            <span className={styles.brand}>HeiDoc</span>
                            <h1>Chat Dokter</h1>
                            <p>Temukan dokter untuk konsultasi</p>
                        </div>

                        <div className={styles.brandIcon}>✚</div>
                    </div>

                    <div className={styles.searchDoctor}>
                        <span>⌕</span>
                        <input
                            placeholder="Cari dokter..."
                        />
                    </div>

                    <div className={styles.doctorListTitle}>
                        <span>Dokter tersedia</span>
                        <span className={styles.doctorCount}>
                            {doctors.length}
                        </span>
                    </div>

                    <div className={styles.doctorList}>
                        {doctors.map((doctor) => (
                            <button
                                key={doctor.id}
                                type="button"
                                onClick={() => handleSelectDoctor(doctor.id)}
                                className={`${styles.doctorItem} ${
                                    selectedDoctorId === doctor.id
                                        ? styles.doctorItemActive
                                        : ""
                                }`}
                            >
                                <div className={styles.doctorAvatarWrapper}>
                                    <img
                                        src={doctor.image}
                                        alt={doctor.name}
                                        className={styles.doctorAvatar}
                                    />
                                    <span className={styles.onlineDot}></span>
                                </div>

                                <div className={styles.doctorItemInfo}>
                                    <h3>{doctor.name}</h3>
                                    <p>{doctor.specialty}</p>
                                    <span>Dokter HeiDoc</span>
                                </div>

                                {selectedDoctorId === doctor.id && (
                                    <span className={styles.selectedArrow}>
                                        ›
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className={styles.sidebarBottom}>
                        <div className={styles.helpIcon}>♡</div>
                        <div>
                            <strong>Butuh bantuan?</strong>
                            <p>Tim HeiDoc siap membantu Anda.</p>
                        </div>
                    </div>
                </aside>

                {/* Main Chat */}
                <section className={styles.chatMain}>
                    <header className={styles.chatHeader}>
                        <div className={styles.chatDoctorInfo}>
                            <div className={styles.headerAvatarWrapper}>
                                <img
                                    src={selectedDoctor.image}
                                    alt={selectedDoctor.name}
                                    className={styles.headerAvatar}
                                />
                                <span className={styles.onlineDot}></span>
                            </div>

                            <div>
                                <h2>{selectedDoctor.name}</h2>
                                <p>{selectedDoctor.specialty}</p>
                                <span className={styles.status}>
                                    <span></span> Siap melayani konsultasi
                                </span>
                            </div>
                        </div>

                        <div className={styles.headerActions}>
                            <button title="Informasi dokter">ⓘ</button>
                            <button title="Pilihan lainnya">⋮</button>
                        </div>
                    </header>

                    {/* Doctor info */}
                    <div className={styles.consultationInfo}>
                        <div className={styles.consultationIcon}>🩺</div>

                        <div className={styles.consultationDetails}>
                            <strong>Konsultasi dengan {selectedDoctor.name}</strong>
                            <p>
                                ⭐ {selectedDoctor.rating} · {selectedDoctor.experience} pengalaman
                            </p>
                        </div>

                        <div className={styles.consultationPrice}>
                            <span>Biaya konsultasi</span>
                            <strong>
                                Rp{selectedDoctor.price.toLocaleString("id-ID")}
                            </strong>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className={styles.messageArea}>
                        <div className={styles.chatDate}>
                            <span>Hari ini</span>
                        </div>

                        <div className={styles.welcomeMessage}>
                            <div className={styles.welcomeIcon}>✚</div>
                            <strong>Selamat datang di HeiDoc</strong>
                            <p>
                                Mulai konsultasi dengan dokter pilihan Anda.
                                Ceritakan keluhan yang sedang Anda alami.
                            </p>
                        </div>

                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`${styles.messageRow} ${
                                    message.sender === "patient"
                                        ? styles.patientMessage
                                        : styles.doctorMessage
                                }`}
                            >
                                {message.sender === "doctor" && (
                                    <img
                                        src={selectedDoctor.image}
                                        alt="Dokter"
                                        className={styles.messageAvatar}
                                    />
                                )}

                                <div className={styles.messageBubble}>
                                    <p>{message.text}</p>
                                    <span>
                                        {message.time}
                                        {message.sender === "patient" && " ✓✓"}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Input */}
                    <div className={styles.inputSection}>
                        <div className={styles.inputBox}>
                            <button
                                type="button"
                                className={styles.attachButton}
                                title="Lampirkan file"
                            >
                                ＋
                            </button>

                            <input
                                type="text"
                                placeholder="Tulis pesan atau ceritakan keluhan Anda..."
                                value={messageInput}
                                onChange={(event) =>
                                    setMessageInput(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        handleSendMessage();
                                    }
                                }}
                            />

                            <button
                                type="button"
                                className={styles.sendButton}
                                onClick={handleSendMessage}
                                disabled={!messageInput.trim()}
                            >
                                <span>Kirim</span>
                                <span>➤</span>
                            </button>
                        </div>

                        <p className={styles.inputDisclaimer}>
                            Konsultasi ini merupakan layanan informasi kesehatan.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}