'use client';
import { useState } from 'react';
import { useData } from './Konteks';
import { Dialog, Golongan, Rujukan, ke } from './Umum';
import { bahaya, cocok, dariInput, jam, keInput, periksa, ringkasan, teksLapor, tgl, tglIndo } from '../lib/periksa';
import { hapus, hapusMassal, idBaru, simpan } from '../lib/db';

export function DaftarPasien() {
  const { pasien, catatan } = useData();
  const [cari, setCari] = useState('');
  const isi = pasien.filter((p) => `${p.jawaban.nama} ${p.jawaban.keluhan} ${p.petugas} ${catatan.filter((c) => c.pasienId === p.id).map((c) => c.petugas).join(' ')}`.toLowerCase().includes(cari.toLowerCase()));
  return (
    <div className="lajur">
      <div className="judul"><h1>Pasien</h1><a className="tombol" href="#baru">Anamnesis baru</a></div>
      {pasien.length > 0 && <input type="search" aria-label="Cari pasien" placeholder="Cari nama, keluhan, atau petugas" value={cari} onChange={(e) => setCari(e.target.value)} />}
      {!isi.length && <p className="kosong">{pasien.length ? 'Tidak ada yang cocok.' : 'Belum ada pasien. Mulai dari anamnesis.'}</p>}
      <ul className="daftar">
        {isi.map((p) => {
          const n = catatan.filter((c) => c.pasienId === p.id).length;
          return <li key={p.id}><a className="baris" href={`#pasien/${p.id}`}>
            <div><strong>{p.jawaban.nama}</strong><small>{p.jawaban.keluhan}</small><small>Ditangani {p.petugas || '-'}</small></div>
            <div className="kanan">{bahaya(p).length > 0 && <span className="gol gol-keras">Tanda bahaya</span>}<small>{n ? `${n} kali minum obat` : 'Belum minum obat'}</small></div>
          </a></li>;
        })}
      </ul>
    </div>
  );
}

export function FormCatat({ pasien, obatAwal, tutup }) {
  const { obat, catatan, petugas, kerja } = useData();
  const [obatId, setObat] = useState(obatAwal?.id || '');
  const [jumlah, setJumlah] = useState('1');
  const [waktu, setWaktu] = useState(keInput(Date.now()));
  const [arahan, setArahan] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const pilih = obat.find((x) => x.id === obatId);
  const ts = dariInput(waktu);
  const n = parseFloat(jumlah.replace(',', '.'));
  const h = pilih && ts ? periksa(pilih, pasien, catatan, obat, ts, n || 1) : null;
  const depan = ts > Date.now() + 5 * 60e3;

  async function kirim(e) {
    e.preventDefault();
    setSibuk(true);
    const ok = await kerja(() => simpan('catatan', idBaru(), {
      pasienId: pasien.id, pasienNama: pasien.jawaban.nama, obatId: pilih.id, obatNama: pilih.nama, grup: pilih.grup || [], jeda: pilih.jeda || 0,
      jumlah: n, unit: pilih.unit || pilih.satuan, waktu: ts, petugas: petugas.trim(), arahan: arahan.trim(), peringatan: h.status === 'stop' ? h.alasan : [],
    }), `${pilih.nama} dicatat untuk ${pasien.jawaban.nama}`);
    setSibuk(false);
    if (ok) tutup();
  }
  return (
    <Dialog judul="Catat minum obat" tutup={tutup}>
      <form onSubmit={kirim} className="lajur">
        <p className="catat">Untuk <strong>{pasien.jawaban.nama}</strong>, {pasien.jawaban.umur} tahun</p>
        <div className="isian"><label htmlFor="c-obat">Obat</label>
          <select id="c-obat" required value={obatId} onChange={(e) => setObat(e.target.value)}>
            <option value="">Pilih obat</option>
            {obat.filter((x) => x.golongan !== 'alat').sort((a, b) => a.nama.localeCompare(b.nama)).map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}
          </select></div>
        {pilih && <p className="catat">{pilih.aturan} {pilih.makan}.</p>}
        <div className="dua">
          <div className="isian"><label htmlFor="c-jml">Jumlah {pilih?.unit && `(${pilih.unit})`}</label><input id="c-jml" inputMode="decimal" required pattern="[0-9]+([.,][0-9]+)?" value={jumlah} onChange={(e) => setJumlah(e.target.value)} /></div>
          <div className="isian"><label htmlFor="c-wkt">Waktu minum (WIB)</label><input id="c-wkt" type="datetime-local" required value={waktu} onChange={(e) => setWaktu(e.target.value)} /></div>
        </div>
        <p className="catat">Dicatat oleh <strong>{petugas}</strong></p>
        {h?.alasan.length > 0 && <div className={`periksa ${h.status}`} role="status"><strong>{h.status === 'stop' ? 'Jangan diberikan dulu' : 'Perhatikan'}</strong><ul>{h.alasan.map((a) => <li key={a}>{a}</li>)}</ul>{h.bolehLagi > ts && <p>Boleh lagi mulai {tglIndo(tgl(h.bolehLagi))} jam {jam(h.bolehLagi)}</p>}</div>}
        {h?.status === 'stop' && <div className="isian"><label htmlFor="c-arah">Nama dokter atau apoteker yang mengizinkan</label><input id="c-arah" required minLength={3} value={arahan} placeholder="Contoh: dr. Budi, Royal Klinik" onChange={(e) => setArahan(e.target.value)} /></div>}
        {depan && <p className="galat">Waktu minum tidak boleh di masa depan.</p>}
        <button className="tombol besar" disabled={sibuk || !pilih || !(n > 0) || !ts || depan}>{sibuk ? 'Menyimpan…' : 'Catat'}</button>
      </form>
    </Dialog>
  );
}

function KartuObat({ obat, hasil, beri }) {
  const [buka, setBuka] = useState(false);
  return (
    <li className={`saran ${hasil.status}`}>
      <div className="saran-kepala"><strong>{obat.nama}</strong><Golongan g={obat.golongan} /></div>
      <p>{obat.khasiat}</p>
      {hasil.alasan.length > 0 && <ul className="alasan">{hasil.alasan.map((a) => <li key={a}>{a}</li>)}</ul>}
      {hasil.bolehLagi && <p className="lagi">Boleh lagi {tglIndo(tgl(hasil.bolehLagi))} jam {jam(hasil.bolehLagi)}</p>}
      <dl className={buka || hasil.status !== 'stop' ? '' : 'sembunyi'}>
        <dt>Aturan pakai</dt><dd>{obat.aturan}</dd><dt>Makan</dt><dd>{obat.makan}</dd><dt>Efek samping</dt><dd>{obat.efek}</dd><dt>Stok awal</dt><dd>{obat.stok} {obat.satuan}</dd>
      </dl>
      <div className="aksi">
        <button type="button" className={hasil.status === 'stop' ? 'tombol kecil garis' : 'tombol kecil'} onClick={beri}>{hasil.status === 'stop' ? 'Catat dengan arahan dokter' : obat.oral ? 'Catat minum' : 'Catat pakai'}</button>
        {hasil.status === 'stop' && <button type="button" className="polos" onClick={() => setBuka(!buka)}>{buka ? 'Tutup detail' : 'Lihat detail'}</button>}
      </div>
    </li>
  );
}

export function DetailPasien({ id }) {
  const { pasien, catatan, obat, diagnosa, pertanyaan, kerja, setPesan, kini, petugas, setMintaNama } = useData();
  const [catat, setCatatS] = useState(null);
  const setCatat = (v) => (v && !petugas ? setMintaNama(true) : setCatatS(v));
  const p = pasien.find((x) => x.id === id);
  if (!p) return <p className="kosong">Data pasien tidak ditemukan atau sudah dihapus. <a href="#pasien">Kembali</a></p>;
  const riwayat = catatan.filter((c) => c.pasienId === id);
  const tanda = bahaya(p);
  const dx = diagnosa.find((d) => d.id === p.diagnosaId);
  const urut = { aman: 0, hati: 1, stop: 2 };
  const saran = (dx?.obat || []).map((o) => obat.find((x) => x.id === o)).filter(Boolean);
  const perlengkapan = saran.filter((o) => o.golongan === 'alat');
  const obatSaran = saran.filter((o) => o.golongan !== 'alat').map((o) => ({ o, h: periksa(o, p, catatan, obat, kini) })).sort((a, b) => urut[a.h.status] - urut[b.h.status]);
  const mirip = diagnosa.filter((d) => cocok(d, p));
  const perHari = Object.entries(Object.groupBy ? Object.groupBy(riwayat, (c) => tgl(c.waktu)) : riwayat.reduce((m, c) => ((m[tgl(c.waktu)] ||= []).push(c), m), {}));

  const r = ringkasan(p, pertanyaan, riwayat, dx?.nama);
  const teksWa = teksLapor(p, pertanyaan, riwayat, dx?.nama);
  const salin = async () => {
    try { await navigator.clipboard.writeText(teksWa); setPesan('Ringkasan disalin, tempel di WA'); } catch { setPesan('Browser menolak menyalin. Pakai tombol Kirim ke WA.'); }
  };
  const buang = async () => {
    if (!confirm(`Hapus ${p.jawaban.nama} dan ${riwayat.length} catatan obatnya? Tidak bisa dikembalikan.`)) return;
    if (await kerja(async () => { await hapusMassal('catatan', (c) => c.pasienId === id); await hapus('pasien', id); }, 'Data pasien dihapus')) ke('pasien');
  };

  return (
    <div className="lajur">
      <a href="#pasien" className="balik">Semua pasien</a>
      <div className="judul"><div><h1>{p.jawaban.nama}</h1><p className="sub">{[p.jawaban.umur && `${p.jawaban.umur} tahun`, p.jawaban.gender, p.jawaban.status].filter(Boolean).join(', ')}</p><p className="sub">Anamnesis oleh <b>{p.petugas || '-'}</b>, {tglIndo(tgl(p.waktu))} jam {jam(p.waktu)}</p></div>
        <button className="tombol" onClick={() => setCatat({})}>Catat minum obat</button></div>

      {tanda.length > 0 && <section className="kartu bahaya"><h2>Tanda bahaya: hubungi fasilitas kesehatan</h2><ul>{tanda.map((x) => <li key={x}>{x}</li>)}</ul><Rujukan ringkas /></section>}

      <section className="kartu dokter">
        <h2>Ringkasan pasien</h2>
        <div className="blok w-keluhan"><h3>Keluhan utama</h3><p className="keluhan">{r.keluhan}</p>{r.waktu.length > 0 && <p className="waktu">{r.waktu.map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}</p>}</div>
        <dl className="tanda">{r.tanda.map(([k, v, t]) => <div key={k} className={t}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="bloks">{[['gejala', 'Yang terlihat'], ['riwayat', 'Riwayat dan obat'], ['penanganan', 'Penanganan']].map(([g, judul]) => {
          const isi = r.baris.filter((x) => x[2] === g);
          return isi.length > 0 && <div key={g} className={`blok w-${g}`}><h3>{judul}</h3><dl className="poin">{isi.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>;
        })}</div>
        {p.sebelumnya?.length > 0 && <p className="catat">Keluhan sebelumnya: {p.sebelumnya.map((s) => `${s.keluhan} (${tglIndo(tgl(s.waktu))} ${jam(s.waktu)}${s.petugas ? `, oleh ${s.petugas}` : ''})`).join('; ')}</p>}
        <div className="aksi"><a className="tombol kecil" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(teksWa)}`}>Kirim ke WA</a><button className="tombol kecil garis" onClick={salin}>Salin teks</button><a className="tombol kecil garis" href={`#baru/${id}`}>Keluhan baru</a></div>
      </section>

      <section className="kartu">
        <h2>Rekomendasi obat</h2>
        <div className="isian"><label htmlFor="dx">Jenis diagnosa</label>
          <select id="dx" value={p.diagnosaId || ''} onChange={(e) => kerja(() => simpan('pasien', id, { diagnosaId: e.target.value }))}>
            <option value="">Pilih diagnosa</option>
            {mirip.length > 0 && <optgroup label="Mirip dengan keluhan">{mirip.map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}</optgroup>}
            <optgroup label={mirip.length ? 'Lainnya' : 'Semua'}>{diagnosa.filter((d) => !mirip.includes(d)).map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}</optgroup>
          </select></div>
        {dx && <>
          <p><strong>Tindakan:</strong> {dx.tindakan}</p>
          {dx.rujuk && <p className="rujuk"><strong>Bawa ke klinik bila:</strong> {dx.rujuk}</p>}
          {obatSaran.length > 0 && <p className="catat">Pilih satu dulu, tidak perlu semuanya.</p>}
          <ul className="sarans">{obatSaran.map(({ o, h }) => <KartuObat key={o.id} obat={o} hasil={h} beri={() => setCatat(o)} />)}</ul>
          {!obatSaran.length && <p className="catat">Diagnosa ini tidak perlu obat.</p>}
          {perlengkapan.length > 0 && <p><strong>Perlengkapan:</strong> {perlengkapan.map((o) => o.nama).join(', ')}</p>}
        </>}
      </section>

      <section className="kartu">
        <h2>Riwayat minum obat</h2>
        {!riwayat.length && <p className="catat">Belum ada obat yang dicatat.</p>}
        {perHari.map(([hari, isi]) => (
          <div key={hari}><h3>{tglIndo(hari)} <small>{isi.length} kali</small></h3>
            <ul className="daftar">{isi.map((c) => <li key={c.id}>
              <div><strong>{jam(c.waktu)} · {c.obatNama}</strong><small>{c.jumlah} {c.unit}, oleh {c.petugas}{c.arahan && `, izin ${c.arahan}`}</small></div>
              <button className="polos merah" aria-label={`Hapus catatan ${c.obatNama} jam ${jam(c.waktu)}`} onClick={() => confirm('Hapus catatan ini?') && kerja(() => hapus('catatan', c.id), 'Catatan dihapus')}>Hapus</button></li>)}</ul></div>))}
      </section>
      <button className="polos merah" onClick={buang}>Hapus data pasien ini</button>
      {catat && <FormCatat pasien={p} obatAwal={catat.id ? catat : null} tutup={() => setCatat(null)} />}
    </div>
  );
}
