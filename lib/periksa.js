import { GRUP, KONDISI, KATA_KONDISI } from './data-lain.js';

export const JAM = 3600e3;
const TZ = 'Asia/Jakarta';
export const tgl = (ts) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(ts); // 2026-12-25
export const jam = (ts) => new Intl.DateTimeFormat('id-ID', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(ts);
export const tglIndo = (s) => new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(s + 'T00:00:00Z'));
export const keInput = (ts) => `${tgl(ts)}T${jam(ts).replace('.', ':')}`;
export const dariInput = (s) => new Date(`${s}:00+07:00`).getTime();

const kecil = (s) => String(s || '').toLowerCase();
const ada = (teks, kata) => kata.some((k) => new RegExp(`(^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(teks));
const KOSONG = /^(|-+|tidak|tdk|no|nihil|gak|nggak|ga|n\/a|(tidak|tdk|gak|nggak|ga|belum) (ada|punya|pernah|tahu)( alergi)?|tidak ada alergi)\.?$/;
export const isiAlergi = (p) => { const a = kecil(p?.jawaban?.alergi).trim(); return KOSONG.test(a) ? '' : a; };

export function kondisiPasien(p) {
  const teks = kecil(p?.jawaban?.riwayat);
  const hasil = new Set(p?.kondisi || []);
  for (const [k, kata] of Object.entries(KATA_KONDISI)) if (ada(teks, kata)) hasil.add(k);
  return [...hasil];
}

export function bahaya(p) {
  const x = [...(p?.bahaya || [])];
  const suhu = parseFloat(String(p?.jawaban?.suhu || '').replace(',', '.'));
  const nyeri = parseFloat(p?.jawaban?.nyeri);
  if (suhu >= 39) x.push(`Suhu ${suhu}°C`);
  if (suhu && suhu < 35) x.push(`Suhu ${suhu}°C (terlalu rendah, ukur ulang)`);
  if (nyeri >= 8) x.push(`Skala sakit ${nyeri}`);
  return x;
}

/** Periksa satu obat untuk satu pasien. status: aman | hati | stop */
export function periksa(obat, pasien, catatan, semuaObat, waktu = Date.now(), jumlah = 1) {
  const stop = [], hati = [];
  let bolehLagi = null;
  const umur = parseFloat(pasien?.jawaban?.umur);
  const grup = obat.grup || [];
  const punya = kondisiPasien(pasien);
  const alergi = isiAlergi(pasien);

  if (obat.golongan === 'keras') stop.push('Obat keras, perlu arahan dokter');
  if (obat.tersedia === false) stop.push('Stok habis');
  if (obat.exp && obat.exp < tgl(waktu)) stop.push('Sudah kedaluwarsa');
  if (!(umur >= 0)) stop.push('Umur belum diisi');
  else if (umur < (obat.usiaMin || 0)) stop.push(`Aturan ini untuk umur ${obat.usiaMin} tahun ke atas`);

  if (alergi) {
    const namaObat = kecil(obat.nama).split(/[^a-z]+/).filter((w) => w.length > 4);
    const kena = grup.filter((g) => ada(alergi, GRUP[g]?.kata || []));
    if (kena.length) stop.push(`Alergi tercatat: mengandung ${kena.map((g) => GRUP[g].nama).join(', ')}`);
    else if (ada(alergi, namaObat.length ? namaObat : ['\u0000'])) stop.push('Nama obat ini ada di catatan alergi');
    else if (obat.golongan !== 'alat') hati.push(`Alergi tercatat "${pasien.jawaban.alergi}", cocokkan dengan kandungan di kemasan`);
  }

  const hindari = new Set([...(obat.hindari || []), ...grup.flatMap((g) => GRUP[g]?.hindari || [])]);
  const waspada = new Set([...(obat.waspada || []), ...grup.flatMap((g) => GRUP[g]?.waspada || [])]);
  for (const k of punya) {
    if (k === 'hamil') {
      if (obat.oral && !obat.hamilAman) stop.push('Hamil atau menyusui, tanyakan dokter');
      else if (obat.golongan !== 'alat') hati.push('Hamil atau menyusui, pastikan ke dokter atau apoteker');
    } else if (hindari.has(k)) stop.push(`Hindari pada ${KONDISI[k]}`);
    else if (waspada.has(k)) hati.push(`Hati-hati pada ${KONDISI[k]}`);
  }

  // Obat di luar catatan aplikasi (dibawa dari rumah / sudah diberi orang lain)
  const luar = kecil(`${pasien?.jawaban?.rutin || ''} ${pasien?.jawaban?.penanganan || ''}`);
  for (const g of grup) if (ada(luar, GRUP[g]?.kata || [])) hati.push(`Mungkin sudah minum ${GRUP[g].nama} sendiri, tanyakan jam terakhirnya`);

  if (obat.maxSekali && jumlah > obat.maxSekali) stop.push(`Maksimal ${obat.maxSekali} ${obat.unit || ''} sekali minum`.trim());

  // Jeda dan jumlah dalam 24 jam, termasuk merek lain dengan kandungan sama
  const peta = Object.fromEntries(semuaObat.map((x) => [x.id, x]));
  let kali = 0, tertua = Infinity;
  for (const c of catatan) {
    if (c.pasienId !== pasien.id) continue;
    const lama = peta[c.obatId] || { id: c.obatId, grup: c.grup || [], jeda: c.jeda };
    const sama = c.obatId === obat.id;
    const bersama = grup.filter((g) => (lama.grup || []).includes(g));
    if (!sama && !bersama.length) continue;
    const selisih = Math.abs(waktu - c.waktu);
    if (selisih < 24 * JAM) { kali++; tertua = Math.min(tertua, c.waktu); }
    const perlu = Math.max(obat.jeda || 0, lama.jeda || 0) * JAM;
    if (selisih < perlu) {
      const kapan = c.waktu + perlu;
      bolehLagi = Math.max(bolehLagi || 0, kapan);
      stop.push(sama ? `Baru diminum jam ${jam(c.waktu)}` : `Sudah minum ${c.obatNama} jam ${jam(c.waktu)} (sama-sama ${GRUP[bersama[0]].nama})`);
    }
  }
  if (obat.maxKali && kali >= obat.maxKali) {
    stop.push(`Sudah ${kali} kali dalam 24 jam (batas ${obat.maxKali})`);
    bolehLagi = Math.max(bolehLagi || 0, tertua + 24 * JAM);
  }
  if (obat.cekLabel) hati.push('Baca aturan pakai di kemasan dulu');
  return { status: stop.length ? 'stop' : hati.length ? 'hati' : 'aman', alasan: [...new Set([...stop, ...hati])], bolehLagi };
}

export const cocok = (dx, p) => ada(kecil(`${p?.jawaban?.keluhan} ${p?.jawaban?.gejala || ''}`), dx.kunci?.length ? dx.kunci : ['\u0000']);

export function teksLapor(p, pertanyaan, catatan) {
  const isi = pertanyaan.map((q, i) => `${i + 1}. ${q.label}: ${p.jawaban?.[q.id] || '-'}`);
  const b = bahaya(p), k = kondisiPasien(p).map((x) => KONDISI[x]);
  return [`*Lapor!*`, `Tanggal: ${tgl(p.waktu).split('-').reverse().join('/')}`, `Waktu: ${jam(p.waktu)} WIB`, '', ...isi,
    ...(k.length ? [`Kondisi khusus: ${k.join(', ')}`] : []), ...(b.length ? [`*Tanda bahaya: ${b.join('; ')}*`] : []),
    '', 'Obat yang sudah diberikan:', ...(catatan.length ? catatan.map((c) => `- ${c.obatNama}, ${c.jumlah} ${c.unit}, ${tgl(c.waktu).split('-').reverse().join('/')} ${jam(c.waktu)}`) : ['- Belum ada']),
    '', 'Mohon arahan dan rekomendasi obat yang aman untuk diberikan'].join('\n');
}

export function csv(baris) {
  const sel = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  return '\ufeff' + baris.map((b) => b.map(sel).join(',')).join('\r\n');
}
