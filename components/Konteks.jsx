'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pantau } from '../lib/db';
import { OBAT } from '../lib/data-obat';
import { DIAGNOSA, PERTANYAAN } from '../lib/data-lain';

const K = createContext(null);
export const useData = () => useContext(K);

// Data bawaan + perubahan dari database. Dokumen {dihapus:true} menyembunyikan data bawaan.
const gabung = (bawaan, ubah) => {
  const m = new Map(bawaan.map((x) => [x.id, x]));
  ubah.forEach((x) => m.set(x.id, { ...m.get(x.id), ...x }));
  return [...m.values()].filter((x) => !x.dihapus);
};

export function Penyedia({ akun, children }) {
  const [db, setDb] = useState({});
  const [galat, setGalat] = useState('');
  const [pesan, setPesan] = useState('');
  const [petugas, setPetugasS] = useState('');
  const [kini, setKini] = useState(Date.now());

  useEffect(() => {
    try { setPetugasS(localStorage.getItem('petugas') || ''); } catch {}
    const lepas = ['pasien', 'catatan', 'obat', 'diagnosa', 'pertanyaan'].map((k) =>
      pantau(k, (isi) => setDb((s) => ({ ...s, [k]: isi })), (e) => setGalat(e.code || e.message)));
    const t = setInterval(() => setKini(Date.now()), 30000);
    return () => { lepas.forEach((f) => f()); clearInterval(t); };
  }, []);
  useEffect(() => { if (!pesan) return; const t = setTimeout(() => setPesan(''), 3500); return () => clearTimeout(t); }, [pesan]);

  const setPetugas = (v) => { setPetugasS(v); try { localStorage.setItem('petugas', v); } catch {} };
  // Jalankan penyimpanan, beri kabar berhasil atau gagal.
  const kerja = useCallback(async (f, sukses) => {
    try { const h = await f(); if (sukses) setPesan(typeof sukses === 'function' ? sukses(h) : sukses); return true; }
    catch (e) { setPesan(`Gagal: ${e.code === 'permission-denied' ? 'HP ini belum terdaftar, buka lagi link tim' : e.message}`); return false; }
  }, []);

  const nilai = useMemo(() => ({
    siap: ['pasien', 'catatan', 'obat', 'diagnosa', 'pertanyaan'].every((k) => db[k]),
    pasien: (db.pasien || []).filter((p) => p.jawaban).sort((a, b) => b.waktu - a.waktu),
    catatan: [...(db.catatan || [])].sort((a, b) => b.waktu - a.waktu),
    obat: gabung(OBAT, db.obat || []),
    diagnosa: gabung(DIAGNOSA, db.diagnosa || []),
    pertanyaan: gabung(PERTANYAAN, db.pertanyaan || []).sort((a, b) => a.urut - b.urut),
  }), [db]);

  return <K.Provider value={{ ...nilai, akun, galat, pesan, setPesan, petugas, setPetugas, kini, kerja }}>{children}</K.Provider>;
}
