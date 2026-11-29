"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { api } from "@/lib/client/api";

type Msg = {
  id: number;
  message: string;
  createdAt: string;
};

type Conversation = {
  key: string;
  rows: Msg[];
  error: string;
};

const STARTER_PROMPTS = [
  "Halo, saya ingin bertanya",
  "Bagaimana cara membuat janji?",
  "Terima kasih atas informasinya",
];

type ChatRoomProps = {
  channel: "doctor" | "animal" | "nutrition";
  defaultDoctor: string;
  back: string;
};

export function ChatRoom({
  channel,
  defaultDoctor,
  back,
}: ChatRoomProps) {
  const params = useSearchParams();

  const doctor =
    params.get("doctor") || defaultDoctor;

  const key = `${channel}:${doctor}`;

  const [conversation, setConversation] =
    useState<Conversation | null>(null);

  const [message, setMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  const isCurrent = conversation?.key === key;

  const rows =
    isCurrent && conversation
      ? conversation.rows
      : [];

  const loading = !isCurrent;

  const error =
    submitError ||
    (isCurrent ? conversation?.error ?? "" : "");

  useEffect(() => {
    let active = true;

    const query = new URLSearchParams({
      channel,
      doctor,
    });

    api<{ messages: Msg[] }>(
      `/api/chat/demo?${query.toString()}`
    )
      .then((result) => {
        if (!active) return;

        setConversation({
          key,
          rows: result.messages,
          error: "",
        });
      })
      .catch((err) => {
        if (!active) return;

        setConversation({
          key,
          rows: [],
          error:
            err instanceof Error
              ? err.message
              : "Gagal memuat chat",
        });
      });

    return () => {
      active = false;
    };
  }, [key, channel, doctor]);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [rows.length]);

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const text = message.trim();

    if (!text || busy || loading) return;

    setBusy(true);
    setSubmitError("");

    try {
      const result = await api<{
        message: Msg;
      }>("/api/chat/demo", {
        method: "POST",
        body: JSON.stringify({
          channel,
          doctorName: doctor,
          message: text,
        }),
      });

      setConversation((current) => {
        if (!current || current.key !== key) {
          return current;
        }

        return {
          ...current,
          rows: [
            ...current.rows,
            result.message,
          ],
        };
      });

      setMessage("");
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim pesan"
      );
    } finally {
      setBusy(false);
    }
  }

  const channelLabel =
    channel === "animal"
      ? "Hewan"
      : channel === "nutrition"
        ? "Gizi"
        : "Dokter";

  return (
    <main
      className="hd-chat-shell"
      aria-label={`Chat demo ${doctor}`}
    >
      <header className="hd-chat-header">
        <Link
          href={back}
          className="hd-chat-back"
          aria-label="Kembali ke halaman sebelumnya"
        >
          ←
        </Link>

        <div
          className="hd-chat-avatar"
          aria-hidden="true"
        >
          ✚
        </div>

        <div className="hd-chat-heading">
          <h1>{doctor}</h1>

          <p>
            <span className="hd-online-dot" />
            {" "}Ruang percakapan demo
          </p>
        </div>

        <span className="hd-chat-channel">
          {channelLabel}
        </span>
      </header>

      <div
        className="hd-chat-notice"
        role="note"
      >
        <span aria-hidden="true">ⓘ</span>

        <p>
          Simulasi pencatatan pesan. Ini{" "}
          <strong>
            bukan konsultasi medis nyata.
          </strong>{" "}
          Jangan tulis data kesehatan pribadi.
        </p>
      </div>

      <div
        className="hd-chat-messages"
        aria-live="polite"
        aria-label="Daftar pesan"
      >
        <div className="hd-chat-date">
          Percakapan demo HeiDoc
        </div>

        <div className="hd-chat-bubble hd-chat-bubble-system">
          Selamat datang! Pesan di halaman
          ini disimpan untuk demonstrasi aplikasi.
        </div>

        {loading && (
          <p
            className="hd-chat-state"
            role="status"
          >
            Memuat percakapan...
          </p>
        )}

        {rows.map((row) => (
          <div
            className="hd-chat-bubble hd-chat-bubble-user"
            key={row.id}
          >
            <p>{row.message}</p>

            <time dateTime={row.createdAt}>
              {new Date(
                row.createdAt
              ).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          </div>
        ))}

        <div ref={endRef} />
      </div>

      <div className="hd-chat-composer">
        {error && (
          <p
            role="alert"
            className="hd-chat-error"
          >
            {error}
          </p>
        )}

        {!rows.length && !loading && (
          <div
            className="hd-chat-prompts"
            aria-label="Contoh pesan"
          >
            {STARTER_PROMPTS.map((text) => (
              <button
                type="button"
                key={text}
                onClick={() => setMessage(text)}
              >
                {text}
              </button>
            ))}
          </div>
        )}

        <form
          className="hd-chat-form"
          onSubmit={submit}
        >
          <label className="hd-chat-input-wrap">
            <span className="sr-only">
              Ketik pesan
            </span>

            <input
              type="text"
              placeholder="Tulis pesan demo..."
              value={message}
              maxLength={1000}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              required
              aria-label="Pesan demo"
            />
          </label>

          <button
            type="submit"
            disabled={
              busy ||
              loading ||
              !message.trim()
            }
            aria-label="Kirim pesan"
          >
            {busy ? "..." : "Kirim ↗"}
          </button>
        </form>

        <p className="hd-chat-footnote">
          {message.length}/1000 karakter ·
          Pesan tersimpan di akun demo
        </p>
      </div>
    </main>
  );
}
