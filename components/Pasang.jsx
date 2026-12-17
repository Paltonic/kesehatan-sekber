'use client';
import { useEffect, useState } from 'react';

// Ditangkap di tingkat modul supaya tidak terlewat sebelum halaman siap.
let tawaran = null;
const dengar = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; dengar.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { tawaran = null; dengar.forEach((f) => f(true)); });
}

export default function Pasang() {
  const [, segar] = useState(0);
  const [terpasang, setTerpasang] = useState(true);
  useEffect(() => {
    setTerpasang(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
    const f = (ya) => { if (ya === true) setTerpasang(true); segar((x) => x + 1); };
    dengar.add(f); return () => dengar.delete(f);
  }, []);
  if (terpasang) return null;
  const ios = /iphone|ipad/i.test(navigator.userAgent);
  const pasang = async () => { const t = tawaran; tawaran = null; await t.prompt(); await t.userChoice; segar((x) => x + 1); };
  return (
    <section className="kartu pasang">
      <div><h2>Pasang di HP</h2><p className="catat">{tawaran ? 'Muncul seperti aplikasi biasa di layar utama.' : ios ? 'Di Safari, ketuk Bagikan, lalu Tambah ke Layar Utama.' : 'Di Chrome, ketuk menu ⋮, lalu Instal aplikasi atau Tambahkan ke layar utama.'}</p></div>
      {tawaran && <button className="tombol" onClick={pasang}>Pasang aplikasi</button>}
    </section>
  );
}
