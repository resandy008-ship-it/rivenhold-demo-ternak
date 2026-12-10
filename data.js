/* Data demo, Peternakan Ayam Makmur Jaya (DEMO, nama usaha fiktif). */
const JENIS_TERNAK = ["Broiler", "Petelur"];
const JENIS_PAKAN = ["Starter (BR1)", "Grower (BR2)", "Finisher", "Layer (Petelur)"];

/* Jadwal imunisasi standar, umurHari = usia batch saat vaksin jatuh tempo. Contoh umum, bukan anjuran medis. */
const VAKSIN_SCHEDULE = [
  { nama: "ND + IB (tetes mata)", umurHari: 4 },
  { nama: "Gumboro (tetes mulut)", umurHari: 10 },
  { nama: "ND Lasota (minum/suntik)", umurHari: 18 },
  { nama: "Gumboro ulang", umurHari: 21 },
  { nama: "AI / Flu Burung (suntik)", umurHari: 28 },
];

function tglGeser(hari) {
  const d = new Date();
  d.setDate(d.getDate() + hari);
  return d.toISOString().slice(0, 10);
}
function hariIni() { return new Date().toISOString().slice(0, 10); }
function selisihHari(dariTgl, keTgl) {
  return Math.round((new Date(keTgl) - new Date(dariTgl)) / 86400000);
}
function umurBatch(batch) {
  const hari = selisihHari(batch.tanggalMasuk, hariIni());
  const minggu = Math.floor(hari / 7);
  return { hari, label: hari < 7 ? `${hari} hari` : `${minggu} minggu ${hari % 7} hari` };
}
function fmtTgl(iso) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

const BATCH_DEFAULT = [
  { id: 1, kandang: "Kandang A1", jenis: "Broiler", tanggalMasuk: tglGeser(-25), jumlah: 500 },
  { id: 2, kandang: "Kandang A2", jenis: "Broiler", tanggalMasuk: tglGeser(-10), jumlah: 480 },
  { id: 3, kandang: "Kandang B1", jenis: "Petelur", tanggalMasuk: tglGeser(-45), jumlah: 300 },
  { id: 4, kandang: "Kandang B2", jenis: "Broiler", tanggalMasuk: tglGeser(-3), jumlah: 520 },
];

/* Template pakan harian per batch: dipakai untuk membangkitkan jadwal hari ini. */
const PAKAN_TEMPLATE = {
  1: [{ jam: "07:00", jenisPakan: "Finisher", jumlahKg: 45 }, { jam: "13:00", jenisPakan: "Finisher", jumlahKg: 45 }, { jam: "17:00", jenisPakan: "Finisher", jumlahKg: 40 }],
  2: [{ jam: "07:00", jenisPakan: "Grower (BR2)", jumlahKg: 28 }, { jam: "13:00", jenisPakan: "Grower (BR2)", jumlahKg: 28 }, { jam: "17:00", jenisPakan: "Grower (BR2)", jumlahKg: 24 }],
  3: [{ jam: "06:30", jenisPakan: "Layer (Petelur)", jumlahKg: 30 }, { jam: "15:00", jenisPakan: "Layer (Petelur)", jumlahKg: 30 }],
  4: [{ jam: "07:00", jenisPakan: "Starter (BR1)", jumlahKg: 15 }, { jam: "13:00", jenisPakan: "Starter (BR1)", jumlahKg: 15 }, { jam: "17:00", jenisPakan: "Starter (BR1)", jumlahKg: 12 }],
};

const USER_DEFAULT = [
  { id: 1, nama: "Admin Kandang", username: "admin", role: "Admin" },
  { id: 2, nama: "Super Admin", username: "superadmin", role: "Super Admin" },
];

function muat(key, def) {
  const s = localStorage.getItem(key);
  if (s) { try { return JSON.parse(s); } catch (e) { /* data rusak, pakai default */ } }
  return JSON.parse(JSON.stringify(def));
}
function simpan(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function muatBatch() { return muat("svt_batch", BATCH_DEFAULT); }
function simpanBatch(list) { simpan("svt_batch", list); }
function muatPakanLog() { return muat("svt_pakan_log", {}); }
function simpanPakanLog(log) { simpan("svt_pakan_log", log); }
function muatImunLog() { return muat("svt_imun_log", imunLogDefault()); }
function simpanImunLog(log) { simpan("svt_imun_log", log); }
function muatUser() { return muat("svt_user", USER_DEFAULT); }
function simpanUser(list) { simpan("svt_user", list); }

/* Seed imunLog: vaksin yang sudah lewat jatuh temponya ditandai Sudah (kecuali 1, biar demo tetap
   nunjukkan ada yang Terlambat), biar grafik nggak merah semua tiap dibuka. Dihitung relatif ke hari ini. */
function imunLogDefault() {
  const lewat = jadwalImunisasi(BATCH_DEFAULT, {}).filter(r => r.tanggal < hariIni());
  const log = {};
  lewat.slice(0, -1).forEach(r => { log[r.key] = r.tanggal; });
  return log;
}

/* Jadwal imunisasi tiap batch, dihitung dari tanggalMasuk + umurHari. */
function jadwalImunisasi(batchList, imunLog) {
  const out = [];
  batchList.forEach(b => {
    VAKSIN_SCHEDULE.forEach(v => {
      const tgl = tglGeser(selisihHari(hariIni(), b.tanggalMasuk) + v.umurHari);
      const key = `${b.id}_${v.nama}`;
      const sudah = !!imunLog[key];
      const terlambat = !sudah && tgl < hariIni();
      out.push({ key, batchId: b.id, kandang: b.kandang, vaksin: v.nama, tanggal: tgl, sudah, terlambat });
    });
  });
  return out.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}
