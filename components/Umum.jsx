'use client';
import { useEffect, useRef } from 'react';
import { GOLONGAN, RUJUKAN } from '../lib/data-lain';

export const ke = (h) => { window.location.hash = h; };
export const Golongan = ({ g }) => <span className={`gol gol-${g}`}>{GOLONGAN[g] || g}</span>;

export function Dialog({ judul, tutup, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); tutup(); }} aria-label={judul}>
      <header className="dlg-kepala"><h2>{judul}</h2><button type="button" className="polos" onClick={tutup}>Tutup</button></header>
      {children}
    </dialog>
  );
}

export function Rujukan({ ringkas }) {
  const isi = ringkas ? RUJUKAN.slice(0, 3) : RUJUKAN;
  return (
    <ul className="daftar rujukan">
      {isi.map((x) => (
        <li key={x.nama}>
          <div><strong>{x.nama}</strong><small>{x.jarak} · {x.jam}</small>{!ringkas && <small>{x.alamat}</small>}</div>
          {x.telp ? <a className="tombol kecil" href={`tel:${x.telp.replace(/[^\d+]/g, '')}`}>{x.telp}</a>
            : <a className="tombol kecil garis" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${x.nama} Medan`)}`}>Peta</a>}
        </li>
      ))}
    </ul>
  );
}

export function Centang({ pilihan, nilai, ubah }) {
  return (
    <div className="chips">
      {pilihan.map(([k, label]) => {
        const on = nilai.includes(k);
        return <button type="button" key={k} aria-pressed={on} className={on ? 'chip on' : 'chip'} onClick={() => ubah(on ? nilai.filter((x) => x !== k) : [...nilai, k])}>{label}</button>;
      })}
    </div>
  );
}

export function unduh(nama, isi) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' }));
  a.download = nama; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
