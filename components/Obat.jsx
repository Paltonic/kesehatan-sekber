'use client';
import { useState } from 'react';
import { useData } from './Konteks';
import { Centang, Dialog, Golongan, KotakTeks } from './Umum';
import { GOLONGAN, GRUP, KONDISI } from '../lib/data-lain';
import { hapus, idBaru, simpan } from '../lib/db';
import { OBAT } from '../lib/data-obat';

function FormObat({ awal, tutup }) {
  const { kerja } = useData();
  const [f, setF] = useState({ nama: '', stok: '', satuan: 'tablet', golongan: 'bebas', khasiat: '', aturan: '', makan: '', efek: '', unit: 'tablet', usiaMin: 12, grup: [], hindari: [], tersedia: true, oral: true, exp: '', ...awal,
    jeda: awal?.jeda ?? '', maxKali: awal?.maxKali ?? '', maxSekali: awal?.maxSekali ?? '' });
  const u = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const teks = (k, label, contoh, wajib) => <div className="isian"><label htmlFor={`o-${k}`}>{label}</label><KotakTeks satu id={`o-${k}`} value={f[k] || ''} placeholder={contoh} required={wajib} onChange={u(k)} /></div>;
  const angka = (k, label) => <div className="isian"><label htmlFor={`o-${k}`}>{label}</label><input id={`o-${k}`} type="number" min="0" step="any" value={f[k]} onChange={u(k)} /></div>;
  const bawaan = awal && OBAT.some((o) => o.id === awal.id);
  const kirim = async (e) => {
    e.preventDefault();
    const n = (v) => (v === '' || v == null ? null : Number(v));
    const { id, ...d } = { ...f, usiaMin: n(f.usiaMin) || 0, jeda: n(f.jeda), maxKali: n(f.maxKali), maxSekali: n(f.maxSekali) };
    if (await kerja(() => simpan('obat', id || idBaru(), d), 'Obat tersimpan')) tutup();
  };
  const buang = async () => {
    if (!confirm(`Hapus ${f.nama} dari daftar?`)) return;
    if (await kerja(() => (bawaan ? simpan('obat', awal.id, { dihapus: true }) : hapus('obat', awal.id)), 'Obat dihapus')) tutup();
  };
  return (
    <Dialog judul={awal ? 'Ubah obat' : 'Tambah obat'} tutup={tutup}>
      <form className="lajur" onSubmit={kirim}>
        {teks('nama', 'Nama obat', 'Contoh: Panadol (biru)', true)}
        <div className="dua">{teks('stok', 'Stok', 'Contoh: 4')}{teks('satuan', 'Satuan stok', 'Contoh: papan')}</div>
        <div className="isian"><label htmlFor="o-gol">Golongan</label><select id="o-gol" value={f.golongan} onChange={u('golongan')}>{Object.entries(GOLONGAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        {teks('khasiat', 'Khasiat', 'Contoh: Menurunkan demam')}
        {teks('aturan', 'Aturan pakai', 'Contoh: 1 tablet, 3 kali sehari')}
        {teks('makan', 'Sebelum atau sesudah makan', 'Contoh: Sesudah makan')}
        {teks('efek', 'Efek samping', 'Contoh: Mengantuk')}
        <h3>Batas untuk pengecekan otomatis</h3>
        <div className="dua">{angka('usiaMin', 'Umur minimal')}{angka('jeda', 'Jeda minimal (jam)')}{angka('maxKali', 'Maksimal kali per 24 jam')}{angka('maxSekali', 'Maksimal sekali minum')}</div>
        <div className="dua">{teks('unit', 'Satuan minum', 'Contoh: tablet')}<div className="isian"><label htmlFor="o-exp">Kedaluwarsa</label><input id="o-exp" type="date" value={f.exp || ''} onChange={u('exp')} /></div></div>
        <div className="isian"><label>Kandungan</label><Centang pilihan={Object.entries(GRUP).map(([k, v]) => [k, v.nama])} nilai={f.grup} ubah={(v) => setF({ ...f, grup: v })} /></div>
        <div className="isian"><label>Jangan untuk</label><Centang pilihan={Object.entries(KONDISI)} nilai={f.hindari} ubah={(v) => setF({ ...f, hindari: v })} /></div>
        <label className="cek"><input type="checkbox" checked={f.oral} onChange={u('oral')} /> Obat yang diminum</label>
        <label className="cek"><input type="checkbox" checked={f.tersedia !== false} onChange={u('tersedia')} /> Masih tersedia</label>
        <button className="tombol besar">Simpan</button>
        {awal && <button type="button" className="polos merah" onClick={buang}>Hapus obat ini</button>}
      </form>
    </Dialog>
  );
}

export default function Obat() {
  const { obat, catatan } = useData();
  const [cari, setCari] = useState('');
  const [gol, setGol] = useState([]);
  const [form, setForm] = useState(null);
  const q = cari.toLowerCase();
  const isi = obat.filter((o) => (!gol.length || gol.includes(o.golongan)) && `${o.nama} ${o.khasiat}`.toLowerCase().includes(q));
  return (
    <div className="lajur">
      <div className="judul"><h1>Daftar obat</h1><button className="tombol" onClick={() => setForm({})}>Tambah obat</button></div>
      <input type="search" aria-label="Cari obat" placeholder="Cari nama atau khasiat, mis. batuk" value={cari} onChange={(e) => setCari(e.target.value)} />
      <Centang pilihan={Object.entries(GOLONGAN)} nilai={gol} ubah={setGol} />
      {!isi.length && <p className="kosong">Tidak ada obat yang cocok.</p>}
      <ul className="katalog">{isi.map((o) => {
        const pakai = catatan.filter((c) => c.obatId === o.id).reduce((a, c) => a + (c.jumlah || 0), 0);
        return <li key={o.id} className="kartu">
          <div className="saran-kepala"><strong>{o.nama}</strong><Golongan g={o.golongan} /></div>
          <p>{o.khasiat}</p>
          {o.golongan !== 'alat' && <dl><dt>Aturan pakai</dt><dd>{o.aturan}</dd><dt>Makan</dt><dd>{o.makan}</dd><dt>Efek samping</dt><dd>{o.efek}</dd></dl>}
          <p className="kaki"><span>Stok awal {o.stok} {o.satuan}{pakai > 0 && `, terpakai ${pakai} ${o.unit}`}</span>{o.beli && <span className="tunggu">Perlu dibeli</span>}{o.catatan && <span className="tunggu">{o.catatan}</span>}{o.cekLabel && <span className="tunggu">Cek kemasan</span>}{o.tersedia === false && <span className="galat">Habis</span>}
            <button className="polos" aria-label={`Ubah ${o.nama}`} onClick={() => setForm(o)}>Ubah</button></p>
        </li>; })}</ul>
      {form && <FormObat awal={form.id ? form : null} tutup={() => setForm(null)} />}
    </div>
  );
}
