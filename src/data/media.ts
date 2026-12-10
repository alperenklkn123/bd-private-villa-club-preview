/**
 * TEK MEDYA VERİ DOSYASI
 *
 * Kaynak: work/MEDYA_ENVANTERI.md (Google Drive). Kapak fotoğrafları ve ortak
 * drone videosu web için küçültülerek public/media/ altına alındı. Kalan adaylar
 * galeride gösterilmez; seçilip yerel olarak hazırlanana kadar envanter kaydıdır.
 */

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
  alt?: { tr: string; en: string }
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

const preparedImg = (fileName: string, driveId: string, src: string, alt: { tr: string; en: string }): MediaItem => ({
  ...img(fileName, driveId),
  src,
  alt,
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
    },
  } satisfies MediaItem,
  // Önceki açılış fotoğrafı; video oynatılamazsa yerine kullanılabilir.
  heroImage: preparedImg('DSC04020-HDR-2.jpg', '1Vjqb5SIivoN62TXg4K_aa0Inwh4-mdDf', asset('/media/villa-105.jpg'), {
    tr: 'Kalkan’da villa terası ve havuz',
    en: 'Villa terrace and pool in Kalkan',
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

/** Villa başına aday galeriler (villaya özgü görünen dosyalar, ilk 12). */
export const villaMedia: Record<string, MediaItem[]> = {
  '101': [
    preparedImg('2.png', '1fInZjUFd1fKXTS5Kxhp64NZZJtgA1X38', asset('/media/villa-101.jpg'), { tr: 'Villa 101 yatak odası ve havuz manzarası', en: 'Villa 101 bedroom with a pool view' }),
    img('DSC03877-HDR.jpg', '16PBpx0d2WrMkBJlvOaovZns90DVhuMSG'),
    img('DSC03893-HDR.jpg', '1A6BVsVxffZzDs-CKavuTz9mnyNHy3oT_'),
    img('DSC03884-HDR.jpg', '1j3xIfdTCL3dUeXxg-IhVw8A2oF83N1oV'),
    img('DSC03863-HDR.jpg', '1yhDc7vSvHIKbDd3dSfW9vHYOshyMa3j8'),
    img('DSC03854-HDR.jpg', '1tI7upw06l0bSlkB0rpU89_upAJu4WmGg'),
    img('DSC03845-HDR.jpg', '166WtyDjd9agUf8DFjbDeYpg_GLrrsErT'),
    img('DSC03844-HDR.jpg', '1PXCkcMJq3dItUE26r5xOkhVhM29oA6Gb'),
    img('DSC03836-HDR.jpg', '1AV-chmZXl5eA6458XXku8qkWn3IP6py3'),
    img('DSC03830-HDR.jpg', '1knZbebiQXpr4MCzZnN-Yr2smHykYg3zW'),
    img('DSC03827-HDR.jpg', '1yxPwd-RJ8hfhyU6NVuNBiChU09nGWsRh'),
    img('DSC03821-HDR.jpg', '1JiNMnsCLKx3Of-sN7M8IR7sIOGO8ntVp'),
    img('DSC04037-HDR-2.jpg', '1zbxWvxKTAPIvLeTJszSI1-9c_0ehlREE'),
  ],
  '102': [
    preparedImg('DSC03707-HDR.jpg', '1f58V_ScK2BjB8lKoNKz7AhoNd0S80UmU', asset('/media/villa-102.jpg'), { tr: 'Villa 102', en: 'Villa 102' }),
    img('DSC03710-HDR.jpg', '1xHD-ZPRurSvj-SuJKXGElEmCdazyfRgx'),
    img('DSC03713-HDR.jpg', '1sVf1E2tA5jhJeTNRdIyS3L1rjXmuM2UT'),
    img('DSC03701-HDR.jpg', '1p-H2BKEmSE1nt5xvw146dLFU9vJXKzni'),
    img('DSC03698-HDR.jpg', '1SYxulJjaFS6wZtEdenJgeCCYtEHXEW44'),
    img('DSC03692-HDR.jpg', '1-3416AT-vWIHZeXKqPZRWBB8S65WnlGd'),
    img('DSC03686-HDR.jpg', '1nPCLC5leqCZY0lPYatUksJ8n5CwmzvzQ'),
    img('DSC03680-HDR.jpg', '1Txoa7WVR-QX8_WtJCRhWcTS3iD14gk8F'),
    img('DSC03674-HDR.jpg', '1sOEdxRAcPS4TbcUhm2xW9hvhi5_1RCTk'),
    img('DSC03668-HDR.jpg', '1aykpmMc4JTXMsvxv23qMfF0DN8-pDAfm'),
    img('DSC03659-HDR.jpg', '1-gPq9wUsh-4Q5dWCvfF0UycC5lpxJTx6'),
    img('DSC03656-HDR.jpg', '1fmg8Bk4_KSkP6ZyirSwWclWNYVsqL13n'),
  ],
  '103': [
    preparedImg('DSC04034-HDR.jpg', '1vXnAnVh-fJuM03JuSPGladzcHNErXB2w', asset('/media/villa-103.jpg'), { tr: 'Villa 103', en: 'Villa 103' }),
    img('DSC04031-HDR.jpg', '1LzmyRC_g_hOOtSxtoW2yF55RWt6VPf36'),
    img('DSC04026-HDR.jpg', '1pIIcjWkLZweHb-23yltKLt3bNOLIPR9n'),
    img('DSC04023-HDR-2.jpg', '1WcYTV7GH9DRtm6QvMllVYFKLRpjQdSAv'),
    img('DSC03811-HDR.jpg', '193738rP3zpwBHpz6jsab1qLBBR2W6FnK'),
    img('DSC03805-HDR.jpg', '1_W2PvRytkW_Gaog9L2CtbJuR-KD_A_iq'),
    img('DSC03800-HDR.jpg', '1LNTQiKUzfvGUMhi81ruEYwC09tFXcayN'),
    img('DSC03797-HDR.jpg', '1UK6e5MJSCmKiymrTl4IhnnWPsmGi22ny'),
    img('DSC03796-HDR.jpg', '1T8GZ8amZRXh6uW-c-JRkL0BdZw9aROrY'),
    img('DSC03790-HDR.jpg', '14-c6QKDXwMUiaXn_m-qgBdkBQg0RVGVj'),
    img('DSC03785-HDR.jpg', '15LLV66YYzJ45ivrEmXTQ6GbOkRRnlbE0'),
    img('DSC03784-HDR.jpg', '1jObZrjbQCaMwSiFGdcx8Y4pAMm1zsmPF'),
  ],
  // Not: DSC04119-HDR / -HDR-2 muhtemel kopya; untitled--6.jpg 104 ve 105'te
  // ortak — ikisi de doğrulanana kadar dışarıda bırakıldı.
  '104': [
    preparedImg('DSC04127-HDR.jpg', '1fKeDwvbWO0_TWvYfLh08gBa5He325fdo', asset('/media/villa-104.jpg'), { tr: 'Villa 104', en: 'Villa 104' }),
    img('DSC04149-HDR.jpg', '1AjDAKMoWhZJ62f716NXCduKUDekZscsj'),
    img('DSC04167-HDR.jpg', '1GS9ll66RVRcxe6bVUoATACkGy180wUDR'),
    img('DSC04188-HDR.jpg', '1xiNL8PiYcyC0wtV0W5Ly6kUYX2yJXtKy'),
    img('DSC04185-HDR.jpg', '19MpLVX9aw0NZFytlE5dIfi-nN8zDIT0G'),
    img('DSC04182-HDR.jpg', '1mBd6CopUaok03Ps71kZGwbqawlXy6bNg'),
    img('DSC04181-HDR.jpg', '1onJQjFlXzrLxGaYf-39rPj6O1YINlEGK'),
    img('DSC04164-HDR.jpg', '12hqkkjh8fIbCsIyia3j92skUi9MZ4BQc'),
    img('DSC04158-HDR.jpg', '1YCP3HRdKfsHPUk1IZrhO0hS7tHkxbFuI'),
    img('DSC04145-HDR.jpg', '1TTQCi-dK_NguUQiTm6VA9M1pK9JgmNPs'),
    img('DSC04142-HDR.jpg', '1WcFbK5Tzb-82Ml5YSLtg0Pyyp7Y6UrlS'),
    img('DSC04131-HDR.jpg', '1rKVMwbMoK0ZSRk7UqrPSF58n7PU3b4ZT'),
  ],
  '105': [
    preparedImg('DSC04020-HDR-2.jpg', '1Vjqb5SIivoN62TXg4K_aa0Inwh4-mdDf', asset('/media/villa-105.jpg'), { tr: 'Villa 105', en: 'Villa 105' }),
    img('DSC04017-HDR.jpg', '1zFMZpVTabTpfVeoYs5ROB-MUJ_64Hroo'),
    img('DSC04013-HDR.jpg', '1-CH80l2GbeozMbiPPfL0S7rwVirexhDX'),
    img('DSC04008-HDR.jpg', '1K3I7e-mysTibe__-D6XERy_x_2R9P7Vm'),
    img('untitled--20.jpg', '1YSiL3_T7qITsRM6udRYk7rz4CW2CtOZC'),
    img('untitled--19.jpg', '1JPSELpr7FPnf-3ntzyfbeCERDfMC2kwE'),
    img('untitled--17.jpg', '1-b7q_y7_GBDkVwUxJ6OWpoEQuj4ho-Ut'),
    img('untitled--16.jpg', '1INcNZ_vZescIBhqLhxg4cXa7YEnai-SM'),
    img('untitled--15.jpg', '1mZsSXp9phpq0kGUshKQRNVtXl-TjtNrn'),
    img('untitled--14.jpg', '1duycGfQhfi-fyx8Ls0NimgSjWJ9_aSKz'),
    img('untitled--13.jpg', '1mBPqUoOTH6vJCD7b0FdZdjiWlkOPz_a5'),
    img('untitled--12.jpg', '1fR379g-QY9NF7bGXmFmzg9rVNHUsI-zs'),
  ],
}

export function villaCover(villaId: string): MediaItem | undefined {
  const media = villaMedia[villaId] ?? []
  return media.find((item) => item.src) ?? media[0]
}

export function readyCount(items: MediaItem[]) {
  return items.filter((m) => m.src).length
}
