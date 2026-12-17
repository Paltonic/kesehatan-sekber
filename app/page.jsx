'use client';
import { useEffect, useState } from 'react';
import { Penyedia, useData } from '../components/Konteks';
import Beranda from '../components/Beranda';
import Anamnesis from '../components/Anamnesis';
import { DaftarPasien, DetailPasien } from '../components/Pasien';
import Obat from '../components/Obat';
import { Dialog } from '../components/Umum';
import Rekap from '../components/Rekap';
import Atur from '../components/Atur';
import { modeCoba } from '../lib/db';
import { PETUGAS } from '../lib/petugas';

const MENU = [['', 'Beranda'], ['pasien', 'Pasien'], ['obat', 'Obat'], ['rekap', 'Rekap'], ['atur', 'Atur']];

function Nama({ simpan }) {
  const kirim = (e) => {
    e.preventDefault();
    const n = new FormData(e.currentTarget).get('nama').trim().replace(/\s+/g, ' ');
    // "livana" dan "LIVANA" disamakan dengan nama di daftar supaya pencarian tidak terpecah.
    if (n.length > 1) simpan(PETUGAS.find((x) => x.toLowerCase() === n.toLowerCase()) || n);
  };
  return <div><form className="kartu masuk" onSubmit={kirim}><h1>Siapa yang mengisi?</h1><p>Nama ini tercatat di setiap pasien dan obat yang Anda input.</p>
    <div className="isian"><label htmlFor="n-n">Nama pengisi</label><input id="n-n" name="nama" required minLength={2} maxLength={40} autoComplete="off" placeholder="Contoh: Livana" /></div>
    <button className="tombol besar">Mulai</button>
    {PETUGAS.length > 0 && <><p className="catat">Atau pilih:</p><div className="chips">{PETUGAS.map((n) => <button type="button" key={n} className="chip" onClick={() => simpan(n)}>{n}</button>)}</div></>}</form></div>;
}

function Isi() {
  const { siap, galat, pesan, petugas, setPetugas, mintaNama, setMintaNama, online } = useData();
  const [rute, setRute] = useState('');
  useEffect(() => {
    const f = () => { setRute(window.location.hash.slice(1)); window.scrollTo(0, 0); };
    f(); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f);
  }, []);
  useEffect(() => { if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => {}); }, []);
  const [hal, id] = rute.split('/');
  const aktif = hal === 'baru' ? 'pasien' : hal;
  if (galat) return <main><div className="kartu masuk"><h1>Data belum bisa dibuka</h1><p>{galat === 'permission-denied' ? 'Firestore Rules belum diperbarui, atau masa pakainya sudah lewat. Publish firestore.rules terbaru di Firebase.' : `${galat}. Periksa koneksi lalu muat ulang halaman.`}</p></div></main>;
  return <>
    <header className="atas"><a href="#" className="merek">Pos Kesehatan</a><nav aria-label="Menu utama">{MENU.map(([k, n]) => <a key={k} href={`#${k}`} aria-current={aktif === k ? 'page' : undefined}>{n}</a>)}</nav></header>
    {modeCoba && <p className="coba">Mode coba: data hanya tersimpan di browser ini. Hubungkan Firebase sebelum dipakai tim.</p>}
    {!online && <p className="coba" role="status">Tidak ada internet. Data yang tampil mungkin belum lengkap, dan input belum bisa disimpan.</p>}
    <p className="tugas">{petugas ? <>Pengisi: <b>{petugas}</b> <button className="polos" onClick={() => setMintaNama(true)}>Ganti</button></> : <>Mode lihat. <button className="polos" onClick={() => setMintaNama(true)}>Isi nama untuk input data</button></>}</p>
    <main>{!siap ? <p className="kosong">Memuat data…</p>
      : hal === 'baru' && !petugas ? <Nama simpan={setPetugas} /> : hal === 'baru' ? <Anamnesis key={id || 'baru'} id={id} /> : hal === 'pasien' ? (id ? <DetailPasien key={id} id={id} /> : <DaftarPasien />)
      : hal === 'obat' ? <Obat /> : hal === 'rekap' ? <Rekap /> : hal === 'atur' ? <Atur tab={id} /> : <Beranda />}
      <p className="penafian">Alat bantu pencatatan untuk tim P3K, bukan pengganti dokter. Selalu cocokkan dengan kemasan obat.</p></main>
    {mintaNama && <Dialog judul="Nama pengisi" tutup={() => setMintaNama(false)}><Nama simpan={(n) => { setPetugas(n); setMintaNama(false); }} /></Dialog>}
    {pesan && <div className="pesan" role="status">{pesan}</div>}
  </>;
}

export default function Halaman() {
  const [siap, setSiap] = useState(false);
  useEffect(() => setSiap(true), []);
  return siap ? <Penyedia><Isi /></Penyedia> : <main><p className="kosong">Memuat…</p></main>;
}
