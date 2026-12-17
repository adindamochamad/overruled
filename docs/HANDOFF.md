# Handoff — Codegeist 2026 / Overruled

**Baca file ini dulu** kalau membuka session baru di folder ini (tanpa history chat sebelumnya).

## Peserta & eligibility

| Field | Nilai |
|--------|--------|
| Nama | Panca |
| Role | Fullstack engineer (2× hackathon winner) |
| Tim | Solo |
| Domisili | Indonesia (eligible) |
| Devpost | Terdaftar — email welcome ke `adindacq@gmail.com` |
| Bahasa pitch | English (video + deskripsi); boleh diskusi ID |

**Biaya:** join gratis. **Tanpa Forge LLM** (no credits dari Codegeist). Free Atlassian Cloud Developer site.

**Deadline submit:** 22 Des 2026, 12:00 **PST** ≈ **23 Des 2026, 03:00 WIB**.

Links: [Devpost](https://codegeist2026.devpost.com/) · [Rules](https://codegeist2026.devpost.com/rules)

---

## Keputusan produk (LOCK — jangan pivot tanpa alasan kuat)

| Item | Pilihan |
|------|---------|
| **Nama** | **Overruled** |
| **One-liner** | Pre-flight check: stop shipping work the org already killed. |
| **Insomnia Q** | What if the ticket you're implementing was already killed — and the ticket still looks alive? |
| **Grand category** | Apps for Software Teams |
| **Bonus prize** | **Teamwork Graph** (declare di Devpost; stack hanya 1 bonus per submission) |
| **Out of scope** | Forge LLM, Rovo chatbot, marketing website Awwwards, Custom UI/Three.js untuk deliverable utama |
| **Deliverable juri** | Forge **installation link** + video YouTube &lt;5 menit + form Devpost (English) |

### Kenapa ini (ringkas competition brief)

- Arketipe: corporate Atlassian + async video + tema **context** (~10k peserta, deadline terkompres ~7 hari saat build dimulai).
- **Median submission yang dihindari:** Rovo summarize Jira, generic MCP passthrough, “AI triage”, context dashboard tanpa vonis.
- **Bobot juri (masing-masing 20%):** Implementation (install & non-trivial), Design, Impact, Innovation, Presentation (video E2E).
- **Winning formula:** App yang **juri install**, context dari **graph + Jira** (bukan wrapper LLM), demo video hook 10 detik + side-by-side.

---

## PRD MVP (scope build)

### MUST HAVE

1. `jira:issuePanel` **Overruled** — Custom UI. `jira:issueContext` glance.
2. Detector **rule-based** (no LLM): parent dead, linked dead issue, remote ADR/decision, comment “out of scope”, Teamwork Graph hierarchy + linked goals.
3. Verdict **OVERRULED** | **CLEAR** + side-by-side “ticket masih bilang” vs “graph sudah putuskan”.
4. Seed demo: lihat [../SEED.md](../SEED.md).

### NICE TO HAVE (belum dibuat)

- `rovo:mcp` tool `check_overruled` (jangan ganti bonus TWG ke MCP tanpa sengaja).
- `jira:issueContext` one-liner.
- Marketplace listing ticket ($1.5k bonus terpisah).

### Demo video (struktur)

1. 0–10s: ticket In Progress terlihat normal → buka panel → **OVERRULED** merah.
2. Side-by-side + daftar findings (parent, link, ADR, comment; sebut Teamwork Graph jika data ada).
3. Buka ticket control → **CLEAR**.
4. Tutup: satu kalimat insomnia question.

---

## Status repo (per 17 Des 2026)

### Sudah ada

```
overruled/
├── manifest.yml
├── src/index.js          # resolver: inspect, post note, context lozenge
├── src/shared/           # detector, graph-by-kind, Jira hydrate
└── static/overruled/     # Custom UI → build/
```

- `npm install` sudah pernah dijalankan (Node **22** disarankan: `/opt/homebrew/opt/node@22/bin`).
- **Sudah:** `forge login` (adindacq), Developer Space, `forge register`, `app.id`, `forge deploy` dev v2, **install** di `one-atlas-cfas.atlassian.net`, **seed MOBL-58–61**, panel **OVERRULED** (MOBL-61) + **CLEAR** (MOBL-60) diverifikasi — lihat [DEMO_SITE.md](./DEMO_SITE.md).
- **Installation link:** tersimpan di [DEVPOST.md](./DEVPOST.md) (regenerate di Developer Console jika signature expired).
- **Belum:** rekam video YouTube, submit Devpost.

### Bloker

1. ~~**Forge CLI login**~~ — **done** (`adindacq@gmail.com`, 15 Des 2026). Jangan paste API token di chat; rotate jika pernah bocor.
2. **Developer Space (sekali)** — akun baru belum punya space; `forge register` butuh **TTY** untuk nama space (lihat [FORGE_NEXT.md](./FORGE_NEXT.md)).
3. **`manifest.yml`** — butuh `app.id` setelah `forge register` sukses.
4. **Entry point UI Kit** — jika deploy gagal bundle, pastikan `resources[].path` + file entry (`index.jsx` di `src/frontend`) sesuai docs Forge terbaru; perbaiki jika CLI mengeluh.

---

## Perintah berikutnya (urutan)

```bash
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
forge login
cd /Users/mac/Development/overruled   # atau path lokal kamu
npm install
forge register                        # isi app id di manifest
forge deploy
forge install --demo-site             # atau forge install → site dev kamu
```

Lalu: ikuti **[RUNBOOK.md](./RUNBOOK.md)** (seed → panel → share link → video → Devpost). Ringkas seed: [SEED.md](../SEED.md).

Forge tunnel (opsional dev): `forge tunnel` setelah install.

---

## Devpost submission checklist

- [x] Installation link + instruksi English — [DEVPOST.md](./DEVPOST.md).
- [x] Seed + panel smoke test di demo site — [DEMO_SITE.md](./DEMO_SITE.md).
- [ ] YouTube public, &lt;5 menit — script [VIDEO_SCRIPT.md](./VIDEO_SCRIPT.md).
- [ ] Category: Software Teams.
- [ ] Bonus: Teamwork Graph — jelaskan query: `jiraWorkItemHierarchy`, `jiraWorkItemGoals`.
- [ ] Penjelasan how project meets “context / ship with confidence”.
- [ ] Early submit (swag 300 pertama eligible — first-come).

---

## Prompt untuk agent/session baru

Salin ke chat pertama di folder `overruled`:

> Saya Panca, lanjut Codegeist 2026. Baca `docs/HANDOFF.md`, `SEED.md`, dan `README.md`. App **Overruled** — jangan pivot ide. Lanjutkan dari TODO di HANDOFF (forge deploy, seed, installation link, video, Devpost). Jangan bangun landing marketing; fokus panel Forge + submit.

---

## Chat lama (tidak ada di repo)

Brainstorming Stage 0–1.5 (competition brief penuh, skor 11 lensa, anti-AI-slop untuk **website**) ada di transcript Cursor project **Development**, bukan di git. Untuk hackathon ini **website bukan deliverable**; strategi visual website sengaja tidak diimplementasikan.