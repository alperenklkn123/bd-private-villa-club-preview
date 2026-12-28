# Yönetim paneli, 2. aşama: ekranlar

**Spec:** `docs/superpowers/specs/2026-12-29-yonetim-paneli-design.md`

**Kısıtlar:** Canlı derlemeye panel dosyası girmez. Telefon öncelikli (320 px'e kadar), dokunma alanı en az 44 px.
Her kayıt tek dokunuşla yapılır ve hemen "Geri al" sunulur. Adresi, telefonu bozuk bilgi kaydedilemez.

- [x] **1. Kurallar** `src/data/stays.ts` (`addStay`, `clearRange`, `nightsBetween`), `villas.ts` (`parseVillaFacts`),
      `contact.ts` (`checkContact`), `src/panel/describe.ts` (geçmişte "ne değişti" cümleleri)
- [x] **2. Sunucu** iki yeni bölüm (`villas`, `contact`); geçmiş kayıtlarında değer de döner
- [x] **3. Site** `liveContent.ts`: villa ve iletişim bilgisi canlı; gelmezse son bilinen, o da yoksa koddaki
- [x] **4. Panel** `yonetim.html`, `src/panel/`: hafta çizelgesi ve menü, doluluk, villalar, iletişim, geçmiş
- [x] **5. Deneme** telefon ve bilgisayar, çakışma, oturum bitmesi, bağlantı kopması, kaydedilmemiş değişiklik

**Özellikle denetlenecekler:** dolu haftanın ortasını boşaltmak; biten günle başlayan yeni giriş; geçmiş gün;
0850'li numaranın biçimi; Instagram bağlantısı yapıştırılması; ilk kaydı geri almak.
