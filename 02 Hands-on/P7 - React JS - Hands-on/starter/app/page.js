"use client";
// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
import KartuMatkul from "../components/KartuMatkul";
import { useEffect, useState } from "react";

const matkul = [
  { kode: "IF25-22014", nama: "Pengembangan Aplikasi Web", sks: 3 },
];

export default function Beranda() {
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState(null);
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  const [salah, setSalah] = useState({});

  function muat() {
    fetch("http://localhost:8000/matkul")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setMemuat(false);
      })
      .catch(() => {
        setGagal("Gagal memuat data");
        setMemuat(false);
      });
  }

  useEffect(muat, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setSalah({});
    const res = await fetch("http://localhost:8000/matkul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sks: Number(form.sks) }),
    });
    if (res.status === 201) {
      setForm({ kode: "", nama: "", sks: "" });
      muat();
    } else if (res.status === 422) {
      const isi = await res.json();
      const baru = {};
      for (const d of isi.detail) baru[d.loc[1]] = d.msg;
      setSalah(baru);
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      {memuat && <p>Memuat data...</p>}
      {gagal && <p role="alert">{gagal}</p>}
      {!memuat && !gagal && data.map((matkul) => (
        <KartuMatkul key={matkul.kode} kode={matkul.kode} nama={matkul.nama} sks={matkul.sks} />
      ))}

      <form onSubmit={kirim}>
        <label>
          Kode
          <input name="kode" value={form.kode} onChange={ubah} />
        </label>
        {salah.kode && <p role="alert">{salah.kode}</p>}
        <label>
          Nama
          <input name="nama" value={form.nama} onChange={ubah} />
        </label>
        {salah.nama && <p role="alert">{salah.nama}</p>}
        <label>
          SKS
          <input name="sks" type="number" value={form.sks} onChange={ubah} />
        </label>
        {salah.sks && <p role="alert">{salah.sks}</p>}
        <button type="submit">Tambah mata kuliah</button>
      </form>
    </main>
  );
}
