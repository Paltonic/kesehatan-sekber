'use client';
import { useState } from 'react';
import { useData } from './Konteks';
import { unduh } from './Umum';
import { csv, jam, tgl, tglIndo } from '../lib/periksa';

const hitung = (daftar) => Object.entries(daftar.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);

export default function Rekap() {
  const { catatan, pasien, diagnosa, obat, setPesan } = useData();
  const [cari, setCari] = useState('');
  const hari = [...new Set(catatan.map((c) => tgl(c.waktu)))].sort();
  const baris = {};
  [...catatan].reverse().forEach((c) => {
    const k = `${c.pasienId}|${c.obatId}`;
    const b = (baris[k] ||= { id: c.pasienId, nama: c.pasienNama, obat: c.obatNama, hari: {}, total: 0, petugas: new Set() });
    (b.hari[tgl(c.waktu)] ||= []).push(jam(c.waktu)); b.total++; b.petugas.add(c.petugas);
  });
  const isi = Object.values(baris).filter((b) => `${b.nama} ${b.obat} ${[...b.petugas].join(' ')}`.toLowerCase().includes(cari.toLowerCase())).sort((a, b) => a.nama.localeCompare(b.nama));
  const namaDx = (id) => diagnosa.find((d) => d.id === id)?.nama;
  const kasus = hitung(pasien.flatMap((p) => [p.diagnosaId, ...(p.sebelumnya || []).map((s) => s.diagnosaId)]).filter(Boolean).map((i) => namaDx(i) || 'Lainnya'));
  const terpakai = Object.values(catatan.reduce((m, c) => { (m[c.obatId] ||= { nama: c.obatNama, unit: c.unit, n: 0 }).n += c.jumlah; return m; }, {})).sort((a, b) => b.n - a.n);

  const unduhCsv = () => unduh(`rekap-obat-${tgl(Date.now())}.csv`, csv([['Tanggal', 'Jam', 'Nama', 'Obat', 'Jumlah', 'Satuan', 'Petugas', 'Izin dokter/apoteker'], ...[...catatan].reverse().map((c) => [tgl(c.waktu), jam(c.waktu), c.pasienNama, c.obatNama, c.jumlah, c.unit, c.petugas, c.arahan])]));
  const salin = async () => {
    const t = ['LPJ Seksi Kesehatan Bina Widya 2026', `Jumlah pasien: ${pasien.length}`, `Obat diminum: ${catatan.length} kali`, '', 'Kasus terbanyak:', ...(kasus.length ? kasus.map(([k, n]) => `- ${k}: ${n}`) : ['- Belum ada']), '', 'Obat terpakai:', ...(terpakai.length ? terpakai.map((x) => `- ${x.nama}: ${x.n} ${x.unit}`) : ['- Belum ada']), '', `Obat disediakan: ${obat.filter((o) => o.golongan !== 'alat').length} jenis`].join('\n');
    try { await navigator.clipboard.writeText(t); setPesan('Ringkasan LPJ disalin'); } catch { setPesan('Browser menolak menyalin'); }
  };
  return (
    <div className="lajur">
      <h1>Rekap minum obat</h1>
      <div className="aksi"><button className="tombol kecil garis" disabled={!catatan.length} onClick={unduhCsv}>Unduh CSV</button><button className="tombol kecil garis" onClick={salin}>Salin ringkasan LPJ</button></div>
      {!catatan.length ? <p className="kosong">Belum ada catatan. Catat obat dari halaman pasien.</p> : <>
        <input type="search" aria-label="Cari rekap" placeholder="Cari nama, obat, atau petugas" value={cari} onChange={(e) => setCari(e.target.value)} />
        <div className="gulir" tabIndex={0} role="region" aria-label="Tabel rekap"><table><thead><tr><th>Nama</th><th>Obat</th>{hari.map((h) => <th key={h}>{tglIndo(h)}</th>)}<th>Total</th><th>Petugas</th></tr></thead>
          <tbody>{isi.map((b) => <tr key={b.id + b.obat}><td><a href={`#pasien/${b.id}`}>{b.nama}</a></td><td>{b.obat}</td>{hari.map((h) => <td key={h}>{b.hari[h] ? <><b>{b.hari[h].length} kali</b><small>{b.hari[h].join(', ')}</small></> : <span className="nihil">0</span>}</td>)}<td><b>{b.total}</b></td><td>{[...b.petugas].join(', ')}</td></tr>)}</tbody></table></div>
        <div className="dua lebar"><section className="kartu"><h2>Kasus terbanyak</h2>{!kasus.length && <p className="catat">Pilih diagnosa di halaman pasien.</p>}<ul className="daftar">{kasus.map(([k, n]) => <li key={k}><span>{k}</span><b>{n}</b></li>)}</ul></section>
          <section className="kartu"><h2>Obat terpakai</h2><ul className="daftar">{terpakai.map((x) => <li key={x.nama}><span>{x.nama}</span><b>{x.n} {x.unit}</b></li>)}</ul></section></div>
      </>}
    </div>
  );
}
