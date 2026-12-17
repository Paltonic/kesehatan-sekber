'use client';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signOut } from 'firebase/auth';
import { initializeFirestore, collection, doc, onSnapshot, setDoc, deleteDoc, getDocFromServer, getDocsFromServer, writeBatch } from 'firebase/firestore';

const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
/** Tanpa konfigurasi Firebase, aplikasi jalan di mode coba (data hanya di browser ini). */
export const modeCoba = !cfg.apiKey || !cfg.projectId;

let auth, fs;
if (!modeCoba) {
  const app = initializeApp(cfg);
  auth = getAuth(app);
  fs = initializeFirestore(app, { ignoreUndefinedProperties: true });
}

// ---------- mode coba ----------
const KUNCI = 'pos-kesehatan:';
const pendengar = {};
const baca = (k) => { try { return JSON.parse(localStorage.getItem(KUNCI + k) || '{}'); } catch { return {}; } };
const tulis = (k, isi) => { localStorage.setItem(KUNCI + k, JSON.stringify(isi)); (pendengar[k] || []).forEach((f) => f()); };
if (modeCoba && typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { const k = e.key?.replace(KUNCI, ''); (pendengar[k] || []).forEach((f) => f()); });
}

// ---------- API yang dipakai halaman ----------
/** Perangkat ini bila sudah memasukkan kode tim, atau null bila belum. */
export async function cekAkun() {
  if (modeCoba) return { uid: 'coba' };
  await auth.authStateReady();
  const u = auth.currentUser;
  if (!u) return null;
  return (await getDocFromServer(doc(fs, 'tim', u.uid))).exists() ? u : null;
}
/** Daftarkan perangkat dengan kode tim. Kode diperiksa oleh firestore.rules, bukan di browser. */
export async function masuk(kode) {
  const u = auth.currentUser || (await signInAnonymously(auth)).user;
  await setDoc(doc(fs, 'tim', u.uid), { kode });
  return u;
}
export async function keluar() {
  if (modeCoba) return;
  try { await deleteDoc(doc(fs, 'tim', auth.currentUser.uid)); } catch {}
  await signOut(auth);
  window.location.reload();
}
export const idBaru = () => (modeCoba ? Math.random().toString(36).slice(2, 12) : doc(collection(fs, 'x')).id);

export function pantau(koleksi, cb, gagal) {
  if (!modeCoba) return onSnapshot(collection(fs, koleksi), (s) => cb(s.docs.map((x) => ({ ...x.data(), id: x.id }))), gagal);
  const kirim = () => cb(Object.entries(baca(koleksi)).map(([id, v]) => ({ ...v, id })));
  (pendengar[koleksi] ||= []).push(kirim);
  kirim();
  return () => { pendengar[koleksi] = pendengar[koleksi].filter((f) => f !== kirim); };
}

export async function simpan(koleksi, id, data) {
  if (!modeCoba) return setDoc(doc(fs, koleksi, id), data, { merge: true });
  const isi = baca(koleksi);
  isi[id] = { ...isi[id], ...JSON.parse(JSON.stringify(data)) };
  tulis(koleksi, isi);
}

export async function hapus(koleksi, id) {
  if (!modeCoba) return deleteDoc(doc(fs, koleksi, id));
  const isi = baca(koleksi); delete isi[id]; tulis(koleksi, isi);
}

/** Hapus semua dokumen yang lolos saringan. Dibaca langsung dari server supaya tidak ada yang tertinggal. */
export async function hapusMassal(koleksi, saring = () => true) {
  if (modeCoba) {
    const semua = Object.entries(baca(koleksi));
    const sisa = semua.filter(([id, v]) => !saring({ ...v, id }));
    tulis(koleksi, Object.fromEntries(sisa));
    return semua.length - sisa.length;
  }
  const target = (await getDocsFromServer(collection(fs, koleksi))).docs.filter((x) => saring({ ...x.data(), id: x.id }));
  for (let i = 0; i < target.length; i += 400) {
    const b = writeBatch(fs);
    target.slice(i, i + 400).forEach((x) => b.delete(x.ref));
    await b.commit();
  }
  return target.length;
}
