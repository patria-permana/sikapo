# SIKAPO — Session Context

Living context for the SIKAPO front-end + PHP API. Update at the end of each session.

- **Last updated:** 2026-12-01
- **Workspace:** `D:\sikapo` (front end)
- **API:** `D:\XAMPP\htdocs\sikapo-api` (XAMPP Apache)
- **Database:** `D:\XAMPP\mysql\data\db_sikapo`
- **Figma fileKey:** `dxCiOzTqHsWSzJ7oXlOlxi`
- **Git:** workspace is **not** a git repo.

---

## 1. Goal and status

Implement the SIKAPO UKM financial-management design from Figma as a real React app backed by MySQL `db_sikapo` through PHP APIs — no page-local financial mocks.

Required Bendahara routes are now API-backed and persist across reload:

| Screen | Figma node | Route | Status |
|---|---|---|---|
| Bendahara Overview | `2051:141` | `/bendahara` | Wired to `bendahara.php`, `verifikasi.php`, `kas.php` |
| Bendahara Verifikasi RAB | `2051:360` | `/bendahara/verifikasi` | Wired to `verifikasi.php` |
| Bendahara Buku Kas | `2051:399` | `/bendahara/kas` | Wired to `kas.php` (create, note, setoran, proof) |
| Bendahara Arsip & Laporan | `2051:438` | `/bendahara/arsip` | Wired to `dokumen.php`, `bendahara.php` reports |

Existing Ketum routes remain functional: `/dashboard`, `/keuangan`, `/dokumen`, with the Ketum approval gate updated to require Bendahara verification first.

Requirements preserved:
- Exact 1920px desktop geometry, compact 230px sidebar, responsive mobile drawer.
- Plain CSS + design tokens + Inter; **no Tailwind**.
- Figma copy retained where practical.
- Real `pengguna` authentication; no demo credentials displayed on login.
- `pengurus_divisi` maps to `koordinator_cabor` and routes to `/cabor`.

---

## 2. Stack

Front end (`D:\sikapo`):
- Vite 8 + React 19 + TypeScript
- `react-router-dom` v7
- Plain CSS tokens and Inter
- Commands: `npm run dev`, `npm run build`, `npm test -- --run`, `npm run lint`

Backend:
- PHP 8.2 under XAMPP Apache
- MySQL `db_sikapo`
- Base URL `http://localhost/sikapo-api`
- Bearer-token auth; CORS allows `http://localhost:5173` and `:4173`
- Uploaded files are served from `http://localhost/sikapo-api/uploads/...`

---

## 3. Authentication and roles

- Bearer token persisted in `localStorage` (`sikapo.token`, `sikapo.user`).
- 12-hour sessions; invalid/expired tokens return 401 and redirect to `/login`.
- Bendahara actions require `bendahara`.
- Ketum/wakil actions require `ketua`/`wakil_ketua`.
- Login credentials are **not** shown in the UI.
- Seeded test accounts (local only; password `Sikapo123!`):
  - `ketua@sikapo.test`
  - `wakil@sikapo.test`
  - `bendahara1@sikapo.test` (Alya Putri)
  - `bendahara2@sikapo.test` (Dimas Prakoso)
  - `sekretaris@sikapo.test`

### Ketum decision gate

- `anggaran.php` only permits a Ketum/wakil decision when `pengajuan_dana.status = 'terverifikasi'`.
- Pending `menunggu_verifikasi` rows return **409** with a message that Bendahara verification is required.
- Ketum UI distinguishes:
  - `Menunggu Bendahara` — no Setujui/Tolak actions.
  - `Siap Diputuskan` — Setujui/Tolak available.
- The Ketum "Menunggu Persetujuan" filter/count and Dashboard card count only show `terverifikasi` rows. Pending Bendahara rows remain visible under `Semua`.
- Dashboard API returns separate `menunggu` (ready) and `menunggu_bendahara` counts.

---

## 4. Backend APIs and schema

```
D:\XAMPP\htdocs\sikapo-api\
  bootstrap.php        # CORS, JSON helpers, DB, bearer auth, upload helpers
  config.php/config.local.php
  migrate.php          # additive migrations
  seed.php             # full destructive demo reset (do not run casually)
  seed_bendahara.php   # targeted Bendahara demo reset + demo PDF files
  auth/                # login, register, logout, me
  dashboard.php        # Ketum dashboard summary + split pending counts
  anggaran.php         # RAB list + gated Ketum decisions
  verifikasi.php       # Bendahara RAB queue + verify/reject
  kas.php              # Kas GET/POST, proof upload, notes, cabor setoran
  bendahara.php        # Bendahara overview + report generator data
  kegiatan.php
  dokumen.php          # archives, upload, status, scope=keuangan
  cabor.php
  periode.php
  uploads/             # runtime uploads + seeded demo PDFs
```

### Bendahara API capabilities

- `GET bendahara.php?view=overview`: saldo, November income/expense, verification queue, cabor recap, 6-month chart.
- `GET bendahara.php?view=laporan&jenis=kas|realisasi|cabor&mulai=&selesai=`: real report rows/totals for the generator.
- `GET verifikasi.php`: RAB queue and counts for `perlu`, `menunggu`, `disetujui`, `ditolak`.
- `POST verifikasi.php`: `{ id, aksi: 'verifikasi'|'tolak', catatan }`; writes status, verifier, date, and note.
- `GET kas.php?mulai=&selesai=`: filtered transactions, global saldo, next code, approved POS options, cabor recap.
- `POST kas.php`:
  - `action=create` (JSON or multipart with `bukti`), creates a transaction and optional receipt archive.
  - `action=note`, updates `transaksi_ukm.catatan`.
  - `action=setoran`, creates a cabor payment transaction and `setoran_cabor` row.
- `GET dokumen.php?scope=keuangan`: five finance archives with `file_available`.
- `POST dokumen.php`: multipart `action=upload`; JSON `action=status`.

### Additive schema

- `pengajuan_dana.catatan_verifikasi` widened to 600 characters.
- `transaksi_ukm.catatan` added.
- `setoran_cabor` table added.
- `arsip_dokumen` retained; seeded paths now resolve for finance demo docs.
- New uploads use `/uploads/<subdir>/<year>/<generated-name>` and are exposed by Apache.

### Seed policy

- Full `seed.php` deletes seeded tables/users and is **destructive**; do not run casually.
- Use `seed_bendahara.php` to restore the Bendahara demo state:
  ```powershell
  D:\XAMPP\php\php.exe D:\XAMPP\htdocs\sikapo-api\seed_bendahara.php
  ```
- It:
  - ensures 5 cabor monthly targets;
  - ensures five November setoran rows;
  - resets `ANG-012..014` to `menunggu_verifikasi` and `ANG-015` to `terverifikasi`;
  - regenerates six demo finance PDFs if missing;
  - updates `BRK-024` to the real receipt PDF path.

---

## 5. Current database/demo state

Approximate state after `seed_bendahara.php` and QA cleanup:

- `pengajuan_dana`: 13 rows — 8 `disetujui`, 3 `menunggu_verifikasi`, 1 `terverifikasi`, 1 `ditolak`.
  - `ANG-012..014`: pending Bendahara, total 2.800.000.
  - `ANG-015`: verified, 400.000, ready for Ketum.
  - `ANG-011`: rejected, 250.000.
- Transactions: 29; November rows `KAS-043..047`; next code `KAS-048`.
- Kas: saldo **5.450.000**; November pemasukan **2.650.000**, pengeluaran **1.500.000**.
- Cabor November targets 11.100.000; collected 10.450.000; tunggakan **650.000**:
  - Futsal, Basket, Voli lunas.
  - Badminton short 400.000.
  - Tenis Meja short 250.000.
- Finance archives in scope: 5 (`BRK-011`, `BRK-014`, `BRK-006`, `BRK-017`, `BRK-021`), all now `file_available=true`.
- Demo files:
  - `/uploads/lpj/2026/*.pdf`
  - `/uploads/laporan/2025/laporan_tahunan_2025.pdf`
  - `/uploads/bukti/2026/nota_kas-046.pdf`
- Other seeded archives outside the finance scope still have no physical files and fall back to simulated previews.

---

## 6. Front-end implementation notes

### Bendahara

- `src/lib/bendahara.ts`: API-to-UI adapters for RAB, Kas, cabor, archives, reports.
- `src/lib/api.ts`: FormData support, `apiFileUrl`, all Bendahara methods.
- `BendaharaOverviewPage.tsx`:
  - real overview stat cards, verification queue, cabor recap, chart;
  - "Periksa & Verifikasi" opens the real verification modal.
- `BendaharaVerifikasiPage.tsx`:
  - tabs Perlu/Menunggu/Disetujui/Ditolak;
  - verify/reject calls refetch and persist;
  - verification notes support up to 600 chars.
- `BendaharaKasPage.tsx`:
  - real November rows, filters, next code, proof links;
  - create incoming/outgoing, edit note, cabor setoran;
  - all actions show busy/error states.
- `BendaharaArsipPage.tsx`:
  - real document list/status toggles;
  - multipart upload with sample PDF;
  - real `Buka Berkas`/`Unduh` links for uploaded and demo files;
  - report generator consumes `bendahara.php?view=laporan`.

### Ketum gate UI

- `KeuanganPage.tsx` and `DetailAnggaranModal.tsx` derive readiness from `status_raw`/`siap_diputuskan` (with verification fallback).
- Pending Bendahara rows show `Belum diverifikasi` and `Menunggu Bendahara`, with no decision buttons.
- `DashboardPage.tsx` shows ready Ketum decisions separately from Bendahara pending work.

### Figma/CSS

- CSS import order: `tokens → base → layout → components → auth → pages → modals → scale`.
- `scale.css` stays last and contains 1920 clamp overrides.
- Bendahara pages use the existing compact 230px sidebar at desktop and responsive drawer below 1200px.
- No Tailwind was introduced.

---

## 7. Verification evidence

Final checks:
- `npm run build` — passes (99 modules; production bundle built).
- `npm test -- --run` — 16/16 Vitest tests pass.
- `npm run lint` — pre-existing React/export warnings only; no build-breaking issues.
- `php -l` — passed for `bootstrap.php`, `migrate.php`, `kas.php`, `verifikasi.php`, `bendahara.php`, `dokumen.php`, `anggaran.php`, `dashboard.php`, `seed.php`, `seed_bendahara.php`.
- End-to-end CDP QA at 1920px — **101/101 checks passed**, covering:
  - Bendahara verification/rejection and persistence;
  - Ketum approval gate and UI decision path;
  - Kas create with proof, note edit, filter, setoran, reload persistence;
  - Arsip upload, status toggle, preview, report generator;
  - real report rows/totals and reload persistence.
- Responsive screenshots at 1400px and 390px show no horizontal overflow; tables become internally scrollable.
- QA artifacts/scripts:
  - `C:\Users\perma\AppData\Local\Temp\opencode\bh-audit\api-qa.cjs`
  - screenshots such as `api-overview-1920.png`, `api-kas-1920.png`, `api-arsip-1920.png`, mobile variants.

QA created temporary `KAS-048`, `KAS-049`, `BRK-025`, `BRK-026`; these were deleted and `seed_bendahara.php` restored the demo state. The next code is `KAS-048` again.

---

## 8. Known limitations / next steps

1. **Report export buttons remain simulated.** The generator consumes real data, but `Export PDF`/Excel still opens the designed simulation modal; no server-side PDF/XLSX endpoint exists.
2. **Non-finance seeded archives** still lack physical files; only finance-scope demo docs were generated. Their previews clearly fall back to simulation.
3. **Full `seed.php` has not been re-run** after the additive migration. It was updated for reproducibility, but running it remains destructive.
4. **Layout polish** for Ketum Dashboard/Documents and dense approval table is still worth a final visual pass at 1920; Bendahara pages are verified against the current API data.
5. Optional cleanup: write README/developer docs; the repository is not initialized in git.

---

## 9. Useful commands

```powershell
# Front end
cd D:\sikapo
npm run dev -- --port 5173
npm run build
npm test -- --run
npm run lint

# API/database
D:\XAMPP\php\php.exe D:\XAMPP\htdocs\sikapo-api\migrate.php
D:\XAMPP\php\php.exe D:\XAMPP\htdocs\sikapo-api\seed_bendahara.php
# full reset, destructive:
# D:\XAMPP\php\php.exe D:\XAMPP\htdocs\sikapo-api\seed.php

# API smoke test
Invoke-RestMethod -Method Post -Uri http://localhost/sikapo-api/auth/login.php `
  -ContentType 'application/json' `
  -Body '{"email":"bendahara1@sikapo.test","password":"Sikapo123!"}'

# CDP QA (requires Chrome with remote debugging on port 9222)
node C:\Users\perma\AppData\Local\Temp\opencode\bh-audit\api-qa.cjs
```

---

## 10. Environment facts

- Windows, PowerShell; scratch dir `C:\Users\perma\AppData\Local\Temp\opencode`.
- XAMPP Apache serves `D:\XAMPP\htdocs`; Vite on `:5173`.
- Chrome/CDP audit port `9222`.
- Figma fileKey `dxCiOzTqHsWSzJ7oXlOlxi`.
- Bendahara Figma nodes: Overview `2051:141`, Verifikasi `2051:360`, Kas `2051:399`, Arsip `2051:438`.
