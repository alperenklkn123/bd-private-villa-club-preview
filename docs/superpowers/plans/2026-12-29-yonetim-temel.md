# Yönetim paneli, 1. aşama: temel

**Spec:** `docs/superpowers/specs/2026-12-29-yonetim-paneli-design.md`

**Kısıtlar:** Canlı site bu aşamada değişmez (`VITE_PANEL` yalnızca deneme derlemesinde `1`).
Repoda e-posta, anahtar, misafir bilgisi yok. Testler `npm test` ile çalışır.

- [x] **1. Doluluk kuralları** `src/data/occupancy.ts`: `parseOccupancy(v: unknown): Record<string, Stay[]> | null`.
      Bilinmeyen villa, olmayan tarih (30 Şubat), ters aralık ve çakışma → `null`; bitişik konaklama geçerli; sonuç sıralı.
- [x] **2. Sürüm deposu** `migrations/0001_revisions.sql`, `worker/store.ts`: `latest(db)`, `save(db, {section, base, value, by})`
      (`base` güncel değilse `null`), `history(db, section)`, `revision(db, section, version)`.
- [x] **3. Giriş denetimi** `worker/access.ts`: `adminEmail(request, env, keys?)` → e-posta ya da `null`.
      Eksik ayar, yanlış imza, başka uygulama, başka takım, süresi dolmuş → `null`.
- [x] **4. Adresler** `worker/index.ts`: `GET /api/content`; `/yonetim/api/me`, `/content`, `/content/:section` (PUT),
      `/history/:section`, `/restore/:section` (POST).
- [x] **5. Site** `src/lib/liveContent.ts`, `VillaCalendar.tsx`: yükleniyor / hazır / alınamadı.
- [x] **6. Deneme ortamı** `wrangler.jsonc` `env.deneme`; gerçek D1 benzetimiyle uçtan uca deneme.

**Özellikle denetlenecekler:** iki kişinin aynı anda kaydetmesi; veritabanı kapalıyken site; bozuk veri;
giriş ayarı eksikken panel; başka siteden gönderilen istek.
