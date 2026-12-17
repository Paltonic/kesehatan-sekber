export const GOLONGAN = {
  bebas: 'Obat bebas', terbatas: 'Bebas terbatas', keras: 'Obat keras', herbal: 'Herbal', luar: 'Lainnya', alat: 'Alat',
};

export const KONDISI = {
  maag: 'Maag / GERD', asma: 'Asma', hipertensi: 'Hipertensi', jantung: 'Sakit jantung', ginjal: 'Gangguan ginjal',
  hati: 'Gangguan hati', perdarahan: 'Curiga DBD / mudah berdarah', diabetes: 'Diabetes', epilepsi: 'Epilepsi',
  glaukoma: 'Glaukoma', hamil: 'Hamil / menyusui',
};
// Kata di jawaban bebas yang dianggap menyebut kondisi tersebut.
export const KATA_KONDISI = {
  maag: ['maag', 'gerd', 'asam lambung', 'gastritis', 'tukak'], asma: ['asma', 'bengek'], hipertensi: ['hipertensi', 'darah tinggi'],
  jantung: ['jantung', 'aritmia'], ginjal: ['ginjal'], hati: ['liver', 'hepatitis', 'gangguan hati', 'sakit hati'],
  perdarahan: ['dbd', 'demam berdarah', 'hemofilia', 'trombosit'], diabetes: ['diabetes', 'kencing manis', 'gula darah'],
  epilepsi: ['epilepsi', 'ayan'], glaukoma: ['glaukoma', 'glaucoma'], hamil: ['hamil', 'menyusui'],
};

// Kelompok kandungan. Dua obat dengan kelompok sama dihitung sebagai dosis ganda.
export const GRUP = {
  paracetamol: { nama: 'paracetamol', kata: ['paracetamol', 'parasetamol', 'panadol', 'sanmol', 'bodrex', 'acetaminophen', 'tempra', 'feminax'], hindari: ['hati'], waspada: ['ginjal'] },
  nsaid: { nama: 'antinyeri NSAID', kata: ['ibuprofen', 'aspirin', 'asetosal', 'mefenamat', 'mefenamic', 'ponstan', 'diclofenac', 'diklofenak', 'cataflam', 'naproxen', 'ketorolac', 'nsaid', 'proris'], hindari: ['maag', 'asma', 'ginjal', 'jantung', 'perdarahan'], waspada: ['hipertensi', 'hati'] },
  'nsaid-oles': { nama: 'NSAID oles', kata: ['ibuprofen', 'aspirin', 'diclofenac', 'diklofenak', 'mefenamat', 'nsaid'], waspada: ['asma'] },
  salisilat: { nama: 'salisilat / mentol', kata: ['aspirin', 'asetosal', 'salisilat', 'salonpas', 'counterpain', 'koyo', 'balsem'] },
  antihistamin: { nama: 'antihistamin', kata: ['ctm', 'cetirizin', 'chlorphen', 'klorfeniramin', 'antihistamin', 'tremenza', 'lerzin', 'loratadin'], waspada: ['glaukoma', 'asma', 'epilepsi'] },
  dekongestan: { nama: 'dekongestan', kata: ['pseudoephedrine', 'pseudoefedrin', 'tremenza', 'phenylpropanolamine'], hindari: ['hipertensi', 'jantung', 'glaukoma'], waspada: ['diabetes'] },
  dekstro: { nama: 'dextromethorphan', kata: ['dextromethorphan', 'dekstrometorfan', 'dmp'], waspada: ['asma'] },
  ppi: { nama: 'penekan asam lambung', kata: ['omeprazol', 'lansoprazol', 'pantoprazol'] },
  antasida: { nama: 'antasida', kata: ['antasida', 'promag', 'mylanta', 'polysilane'], waspada: ['ginjal'] },
  antibiotik: { nama: 'antibiotik', kata: ['antibiotik'] },
  betalaktam: { nama: 'penisilin / sefalosporin', kata: ['amoxicillin', 'amoksisilin', 'amoxilin', 'penisilin', 'penicillin', 'cefixime', 'cefadroxil', 'sefalosporin', 'ampicillin'] },
  makrolida: { nama: 'makrolida', kata: ['erythromycin', 'eritromisin', 'azithromycin', 'azitromisin'] },
  sulfa: { nama: 'sulfa', kata: ['sulfa', 'cotrimoxazole', 'kotrimoksazol', 'bactrim'] },
  iodin: { nama: 'iodin', kata: ['iodin', 'iodine', 'betadine', 'povidone', 'yodium'] },
  heparin: { nama: 'heparin', kata: ['heparin'] },
  vitc: { nama: 'vitamin C', kata: ['vitamin c', 'vit c'] },
};

export const TANDA_BAHAYA = [
  'Sesak napas atau napas berbunyi', 'Nyeri dada', 'Pingsan, kejang, atau bingung', 'Bibir, wajah, atau lidah bengkak',
  'Lemah separuh badan atau bicara pelo', 'Sakit kepala mendadak sangat hebat', 'Demam dengan leher kaku',
  'Bintik merah, mimisan, atau gusi berdarah saat demam', 'Muntah darah, BAB hitam atau berdarah',
  'Nyeri perut hebat atau di kanan bawah', 'Tidak bisa minum, sangat lemas, jarang kencing', 'Luka dalam, patah tulang, atau darah tidak berhenti',
];

// tipe: teks | panjang | angka | pilihan. inti: dipakai mesin pengecekan, tidak bisa dihapus.
const t = (id, bagian, label, tipe, contoh, x = {}) => ({ id, bagian, label, tipe, contoh, ...x });
export const BAGIAN = ['Identitas', 'Keluhan', 'Tanda vital', 'Riwayat medis', 'Penanganan'];
export const PERTANYAAN = [
  t('nama', 'Identitas', 'Nama lengkap', 'teks', 'Contoh: Hana', { inti: true, wajib: true }),
  t('gender', 'Identitas', 'Jenis kelamin', 'pilihan', '', { opsi: ['Perempuan', 'Laki-laki'] }),
  t('umur', 'Identitas', 'Umur (tahun)', 'angka', 'Contoh: 18', { inti: true, wajib: true }),
  t('status', 'Identitas', 'Status', 'pilihan', '', { opsi: ['Peserta', 'Panitia'] }),
  t('keluhan', 'Keluhan', 'Apa yang paling dirasakan?', 'panjang', 'Contoh: Nyeri ulu hati dan mual', { inti: true, wajib: true }),
  t('sejak', 'Keluhan', 'Sejak kapan keluhan dirasakan?', 'teks', 'Contoh: 2 jam yang lalu, setelah makan siang'),
  t('memburuk', 'Keluhan', 'Kapan keluhan paling terasa atau memburuk?', 'teks', 'Contoh: Setelah makan, terkena matahari, atau kegiatan fisik'),
  t('nyeri', 'Keluhan', 'Skala sakit (1 ringan, 10 sangat parah)', 'angka', 'Contoh: 7', { inti: true }),
  t('gejala', 'Keluhan', 'Gejala lain', 'teks', 'Contoh: Pucat, muntah 1 kali'),
  t('suhu', 'Tanda vital', 'Suhu tubuh (°C)', 'angka', 'Contoh: 36.8', { inti: true }),
  t('umum', 'Tanda vital', 'Kondisi umum yang terlihat', 'teks', 'Contoh: Pucat, keringat dingin, lemas, panik'),
  t('alergi', 'Riwayat medis', 'Alergi obat atau makanan', 'teks', 'Contoh: Tidak ada, atau: alergi amoxicillin', { inti: true, wajib: true }),
  t('riwayat', 'Riwayat medis', 'Penyakit bawaan atau pernah mengalami hal serupa?', 'teks', 'Contoh: Maag, asma, vertigo, migrain', { inti: true }),
  t('rutin', 'Riwayat medis', 'Obat rutin atau obat pribadi yang sedang diminum', 'teks', 'Contoh: Promag, dibawa dari rumah', { inti: true }),
  t('cocok', 'Riwayat medis', 'Obat yang biasanya cocok', 'teks', 'Contoh: Kalau maag cocok minum Polysilane'),
  t('asupan', 'Penanganan', 'Makan atau minum terakhir', 'teks', 'Contoh: Makan siang jam 11.30 WIB'),
  t('penanganan', 'Penanganan', 'Penanganan yang sudah diberikan', 'panjang', 'Contoh: Minum air hangat, oles minyak kayu putih, baring miring ke kiri', { inti: true }),
].map((q, i) => ({ ...q, urut: i * 10 }));

const d = (id, nama, kunci, obat, tindakan, rujuk) => ({ id, nama, kunci, obat, tindakan, rujuk });
export const DIAGNOSA = [
  d('demam', 'Demam', ['demam', 'panas', 'meriang', 'menggigil'], ['panadol-biru', 'sanmol', 'paracetamol'], 'Istirahat, banyak minum, kompres hangat. Jangan beri ibuprofen atau diclofenac karena DBD belum bisa disingkirkan.', 'Suhu 39°C ke atas, demam lebih dari 2 hari, atau muncul bintik merah.'),
  d('sakit-kepala', 'Sakit kepala / migrain', ['pusing', 'sakit kepala', 'migrain', 'kepala'], ['panadol-biru', 'sanmol', 'paracetamol', 'panadol-merah', 'bodrex', 'freshcare', 'ibuprofen'], 'Istirahat di tempat tenang, minum air, pastikan sudah makan.', 'Sakit mendadak sangat hebat, disertai muntah, pandangan ganda, atau setelah terbentur.'),
  d('flu', 'Flu dan pilek', ['flu', 'pilek', 'hidung', 'bersin', 'ingus', 'tersumbat'], ['panadol-hijau', 'paratusin', 'calortusin', 'vitamin-c', 'tremenza', 'quantidex'], 'Pilih satu obat flu saja. Pakai masker, banyak minum air hangat.', 'Sesak napas atau demam tinggi.'),
  d('batuk', 'Batuk', ['batuk', 'dahak'], ['grantusif', 'degirol'], 'Air hangat, pakai masker, hindari gorengan dan es.', 'Sesak, batuk darah, atau nyeri dada.'),
  d('tenggorokan', 'Sakit tenggorokan', ['tenggorokan', 'telan', 'radang', 'serak'], ['degirol', 'panadol-biru'], 'Kumur air garam hangat, banyak minum.', 'Tidak bisa menelan air atau sulit membuka mulut.'),
  d('alergi', 'Alergi / biduran', ['alergi', 'biduran', 'gatal', 'ruam', 'bentol'], ['cetirizin', 'ctm', 'lerzin', 'caladine'], 'Cari dan jauhkan pemicunya. Awasi 1–2 jam.', 'Bibir atau wajah bengkak, sesak, suara serak: keadaan darurat.'),
  d('gigitan', 'Gatal kulit / gigitan serangga', ['gigit', 'serangga', 'nyamuk', 'gatal', 'sengat'], ['caladine', 'cetirizin', 'ctm', 'autan'], 'Cuci dengan sabun, kompres dingin, jangan digaruk.', 'Bengkak meluas atau sesak setelah disengat.'),
  d('maag', 'Maag / asam lambung', ['maag', 'ulu hati', 'lambung', 'perih', 'gerd'], ['promag', 'promag-saset', 'omeprazole', 'lansoprazole'], 'Makan porsi kecil, hindari pedas, kopi, dan asam. Jangan langsung berbaring setelah makan.', 'Nyeri menjalar ke dada atau lengan, muntah darah, BAB hitam.'),
  d('kembung', 'Kembung / masuk angin', ['kembung', 'masuk angin', 'begah', 'gas'], ['tolak-angin', 'disflatyl', 'promag', 'kayu-putih'], 'Minum air hangat, longgarkan pakaian.', 'Perut keras dan nyeri hebat.'),
  d('mual', 'Mual / muntah', ['mual', 'muntah', 'eneg', 'mabuk'], ['oralit', 'tolak-angin', 'freshcare', 'kayu-putih', 'domperidone'], 'Minum sedikit demi sedikit. Baringkan miring agar tidak tersedak.', 'Muntah terus lebih dari 6 jam, tidak bisa minum, atau muntah darah.'),
  d('diare', 'Diare', ['diare', 'mencret', 'bab', 'mules'], ['oralit', 'entrostop', 'diapet', 'menara5', 'lodia'], 'Oralit adalah yang utama. Tetap makan, cuci tangan. Lapor ke seksi konsumsi bila lebih dari satu orang.', 'BAB berdarah, demam tinggi, sangat lemas, atau jarang kencing.'),
  d('lemas', 'Lemas / kurang cairan', ['lemas', 'dehidrasi', 'capek', 'kepanasan', 'keringat'], ['oralit'], 'Baringkan di tempat sejuk, naikkan kaki, beri minum sedikit demi sedikit. Tanya kapan terakhir makan.', 'Pingsan, bingung, atau suhu sangat tinggi setelah kepanasan.'),
  d('pegal', 'Pegal / nyeri otot', ['pegal', 'otot', 'kram', 'punggung', 'pinggang'], ['salonpas', 'counterpain', 'hotin', 'salonpas-spray', 'balsem', 'hotin-dcl', 'panadol-biru', 'ibuprofen', 'diclofenac-na', 'diclofenac-k'], 'Istirahat dan peregangan ringan. Pilih satu obat oles saja.', 'Nyeri punggung disertai kebas atau kelemahan kaki.'),
  d('keseleo', 'Keseleo / memar', ['keseleo', 'terkilir', 'memar', 'jatuh', 'bengkak'], ['panadol-biru', 'thrombophob'], 'Istirahatkan, kompres dingin 15–20 menit, balut, tinggikan. Jangan dipijat atau diberi balsem panas di 48 jam pertama.', 'Tidak bisa menapak, bentuk berubah, atau sangat bengkak.'),
  d('haid', 'Nyeri haid', ['haid', 'mens', 'datang bulan'], ['feminax', 'panadol-biru', 'ibuprofen'], 'Kompres hangat di perut bawah, istirahat.', 'Nyeri sangat hebat, perdarahan sangat banyak, atau mungkin hamil.'),
  d('gigi', 'Sakit gigi', ['gigi', 'gusi'], ['panadol-biru', 'sanmol', 'paracetamol', 'ibuprofen'], 'Kumur air garam hangat.', 'Pipi bengkak disertai demam.'),
  d('luka', 'Luka lecet / sayat ringan', ['luka', 'lecet', 'berdarah', 'sayat', 'gores'], ['nacl', 'betadine', 'hansaplast-antiseptik', 'hansaplast', 'kasa-steril', 'hypafix'], 'Cuci tangan, bilas luka dengan air mengalir, oles antiseptik tipis, tutup.', 'Luka dalam, kotor, digigit hewan, atau darah tidak berhenti setelah ditekan 10 menit.'),
  d('bakar', 'Luka bakar ringan', ['bakar', 'air panas', 'knalpot', 'melepuh'], ['kasa-steril', 'panadol-biru', 'sulfadiazine'], 'Aliri air biasa 20 menit. Jangan diberi odol, mentega, atau es. Jangan pecahkan lepuh.', 'Lebih luas dari telapak tangan, atau mengenai wajah, tangan, atau kelamin.'),
  d('mata', 'Mata merah / kering', ['mata'], ['cenfresh', 'insto'], 'Jangan dikucek. Bilas dengan air bersih bila kemasukan debu. Lepas lensa kontak.', 'Pandangan kabur, nyeri hebat, silau, atau terkena bahan kimia.'),
  d('jamur', 'Jamur kulit', ['jamur', 'panu', 'kurap', 'kutu air'], ['ketoconazole'], 'Jaga kulit tetap kering, jangan berbagi handuk.', 'Meluas atau bernanah.'),
  d('kulit-kering', 'Kulit kering / pecah-pecah', ['kulit kering', 'pecah'], ['carmed'], 'Oles setelah mandi.', 'Bernanah atau nyeri.'),
  d('panik', 'Panik / napas cepat', ['panik', 'histeris', 'cemas', 'kesemutan'], [], 'Tidak perlu obat. Bawa ke tempat tenang, temani, ajak napas pelan: tarik 4 hitungan, hembus 6 hitungan.', 'Nyeri dada, pingsan, atau tidak membaik dalam 20 menit.'),
];

const r = (nama, alamat, telp, jam, jarak) => ({ nama, alamat, telp, jam, jarak });
export const RUJUKAN = [
  r('Royal Klinik', 'Jl. Jeruk, Komplek Cemara Asri', '0811 6161 7181', 'Weekdays 08.00–21.00, Minggu/tanggal merah 08.00–17.00', '700 m'),
  r('RS Mahawira Prima Indonesia', 'Jl. Cemara No. 16, Sampali, Percut Sei Tuan', '0822 7727 8882', '24 jam', '1,4 km'),
  r('Martha Friska Hospital', 'Jl. Yos Sudarso KM 6 No. 91', '(061) 6610910', '24 jam', '5 km'),
  r('RS Pringadi', 'Jl. Prof. H. M. Yamin No. 47', '', '24 jam', '7,3 km'),
  r('Deli General Hospital', 'Jl. Merbabu No. 18', '', '24 jam', '8,4 km'),
  r('Siloam Hospitals Dhirga Surya', 'Jl. Imam Bonjol No. 6', '', '24 jam', '8,8 km'),
  r('Methodist Hospital', 'Jl. M.H. Thamrin No. 105', '', '24 jam', '8,9 km'),
  r('Murni Teguh Memorial Hospital', 'Jl. Jawa No. 2', '', '24 jam', '9,1 km'),
  r('RS Materna Medan', 'Jl. Teuku Umar No. 9-11', '', '24 jam', '9,4 km'),
  r('Columbia Asia Hospital Medan', 'Jl. Listrik No. 2A', '', '24 jam', '9,6 km'),
  r('RS Islam Malahayati', 'Jl. Pangeran Diponegoro No. 2-4', '', '24 jam', '10 km'),
  r('RS Royal Prima', 'Jl. Ayahanda No. 68A', '', '24 jam', '10 km'),
  r('Santa Elisabeth Hospital', 'Jl. H. Misbah No. 7', '', '24 jam', '11 km'),
  r('RSU Mitra Medika Premiere', 'Jl. S. Parman No. 234a', '', '24 jam', '11 km'),
  r('RS Regina Maris', 'Jl. Brigjend Katamso No. 403-405', '', '24 jam', '11 km'),
];
