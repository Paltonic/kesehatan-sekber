'use client';
import { useState } from 'react';
import { useData } from './Konteks';
import { Centang, KotakTeks, ke } from './Umum';
import { BAGIAN, KONDISI, TANDA_BAHAYA } from '../lib/data-lain';
import { idBaru, simpan } from '../lib/db';

// Warna bagian disamakan dengan blok di ringkasan pasien.
const WARNA = { Keluhan: 'w-keluhan', 'Tanda vital': 'w-gejala', 'Riwayat medis': 'w-riwayat', Penanganan: 'w-penanganan' };

export function Isian({ q, nilai, ubah }) {
  const p = { id: `q-${q.id}`, value: nilai || '', placeholder: q.contoh, required: q.wajib, onChange: (e) => ubah(e.target.value) };
  if (q.tipe === 'pilihan') return (
    <div className="chips" role="group" aria-label={q.label}>
      {(q.opsi || []).map((x) => <button type="button" key={x} aria-pressed={nilai === x} className={nilai === x ? 'chip on' : 'chip'} onClick={() => ubah(nilai === x ? '' : x)}>{x}</button>)}
    </div>);
  if (q.tipe === 'panjang') return <KotakTeks {...p} />;
  if (q.tipe === 'angka') return <input type="text" inputMode="decimal" pattern="[0-9]+([.,][0-9]+)?" title="Isi dengan angka" {...p} />;
  if (q.id === 'nama') return <input type="text" autoComplete="off" {...p} />;
  return <KotakTeks satu {...p} />;
}

export default function Anamnesis({ id }) {
  const { pertanyaan, pasien, kerja, petugas } = useData();
  const lama = pasien.find((p) => p.id === id);
  // Keluhan baru: identitas dan riwayat dibawa, keluhan dan tanda bahaya dikosongkan.
  const bawa = new Set(pertanyaan.filter((q) => ['Identitas', 'Riwayat medis'].includes(q.bagian)).map((q) => q.id));
  const [jawaban, setJ] = useState(() => Object.fromEntries(Object.entries(lama?.jawaban || {}).filter(([k]) => bawa.has(k))));
  const [kondisi, setK] = useState(lama?.kondisi || []);
  const [bahaya, setB] = useState([]);
  const [sibuk, setSibuk] = useState(false);
  const kembar = !lama && jawaban.nama?.trim().length > 2 && pasien.find((p) => p.jawaban?.nama?.trim().toLowerCase() === jawaban.nama.trim().toLowerCase());
  const bagian = [...BAGIAN, ...new Set(pertanyaan.map((q) => q.bagian).filter((b) => !BAGIAN.includes(b)))];

  async function kirim(e) {
    e.preventDefault();
    setSibuk(true);
    const pid = lama?.id || idBaru();
    const bersih = Object.fromEntries(Object.entries(jawaban).map(([k, v]) => [k, String(v).trim()]));
    pertanyaan.forEach((q) => { bersih[q.id] ??= ''; });
    if (bersih.umur) bersih.umur = bersih.umur.replace(',', '.');
    const data = { jawaban: bersih, kondisi, bahaya, waktu: Date.now(), petugas, diagnosaId: '',
      sebelumnya: lama ? [...(lama.sebelumnya || []), { waktu: lama.waktu, keluhan: lama.jawaban.keluhan, petugas: lama.petugas || '', diagnosaId: lama.diagnosaId || '' }] : [] };
    const ok = await kerja(() => simpan('pasien', pid, data), 'Anamnesis tersimpan');
    setSibuk(false);
    if (ok) ke(`pasien/${pid}`);
  }

  return (
    <form onSubmit={kirim} className="lajur">
      <h1>{lama ? `Keluhan baru: ${lama.jawaban.nama}` : 'Anamnesis baru'}</h1>
      <section className="kartu bahaya">
        <h2>Cek dulu: ada tanda bahaya?</h2>
        <p>Kalau ada satu saja, jangan tunggu obat. Segera hubungi klinik atau rumah sakit.</p>
        <Centang pilihan={TANDA_BAHAYA.map((x) => [x, x])} nilai={bahaya} ubah={setB} />
      </section>
      {bagian.map((b) => {
        const isi = pertanyaan.filter((q) => q.bagian === b);
        if (!isi.length) return null;
        return (
          <section className={`kartu isi-form ${WARNA[b] || ''}`} key={b}>
            <h2>{b}</h2>
            {isi.map((q) => (
              <div className="isian" key={q.id}>
                <label htmlFor={`q-${q.id}`}>{q.label}{q.wajib && <em> wajib</em>}</label>
                <Isian q={q} nilai={jawaban[q.id]} ubah={(v) => setJ((s) => ({ ...s, [q.id]: v }))} />
                {q.id === 'nama' && kembar && <p className="catat">Nama ini sudah ada. <a href={`#pasien/${kembar.id}`}>Buka data {kembar.jawaban.nama}</a> supaya riwayat obatnya tidak terpisah.</p>}
              </div>
            ))}
            {b === 'Riwayat medis' && <div className="isian"><label>Kondisi khusus</label><Centang pilihan={Object.entries(KONDISI)} nilai={kondisi} ubah={setK} /></div>}
          </section>);
      })}
      <button className="tombol besar" disabled={sibuk}>{sibuk ? 'Menyimpan…' : 'Simpan dan lihat rekomendasi'}</button>
    </form>
  );
}
