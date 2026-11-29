
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Chat.module.css";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  image?: string;
}

interface Message {
  id: string;
  text: string;
  sender: "patient" | "doctor";
  time: string;
}

interface Patient {
  name: string;
  phone: string;
}

interface ChatMessageResponse {
  id: string;
  doctorId: string;
  patientName: string;
  patientPhone: string;
  sender: string;
  message: string;
  createdAt: string;
}

export default function ChatPage() {
  const router = useRouter();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [doctorId, setDoctorId] = useState("");

  const [patient, setPatient] = useState<Patient | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");

  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");

  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Initialize dokter dan identitas pasien
  useEffect(() => {
    const initialize = async () => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("doctorId");

      if (!id) {
        setError("Dokter belum dipilih.");
        setLoadingDoctor(false);
        return;
      }

      setDoctorId(id);

      // Ambil identitas pasien dari localStorage
      const savedPatient = localStorage.getItem("heidoc_patient");

      if (savedPatient) {
        try {
          const parsedPatient: Patient = JSON.parse(savedPatient);

          setPatient(parsedPatient);
          setPatientName(parsedPatient.name);
          setPatientPhone(parsedPatient.phone);
        } catch {
          localStorage.removeItem("heidoc_patient");
        }
      }

      // Ambil detail dokter
      try {
        const response = await fetch(`/api/doctors/${id}`);

        if (!response.ok) {
          throw new Error("Dokter tidak ditemukan");
        }

        const data = await response.json();
        setDoctor(data.doctor ?? data);
      } catch (err) {
        console.error("Gagal mengambil dokter:", err);
        setError("Gagal mengambil data dokter.");
      } finally {
        setLoadingDoctor(false);
      }
    };

    initialize();
  }, []);

  // Ambil riwayat chat dari database
  useEffect(() => {
    if (!doctorId || !patient) return;

    const fetchMessages = async () => {
      setLoadingMessages(true);
      setError("");

      try {
        const params = new URLSearchParams({
          doctorId,
          patientPhone: patient.phone,
        });

        const response = await fetch(`/api/chat?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Gagal mengambil riwayat chat");
        }

        const data: ChatMessageResponse[] = await response.json();

        const formattedMessages: Message[] = data.map((item) => ({
          id: item.id,
          text: item.message,
          sender: item.sender === "patient" ? "patient" : "doctor",
          time: new Date(item.createdAt).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));

        setMessages(formattedMessages);
      } catch (err) {
        console.error("Gagal mengambil riwayat:", err);
        setError("Gagal mengambil riwayat pesan.");
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [doctorId, patient]);

  // Simpan identitas pasien
  const savePatient = () => {
    if (!patientName.trim() || !patientPhone.trim()) {
      setError("Nama dan nomor HP wajib diisi.");
      return;
    }

    const newPatient: Patient = {
      name: patientName.trim(),
      phone: patientPhone.trim(),
    };

    localStorage.setItem("heidoc_patient", JSON.stringify(newPatient));

    setPatient(newPatient);
    setError("");
  };

  // Kirim pesan ke database melalui API
  const sendMessage = async () => {
    if (!message.trim() || !patient || !doctorId || sending) return;

    setSending(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctorId,
          patientName: patient.name,
          patientPhone: patient.phone,
          message: message.trim(),
        }),
      });

      const data: ChatMessageResponse = await response.json();

      if (!response.ok) {
        throw new Error("Gagal mengirim pesan");
      }

      const newMessage: Message = {
        id: data.id,
        text: data.message,
        sender: data.sender === "patient" ? "patient" : "doctor",
        time: new Date(data.createdAt).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, newMessage]);
      setMessage("");
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);
      setError("Pesan gagal dikirim. Silakan coba lagi.");
    } finally {
      setSending(false);
    }
  };

  // Enter untuk mengirim pesan
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Loading dokter
  if (loadingDoctor) {
    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.loadingState}>
            Memuat konsultasi...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {/* HEADER */}
        <div className={styles.pageHeader}>
          <button
            className={styles.backButton}
            onClick={() => router.back()}
          >
            ←
          </button>

          <div>
            <h1>Konsultasi Dokter</h1>
            <p>Diskusikan keluhan kesehatan Anda secara langsung</p>
          </div>
        </div>

        <div className={styles.chatLayout}>
          {/* SIDEBAR DOKTER */}
          <aside className={styles.doctorSidebar}>
            <div className={styles.doctorCard}>
              <div className={styles.doctorImageWrapper}>
                {doctor?.image ? (
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className={styles.doctorImage}
                  />
                ) : (
                  <div className={styles.doctorPlaceholder}>
                    👩‍⚕️
                  </div>
                )}

                <span className={styles.onlineIndicator}></span>
              </div>

              <div className={styles.doctorInfo}>
                <span className={styles.doctorLabel}>
                  Dokter Anda
                </span>

                <h2>{doctor?.name || "Dokter HeiDoc"}</h2>

                <p className={styles.specialty}>
                  {doctor?.specialty}
                </p>

                {doctor?.hospital && (
                  <p className={styles.hospital}>
                    🏥 {doctor.hospital}
                  </p>
                )}
              </div>

              <div className={styles.statusBadge}>
                <span></span>
                Konsultasi aktif
              </div>
            </div>

            {/* TIPS */}
            <div className={styles.infoCard}>
              <h3>💡 Tips konsultasi</h3>

              <ul>
                <li>Jelaskan keluhan dengan detail</li>
                <li>Beritahu kapan keluhan mulai dirasakan</li>
                <li>Sampaikan obat yang sedang dikonsumsi</li>
                <li>Gunakan bahasa yang jelas dan mudah dipahami</li>
              </ul>
            </div>

            {/* PRIVASI */}
            <div className={styles.helpCard}>
              <div className={styles.helpIcon}>🛡️</div>

              <div>
                <strong>Privasi Anda terlindungi</strong>
                <p>
                  Informasi konsultasi dijaga kerahasiaannya.
                </p>
              </div>
            </div>
          </aside>

          {/* CHAT PANEL */}
          <section className={styles.chatPanel}>
            {/* CHAT HEADER */}
            <header className={styles.chatHeader}>
              <div className={styles.chatDoctor}>
                <div className={styles.smallAvatar}>
                  {doctor?.image ? (
                    <img src={doctor.image} alt={doctor.name} />
                  ) : (
                    "👩‍⚕️"
                  )}
                </div>

                <div>
                  <h2>{doctor?.name || "Dokter HeiDoc"}</h2>

                  <span className={styles.onlineText}>
                    <span></span>
                    Online
                  </span>
                </div>
              </div>

              <div className={styles.headerActions}>
                <span className={styles.secureBadge}>
                  🔒 Aman
                </span>
              </div>
            </header>

            {/* FORM IDENTITAS PASIEN */}
            {!patient ? (
              <div className={styles.patientForm}>
                <div className={styles.patientFormIcon}>
                  👤
                </div>

                <h2>Mulai Konsultasi</h2>

                <p>
                  Isi identitas Anda terlebih dahulu agar riwayat
                  konsultasi dapat tersimpan.
                </p>

                <label>Nama pasien</label>

                <input
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />

                <label>Nomor HP</label>

                <input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                />

                {error && (
                  <div className={styles.errorMessage}>
                    {error}
                  </div>
                )}

                <button
                  className={styles.startChatButton}
                  onClick={savePatient}
                >
                  Mulai Chat →
                </button>
              </div>
            ) : (
              <>
                {/* MESSAGE AREA */}
                <div className={styles.chatMessages}>
                  <div className={styles.dateDivider}>
                    <span>Riwayat konsultasi</span>
                  </div>

                  <div className={styles.welcomeMessage}>
                    <span>💙</span>

                    <p>
                      Selamat datang di konsultasi HeiDoc.
                      Ceritakan keluhan Anda kepada dokter.
                    </p>
                  </div>

                  {loadingMessages && (
                    <div className={styles.loadingMessages}>
                      Memuat riwayat pesan...
                    </div>
                  )}

                  {!loadingMessages && messages.length === 0 && (
                    <div className={styles.emptyChat}>
                      Belum ada pesan. Mulai konsultasi dengan
                      mengirim pesan pertama Anda.
                    </div>
                  )}

                  {/* DAFTAR PESAN */}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`${styles.messageRow} ${
                        msg.sender === "patient"
                          ? styles.patientRow
                          : styles.doctorRow
                      }`}
                    >
                      {msg.sender === "doctor" && (
                        <div className={styles.messageAvatar}>
                          👩‍⚕️
                        </div>
                      )}

                      <div
                        className={`${styles.messageBubble} ${
                          msg.sender === "patient"
                            ? styles.patientBubble
                            : styles.doctorBubble
                        }`}
                      >
                        <p>{msg.text}</p>

                        <span className={styles.messageTime}>
                          {msg.time}

                          {msg.sender === "patient" && (
                            <span className={styles.checkMark}>
                              {" "}✓
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ERROR */}
                {error && (
                  <div className={styles.errorMessage}>
                    {error}
                  </div>
                )}

                {/* INPUT PESAN */}
                <div className={styles.chatInputArea}>
                  <div className={styles.inputWrapper}>
                    <input
                      type="text"
                      placeholder="Ketik pesan Anda di sini..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                    />

                    <button
                      className={styles.sendButton}
                      onClick={sendMessage}
                      disabled={!message.trim() || sending}
                    >
                      <span>
                        {sending ? "Mengirim..." : "Kirim"}
                      </span>

                      <span>➤</span>
                    </button>
                  </div>

                  <p className={styles.inputHint}>
                    Tekan Enter untuk mengirim pesan
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
