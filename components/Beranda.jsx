'use client';
import { useData } from './Konteks';
import { Rujukan } from './Umum';
import Pasang from './Pasang';
import { bahaya, jam, periksa, tgl, tglIndo, JAM } from '../lib/periksa';

export default function Beranda() {
  const { pasien, catatan, obat, kini } = useData();
  const hari = tgl(kini);
  const minumHariIni = catatan.filter((c) => tgl(c.waktu) === hari);
  // Dosis terakhir tiap pasien dalam 24 jam
  const pantau = pasien.map((p) => {
    const c = catatan.find((x) => x.pasienId === p.id && kini - x.waktu < 24 * JAM);
    const o = c && obat.find((x) => x.id === c.obatId);
    return c && { p, c, lagi: o?.jeda ? periksa(o, p, catatan, obat, kini).bolehLagi : null, berjeda: !!o?.jeda };
  }).filter(Boolean);
  const gawat = pasien.filter((p) => bahaya(p).length);
  return (
    <div className="lajur">
      <div className="judul"><div><h1>Pos Kesehatan</h1><p className="sub">Bina Widya 2026, {tglIndo(hari)}</p></div><a className="tombol" href="#baru">Anamnesis baru</a></div>
      <p className="angka"><span><b>{pasien.length}</b> pasien</span><span><b>{minumHariIni.length}</b> kali minum obat hari ini</span><span><b>{gawat.length}</b> dengan tanda bahaya</span></p>
      <Pasang />
      {gawat.length > 0 && <section className="kartu bahaya"><h2>Perlu perhatian segera</h2><ul className="daftar">{gawat.map((p) => <li key={p.id}><a className="baris" href={`#pasien/${p.id}`}><div><strong>{p.jawaban.nama}</strong><small>{bahaya(p).join('; ')}</small></div></a></li>)}</ul></section>}
      <section className="kartu"><h2>Sedang minum obat</h2>
        {!pantau.length && <p className="catat">Belum ada yang minum obat dalam 24 jam terakhir.</p>}
        <ul className="daftar">{pantau.map(({ p, c, lagi, berjeda }) => <li key={p.id}><a className="baris" href={`#pasien/${p.id}`}>
          <div><strong>{p.jawaban.nama}</strong><small>{c.obatNama}, jam {jam(c.waktu)}</small></div>
          <small className={lagi > kini ? 'tunggu' : 'boleh'}>{!berjeda ? '' : lagi > kini ? `Boleh lagi ${tgl(lagi) === hari ? '' : tglIndo(tgl(lagi)) + ' '}${jam(lagi)}` : 'Jeda sudah lewat'}</small></a></li>)}</ul>
      </section>
      <section className="kartu"><h2>Rujukan terdekat</h2><Rujukan ringkas /><a href="#atur/rujukan">Lihat semua rumah sakit</a></section>
    </div>
  );
}
