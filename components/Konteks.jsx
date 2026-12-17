'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { modeCoba, pantau } from '../lib/db';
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

export function Penyedia({ children }) {
  const [db, setDb] = useState({});
  const [galat, setGalat] = useState('');
  const [pesan, setPesan] = useState('');
  const [petugas, setPetugasS] = useState(() => { try { return localStorage.getItem('petugas') || ''; } catch { return ''; } });
  const [mintaNama, setMintaNama] = useState(false);
  const [online, setOnline] = useState(true);
  const [kini, setKini] = useState(Date.now());

  useEffect(() => {
    const lepas = ['pasien', 'catatan', 'obat', 'diagnosa', 'pertanyaan'].map((k) =>
      pantau(k, (isi) => setDb((s) => ({ ...s, [k]: isi })), (e) => setGalat(e.code || e.message)));
    const t = setInterval(() => setKini(Date.now()), 30000);
    const sinyal = () => setOnline(navigator.onLine);
    sinyal(); window.addEventListener('online', sinyal); window.addEventListener('offline', sinyal);
    return () => { window.removeEventListener('online', sinyal); window.removeEventListener('offline', sinyal); lepas.forEach((f) => f()); clearInterval(t); };
  }, []);
  useEffect(() => { if (!pesan) return; const t = setTimeout(() => setPesan(''), 3500); return () => clearTimeout(t); }, [pesan]);

  const setPetugas = (v) => { setPetugasS(v); try { localStorage.setItem('petugas', v); } catch {} };
  // Semua perubahan data lewat sini: wajib ada nama pengisi dan internet, lalu beri kabar berhasil atau gagal.
  const kerja = useCallback(async (f, sukses) => {
    if (!petugas) { setMintaNama(true); return false; }
    if (!modeCoba && !navigator.onLine) { setPesan('Tidak ada internet, data belum tersimpan. Coba lagi nanti.'); return false; }
    try { const h = await f(); if (sukses) setPesan(typeof sukses === 'function' ? sukses(h) : sukses); return true; }
    catch (e) { setPesan(`Gagal: ${e.code === 'permission-denied' ? 'Firestore Rules belum diperbarui' : e.message}`); return false; }
  }, [petugas]);

  const nilai = useMemo(() => ({
    siap: ['pasien', 'catatan', 'obat', 'diagnosa', 'pertanyaan'].every((k) => db[k]),
    pasien: (db.pasien || []).filter((p) => p.jawaban).sort((a, b) => b.waktu - a.waktu),
    catatan: [...(db.catatan || [])].sort((a, b) => b.waktu - a.waktu),
    obat: gabung(OBAT, db.obat || []),
    diagnosa: gabung(DIAGNOSA, db.diagnosa || []),
    pertanyaan: gabung(PERTANYAAN, db.pertanyaan || []).sort((a, b) => a.urut - b.urut),
  }), [db]);

  return <K.Provider value={{ ...nilai, galat, pesan, setPesan, petugas, setPetugas, mintaNama, setMintaNama, online, kini, kerja }}>{children}</K.Provider>;
}
