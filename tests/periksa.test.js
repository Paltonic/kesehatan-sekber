import test from 'node:test';
import assert from 'node:assert/strict';
import { periksa, bahaya, kondisiPasien, isiAlergi, cocok, csv, dariInput, tgl, jam, keInput, JAM } from '../lib/periksa.js';
import { OBAT } from '../lib/data-obat.js';
import { DIAGNOSA, GRUP, KONDISI } from '../lib/data-lain.js';

const ob = (id) => OBAT.find((x) => x.id === id);
const T = dariInput('2026-12-25T12:00');
const pas = (j = {}, x = {}) => ({ id: 'a', jawaban: { umur: '18', alergi: 'Tidak ada', ...j }, ...x });
const minum = (id, jamLalu, p = 'a') => ({ pasienId: p, obatId: id, obatNama: ob(id).nama, waktu: T - jamLalu * JAM });
const cek = (id, p, c = [], n = 1) => periksa(ob(id), p, c, OBAT, T, n);

test('data lengkap: 77 barang, semua rujukan id sah, antibiotik tidak pernah disarankan', () => {
  assert.equal(OBAT.length, 77);
  assert.equal(new Set(OBAT.map((o) => o.id)).size, 77);
  OBAT.forEach((o, i) => { assert.equal(o.no, i + 1); o.grup.forEach((g) => assert.ok(GRUP[g], g)); [...o.hindari, ...o.waspada].forEach((k) => assert.ok(KONDISI[k], k));
    if (o.golongan !== 'alat') for (const k of ['khasiat', 'aturan', 'makan', 'efek']) assert.ok(o[k], `${o.nama} ${k}`); });
  for (const d of DIAGNOSA) for (const id of d.obat) { assert.ok(ob(id), id); assert.ok(!ob(id).grup.includes('antibiotik')); }
});
test('kasus biasa aman', () => assert.equal(cek('panadol-biru', pas()).status, 'aman'));
test('merek lain dengan paracetamol dianggap dosis ganda', () => {
  const h = cek('panadol-biru', pas(), [minum('paratusin', 3)]);
  assert.equal(h.status, 'stop'); assert.equal(jam(h.bolehLagi), '15.00');
  assert.equal(cek('panadol-biru', pas(), [minum('paratusin', 6)]).status, 'aman');
  assert.equal(cek('panadol-biru', pas(), [minum('paratusin', 1, 'orang-lain')]).status, 'aman');
});
test('batas kali per 24 jam', () => {
  const c = [minum('sanmol', 5), minum('panadol-biru', 10), minum('bodrex', 16), minum('sanmol', 20)];
  const h = cek('panadol-biru', pas(), c); assert.equal(h.status, 'stop'); assert.equal(jam(h.bolehLagi), '16.00');
});
test('alergi, umur, kondisi, hamil, obat keras', () => {
  assert.equal(cek('sanmol', pas({ alergi: 'alergi Parasetamol' })).status, 'stop');
  assert.equal(cek('cefixime', pas({ alergi: 'Amoxicillin' })).alasan.some((a) => a.startsWith('Alergi')), true);
  assert.equal(cek('sanmol', pas({ alergi: 'udang' })).status, 'hati');
  assert.equal(cek('sanmol', pas({ umur: '10' })).status, 'stop');
  assert.equal(cek('sanmol', pas({ umur: '' })).status, 'stop');
  assert.ok(cek('ibuprofen', pas({ riwayat: 'Ada riwayat maag' })).alasan.includes('Hindari pada Maag / GERD'));
  assert.equal(cek('panadol-hijau', pas({}, { kondisi: ['hipertensi'] })).status, 'stop');
  assert.equal(cek('ctm', pas({}, { kondisi: ['hamil'] })).status, 'stop');
  assert.equal(cek('sanmol', pas({}, { kondisi: ['hamil'] })).status, 'hati');
  assert.equal(cek('omeprazole', pas({ umur: '30' })).status, 'stop');
  assert.equal(cek('sanmol', pas(), [], 2).status, 'stop');
  assert.equal(cek('sanmol', pas({ rutin: 'tadi minum panadol' })).status, 'hati');
});
test('kedaluwarsa', () => assert.equal(periksa({ ...ob('sanmol'), exp: '2026-12-24' }, pas(), [], OBAT, T).status, 'stop'));
test('pembacaan jawaban', () => {
  for (const a of ['Tidak Ada', '-', 'tidak', 'gak ada', 'Tidak ada alergi']) assert.equal(isiAlergi(pas({ alergi: a })), '');
  assert.deepEqual(kondisiPasien(pas({ riwayat: 'GERD dan asma' })).sort(), ['asma', 'maag']);
  assert.deepEqual(bahaya(pas({ suhu: '39,2', nyeri: '8' })), ['Suhu 39.2°C', 'Skala sakit 8']);
  assert.ok(cocok(DIAGNOSA.find((d) => d.id === 'maag'), pas({ keluhan: 'Nyeri ulu hati dan mual' })));
});
test('waktu WIB dan CSV', () => {
  assert.equal(tgl(dariInput('2026-12-26T00:10')), '2026-12-26'); assert.equal(keInput(T), '2026-12-25T12:00');
  assert.ok(csv([['=1+1', 'a"b']]).includes(`"'=1+1","a""b"`));
});
