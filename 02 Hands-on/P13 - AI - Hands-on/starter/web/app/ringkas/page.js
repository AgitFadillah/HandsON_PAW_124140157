"use client";
import { useEffect, useRef, useState } from "react";

const URL_API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const MIN_CHARS = 20;
const MAX_CHARS = 4700;

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [poin, setPoin] = useState("");
  const [kategori, setKategori] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [status, setStatus] = useState("");
  const controllerRef = useRef(null);

  // Matikan permintaan yang masih berjalan saat halaman ditutup.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Teks status berjalan dengan perkiraan waktu selama memuat.
  useEffect(() => {
    if (!memuat) return;
    const mulai = Date.now();
    const hitung = setInterval(() => {
      setStatus(`Merangkum teks... ${Math.round((Date.now() - mulai) / 1000)} detik berlalu, perkiraan 5-30 detik.`);
    }, 1000);
    setStatus("Merangkum teks... perkiraan 5-30 detik.");
    return () => clearInterval(hitung);
  }, [memuat]);

  async function kirim() {
    const isiteks = teks.trim();
    if (isiteks.length < MIN_CHARS) {
      setGalat(`Teks minimal ${MIN_CHARS} karakter.`);
      return;
    }

    setGalat("");
    setPoin("");
    setKategori("");
    setMemuat(true);

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const mulai = Date.now();

    try {
      const respons = await fetch(`${URL_API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks: isiteks }),
        signal: controller.signal,
      });
      const isi = await respons.json();

      if (respons.status === 502) {
        setGalat("Model gagal merangkum teks ini (502). Coba lagi nanti.");
        return;
      }
      if (!respons.ok) {
        setGalat(`Permintaan ditolak (kode ${respons.status}). Cek panjang teks.`);
        return;
      }
      setPoin(isi.poin.join("\n"));
      setKategori(isi.kategori ?? "");
      setGalat("");
      console.log(`Selesai dalam ${((Date.now() - mulai) / 1000).toFixed(1)} detik.`);
    } catch (err) {
      if (err.name === "AbortError") {
        setGalat("Permintaan dibatalkan.");
      } else {
        setGalat("Tidak bisa terhubung ke server API.");
      }
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
      setMemuat(false);
    }
  }

  function batalkan() {
    controllerRef.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>
      <label htmlFor="teks">Teks pengumuman</label>
      <textarea
        id="teks"
        rows={8}
        value={teks}
        disabled={memuat}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Tempel pengumuman di sini"
      />
      <p>
        {teks.length} / {MAX_CHARS} karakter (minimal {MIN_CHARS})
      </p>
      <button type="button" onClick={kirim} disabled={memuat}>
        {memuat ? "Merangkum..." : "Ringkas"}
      </button>
      <button type="button" onClick={batalkan} disabled={!memuat}>
        Batal
      </button>
      {galat && (
        <p role="alert" style={{ color: "crimson" }}>
          {galat}
        </p>
      )}
      {memuat && (
        <p role="status">{status}</p>
      )}
      {poin && (
        <section>
          <h2>
            Hasil <span aria-label="dibuat AI">Dibuat AI</span>
            {kategori ? ` (${kategori})` : ""}
          </h2>
          <textarea
            aria-label="Hasil ringkasan yang bisa diedit"
            rows={5}
            value={poin}
            onChange={(e) => setPoin(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}