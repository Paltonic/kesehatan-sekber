'use client';
import { useEffect, useState } from 'react';
import { Penyedia, useData } from '../components/Konteks';
import Beranda from '../components/Beranda';
import Anamnesis from '../components/Anamnesis';
import { DaftarPasien, DetailPasien } from '../components/Pasien';
import Obat from '../components/Obat';
import Rekap from '../components/Rekap';
import Atur from '../components/Atur';
import { cekAkun, keluar, masuk, modeCoba } from '../lib/db';
import { PETUGAS } from '../lib/petugas';

const MENU = [['', 'Beranda'], ['pasien', 'Pasien'], ['obat', 'Obat'], ['rekap', 'Rekap'], ['atur', 'Atur']];

function Nama({ simpan }) {
  const kirim = (e) => {
    e.preventDefault();
    const n = new FormData(e.currentTarget).get('nama').trim().replace(/\s+/g, ' ');
    // "livana" dan "LIVANA" disamakan dengan nama di daftar supaya pencarian tidak terpecah.
    if (n.length > 1) simpan(PETUGAS.find((x) => x.toLowerCase() === n.toLowerCase()) || n);
  };
  return <main><form className="kartu masuk" onSubmit={kirim}><h1>Siapa yang mengisi?</h1><p>Nama ini tercatat di setiap pasien dan obat yang Anda input.</p>
    <div className="isian"><label htmlFor="n-n">Nama pengisi</label><input id="n-n" name="nama" required minLength={2} maxLength={40} autoComplete="off" placeholder="Contoh: Livana" /></div>
    <button className="tombol besar">Mulai</button>
    <p className="catat">Atau pilih:</p><div className="chips">{PETUGAS.map((n) => <button type="button" key={n} className="chip" onClick={() => simpan(n)}>{n}</button>)}</div></form></main>;
}

function Isi() {
  const { siap, galat, pesan, petugas, setPetugas } = useData();
  const [rute, setRute] = useState('');
  useEffect(() => {
    const f = () => { setRute(window.location.hash.slice(1)); window.scrollTo(0, 0); };
    f(); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f);
  }, []);
  const [hal, id] = rute.split('/');
  const aktif = hal === 'baru' ? 'pasien' : hal;
  if (galat) return <main><div className="kartu masuk"><h1>Data belum bisa dibuka</h1><p>{galat === 'permission-denied' ? 'HP ini belum terdaftar. Tekan Keluar, lalu buka lagi link tim.' : `${galat}. Periksa koneksi lalu muat ulang halaman.`}</p><button className="tombol" onClick={keluar}>Keluar</button></div></main>;
  if (!petugas) return <Nama simpan={setPetugas} />;
  return <>
    <header className="atas"><a href="#" className="merek">Pos Kesehatan</a><nav aria-label="Menu utama">{MENU.map(([k, n]) => <a key={k} href={`#${k}`} aria-current={aktif === k ? 'page' : undefined}>{n}</a>)}</nav></header>
    {modeCoba && <p className="coba">Mode coba: data hanya tersimpan di browser ini. Hubungkan Firebase sebelum dipakai tim.</p>}
    <p className="tugas">Pengisi: <b>{petugas}</b> <button className="polos" onClick={() => setPetugas('')}>Ganti</button></p>
    <main>{!siap ? <p className="kosong">Memuat data…</p>
      : hal === 'baru' ? <Anamnesis key={id || 'baru'} id={id} /> : hal === 'pasien' ? (id ? <DetailPasien key={id} id={id} /> : <DaftarPasien />)
      : hal === 'obat' ? <Obat /> : hal === 'rekap' ? <Rekap /> : hal === 'atur' ? <Atur tab={id} /> : <Beranda />}
      <p className="penafian">Alat bantu pencatatan untuk tim P3K, bukan pengganti dokter. Selalu cocokkan dengan kemasan obat.</p></main>
    {pesan && <div className="pesan" role="status">{pesan}</div>}
  </>;
}

const PESAN = {
  'permission-denied': 'Link tidak berlaku, atau dokumen akses/acara dan Firestore Rules belum dibuat.',
  'auth/network-request-failed': 'Tidak ada koneksi internet.',
  unavailable: 'Tidak ada koneksi internet.',
  'auth/operation-not-allowed': 'Anonymous belum diaktifkan di Firebase Authentication.',
  'auth/admin-restricted-operation': 'Anonymous belum diaktifkan di Firebase Authentication.',
  'auth/configuration-not-found': 'Authentication belum diaktifkan di Firebase.',
};

function PerluLink({ galat }) {
  return <main><div className="kartu masuk"><h1>Pos Kesehatan</h1><p>Buka website ini lewat link di grup WA tim kesehatan. Cukup sekali di tiap HP.</p>{galat && <p className="galat" role="alert">{galat}</p>}</div></main>;
}

export default function Halaman() {
  const [akun, setAkun] = useState(undefined);
  const [awal, setAwal] = useState('');
  const masukDengan = async (kode) => {
    try { setAkun(await masuk(kode)); return ''; } catch (e) { return PESAN[e.code] || `Gagal masuk: ${e.code || e.message}`; }
  };
  useEffect(() => {
    (async () => {
      // Link tim: https://situs-anda/#kode=KODE. Kode langsung dibuang dari alamat setelah dibaca.
      const m = window.location.hash.match(/^#kode=(.+)$/);
      if (m) history.replaceState(null, '', window.location.pathname);
      try {
        const u = await cekAkun();
        if (u || !m) return setAkun(u);
        const g = await masukDengan(decodeURIComponent(m[1]).trim());
        if (g) { setAwal(g); setAkun(null); }
      } catch (e) { setAwal(PESAN[e.code] || e.message); setAkun(null); }
    })();
  }, []);
  if (akun === undefined) return <main><p className="kosong">Memuat…</p></main>;
  return akun ? <Penyedia key={akun.uid} akun={akun}><Isi /></Penyedia> : <PerluLink galat={awal} />;
}
