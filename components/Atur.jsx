'use client';
import { useState } from 'react';
import { useData } from './Konteks';
import { Centang, Dialog, Rujukan } from './Umum';
import { BAGIAN, DIAGNOSA, PERTANYAAN } from '../lib/data-lain';
import { hapus, hapusMassal, idBaru, keluar, modeCoba, simpan } from '../lib/db';
import { tgl, tglIndo } from '../lib/periksa';

const buangBawaan = (kol, bawaan, id) => (bawaan.some((x) => x.id === id) ? simpan(kol, id, { dihapus: true }) : hapus(kol, id));

function FormTanya({ awal, tutup }) {
  const { kerja, pertanyaan } = useData();
  const [f, setF] = useState({ label: '', bagian: 'Keluhan', tipe: 'teks', contoh: '', wajib: false, ...awal, opsi: (awal?.opsi || []).join(', ') });
  const u = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const kirim = async (e) => {
    e.preventDefault();
    const { id, ...d } = { ...f, opsi: f.opsi.split(',').map((x) => x.trim()).filter(Boolean) };
    d.urut ??= Math.max(0, ...pertanyaan.map((q) => q.urut)) + 10;
    if (await kerja(() => simpan('pertanyaan', id || idBaru(), d), 'Pertanyaan tersimpan')) tutup();
  };
  return <Dialog judul={awal ? 'Ubah pertanyaan' : 'Buat pertanyaan'} tutup={tutup}><form className="lajur" onSubmit={kirim}>
    <div className="isian"><label htmlFor="t-l">Pertanyaan</label><input id="t-l" required value={f.label} placeholder="Contoh: Sudah makan hari ini?" onChange={u('label')} /></div>
    <div className="isian"><label htmlFor="t-c">Contoh jawaban (placeholder)</label><input id="t-c" value={f.contoh} placeholder="Contoh: Sudah, jam 07.00 bubur ayam" onChange={u('contoh')} /></div>
    <div className="dua"><div className="isian"><label htmlFor="t-b">Bagian</label><select id="t-b" value={f.bagian} onChange={u('bagian')}>{BAGIAN.map((b) => <option key={b}>{b}</option>)}</select></div>
      <div className="isian"><label htmlFor="t-t">Jenis jawaban</label><select id="t-t" disabled={awal?.inti} value={f.tipe} onChange={u('tipe')}><option value="teks">Teks pendek</option><option value="panjang">Teks panjang</option><option value="angka">Angka</option><option value="pilihan">Pilihan</option></select></div></div>
    {f.tipe === 'pilihan' && <div className="isian"><label htmlFor="t-o">Pilihan, pisahkan dengan koma</label><input id="t-o" required value={f.opsi} placeholder="Contoh: Sudah, Belum" onChange={u('opsi')} /></div>}
    {f.tipe !== 'pilihan' && <label className="cek"><input type="checkbox" disabled={awal?.inti} checked={!!f.wajib} onChange={u('wajib')} /> Wajib diisi</label>}
    <button className="tombol besar">Simpan</button></form></Dialog>;
}

function Pertanyaan() {
  const { pertanyaan, kerja } = useData();
  const [form, setForm] = useState(null);
  const geser = (i, isi, arah) => { const a = isi[i], b = isi[i + arah]; kerja(async () => { await simpan('pertanyaan', a.id, { urut: b.urut }); await simpan('pertanyaan', b.id, { urut: a.urut }); }); };
  return <><div className="judul"><h2>Pertanyaan anamnesis</h2><button className="tombol" onClick={() => setForm({})}>Buat pertanyaan</button></div>
    <p className="catat">Pertanyaan bertanda inti dipakai untuk mengecek keamanan obat, jadi bisa diubah kalimatnya tetapi tidak bisa dihapus.</p>
    {BAGIAN.map((b) => { const isi = pertanyaan.filter((q) => q.bagian === b); return isi.length > 0 && <section className="kartu" key={b}><h3>{b}</h3><ul className="daftar">{isi.map((q, i) => <li key={q.id}>
      <div><strong>{q.label}</strong><small>{q.tipe === 'pilihan' ? `Pilihan: ${q.opsi?.join(', ')}` : q.contoh || 'Tanpa contoh jawaban'}</small></div>
      <div className="aksi rapat"><button className="polos" disabled={!i} aria-label={`Naikkan ${q.label}`} onClick={() => geser(i, isi, -1)}>↑</button><button className="polos" disabled={i === isi.length - 1} aria-label={`Turunkan ${q.label}`} onClick={() => geser(i, isi, 1)}>↓</button><button className="polos" onClick={() => setForm(q)}>Ubah</button>
        {q.inti ? <small>inti</small> : <button className="polos merah" onClick={() => confirm(`Hapus pertanyaan "${q.label}"?`) && kerja(() => buangBawaan('pertanyaan', PERTANYAAN, q.id), 'Pertanyaan dihapus')}>Hapus</button>}</div></li>)}</ul></section>; })}
    {form && <FormTanya awal={form.id ? form : null} tutup={() => setForm(null)} />}</>;
}

function FormDx({ awal, tutup }) {
  const { kerja, obat } = useData();
  const [f, setF] = useState({ nama: '', tindakan: '', rujuk: '', obat: [], ...awal, kunci: (awal?.kunci || []).join(', ') });
  const u = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const kirim = async (e) => {
    e.preventDefault();
    const { id, ...d } = { ...f, kunci: f.kunci.toLowerCase().split(',').map((x) => x.trim()).filter(Boolean) };
    if (await kerja(() => simpan('diagnosa', id || idBaru(), d), 'Diagnosa tersimpan')) tutup();
  };
  return <Dialog judul={awal ? 'Ubah diagnosa' : 'Tambah diagnosa'} tutup={tutup}><form className="lajur" onSubmit={kirim}>
    <div className="isian"><label htmlFor="d-n">Nama diagnosa</label><input id="d-n" required value={f.nama} placeholder="Contoh: Sariawan" onChange={u('nama')} /></div>
    <div className="isian"><label htmlFor="d-k">Kata keluhan, pisahkan dengan koma</label><input id="d-k" value={f.kunci} placeholder="Contoh: sariawan, mulut perih" onChange={u('kunci')} /></div>
    <div className="isian"><label htmlFor="d-t">Tindakan</label><textarea id="d-t" rows={2} value={f.tindakan} placeholder="Contoh: Kumur air garam, banyak minum" onChange={u('tindakan')} /></div>
    <div className="isian"><label htmlFor="d-r">Bawa ke klinik bila</label><textarea id="d-r" rows={2} value={f.rujuk} placeholder="Contoh: Tidak bisa makan dan minum" onChange={u('rujuk')} /></div>
    <div className="isian"><label>Obat yang disarankan</label><Centang pilihan={obat.filter((o) => !o.grup?.includes('antibiotik')).map((o) => [o.id, o.nama])} nilai={f.obat} ubah={(v) => setF({ ...f, obat: v })} /><small>Antibiotik tidak bisa dimasukkan ke rekomendasi.</small></div>
    <button className="tombol besar">Simpan</button></form></Dialog>;
}

function Diagnosa() {
  const { diagnosa, obat, kerja } = useData();
  const [form, setForm] = useState(null);
  return <><div className="judul"><h2>Diagnosa dan obatnya</h2><button className="tombol" onClick={() => setForm({})}>Tambah diagnosa</button></div>
    <ul className="daftar kartu">{diagnosa.map((d) => <li key={d.id}><div><strong>{d.nama}</strong><small>{d.obat.map((i) => obat.find((o) => o.id === i)?.nama).filter(Boolean).join(', ') || 'Tanpa obat'}</small></div>
      <div className="aksi rapat"><button className="polos" onClick={() => setForm(d)}>Ubah</button><button className="polos merah" onClick={() => confirm(`Hapus diagnosa ${d.nama}?`) && kerja(() => buangBawaan('diagnosa', DIAGNOSA, d.id), 'Diagnosa dihapus')}>Hapus</button></div></li>)}</ul>
    {form && <FormDx awal={form.id ? form : null} tutup={() => setForm(null)} />}</>;
}

function HapusData() {
  const { catatan, pasien, kerja } = useData();
  const [ketik, setKetik] = useState('');
  const hari = [...new Set(catatan.map((c) => tgl(c.waktu)))].sort();
  const semua = async () => {
    const ok = await kerja(async () => { const c = await hapusMassal('catatan'); const p = await hapusMassal('pasien'); return [p, c]; }, ([p, c]) => `${p} pasien dan ${c} catatan dihapus`);
    if (ok) setKetik('');
  };
  return <><h2>Hapus data</h2>
    <p className="catat">Daftar obat, diagnosa, dan pertanyaan tetap tersimpan. Unduh CSV di halaman <a href="#rekap">Rekap</a> dulu bila masih perlu untuk LPJ.</p>
    <section className="kartu"><h3>Hapus per hari</h3>{!hari.length && <p className="catat">Belum ada catatan minum obat.</p>}
      <ul className="daftar">{hari.map((h) => { const n = catatan.filter((c) => tgl(c.waktu) === h).length; return <li key={h}><span>{tglIndo(h)}, {n} catatan</span><button className="polos merah" onClick={() => confirm(`Hapus ${n} catatan minum obat ${tglIndo(h)}? Pengecekan jeda obat ikut kehilangan data ini.`) && kerja(() => hapusMassal('catatan', (c) => tgl(c.waktu) === h), (x) => `${x} catatan dihapus`)}>Hapus tanggal ini</button></li>; })}</ul></section>
    <section className="kartu bahaya"><h3>Hapus semua setelah acara selesai</h3>
      <p>{pasien.length} pasien dan {catatan.length} catatan minum obat akan hilang permanen.</p>
      <div className="isian"><label htmlFor="h-k">Ketik HAPUS untuk melanjutkan</label><input id="h-k" autoComplete="off" value={ketik} onChange={(e) => setKetik(e.target.value)} /></div>
      <button className="tombol merah" disabled={ketik !== 'HAPUS' || !(pasien.length + catatan.length)} onClick={semua}>Hapus semua data acara</button></section></>;
}

const TAB = { pertanyaan: ['Pertanyaan', Pertanyaan], diagnosa: ['Diagnosa', Diagnosa], rujukan: ['Rujukan', () => <><h2>Rumah sakit dan klinik rujukan</h2><section className="kartu"><Rujukan /></section></>], hapus: ['Hapus data', HapusData] };
export default function Atur({ tab }) {
  const aktif = TAB[tab] ? tab : 'pertanyaan';
  const Isi = TAB[aktif][1];
  return <div className="lajur"><h1>Pengaturan</h1><nav className="tab" aria-label="Pengaturan">{Object.entries(TAB).map(([k, [n]]) => <a key={k} href={`#atur/${k}`} aria-current={k === aktif ? 'page' : undefined}>{n}</a>)}</nav><Isi />
    {!modeCoba && <button className="polos" onClick={() => confirm('Keluar dari HP ini? Untuk masuk lagi perlu link tim.') && keluar()}>Keluar dari HP ini</button>}</div>;
}
