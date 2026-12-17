# Runbook Codegeist — tinggal ikuti (Overruled)

**Sudah jadi:** app ter-register, deploy development, ter-install di Jira demo site.  
**Kamu kerjakan:** seed ticket → uji panel → share link → rekam video → submit Devpost.

**Demo site:** https://one-atlas-cfas.atlassian.net  
**Login:** `adindacq@gmail.com` (bukan akun kantor).

Estimasi waktu: ~60–90 menit (tanpa editing video berat).

---

## Bagian 0 — Cek cepat (2 menit)

1. Buka https://one-atlas-cfas.atlassian.net  
2. Kalau diminta login, pakai Atlassian account personal.  
3. Di Terminal (opsional — hanya kalau mau pastikan CLI masih OK):

```bash
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
cd /Users/mac/Development/overruled
forge whoami
forge install list
```

- `whoami` → `adindacq@gmail.com`  
- `install list` → harus ada Jira di `one-atlas-cfas.atlassian.net`

Kalau app tidak ter-install:

```bash
forge install --demo-site -p Jira -e development --confirm-scopes --non-interactive
```

---

## Bagian 1 — Buat project Jira demo (5 menit)

1. Di Jira, klik **Projects** (menu atas) → **Create project**.  
2. Pilih **Software** → **Kanban** atau **Scrum** (bebas).  
3. **Name:** `Overruled Demo`  
4. **Key:** biarkan default (misalnya `OD` atau `OVER`) — **catat key ini** (nanti ticket jadi `OD-1`, `OD-2`, …).  
5. Finish sampai masuk **board / backlog** project itu.

---

## Bagian 2 — Seed ticket (urutan wajib, ~25 menit)

Buat di **project yang sama**. Summary harus **mendekati** teks di bawah (detector pakai kata kunci, bukan ID).

### Step 2A — Epic mati (parent)

1. **Create** → issue type **Epic**.  
2. **Summary:** `Q4 customer portal refresh`  
3. **Create**.  
4. Buka epic itu → ubah status ke **Done** (drag board atau **Done** di issue).  
5. Jika Jira minta **Resolution**, pilih **Won't Do** (atau **Cancelled** / **Declined**).  
6. Catat **key** epic, misalnya `OD-1`.

### Step 2B — Sibling mati (linked issue)

1. **Create** → type **Story** atau **Task** (bukan Epic).  
2. **Summary:** `Dark mode (already rejected)`  
3. **Create** → status **Done** → Resolution **Won't Do**.  
4. Catat key, misalnya `OD-2`.

### Step 2C — Ticket control (harus CLEAR)

1. **Create** → Story/Task.  
2. **Summary:** `Fix login timeout on mobile`  
3. Status: **To Do** atau **In Progress** (boleh salah satu).  
4. **Jangan** set parent, **jangan** issue link, **jangan** web link, **jangan** komentar “out of scope”.  
5. Catat key, misalnya `OD-3` — ini ticket **control** untuk video & juri.

### Step 2D — Ticket utama (harus OVERRULED) — paling penting

1. **Create** → Story/Task.  
2. **Summary:** `Add dark mode to customer portal`  
3. Status: **In Progress** (wajib untuk hook video).  
4. **Parent:** pilih epic **Step 2A** (`Q4 customer portal refresh`).  
   - Kalau UI parent tidak kelihatan: buka issue → **...** → **Change parent** / field **Parent**.  
5. **Issue link** ke sibling mati:  
   - Di issue, **Link** / **Link work item** → tipe **Relates to** atau **Duplicates** → cari `Dark mode (already rejected)` → link.  
6. **Comment** (public, satu komentar cukup):  
   ```text
   Per ADR-19 this is out of scope — do not implement.
   ```  
7. **Remote link (Web link):**  
   - Di issue, bagian **Links** / **Add link** → **Web link** (bukan link ke issue lain).  
   - **Title:** `ADR-19: Dark mode is out of scope for v4`  
   - **URL:** `https://developer.atlassian.com/` (atau halaman Confluence apa saja).  
8. Catat key ticket ini, misalnya `OD-4` — ini ticket **demo utama**.

**Checklist seed**

| Key (contoh) | Summary | Harapan panel |
|--------------|---------|----------------|
| OD-1 | Q4 customer portal refresh | (bukan yang dibuka untuk demo) |
| OD-2 | Dark mode (already rejected) | (linked only) |
| OD-3 | Fix login timeout on mobile | **CLEAR** |
| OD-4 | Add dark mode to customer portal | **OVERRULED** |

---

## Bagian 3 — Buka panel Overruled (5 menit)

### Ticket OVERRULED (OD-4)

1. Buka issue **Add dark mode to customer portal**.  
2. Di layout issue, cari panel kanan / **Apps** / tab **Overruled**.  
   - Jira Cloud: kadang di **☰** issue sidebar → scroll ke **Overruled**.  
3. Tunggu loading (~beberapa detik).  
4. Harus tampil:  
   - Lozenge merah **OVERRULED**  
   - Side-by-side **Ticket still says** vs **Graph already decided**  
   - Daftar findings (parent dead, linked, ADR, comment, dll.)

Kalau panel kosong / error:

- Refresh halaman, buka panel lagi.  
- Pastikan issue dibuka di **one-atlas-cfas.atlassian.net**, bukan site lain.  
- Terminal redeploy + upgrade install:

```bash
cd /Users/mac/Development/overruled
forge deploy
forge install --demo-site -p Jira -e development --confirm-scopes --upgrade --non-interactive
```

### Ticket CLEAR (OD-3)

1. Buka `Fix login timeout on mobile`.  
2. **Overruled** → lozenge hijau **CLEAR**.

---

## Bagian 4 — Installation link untuk juri (10 menit)

1. Buka https://developer.atlassian.com/console/myapps/  
2. Pilih Developer Space **Panca Codegeist** (switcher kiri atas kalau perlu).  
3. Klik app **Overruled**.  
4. Menu **Distribution** (atau **Share** / **Manage sharing** — label bisa sedikit beda).  
5. **Start sharing your app** / aktifkan sharing untuk installation.  
6. Copy **installation link** (URL untuk admin install di site mereka).  
7. Simpan di notes — dipakai di Devpost.

**Teks English untuk juri (paste ke Devpost “Try it out” / description):**

```text
Install Overruled from the Forge link below (Jira Cloud admin). Grant requested read scopes including Teamwork Graph if prompted.

After install, create or use two work items in one project:
1. In Progress: summary "Add dark mode to customer portal", dead parent epic, link to a Won't Do sibling, comment "Per ADR-19 this is out of scope — do not implement.", web link titled "ADR-19: Dark mode is out of scope for v4" → open Apps → Overruled → OVERRULED.
2. Control: summary "Fix login timeout on mobile", no links → CLEAR.

See SEED.md in the repo for exact seed data.
```

(Optional) Upload repo GitHub ke Devpost kalau diminta — pastikan repo sudah push tanpa secret.

---

## Bagian 5 — Rekam video YouTube &lt; 5 menit (20–30 menit)

**Setup:** screen recorder (QuickTime / OBS), mic, 1080p, **no password** on video (Unlisted atau Public).

**Script shot list (ikuti urutan):**

| Detik | Layar | Narasi (English, singkat) |
|-------|--------|---------------------------|
| 0–10 | Issue **OD-4** — kelihatan normal, **In Progress** | “This ticket looks ready to build. But the org already killed it.” |
| 10–20 | Klik panel **Overruled** → **OVERRULED** merah | “Overruled walks Teamwork Graph and Jira context — no LLM.” |
| 20–45 | Scroll findings + side-by-side | Sebut: dead parent, linked issue, ADR, comment (dan Teamwork Graph jika ada). |
| 45–55 | Buka **OD-3** control → **CLEAR** | “Clean tickets stay clear.” |
| 55–60 | Full screen issue atau logo teks | “What if the ticket you’re implementing was already killed — and the ticket still looks alive?” |

Upload ke YouTube → dapat URL public/unlisted.

---

## Bagian 6 — Submit Devpost (15 menit)

1. Buka https://codegeist2026.devpost.com/ → **Submit project** / edit draft.  
2. Isi field utama (English) — salin dari `docs/DEVPOST.md` atau ringkas di bawah:

| Field | Isi |
|-------|-----|
| **Project name** | Overruled |
| **Tagline** | Pre-flight check: stop shipping work the org already killed. |
| **Category** | Apps for Software Teams |
| **Bonus** | Teamwork Graph — `jiraWorkItemHierarchy`, `jiraWorkItemGoals` |
| **Video URL** | link YouTube |
| **Installation / demo** | Forge installation link + instruksi seed (Bagian 4) |
| **Built with** | Forge, Jira, Teamwork Graph |

3. **Submit** sebelum deadline: **22 Des 2026 12:00 PST** (≈ 23 Des 03:00 WIB).  
4. Early submit = swag 300 pertama (first-come).

Checklist sebelum klik Submit:

- [ ] Installation link works (buka di incognito kalau bisa)  
- [ ] Video &lt; 5 menit, bisa diputar tanpa login  
- [ ] Bonus Teamwork Graph disebutkan  
- [ ] Tidak pakai Forge LLM sebagai core (sesuai app kamu)

---

## Bagian 7 — Kalau deploy ulang nanti (setelah ubah kode)

```bash
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
cd /Users/mac/Development/overruled
forge deploy
forge install --demo-site -p Jira -e development --confirm-scopes --upgrade --non-interactive
```

Tunggu ~1 menit, refresh Jira, buka panel lagi.

---

## Referensi

- Seed ringkas: [SEED.md](../SEED.md)  
- Draft teks Devpost: [DEVPOST.md](./DEVPOST.md)  
- Status teknis: [FORGE_NEXT.md](./FORGE_NEXT.md)  
- Konteks hackathon: [HANDOFF.md](./HANDOFF.md)