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
sitenin kendisi durur, müşteri değiştireceği yere dokunur.** Menüde dört şey var: Siteyi düzenle,
Villalar, Dolu tarihler, Geçmiş.

Site panelin içinde ayrı bir çerçevede açılır (`src/edit/frame.ts`). Her yazıya, sayfaya
girmeden önce adresini taşıyan görünmez bir etiket eklenir; etiket hemen silinir, adres
aklında kalır. Böylece sayfaların kodu düzenlemeden habersizdir ve yeni yazılar
kendiliğinden düzenlenebilir olur. Bu kod ziyaretçiye hiç yüklenmez.

## Yeni villa
Alperen'in isteği: "Yeni villa ekle" denince panel **sırayla soru sorar**, ilk soru bölgedir.
Sekiz soru: bölge, numara, fotoğraflar, büyüklük, özellikler, tanıtım yazısı, harita, dolu
haftalar. Sonunda sayfanın kendisi önizlenir ve "Yayınla" denir.

- **Taslak** her cevapta kendiliğinden saklanır, başka cihazda sürdürülebilir. Ziyaretçiye
  açık adres taslağı hiçbir zaman vermez.
- **Eksik villa yayınlanamaz**; aynı kuralları sunucu da denetler (`src/data/collection.ts`).
- **Silme yoktur, gizleme vardır.** Gizlenen villanın her şeyi durur.
- **Fotoğraflar** telefonda küçültülür (bu sırada konum bilgisi de silinir), R2'de iki boyda,
  değişmeyen rastgele adlarla durur. Böylece eski bir hale dönünce fotoğrafı da döner.
- **Beş villayı sayan yazılar** villa eklenince ya da ilk beşten biri gizlenince dört dilde sayısız
  haline geçer. Müşterinin kendi yazdığı yazıya dokunulmaz.
- **Diğer dillerde** eklenen villa için bilgilerinden kısa bir cümle yazılır; elle yazılan yeni bölge
  adı olduğu gibi kalır. Otomatik çeviri ayrı aşamadır.
- **Arama motorları:** `/villalar/*` ve `/sitemap.xml` Worker'dan geçer; böylece yeni villanın kendi
  başlığı ve adresi olur, gizlenen villa 404 verir. Veritabanı çalışmazsa sabit dosya verilir.
  Bu, "sayfalar sabit kalır" kuralının tek istisnasıdır: ücretsiz günlük istek sınırı aşılırsa bu
  sayfalar açılmaz. Canlıya geçerken ücretli plan kararı buna göre verilmeli.
- **Harita:** OpenStreetMap. Yer araması yalnızca düğmeye basınca yapılır.

## Ortamlar
| | Canlı | Deneme |
|---|---|---|
| Worker | `bd-private-villa-club` | `bd-private-villa-club-deneme` |
| Adres | bdprivatevillaclub.com | deneme.bdprivatevillaclub.com, tamamı girişli, aramaya kapalı |
| Veritabanı | `bd-villa` (canlıya geçişte açılır) | `bd-villa-deneme` |
| Fotoğraflar (R2) | canlıya geçişte açılır | `bd-villa-deneme-foto` |
| Form e-postası | info@ | gönderilmez |

Repo herkese açık: e-posta adresi, gizli anahtar ve misafir bilgisi koda yazılmaz. İzinli
e-postalar yalnızca Cloudflare Access'te durur.

## Yedek
Sürüm tablosu günlük hataları karşılar. D1 son 7 günün her dakikasına döndürülebilir. Canlıya
geçerken R2'ye haftalık dışa aktarma eklenir.

## Aşamalar (her biri ayrı PR, önce deneme ortamı)
1. **Temel:** veritabanı, giriş denetimi, içerik adresi, doluluğun siteye bağlanması
2. Panel: ana menü, doluluk, villa bilgileri, iletişim, geçmiş
3. Sitenin üstünde düzenleme: yazılar, villa bilgileri, iletişim
4. Villa fotoğrafları, yeni villa ve yeni bölge
5. Otomatik çeviri, diğer sayfaların fotoğrafları, paket adları
6. Canlıya geçiş
