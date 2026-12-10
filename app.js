function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

const AKUN = [
  { username: "admin", password: "demo123", role: "Admin" },
  { username: "superadmin", password: "demo123", role: "Super Admin" },
];

let batch = muatBatch();
let pakanLog = muatPakanLog();
let imunLog = muatImunLog();
let user = muatUser();

if (sessionStorage.getItem("svt_login")) tampilkanShell(JSON.parse(sessionStorage.getItem("svt_login")));

document.getElementById("form-login").addEventListener("submit", e => {
  e.preventDefault();
  const u = document.getElementById("user").value.trim();
  const p = document.getElementById("pass").value.trim();
  const akun = AKUN.find(a => a.username === u && a.password === p);
  if (akun) {
    sessionStorage.setItem("svt_login", JSON.stringify(akun));
    tampilkanShell(akun);
  } else {
    document.getElementById("login-err").classList.add("show");
  }
});
document.getElementById("btn-logout").addEventListener("click", () => {
  sessionStorage.removeItem("svt_login");
  location.reload();
});

function tampilkanShell(akun) {
  document.getElementById("login-wrap").hidden = true;
  document.getElementById("shell").hidden = false;
  document.getElementById("who").textContent = `${akun.username} (${akun.role})`;
  document.getElementById("nav-user").hidden = akun.role !== "Super Admin";
  renderSemua();
}

document.getElementById("nav").addEventListener("click", e => {
  const a = e.target.closest("a[data-target]");
  if (!a) return;
  document.querySelectorAll("#nav a").forEach(x => x.classList.remove("active"));
  a.classList.add("active");
  document.querySelectorAll("main.content > section").forEach(s => s.hidden = true);
  document.getElementById("sec-" + a.dataset.target).hidden = false;
});

/* ---- Batch ---- */
const selJenis = document.getElementById("b-jenis");
JENIS_TERNAK.forEach(j => selJenis.insertAdjacentHTML("beforeend", `<option value="${j}">${j}</option>`));

function renderBatch() {
  const tb = document.getElementById("tbody-batch");
  tb.innerHTML = batch.map(b => {
    const u = umurBatch(b);
    return `<tr>
      <td>${esc(b.kandang)}</td><td>${esc(b.jenis)}</td><td>${fmtTgl(b.tanggalMasuk)}</td>
      <td>${b.jumlah.toLocaleString("id-ID")}</td><td>${u.label}</td>
      <td class="row-actions no-print">
        <button data-edit="${b.id}">Ubah</button>
        <button data-hapus="${b.id}" class="danger">Hapus</button>
      </td></tr>`;
  }).join("");
  tb.querySelectorAll("[data-edit]").forEach(btn => btn.addEventListener("click", () => bukaModalBatch(Number(btn.dataset.edit))));
  tb.querySelectorAll("[data-hapus]").forEach(btn => btn.addEventListener("click", () => {
    if (confirm("Hapus batch ini?")) { batch = batch.filter(b => b.id !== Number(btn.dataset.hapus)); simpanBatch(batch); renderSemua(); }
  }));
}
function bukaModalBatch(id) {
  const b = id ? batch.find(x => x.id === id) : null;
  document.getElementById("modal-batch-title").textContent = b ? "Ubah Batch" : "Tambah Batch";
  document.getElementById("b-id").value = b ? b.id : "";
  document.getElementById("b-kandang").value = b ? b.kandang : "";
  selJenis.value = b ? b.jenis : JENIS_TERNAK[0];
  document.getElementById("b-jumlah").value = b ? b.jumlah : "";
  document.getElementById("b-tanggal").value = b ? b.tanggalMasuk : hariIni();
  document.getElementById("modal-batch-bg").classList.add("show");
}
document.getElementById("btn-tambah-batch").addEventListener("click", () => bukaModalBatch(null));
document.getElementById("btn-batal-batch").addEventListener("click", () => document.getElementById("modal-batch-bg").classList.remove("show"));
document.getElementById("form-batch").addEventListener("submit", e => {
  e.preventDefault();
  const idVal = document.getElementById("b-id").value;
  const data = {
    id: idVal ? Number(idVal) : Date.now(),
    kandang: document.getElementById("b-kandang").value.trim(),
    jenis: selJenis.value,
    jumlah: Number(document.getElementById("b-jumlah").value),
    tanggalMasuk: document.getElementById("b-tanggal").value,
  };
  batch = idVal ? batch.map(b => b.id === data.id ? data : b) : [...batch, data];
  simpanBatch(batch);
  document.getElementById("modal-batch-bg").classList.remove("show");
  renderSemua();
});

/* ---- Pakan ---- */
function jadwalPakanHariIni() {
  const out = [];
  batch.forEach(b => {
    (PAKAN_TEMPLATE[b.id] || []).forEach((p, i) => {
      const key = `${hariIni()}_${b.id}_${i}`;
      out.push({ key, batchId: b.id, kandang: b.kandang, ...p, sudah: !!pakanLog[key] });
    });
  });
  return out.sort((a, b) => a.jam.localeCompare(b.jam));
}
function renderPakan() {
  const list = jadwalPakanHariIni();
  const tb = document.getElementById("tbody-pakan");
  tb.innerHTML = list.map(p => `<tr>
    <td>${esc(p.kandang)}</td><td>${p.jam}</td><td>${esc(p.jenisPakan)}</td><td>${p.jumlahKg} kg</td>
    <td><span class="badge ${p.sudah ? "ok" : "warn"}">${p.sudah ? "Sudah diberi" : "Belum"}</span></td>
    <td class="no-print">${p.sudah ? "" : `<button data-tandai="${p.key}" class="btn sm">Tandai</button>`}</td>
  </tr>`).join("");
  tb.querySelectorAll("[data-tandai]").forEach(btn => btn.addEventListener("click", () => {
    pakanLog[btn.dataset.tandai] = true;
    simpanPakanLog(pakanLog);
    renderSemua();
  }));
  return list;
}

/* ---- Imunisasi ---- */
function renderImun() {
  const list = jadwalImunisasi(batch, imunLog);
  const render = (tbody, withAksi) => {
    tbody.innerHTML = list.map(r => `<tr class="${r.terlambat ? "row-bad" : ""}">
      <td>${esc(r.kandang)}</td><td>${esc(r.vaksin)}</td><td>${fmtTgl(r.tanggal)}</td>
      <td><span class="badge ${r.sudah ? "ok" : r.terlambat ? "bad" : "warn"}">${r.sudah ? "Sudah" : r.terlambat ? "Terlambat" : "Belum"}</span></td>
      ${withAksi ? `<td class="no-print">${r.sudah ? "" : `<button data-imun="${r.key}" class="btn sm">Tandai Sudah</button>`}</td>` : ""}
    </tr>`).join("");
  };
  render(document.getElementById("tbody-imun"), true);
  render(document.getElementById("tbody-lap-imun"), false);
  document.getElementById("tbody-imun").querySelectorAll("[data-imun]").forEach(btn => btn.addEventListener("click", () => {
    imunLog[btn.dataset.imun] = true;
    simpanImunLog(imunLog);
    renderSemua();
  }));
  return list;
}

/* ---- Dashboard ---- */
function renderDashboard(pakanList, imunList) {
  document.getElementById("st-kandang").textContent = batch.length;
  document.getElementById("st-ekor").textContent = batch.reduce((a, b) => a + b.jumlah, 0).toLocaleString("id-ID");
  const minggu = tglGeser(7);
  const terlambat = imunList.filter(r => r.terlambat);
  const jatuhTempoMingguIni = imunList.filter(r => !r.sudah && !r.terlambat && r.tanggal < minggu);
  document.getElementById("st-imun").textContent = jatuhTempoMingguIni.length;
  document.getElementById("st-terlambat").textContent = terlambat.length;
  document.getElementById("st-pakan").textContent = pakanList.filter(p => !p.sudah).length + " belum / " + pakanList.length;
  const tb = document.getElementById("tbl-dash-imun").querySelector("tbody");
  const perhatian = [...terlambat, ...jatuhTempoMingguIni].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  tb.innerHTML = perhatian.slice(0, 8).map(r => `<tr class="${r.terlambat ? "row-bad" : ""}">
    <td>${esc(r.kandang)}</td><td>${esc(r.vaksin)}</td><td>${fmtTgl(r.tanggal)}</td>
    <td><span class="badge ${r.terlambat ? "bad" : "warn"}">${r.terlambat ? "Terlambat" : "Belum"}</span></td>
  </tr>`).join("") || `<tr><td colspan="4">Tidak ada imunisasi jatuh tempo minggu ini.</td></tr>`;
}

/* ---- Laporan ---- */
function renderLaporanBatch() {
  document.getElementById("tbody-lap-batch").innerHTML = batch.map(b => {
    const u = umurBatch(b);
    return `<tr><td>${esc(b.kandang)}</td><td>${esc(b.jenis)}</td><td>${fmtTgl(b.tanggalMasuk)}</td><td>${b.jumlah.toLocaleString("id-ID")}</td><td>${u.label}</td></tr>`;
  }).join("");
}
document.getElementById("btn-cetak").addEventListener("click", () => window.print());
document.getElementById("btn-csv").addEventListener("click", () => {
  const rows = [["Kandang", "Jenis", "Tanggal Masuk", "Jumlah Ekor", "Umur"]];
  batch.forEach(b => rows.push([b.kandang, b.jenis, fmtTgl(b.tanggalMasuk), b.jumlah, umurBatch(b).label]));
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "laporan-batch-ternak-demo.csv";
  a.click();
});

/* ---- User (super admin) ---- */
function renderUser() {
  document.getElementById("tbody-user").innerHTML = user.map(u => `<tr>
    <td>${esc(u.nama)}</td><td>${esc(u.username)}</td><td>${esc(u.role)}</td>
    <td class="row-actions no-print"><button data-hapus-user="${u.id}" class="danger">Hapus</button></td>
  </tr>`).join("");
  document.getElementById("tbody-user").querySelectorAll("[data-hapus-user]").forEach(btn => btn.addEventListener("click", () => {
    if (confirm("Hapus user ini?")) { user = user.filter(u => u.id !== Number(btn.dataset.hapusUser)); simpanUser(user); renderUser(); }
  }));
}
document.getElementById("btn-tambah-user").addEventListener("click", () => document.getElementById("modal-user-bg").classList.add("show"));
document.getElementById("btn-batal-user").addEventListener("click", () => document.getElementById("modal-user-bg").classList.remove("show"));
document.getElementById("form-user").addEventListener("submit", e => {
  e.preventDefault();
  user.push({ id: Date.now(), nama: document.getElementById("u-nama").value.trim(), username: document.getElementById("u-username").value.trim(), role: document.getElementById("u-role").value });
  simpanUser(user);
  document.getElementById("form-user").reset();
  document.getElementById("modal-user-bg").classList.remove("show");
  renderUser();
});

function renderSemua() {
  renderBatch();
  const pakanList = renderPakan();
  const imunList = renderImun();
  renderDashboard(pakanList, imunList);
  renderLaporanBatch();
  renderUser();
}
