/**
 * TEK MEDYA VERİ DOSYASI
 *
 * Kaynak: müşterinin Google Drive klasörü; her villanın kendi alt klasörü var
 * (BD PRIVATE VILLA CLUB 101–105). Villa fotoğrafları web için küçültülerek
 * public/media/villas/<villa>/ altına alındı: NN.jpg (1600 px) ve NN-k.jpg
 * (720 px önizleme). Her galerinin ilk fotoğrafı villanın kapağıdır.
 */

import type { Lang } from '../i18n/lang'
import type { Pictures } from './pictures'
import type { Destination, Villa } from './villas'

/** Her sitenin dilinde bir metin. */
type Text = Record<Lang, string>

export type MediaKind = 'image' | 'video'

export interface MediaItem {
  kind: MediaKind
  /** Kaynak klasördeki dosya adı (envanterden). */
  fileName: string
  /** Google Drive dosya kimliği (envanterden). */
  driveId: string
  /** Yerel, web için hazırlanmış dosya yolu. null = henüz yok. */
  src: string | null
  /** Video için poster görseli. */
  poster?: string | null
  /** Küçük önizleme (galeri ızgarası için, ~720 px). */
  thumb?: string | null
  /** Kırpılınca villanın kadrajda kalacağı yatay nokta, ör. '60%'. */
  focus?: string
  alt?: Text
  /** Its name in data/pictures.ts, when the club can replace it in its panel. */
  slot?: string
}

/**
 * public/ altındaki dosyanın adresi. Site GitHub Pages'te bir alt klasörden
 * (/bd-private-villa-club-preview/) yayınlandığı için kök yolu yerine Vite'ın
 * BASE_URL değeri kullanılır; yerelde bu değer "/" olur.
 */
const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

const img = (fileName: string, driveId: string): MediaItem => ({
  kind: 'image',
  fileName,
  driveId,
  src: null,
})

const preparedImg = (fileName: string, driveId: string, src: string, alt: Text): MediaItem => ({
  ...img(fileName, driveId),
  src,
  alt,
})

/** Galeri fotoğraflarının açıklamaları, dört dilde. */
const captions = {
  front: { tr: 'ön cephe ve havuz', en: 'front and pool', de: 'Vorderseite und Pool', ru: 'фасад и бассейн' },
  pool: { tr: 'havuz ve teras', en: 'pool and terrace', de: 'Pool und Terrasse', ru: 'бассейн и терраса' },
  living: { tr: 'oturma alanı', en: 'living area', de: 'Wohnbereich', ru: 'гостиная' },
  kitchen: { tr: 'mutfak ve yemek alanı', en: 'kitchen and dining', de: 'Küche und Essbereich', ru: 'кухня и столовая' },
  bedroom: { tr: 'yatak odası', en: 'bedroom', de: 'Schlafzimmer', ru: 'спальня' },
  bathroom: { tr: 'banyo', en: 'bathroom', de: 'Badezimmer', ru: 'ванная комната' },
  garden: { tr: 'bahçe', en: 'garden', de: 'Garten', ru: 'сад' },
  aerial: { tr: 'havadan görünüm', en: 'aerial view', de: 'Luftaufnahme', ru: 'вид с воздуха' },
} satisfies Record<string, Text>

/** "Villa 101 — havuz ve teras" */
const villaAlt = (villa: string, c: Text): Text => ({
  tr: `Villa ${villa} — ${c.tr}`,
  en: `Villa ${villa} — ${c.en}`,
  de: `Villa ${villa} — ${c.de}`,
  ru: `Вилла ${villa} — ${c.ru}`,
})

/** Galeri fotoğrafı: public/media/villas/<villa>/<nn>.jpg ve küçük önizlemesi. */
const villaImg = (villa: string, nn: string, fileName: string, driveId: string, caption: keyof typeof captions): MediaItem => ({
  ...preparedImg(fileName, driveId, asset(`/media/villas/${villa}/${nn}.jpg`), villaAlt(villa, captions[caption])),
  thumb: asset(`/media/villas/${villa}/${nn}-k.jpg`),
})

const vid = (fileName: string, driveId: string, src: string | null = null, poster: string | null = null): MediaItem => ({
  kind: 'video',
  fileName,
  driveId,
  src,
  poster,
})

/**
 * Beş villa klasöründe de aynı boyutta bulunan dosyalar. Muhtemelen
 * site/bölge geneli çekimler; villa galerisi yerine ana sayfa ve Kalkan
 * bölümünde kullanılmak üzere ayrıldı. (Doğrulanmadı.)
 */
export const sharedMedia = {
  // Açılış: müşterinin seçtiği drone videosu (djı bd 1.mp4). Kaynak dikey
  // (yan) çekilmişti; 90° çevrilip kaynağın tam çözünürlüğünde (1920×1080,
  // 30 fps, ~3,6 Mbit/s) yatay hazırlandı. Daha yüksek veri hızında GitHub
  // Pages'te video takılmadan oynayacak kadar hızlı inmiyordu. Telefonda da
  // aynı sürüm kullanılır; 720p sürüm dikey kırpımda bulanık görünüyordu.
  heroVideo: {
    ...vid('djı bd 1.mp4', '1YySbl4cH0MDCGA0RN0lL2k6WgyinCc-Y', asset('/media/giris-drone.mp4'), asset('/media/giris-drone-poster.jpg')),
    alt: {
      tr: 'Kalkan’daki villaların akşam drone görüntüsü',
      en: 'Evening drone view of the villas in Kalkan',
      de: 'Abendliche Drohnenaufnahme der Villen in Kalkan',
      ru: 'Вечерний вид с дрона на виллы в Калкане',
    },
  } satisfies MediaItem,
  // Önceki açılış fotoğrafı; video oynatılamazsa yerine kullanılabilir.
  heroImage: preparedImg('DSC04020-HDR-2.jpg', '1Vjqb5SIivoN62TXg4K_aa0Inwh4-mdDf', asset('/media/villa-105.jpg'), {
    tr: 'Kalkan’da villa terası ve havuz',
    en: 'Villa terrace and pool in Kalkan',
    de: 'Terrasse und Pool einer Villa in Kalkan',
    ru: 'Терраса и бассейн виллы в Калкане',
  }),
  drone: [
    vid('bd villa djı3.mp4', '1rcgsOrE3ji2GXoETbrExrzUWWCmo01ZG'),
    vid('bd villa djı2.mp4', '1uy4w6f5mvl_Srr5S7FCYlqxgUwU-vm-H'),
  ],
  kalkan: [
    img('untitled--43.jpg', '1qoXIbsiAnPThxkb7oQGfP6I0jM6yOwzv'),
    img('untitled--42.jpg', '1RJQQshsk0BqOXbIuUn4XL-vpduBA_bkB'),
    img('untitled--41.jpg', '17evQp3ihR2hUluny-AmJ9CKwGbLSXnFz'),
  ],
}

/** Villa galerileri: müşterinin Drive klasörlerinden (BD PRIVATE VILLA CLUB 101–105), villa villa. */
export const villaMedia: Record<string, MediaItem[]> = {
  '101': [
    villaImg('101', '01', 'DSC03877-HDR.jpg', '16PBpx0d2WrMkBJlvOaovZns90DVhuMSG', 'pool'),
    villaImg('101', '02', 'DSC04037-HDR-2.jpg', '1zbxWvxKTAPIvLeTJszSI1-9c_0ehlREE', 'pool'),
    villaImg('101', '03', 'untitled (1 of 1)-2.jpg', '1ifpd9kHYVl_vw0g4xtSDlPxNsSY4IEW6', 'pool'),
    villaImg('101', '04', 'DSC03893-HDR.jpg', '1A6BVsVxffZzDs-CKavuTz9mnyNHy3oT_', 'pool'),
    villaImg('101', '05', 'DSC03863-HDR.jpg', '1yhDc7vSvHIKbDd3dSfW9vHYOshyMa3j8', 'pool'),
    villaImg('101', '06', 'untitled (1 of 1)-3.jpg', '1ynXp1jead8d-99fg5gVK4iJYd8KMIFP5', 'pool'),
    villaImg('101', '07', 'DSC03845-HDR.jpg', '166WtyDjd9agUf8DFjbDeYpg_GLrrsErT', 'living'),
    villaImg('101', '08', 'DSC03844-HDR.jpg', '1PXCkcMJq3dItUE26r5xOkhVhM29oA6Gb', 'living'),
    villaImg('101', '09', 'DSC03854-HDR.jpg', '1tI7upw06l0bSlkB0rpU89_upAJu4WmGg', 'kitchen'),
    villaImg('101', '10', 'DSC03821-HDR.jpg', '1JiNMnsCLKx3Of-sN7M8IR7sIOGO8ntVp', 'bedroom'),
    villaImg('101', '11', 'DSC03830-HDR.jpg', '1knZbebiQXpr4MCzZnN-Yr2smHykYg3zW', 'bedroom'),
    villaImg('101', '12', 'DSC03827-HDR.jpg', '1yxPwd-RJ8hfhyU6NVuNBiChU09nGWsRh', 'bedroom'),
    villaImg('101', '13', '2', '1fInZjUFd1fKXTS5Kxhp64NZZJtgA1X38', 'bedroom'),
    villaImg('101', '14', 'DSC03836-HDR.jpg', '1AV-chmZXl5eA6458XXku8qkWn3IP6py3', 'bathroom'),
    villaImg('101', '15', 'DSC03884-HDR.jpg', '1j3xIfdTCL3dUeXxg-IhVw8A2oF83N1oV', 'garden'),
    villaImg('101', '16', 'untitled--23.jpg', '1jI6-faKAlF1EgxF3MS_xJNO2sD6HTdcy', 'aerial'),
    villaImg('101', '17', 'untitled--22.jpg', '1-jSc2g0hauTpc_IM4U3-DCJg_kidmf-7', 'aerial'),
  ],
  '102': [
    villaImg('102', '01', 'DSC03710-HDR.jpg', '1xHD-ZPRurSvj-SuJKXGElEmCdazyfRgx', 'pool'),
    villaImg('102', '02', 'DSC03707-HDR.jpg', '1f58V_ScK2BjB8lKoNKz7AhoNd0S80UmU', 'pool'),
    villaImg('102', '03', 'untitled (1 of 1)-4.jpg', '1h63hQrPA7mZBsxRiXN4jd9d7beXb9UZs', 'pool'),
    villaImg('102', '04', 'DSC03713-HDR.jpg', '1sVf1E2tA5jhJeTNRdIyS3L1rjXmuM2UT', 'pool'),
    villaImg('102', '05', 'untitled (1 of 1)-3.jpg', '1USOWQD-Dyz0ikt-wwgGIHE7U4OdIfAPf', 'pool'),
    villaImg('102', '06', 'untitled (1 of 1)-5.jpg', '1QGDUq1jjGJ79c8VtW-s4Xlu1J6Zu05-K', 'pool'),
    villaImg('102', '07', 'untitled (1 of 1)-6.jpg', '1YMoLeF90uc-d236CAtRKen56CdgxGAnf', 'pool'),
    villaImg('102', '08', 'DSC03680-HDR.jpg', '1Txoa7WVR-QX8_WtJCRhWcTS3iD14gk8F', 'living'),
    villaImg('102', '09', 'DSC03686-HDR.jpg', '1nPCLC5leqCZY0lPYatUksJ8n5CwmzvzQ', 'living'),
    villaImg('102', '10', 'DSC03698-HDR.jpg', '1SYxulJjaFS6wZtEdenJgeCCYtEHXEW44', 'kitchen'),
    villaImg('102', '11', 'DSC03692-HDR.jpg', '1-3416AT-vWIHZeXKqPZRWBB8S65WnlGd', 'kitchen'),
    villaImg('102', '12', 'DSC03674-HDR.jpg', '1sOEdxRAcPS4TbcUhm2xW9hvhi5_1RCTk', 'bedroom'),
    villaImg('102', '13', 'DSC03668-HDR.jpg', '1aykpmMc4JTXMsvxv23qMfF0DN8-pDAfm', 'bedroom'),
    villaImg('102', '14', 'DSC03659-HDR.jpg', '1-gPq9wUsh-4Q5dWCvfF0UycC5lpxJTx6', 'bedroom'),
    villaImg('102', '15', 'DSC03626-HDR.jpg', '11-CN77t0l-cVtkddfTFNS3y-AyBTe-s1', 'bedroom'),
    villaImg('102', '16', 'untitled (1 of 1).jpg', '10v8Fc4h81Pl1CFRsjRdcZKnw8ej5WAv0', 'bedroom'),
    villaImg('102', '17', 'untitled (1 of 1)-2.jpg', '1Q6-CimBNWJ00S2fdWLmrcID0JIu1bcKM', 'bedroom'),
    villaImg('102', '18', 'DSC03635-HDR.jpg', '12mwLpkpEAEB7Y18GNzGb6humeBgIAmB6', 'bedroom'),
    villaImg('102', '19', 'DSC03647-HDR.jpg', '1MC5pJbj_4GlsOmxRyvUNs5qo6LItjJpD', 'bedroom'),
    villaImg('102', '20', 'DSC03644-HDR.jpg', '1ZBe_zk91YCTLGk1JLB0AlSgop48QzbvU', 'bathroom'),
    villaImg('102', '21', 'DSC03656-HDR.jpg', '1fmg8Bk4_KSkP6ZyirSwWclWNYVsqL13n', 'bathroom'),
    villaImg('102', '22', 'untitled--27.jpg', '1FpFd0VdV_lLkPhUtAw5WNVagUgdfhSuD', 'aerial'),
  ],
  '103': [
    villaImg('103', '01', 'DSC03796-HDR.jpg', '1T8GZ8amZRXh6uW-c-JRkL0BdZw9aROrY', 'pool'),
    villaImg('103', '02', 'DSC04034-HDR.jpg', '1vXnAnVh-fJuM03JuSPGladzcHNErXB2w', 'pool'),
    villaImg('103', '03', 'DSC04023-HDR-2.jpg', '1WcYTV7GH9DRtm6QvMllVYFKLRpjQdSAv', 'pool'),
    villaImg('103', '04', 'DSC03811-HDR.jpg', '193738rP3zpwBHpz6jsab1qLBBR2W6FnK', 'pool'),
    villaImg('103', '05', 'DSC04031-HDR.jpg', '1LzmyRC_g_hOOtSxtoW2yF55RWt6VPf36', 'pool'),
    villaImg('103', '06', 'DSC03805-HDR.jpg', '1_W2PvRytkW_Gaog9L2CtbJuR-KD_A_iq', 'pool'),
    villaImg('103', '07', 'DSC03800-HDR.jpg', '1LNTQiKUzfvGUMhi81ruEYwC09tFXcayN', 'pool'),
    villaImg('103', '08', 'DSC04026-HDR.jpg', '1pIIcjWkLZweHb-23yltKLt3bNOLIPR9n', 'pool'),
    villaImg('103', '09', 'DSC03790-HDR.jpg', '14-c6QKDXwMUiaXn_m-qgBdkBQg0RVGVj', 'living'),
    villaImg('103', '10', 'DSC03779-HDR.jpg', '1VeBC8LihzRSiWusfJhqJ7oU3ef-nE4kT', 'living'),
    villaImg('103', '11', 'DSC03773-HDR.jpg', '1OElA8Nx8Mf_YHBvtZF2EoQmnP6l79BXv', 'kitchen'),
    villaImg('103', '12', 'DSC03767-HDR.jpg', '1z1-5jNFoLkj4sV-pHhCu80EkFoD3Axb8', 'kitchen'),
    villaImg('103', '13', 'DSC03746-HDR.jpg', '1oVPxJ-Vgg4ftsA-Efth4wGluEEJS6WzX', 'bedroom'),
    villaImg('103', '14', 'DSC03737-HDR.jpg', '1es28GMklSBVLZWoZqSesK5sFF9uncaB5', 'bedroom'),
    villaImg('103', '15', 'DSC03740-HDR.jpg', '18eoqYLnBhM34n8nPbHObm4OH8fBNFYSW', 'bedroom'),
    villaImg('103', '16', 'DSC03761-HDR.jpg', '1NPEHqLYbh-gJT5MN5j1u8tpXBxcW_0S5', 'bedroom'),
    villaImg('103', '17', 'DSC03758-HDR.jpg', '1yhmFrynJZv_Z79BhWp9--FQuI4rvR1wG', 'bedroom'),
    villaImg('103', '18', 'DSC03731-HDR.jpg', '16nr2epYmIRx0-jS3PyN9HP_fB0z8y4F3', 'bathroom'),
    villaImg('103', '19', 'DSC03755-HDR.jpg', '1X6sXqNPH_hc_qZjejJF5Iom1E2KNMG6g', 'bathroom'),
    villaImg('103', '20', 'untitled--26.jpg', '1Cel0sp5Lq8E2KPyze59UiTNBW8S0OUqe', 'aerial'),
  ],
  '104': [
    villaImg('104', '01', 'DSC04188-HDR.jpg', '1xiNL8PiYcyC0wtV0W5Ly6kUYX2yJXtKy', 'pool'),
    villaImg('104', '02', 'DSC04185-HDR.jpg', '19MpLVX9aw0NZFytlE5dIfi-nN8zDIT0G', 'pool'),
    villaImg('104', '03', 'untitled--37.jpg', '1iWB3s0WpqSbwga1c7IB13f3e3Bx70MOC', 'pool'),
    villaImg('104', '04', 'untitled--36.jpg', '1UPtlZ3Y3XTPbIDAdsWGyZQUWeigAMo5I', 'pool'),
    villaImg('104', '05', 'untitled--33.jpg', '1Hv0meuDjlWOpc0-Q4lPXhXg5RY6Hshwr', 'pool'),
    villaImg('104', '06', 'DSC04182-HDR.jpg', '1mBd6CopUaok03Ps71kZGwbqawlXy6bNg', 'pool'),
    villaImg('104', '07', 'DSC04164-HDR.jpg', '12hqkkjh8fIbCsIyia3j92skUi9MZ4BQc', 'living'),
    villaImg('104', '08', 'DSC04167-HDR.jpg', '1GS9ll66RVRcxe6bVUoATACkGy180wUDR', 'living'),
    villaImg('104', '09', 'DSC04158-HDR.jpg', '1YCP3HRdKfsHPUk1IZrhO0hS7tHkxbFuI', 'living'),
    villaImg('104', '10', 'DSC04149-HDR.jpg', '1AjDAKMoWhZJ62f716NXCduKUDekZscsj', 'kitchen'),
    villaImg('104', '11', 'DSC04145-HDR.jpg', '1TTQCi-dK_NguUQiTm6VA9M1pK9JgmNPs', 'kitchen'),
    villaImg('104', '12', 'DSC04127-HDR.jpg', '1fKeDwvbWO0_TWvYfLh08gBa5He325fdo', 'bedroom'),
    villaImg('104', '13', 'DSC04142-HDR.jpg', '1WcFbK5Tzb-82Ml5YSLtg0Pyyp7Y6UrlS', 'bedroom'),
    villaImg('104', '14', 'DSC04098-HDR.jpg', '1X5sRe7SndSEA_FrSB5tSfNnEzjCfZnuy', 'bedroom'),
    villaImg('104', '15', 'DSC04095-HDR.jpg', '1P3f68JjSz5M9TbWPPbaZ-A3X0d5cIRtR', 'bedroom'),
    villaImg('104', '16', 'DSC04092-HDR-3.jpg', '1aVaL1UZ2QTHKfju7WDc_Z4bZhnTGsQUU', 'bedroom'),
    villaImg('104', '17', 'DSC04131-HDR.jpg', '1rKVMwbMoK0ZSRk7UqrPSF58n7PU3b4ZT', 'bedroom'),
    villaImg('104', '18', 'DSC04119-HDR.jpg', '1Ft582IwDvZoB5qoFVGrdebTCjlakOlVb', 'bathroom'),
    villaImg('104', '19', 'DSC04107-HDR.jpg', '1gO7tkdlBKDzpYgTJLZMEi5J2ymyfZlCp', 'bathroom'),
    villaImg('104', '20', 'DSC04181-HDR.jpg', '1onJQjFlXzrLxGaYf-39rPj6O1YINlEGK', 'garden'),
    villaImg('104', '21', 'untitled--40.jpg', '10mybdnKxEkq7F5tRuxfzIZ_O8l76cWEv', 'aerial'),
    villaImg('104', '22', 'untitled--39.jpg', '1pxGVK9zRVuQqB9NjGpWCXyhsKW2a0jJ4', 'aerial'),
    villaImg('104', '23', 'untitled--38.jpg', '1Zdatr3rv4Jc6yifZ6BzTPSfU4-4PlqsS', 'aerial'),
  ],
  '105': [
    villaImg('105', '01', 'untitled--19.jpg', '1JPSELpr7FPnf-3ntzyfbeCERDfMC2kwE', 'pool'),
    villaImg('105', '02', 'DSC04020-HDR-2.jpg', '1Vjqb5SIivoN62TXg4K_aa0Inwh4-mdDf', 'pool'),
    villaImg('105', '03', 'DSC04013-HDR.jpg', '1-CH80l2GbeozMbiPPfL0S7rwVirexhDX', 'pool'),
    villaImg('105', '04', 'DSC04008-HDR.jpg', '1K3I7e-mysTibe__-D6XERy_x_2R9P7Vm', 'pool'),
    villaImg('105', '05', '1.jpg', '1iuSwj-WqDYlzjVgLKsqf5CNUcwsjPh91', 'pool'),
    villaImg('105', '06', 'untitled--17.jpg', '1-b7q_y7_GBDkVwUxJ6OWpoEQuj4ho-Ut', 'pool'),
    villaImg('105', '07', 'DSC04017-HDR.jpg', '1zFMZpVTabTpfVeoYs5ROB-MUJ_64Hroo', 'pool'),
    villaImg('105', '08', 'untitled--16.jpg', '1INcNZ_vZescIBhqLhxg4cXa7YEnai-SM', 'living'),
    villaImg('105', '09', 'untitled--14.jpg', '1duycGfQhfi-fyx8Ls0NimgSjWJ9_aSKz', 'living'),
    villaImg('105', '10', 'untitled--13.jpg', '1mBPqUoOTH6vJCD7b0FdZdjiWlkOPz_a5', 'living'),
    villaImg('105', '11', 'untitled--11.jpg', '1_g-ba-BrRBGV9pwTRhxZRCLgXQR9tNxz', 'kitchen'),
    villaImg('105', '12', 'untitled--8.jpg', '1KJmr6I9Irm50NT1tGwLZLCKYYZOTfOwz', 'bedroom'),
    villaImg('105', '13', 'untitled--4.jpg', '1MpuHiNQmWbmWRby68xAXmo-YwXNJExfV', 'bedroom'),
    villaImg('105', '14', 'untitled--3.jpg', '1V092lDkmzJe_aoXYKAw9IJmuaTzKuvSa', 'bedroom'),
    villaImg('105', '15', 'untitled--10.jpg', '1dgamKrumm7pJrqvThFULOny4fWrUQ08c', 'bedroom'),
    villaImg('105', '16', 'untitled--9.jpg', '1km2j16S0dBY3s2m1hNzZm6q7n3flo6-A', 'bedroom'),
    villaImg('105', '17', 'untitled-.jpg', '1GODKyLzutJ1pbLINW4cDSdUfJyWNKJbF', 'bathroom'),
    villaImg('105', '18', 'untitled--30.jpg', '1BsW277KYBN74nHbImaHksI5yasvHNpKN', 'aerial'),
    villaImg('105', '19', 'untitled--32.jpg', '1ccItWSpCc6WfFuf1qDU8mffeZ9mRq8Xl', 'aerial'),
  ],
}

/**
 * Kapaklar: villanın ön cephesini havuzla birlikte gösteren, akşam ışıkları
 * yanmış fotoğraf (104'te gün batımı). Kapak galerinin başına alınır. Kartlar
 * dar kırptığında villa ortada kalsın diye yapının durduğu yer işaretlendi.
 */
const covers: Record<string, { photo: string; focus: string }> = {
  '101': { photo: '06', focus: '34%' },
  '102': { photo: '05', focus: '62%' },
  '103': { photo: '08', focus: '40%' },
  '104': { photo: '03', focus: '70%' },
  '105': { photo: '07', focus: '48%' },
}
for (const [villa, { photo, focus }] of Object.entries(covers)) {
  const list = villaMedia[villa]
  const at = list.findIndex((m) => m.src?.endsWith(`/${photo}.jpg`))
  const [cover] = list.splice(at, 1)
  cover.focus = focus
  cover.alt = villaAlt(villa, captions.front)
  list.unshift(cover)
}

/** Ana sayfa "ayrıcalık" bölümü: Villa 103'te gün batımında havuz başı. */
export const storyImage: MediaItem = {
  ...(villaMedia['103'].find((m) => m.fileName === 'DSC04031-HDR.jpg') ?? villaMedia['103'][0]),
  focus: '64%',
  alt: {
    tr: 'Villa 103 — gün batımında havuz başında kurulu masa',
    en: 'Villa 103 — a table set by the pool at sunset',
    de: 'Villa 103 — gedeckter Tisch am Pool bei Sonnenuntergang',
    ru: 'Вилла 103 — накрытый стол у бассейна на закате',
  },
}

export function villaCover(villaId: string): MediaItem | undefined {
  const media = villaMedia[villaId] ?? []
  return media.find((item) => item.src) ?? media[0]
}

/** "06" for public/media/villas/<villa>/06.jpg, as the panel names the photos the site came with. */
export const refOf = (item: MediaItem) => /\/(\d\d)\.jpg$/.exec(item.src ?? '')?.[1] ?? ''

/** A villa's photos: the ones chosen in the panel, otherwise the ones above. The first is the cover. */
export function photosOf({ id, photos }: { id: string; photos?: string[] }): MediaItem[] {
  const own = (villaMedia[id] ?? []).filter((item) => item.src)
  if (!photos) return own
  const alt: Text = { tr: `Villa ${id}`, en: `Villa ${id}`, de: `Villa ${id}`, ru: `Вилла ${id}` }
  const chosen = photos.flatMap((ref): MediaItem[] => {
    if (ref.length === 2) return own.filter((item) => refOf(item) === ref)
    return [{ ...preparedImg('', '', `/api/foto/${ref}.jpg`, alt), thumb: `/api/foto/${ref}-k.jpg` }]
  })
  return chosen.length ? chosen : own
}

export const coverOf = (villa: { id: string; photos?: string[] }): MediaItem | undefined => photosOf(villa)[0]

/** A photo or video of a page: the one chosen in the panel, otherwise the site's own. */
export function pictured(slot: string, pictures: Pictures, own?: MediaItem): MediaItem | undefined {
  const p = pictures[slot]
  if (!p) return own && { ...own, slot }
  const photo = `/api/foto/${p.photo}.jpg`
  return { kind: p.video ? 'video' : 'image', fileName: '', driveId: '', src: p.video ? `/api/video/${p.video}.mp4` : photo, poster: photo, focus: `${p.x}%`, slot }
}

export function readyCount(items: MediaItem[]) {
  return items.filter((m) => m.src).length
}

/**
 * Ana sayfa kemerindeki dönen destinasyon fotoğrafları. Kalkan'da kulübün
 * kendi villa fotoğrafı; diğerleri Unsplash'ten atmosfer fotoğrafı (kaynaklar:
 * public/media/destinasyon/KAYNAK.md). Henüz villa olmayan yerler sitede
 * "Planlanıyor" etiketiyle gösterilir.
 */
export interface DestinationSlide {
  destinationId: string
  src: string
  focus?: string
  /** Without one: the place's name. */
  alt?: Text
  slot?: string
}

const dest = (destinationId: string, file: string, alt: Text, focus?: string): DestinationSlide => ({
  destinationId,
  src: asset(`/media/destinasyon/${file}.jpg`),
  focus,
  alt,
})

/** Ana sayfanın "Kalkan’dan başlayan bir kulüp" bölümündeki manzara (Unsplash). */
export const kalkanView = dest('kalkan', 'kalkan', {
  tr: 'Kalkan limanı, plajı ve koyu',
  en: 'Kalkan harbour, beach and bay',
  de: 'Hafen, Strand und Bucht von Kalkan',
  ru: 'Гавань, пляж и бухта Калкана',
}, '38%')

export const destinationSlides: DestinationSlide[] = [
  { destinationId: 'kalkan', src: storyImage.src ?? '', focus: storyImage.focus, alt: storyImage.alt ?? { tr: '', en: '', de: '', ru: '' } },
  dest('greece', 'yunanistan', {
    tr: 'Santorini’de mavi kubbeler ve Ege',
    en: 'Blue domes above the Aegean in Santorini',
    de: 'Blaue Kuppeln über der Ägäis auf Santorin',
    ru: 'Синие купола над Эгейским морем на Санторини',
  }),
  dest('spain', 'ispanya', {
    tr: 'Mallorca’da turkuaz bir koy',
    en: 'A turquoise cove in Mallorca',
    de: 'Türkisfarbene Bucht auf Mallorca',
    ru: 'Бирюзовая бухта на Мальорке',
  }),
  dest('thailand', 'tayland', {
    tr: 'Tayland’da kumsalda uzun kuyruklu tekne',
    en: 'A longtail boat on a beach in Thailand',
    de: 'Longtailboot an einem Strand in Thailand',
    ru: 'Длиннохвостая лодка на пляже в Таиланде',
  }),
  dest('bali', 'bali', {
    tr: 'Bali’de göl üstünde bir tapınak',
    en: 'A lakeside temple in Bali',
    de: 'Tempel an einem See auf Bali',
    ru: 'Храм у озера на Бали',
  }),
  dest('zanzibar', 'zanzibar', {
    tr: 'Zanzibar’da palmiyeler arasında hamak',
    en: 'A hammock between palms in Zanzibar',
    de: 'Hängematte zwischen Palmen auf Sansibar',
    ru: 'Гамак между пальмами на Занзибаре',
  }),
  dest('dubai', 'dubai', {
    tr: 'Akşam Dubai Marina',
    en: 'Dubai Marina at dusk',
    de: 'Dubai Marina am Abend',
    ru: 'Дубай Марина вечером',
  }),
]

const slideOf = (slot: string, pictures: Pictures, own: DestinationSlide): DestinationSlide => {
  const p = pictures[slot]
  return p ? { destinationId: own.destinationId, src: `/api/foto/${p.photo}.jpg`, focus: `${p.x}%`, slot } : { ...own, slot }
}

export const viewSlide = (pictures: Pictures) => slideOf('home.view', pictures, kalkanView)

/** One photo for each place on the site; a place the club added shows a villa of its own until it gets one. */
export function slidesFor(places: Destination[], villas: Villa[], pictures: Pictures): DestinationSlide[] {
  return places.flatMap(({ id }) => {
    const slot = `place.${id}`
    const villa = villas.find((v) => v.destinationId === id)
    const own = destinationSlides.find((s) => s.destinationId === id) ?? { destinationId: id, src: (villa && coverOf(villa)?.src) ?? '' }
    return own.src || pictures[slot] ? [slideOf(slot, pictures, own)] : []
  })
}
