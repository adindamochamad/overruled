# Forge — status & langkah berikutnya

## Sudah selesai (agent / CLI)

| Step | Status |
|------|--------|
| Login `adindacq@gmail.com` | OK |
| Developer Space **Panca Codegeist** | OK (`d031a16f-3b4b-49b7-a423-e997b6216a82`) |
| `forge register` | OK — **tanpa** `--personal` (error kalau pakai `--personal`) |
| `app.id` di `manifest.yml` | OK |
| `forge deploy` (development) | OK v2.0.0 |

## Demo site & install Jira

| | |
|--|--|
| **Site** | https://one-atlas-cfas.atlassian.net |
| **App** | Overruled (development) → Jira issue panel |

Buat ticket di [SEED.md](../SEED.md) di site itu, lalu buka issue → Apps → **Overruled**.

Kalau perlu install ulang:

```bash
forge install --demo-site -p Jira -e development --confirm-scopes --non-interactive
```

## Register (referensi kalau clone repo baru)

```bash
forge register -y -s d031a16f-3b4b-49b7-a423-e997b6216a82 Overruled
```

Jangan pakai `forge register --personal` di space ini.

## Installation link untuk juri

[Developer Console](https://developer.atlassian.com/console/myapps/) → **Overruled** → Distribution → **Edit** under Distribution controls → **Sharing**.

Draft Devpost: [DEVPOST.md](./DEVPOST.md).

### Privacy policy URL (wajib saat Sharing)

Isi dengan URL **HTTPS publik** ke [PRIVACY.md](./PRIVACY.md). Opsi cepat:

1. **GitHub (disarankan):** push repo public → `https://github.com/<user>/overruled/blob/main/docs/PRIVACY.md`
2. **Gist publik:** paste isi `docs/PRIVACY.md` di [gist.github.com](https://gist.github.com/) → pakai URL gist tersebut

Prod deploy dulu jika installation link belum muncul: `forge deploy -e production`

## Keamanan

Revoke API token yang pernah dikirim di chat. Jangan paste token ke AI lagi.