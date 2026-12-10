# DEMO - Sistem Informasi Peternakan Ayam (Ayam Makmur Jaya)

Demo statis (HTML/CSS/JS, tanpa build/server), dibuat untuk bid Projects.co.id (Sistem Informasi Peternakan Ayam). Nama usaha dan semua data **fiktif**.

## Cara pakai
1. Buka `index.html` langsung di Chrome (dobel klik, atau drag ke tab browser).
2. Login pakai salah satu akun demo:
   - `admin` / `demo123` (Admin)
   - `superadmin` / `demo123` (Super Admin, tambahan: bisa buka menu Kelola User)
3. Menu di sidebar: Dashboard, Batch Ternak, Jadwal Pakan, Jadwal Imunisasi, Laporan, Kelola User (khusus Super Admin).
4. Data tersimpan di localStorage browser (per perangkat). Tambah/ubah/hapus batch akan langsung memperbarui umur, jadwal pakan dan jadwal imunisasi.

## Fitur
- Login dua peran (Admin, Super Admin), Super Admin saja yang bisa buka Kelola User.
- Dashboard: jumlah kandang/batch, total ekor, imunisasi jatuh tempo minggu ini, jadwal pakan hari ini.
- Batch Ternak: kandang, jenis (Broiler/Petelur), tanggal masuk, jumlah; umur (hari/minggu) dihitung otomatis dari tanggal masuk.
- Jadwal Pakan Harian: per batch (jenis pakan, jumlah kg, jam), tombol tandai sudah diberi.
- Jadwal Imunisasi: dihitung otomatis dari umur batch (ND, Gumboro, IB, dll), status Belum/Sudah, baris merah kalau terlambat.
- Laporan: rekap batch + imunisasi, tombol Cetak (rapi, sidebar dan tombol ikut hilang saat print) dan Export CSV.

## Sudah dicek
- Diuji otomatis dengan headless Chrome (puppeteer-core, CDP): login salah ditolak, login admin & superadmin berhasil, tambah batch baru langsung muncul dengan umur benar, jadwal imunisasi & pakan ter-generate, tandai pakan/imunisasi tersimpan, Export CSV & tombol Cetak ada, tab Kelola User tersembunyi untuk role Admin dan tampil untuk Super Admin.
- Screenshot desktop 1440x900 ada di folder ini (`screenshot-*.png`).
- Tanpa error console/JS selama pengujian.

## Belum / di luar cakupan demo
- Tidak ada server/backend sungguhan; versi produksi akan dibangun pakai Java Spring MVC + MySQL (atau Java Swing sesuai kebutuhan pemberi kerja), dengan login sungguhan dan database.
- Jadwal imunisasi di demo ini contoh umum (ND, Gumboro, IB, dst), bukan anjuran medis; versi produksi bisa dibuat bisa diatur sendiri oleh pengguna.
- Belum di-deploy; dijalankan lokal saja di repo ini (lihat README repo publish bila sudah dipublikasikan ke GitHub Pages).
