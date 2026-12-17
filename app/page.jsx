'use client';
import { useEffect, useState } from 'react';
import { Penyedia, useData } from '../components/Konteks';
import Beranda from '../components/Beranda';
import Anamnesis from '../components/Anamnesis';
import { DaftarPasien, DetailPasien } from '../components/Pasien';
import Obat from '../components/Obat';
import Rekap from '../components/Rekap';
import Atur from '../components/Atur';
import { keluar, masuk, modeCoba, pantauAkun } from '../lib/db';

const MENU = [['', 'Beranda'], ['pasien', 'Pasien'], ['obat', 'Obat'], ['rekap', 'Rekap'], ['atur', 'Atur']];

function Isi() {
  const { siap, galat, pesan, akun } = useData();
  const [rute, setRute] = useState('');
  useEffect(() => {
    const f = () => { setRute(window.location.hash.slice(1)); window.scrollTo(0, 0); };
    f(); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f);
  }, []);
  const [hal, id] = rute.split('/');
  const aktif = hal === 'baru' ? 'pasien' : hal;
  if (galat) return <main><div className="kartu masuk"><h1>Data belum bisa dibuka</h1>{galat === 'permission-denied' ? <><p>Akun ini belum terdaftar di tim. Minta admin membuat dokumen di koleksi <b>tim</b> dengan ID berikut:</p><code>{akun.uid}</code></> : <p>{galat}. Periksa koneksi lalu muat ulang halaman.</p>}<button className="tombol" onClick={keluar}>Keluar</button></div></main>;
  return <>
    <header className="atas"><a href="#" className="merek">Pos Kesehatan</a><nav aria-label="Menu utama">{MENU.map(([k, n]) => <a key={k} href={`#${k}`} aria-current={aktif === k ? 'page' : undefined}>{n}</a>)}</nav></header>
    {modeCoba && <p className="coba">Mode coba: data hanya tersimpan di browser ini. Hubungkan Firebase sebelum dipakai tim.</p>}
    <main>{!siap ? <p className="kosong">Memuat data…</p>
      : hal === 'baru' ? <Anamnesis key={id || 'baru'} id={id} /> : hal === 'pasien' ? (id ? <DetailPasien key={id} id={id} /> : <DaftarPasien />)
      : hal === 'obat' ? <Obat /> : hal === 'rekap' ? <Rekap /> : hal === 'atur' ? <Atur tab={id} /> : <Beranda />}
      <p className="penafian">Alat bantu pencatatan untuk tim P3K, bukan pengganti dokter. Selalu cocokkan dengan kemasan obat.</p></main>
    {pesan && <div className="pesan" role="status">{pesan}</div>}
  </>;
}

function Masuk() {
  const [salah, setSalah] = useState('');
  const kirim = async (e) => {
    e.preventDefault(); setSalah('');
    const f = new FormData(e.currentTarget);
    try { await masuk(f.get('email'), f.get('sandi')); } catch (x) { setSalah(x.code === 'auth/network-request-failed' ? 'Tidak ada koneksi internet.' : 'Email atau kata sandi salah.'); }
  };
  return <main><form className="kartu masuk" onSubmit={kirim}><h1>Pos Kesehatan</h1><p>Masuk dengan akun tim kesehatan.</p>
    <div className="isian"><label htmlFor="m-e">Email</label><input id="m-e" name="email" type="email" autoComplete="username" required /></div>
    <div className="isian"><label htmlFor="m-s">Kata sandi</label><input id="m-s" name="sandi" type="password" autoComplete="current-password" required /></div>
    {salah && <p className="galat" role="alert">{salah}</p>}<button className="tombol besar">Masuk</button></form></main>;
}

export default function Halaman() {
  const [akun, setAkun] = useState(undefined);
  useEffect(() => pantauAkun(setAkun), []);
  if (akun === undefined) return <main><p className="kosong">Memuat…</p></main>;
  return akun ? <Penyedia key={akun.uid} akun={akun}><Isi /></Penyedia> : <Masuk />;
}
