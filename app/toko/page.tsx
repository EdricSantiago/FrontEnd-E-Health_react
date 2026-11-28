"use client";
import { useEffect, useMemo, useState } from "react";
import { api, rupiah } from "@/lib/client/api";
import type { Product } from "@/lib/types";
type Cart = Record<number, number>;
export default function TokoPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("semua");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ products: Product[] }>("/api/products")
      .then((x) => setProducts(x.products))
      .catch((e) => setError(e.message));
  }, []);
  const shown = useMemo(
    () =>
      products.filter(
        (x) =>
          (category === "semua" || x.category === category) &&
          x.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [products, category, query],
  );
  const items = products
    .filter((p) => cart[p.id] > 0)
    .map((p) => ({ ...p, quantity: cart[p.id] }));
  const total = items.reduce((n, p) => n + p.price * p.quantity, 0);
  const count = items.reduce((n, p) => n + p.quantity, 0);
  function change(id: number, delta: number) {
    setCart((old) => {
      const next = { ...old, [id]: Math.max(0, (old[id] || 0) + delta) };
      if (!next[id]) delete next[id];
      return next;
    });
  }
  async function checkout() {
    setError("");
    setBusy(true);
    try {
      const r = await api<{ order: { id: string } }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: items.map((p) => ({ productId: p.id, quantity: p.quantity })),
        }),
      });
      setDone(r.order.id);
      setCart({});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal checkout");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="hd-main">
      <h1 className="page-title">Toko Kesehatan</h1>
      <div className="category-filter">
        {[
          ["semua", "Semua"],
          ["obat", "Obat & Perawatan"],
          ["vitamin", "Vitamin & Suplemen"],
          ["lainnya", "Kesehatan Lainnya"],
        ].map(([key, title]) => (
          <button
            type="button"
            key={key}
            className={"category-btn " + (category === key ? "active" : "")}
            onClick={() => setCategory(key)}
          >
            {title}
          </button>
        ))}
      </div>
      <input
        aria-label="Cari produk"
        type="search"
        placeholder="Cari produk kesehatan..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          padding: 12,
          margin: "12px 0",
          width: "100%",
          maxWidth: 420,
          borderRadius: 10,
          border: "1px solid #ddd",
        }}
      />
      {error && (
        <p role="alert" className="hd-auth-feedback">
          {error}
        </p>
      )}
      <div className="product-list">
        {shown.map((p) => (
          <div className="product-card" key={p.id}>
            <div className="product-image">
              <img src={p.imageUrl} alt={p.name} loading="lazy" />
            </div>
            <div className="product-info">
              <p className="product-name">{p.name}</p>
              <p className="product-subtitle">{p.unit}</p>
              <div className="product-price-row">
                <span className="product-price">{rupiah(p.price)}</span>
                {p.oldPrice && <span className="product-discount">Promo</span>}
              </div>
              {p.oldPrice && (
                <span className="product-old-price">{rupiah(p.oldPrice)}</span>
              )}
              <button
                type="button"
                className="btn-add"
                onClick={() => change(p.id, 1)}
              >
                Tambah +
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="cart-fab"
        onClick={() => {
          setOpen(true);
          setDone("");
        }}
        aria-label="Buka keranjang"
      >
        🛒 Keranjang{" "}
        <span className="cart-count" hidden={!count}>
          {count}
        </span>
      </button>
      {open && (
        <>
          <div
            className="cart-overlay open"
            onClick={() => setOpen(false)}
          ></div>
          <aside className="cart-panel open">
            <div className="cart-head">
              <h2>Keranjang</h2>
              <button
                type="button"
                className="cart-close"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
            {done ? (
              <div className="cart-done">
                <div className="cart-done-icon">✓</div>
                <h3>Pesanan demo dicatat</h3>
                <p>Kode: {done.slice(0, 8).toUpperCase()}</p>
                <p>Belum ada pembayaran nyata.</p>
                <a href="/riwayat" className="cart-checkout">
                  Lihat Riwayat
                </a>
                <button
                  type="button"
                  className="cart-link"
                  onClick={() => {
                    setDone("");
                    setOpen(false);
                  }}
                >
                  Lanjut Belanja
                </button>
              </div>
            ) : (
              <>
                <div id="cart-view">
                  {!items.length && (
                    <p className="cart-empty">Keranjang masih kosong.</p>
                  )}
                  <ul className="cart-list">
                    {items.map((p) => (
                      <li className="cart-item" key={p.id}>
                        <div className="cart-item-info">
                          <p className="cart-item-name">{p.name}</p>
                          <p className="cart-item-price">
                            {rupiah(p.price * p.quantity)}
                          </p>
                        </div>
                        <div className="cart-qty">
                          <button
                            type="button"
                            onClick={() => change(p.id, -1)}
                          >
                            −
                          </button>
                          <span>{p.quantity}</span>
                          <button type="button" onClick={() => change(p.id, 1)}>
                            +
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                {items.length > 0 && (
                  <div className="cart-foot">
                    <div className="cart-total">
                      <span>Total</span>
                      <strong>{rupiah(total)}</strong>
                    </div>
                    <button
                      className="cart-checkout"
                      disabled={busy}
                      type="button"
                      onClick={checkout}
                    >
                      {busy ? "Menyimpan..." : "Checkout Demo"}
                    </button>
                  </div>
                )}
              </>
            )}
          </aside>
        </>
      )}
    </main>
  );
}
