# Ana sayfa — Inspirato tarzı yeniden düzen (1. aşama)

Tarih: 10 Aralık 2026 · Durum: onaylandı (Alperen, 10 Aralık 2026 — "gerçek yayına vermeden bana göster": önce yerel önizleme, onaydan sonra yayın)

## Amaç ve neden
Alperen, Inspirato'nun (inspirato.com) sitesini beğendi ve BD Private Villa Club sitesinin "onun gibi" olmasını istiyor: aynı sayfa düzeni ve hava, ama **müşterinin renkleriyle**. Müşteri isteği (MUSTERI_ISTEKLERI.md, "Tasarım ve dil"): antrasit, koyu füme, altın; içerikte beyaz ve açık bej zemin; büyük kaliteli fotoğraflar; modern, sade, prestijli tipografi; mobil öncelikli.

## Yaklaşımlar
1. **Önce ana sayfa ve ortak parçalar, sonra diğer sayfalar** — seçilen. Inspirato tarzı en çok ana sayfada görünür; beğenilmeyen bir yön 10 sayfaya yayılmadan düzeltilir.
2. Bütün site tek seferde — tek büyük değişiklik; geri dönüş pahalı.
3. Yalnızca renk/düğme değişikliği, düzen aynı — "Inspirato gibi" olmaz; elendi.

## Hedefler
- Ana sayfa Inspirato'nun bölüm sırası ve ritmiyle yeniden kurulur (aşağıda).
- Ortak parçalar yeni dile geçer: renk/zemin sistemi, oval düğmeler, üst menü, villa kartı, alt bilgi.
- TR/EN çalışmaya devam eder; mobilde düzgün görünür.

## Kapsam dışı (2. aşama)
Villalar, villa detayı, paketler, nasıl çalışır, bilgi talebi ve üye paneli sayfalarının **düzeni** değişmez. Ortak parçalar (menü, düğmeler, alt bilgi, kartlar) değiştiği için bu sayfaların görünümü kısmen yenilenir; bozulmamaları kontrol edilir.

## Asla yapılmayacaklar
- Inspirato'nun logosu, yazı tipi ("The Seasons", "Aeonik Pro" — lisanslı), metinleri, fotoğrafları veya marka adı kullanılmaz. Alınan şey düzen ve havadır.
- Gerçek olmayan fiyat, kapasite, oda sayısı vb. eklenmez (müşteri bilgileri gelmedi).
- Demo uyarıları kaldırılmaz.

## Renk eşlemesi (Inspirato → bizim)
| Inspirato | Bizde |
|---|---|
| Beyaz zemin | Beyaz `#FFFFFF` |
| Açık krem kart zemini | Açık bej (mevcut `--cream` #F4EFE6) |
| Siyah yazı ve siyah oval düğme | Antrasit `#1C1D1F` |
| Küçük renkli etiketler | Altın (açık zeminde `--gold-ink` #7F6334, koyu zeminde `--gold` #B8975A) |
| — | Koyu füme `#2E3033` bölümler (ör. süreç bandı, alt CTA) |

## Yazı
- Başlıklar: Cormorant Garamond, **ince (300)**, büyük; vurgu kelimesi italik. Google Fonts bağlantısına 300 ve 300 italik eklenir.
- Gövde: Manrope (mevcut).
- Küçük etiketler: büyük harf, geniş harf aralığı, 11–12 px.

## Ana sayfa bölümleri (yukarıdan aşağı)
1. **Duyuru şeridi** — ince antrasit bant: "Kulübün ilk koleksiyonu Kalkan'da · Paketleri inceleyin →" (TR/EN).
2. **Üst menü** — videonun üstünde saydam; logo solda, ortada küçük büyük-harf menü, sağda dil + "Üye Girişi" + "Bilgi Al". Aşağı kayınca beyaz zemin, antrasit yazı (tüm sayfalarda).
3. **Açılış** — tam ekran drone videosu (mevcut), ortada tek satır büyük ince başlık, altında tek beyaz oval düğme "Paketleri İncele", en altta ortada yuvarlak "aşağı" düğmesi. Mevcut sol hizalı metin, iki düğme ve "BD" imzası kalkar.
4. **Editoryal bölüm** — solda başlık (bir kelimesi italik), kısa paragraf, antrasit oval düğme "Üyelik hakkında"; sağda üst üste binen 2–3 villa fotoğrafı.
5. **Kulüp vaadi** — ortalı altın küçük etiket, büyük ortalı başlık, altında 3 sütun (mevcut üç madde: beş yıllık üyelik, her yıl 1–3 hafta, kiralama değil kulüp) ince çizgi ikonlarıyla.
6. **Villalar** — ortalı başlık ve alt yazı; uzun/dik villa kartları yatay kaydırmalı dizide, ok düğmeleriyle. Kartta fotoğraf, üzerinde altta villa adı, konum ve özellik ikonları, sağda "İncele".
7. **Üyelik paketleri** — açık bej zeminli kartlar; Silver açık, Gold altın vurgulu, Premium koyu füme + altın (müşteri isteği: Gold ve Premium daha prestijli).
8. **Nasıl çalışır** — koyu füme bant, 4 adım tek sırada, sade numaralar.
9. **Vizyon / destinasyonlar** — editoryal bölümün tersi: fotoğraf solda, metin ve destinasyon listesi sağda.
10. **Alt bilgi** — beyaz zemin, büyük ince başlık ("Ayrıntılar" / "The particulars" havasında, kendi metnimiz), 4 sütun küçük büyük-harf başlık altında bağlantılar, demo notu.

## Fotoğraflar
Elimizde 5 villa fotoğrafı + video posteri var; editoryal kolajlar ve vizyon bölümü bunlardan seçilir. Yeni fotoğraf gelirse yalnızca `src/data/media.ts` güncellenir.

## Builder'a bırakılanlar
Kesin boşluk/ölçüler, kart genişlikleri, animasyon süreleri, ikon çizimleri, EN metinlerin ifadesi (TR ile aynı anlam).

## Doğrulama
`npm run build` hatasız; GitHub Pages yapısında önizleme; 1440 px ve 375 px'te ana sayfa ekran görüntüsü; diğer sayfalarda taşma/bozulma yok; TR/EN geçişi; konsol hatası yok.
