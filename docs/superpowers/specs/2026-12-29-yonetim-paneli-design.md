# Yönetim paneli: tasarım

29 Aralık 2026. Alperen sohbette onayladı; önce altyapı, panelin görünümü sonra değişebilir.

## Amaç
Kulüp, sitenin içeriğini telefondan, yazılımcıya sormadan değiştirebilsin: doluluk,
fotoğraflar, yazılar (dört dil), villalar ve ülkeler, paketler, iletişim.

**Kapsam dışı:** renkler ve sayfa düzeni, KVKK metni, üye girişi, online ödeme, misafir adları.

**Kabul edilemez olan:** panel ya da veritabanı bozulunca sitenin kapanması; bir değişikliğin
geri alınamaması; izinsiz birinin girebilmesi; ziyaretçiye yanlış doluluk gösterilmesi.

## Seçilen yol
| Yol | Sonuç |
|---|---|
| **Sitenin durduğu Cloudflare hesabı (Worker + D1 + R2 + Access)** | Seçildi: tek hesap, tek devir, siteye tam uyar |
| Hazır içerik hizmeti | Ayrı hesap ve ücret, siteye bu kadar uymaz |
| Kiralık sunucu | Güncelleme ve güvenlik bakımı bize kalır |

## Nasıl çalışır
```
Ziyaretçi ─> sabit sayfalar (veritabanından bağımsız)
          └> GET /api/content ─> Worker ─> D1
Yönetici  ─> Cloudflare Access (e-postaya kod) ─> /admin ─> Worker imzayı doğrular ─> D1
```

1. **Sayfalar sabit kalır.** Güncel içerik ayrıca istenir. Sayfaları Worker'dan geçirmek,
   ücretsiz günlük istek sınırı aşılınca siteyi kapatabilirdi.
2. **İçerik gelmezse** site koddaki içerikle açılır. Doluluk bunun dışındadır: eski ya da boş
   takvim yanıltır, yerine "bize ulaşın" yazar.
3. **Her kayıt yeni bir sürümdür** (`revisions` tablosu). Hiçbir satır değiştirilmez ya da
   silinmez; geri almak, eski sürümü yeni sürüm olarak yazmaktır.
4. **Aynı anda iki kişi** aynı bölümü değiştirirse ikincisi uyarılır, birincinin işi ezilmez.
5. **Giriş iki kez denetlenir:** Access kapıda, Worker her istekte (imza, uygulama, süre).
   Ayar eksikse kapı kapalıdır. `ctx.access`, sabit dosyalı Worker'larda gelmediği için
   kullanılmaz.
6. **Sunucu her veriyi denetler.** Panelden gelene de güvenilmez.

## Panelin görünümü
Alperen formlu ve istatistikli iki tasarımı beğenmedi; 29 Aralık'ta şunu onayladı: **panelde
sitenin kendisi durur, müşteri değiştireceği yere dokunur.** Menüde üç şey var: Siteyi düzenle,
Dolu tarihler, Geçmiş.

Site panelin içinde ayrı bir çerçevede açılır (`src/edit/frame.ts`). Her yazıya, sayfaya
girmeden önce adresini taşıyan görünmez bir etiket eklenir; etiket hemen silinir, adres
aklında kalır. Böylece sayfaların kodu düzenlemeden habersizdir ve yeni yazılar
kendiliğinden düzenlenebilir olur. Bu kod ziyaretçiye hiç yüklenmez.

## Ortamlar
| | Canlı | Deneme |
|---|---|---|
| Worker | `bd-private-villa-club` | `bd-private-villa-club-deneme` |
| Adres | bdprivatevillaclub.com | deneme.bdprivatevillaclub.com, tamamı girişli, aramaya kapalı |
| Veritabanı | `bd-villa` (canlıya geçişte açılır) | `bd-villa-deneme` |
| Form e-postası | info@ | gönderilmez |

Repo herkese açık: e-posta adresi, gizli anahtar ve misafir bilgisi koda yazılmaz. İzinli
e-postalar yalnızca Cloudflare Access'te durur.

## Yedek
Sürüm tablosu günlük hataları karşılar. D1 son 7 günün her dakikasına döndürülebilir. Canlıya
geçerken R2'ye haftalık dışa aktarma eklenir.

## Aşamalar (her biri ayrı PR, önce deneme ortamı)
1. **Temel:** veritabanı, giriş denetimi, içerik adresi, doluluğun siteye bağlanması
2. Panel: ana menü, doluluk, villa bilgileri, iletişim, geçmiş
3. Fotoğraflar
4. Yazılar, otomatik çeviri taslağı, önizleme. Villa tanıtım yazılarında oda, banyo ve kişi
   sayısı da geçiyor: canlıya geçmeden panelden değiştirilebilir olmalı
5. Yeni villa ve ülke, sonra canlıya geçiş
