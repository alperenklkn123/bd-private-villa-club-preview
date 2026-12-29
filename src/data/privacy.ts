import type { Lang } from '../i18n/lang.ts'
import { features } from '../config.ts'

/**
 * KVKK AYDINLATMA METNİ — asıl metin Türkçedir, diğer diller çeviridir.
 * Sitenin topladığı veriler ya da kullandığı hizmetler (form, e-posta, harita,
 * yazı tipi, ölçüm aracı...) değişirse bu metin de aynı işte güncellenir.
 */
export interface DataUse {
  data: string
  purpose: string
  basis: string
}

/** A string is a paragraph; a list item with two parts gets a bold lead-in. */
export type PrivacyBlock = string | { list: (string | [string, string])[] } | { uses: DataUse[] }

export interface PrivacyText {
  title: string
  updated: string
  intro: string
  /** Shown on translations only: the Turkish text is the binding one. */
  binding?: string
  company: { name: string; address: string; email: string; phone: string }
  useLabels: { purpose: string; basis: string }
  sections: { title: string; blocks: PrivacyBlock[] }[]
}

/** What is said about the form appears only while it is live, so the notice stays true. */
const whenForm = (text: string) => (features.inquiryForm ? [text] : [])

const tr: PrivacyText = {
  title: 'KVKK Aydınlatma Metni',
  updated: 'Son güncelleme: 24 Aralık 2026',
  intro:
    'Bu metin, web sitemizi ziyaret ettiğinizde veya üyelik hakkında bilgi almak için bize ulaştığınızda kişisel verilerinizi nasıl kullandığımızı anlatır. 6698 sayılı Kişisel Verilerin Korunması Kanunu’nun (Kanun) 10. maddesi uyarınca hazırlanmıştır.',
  company: { name: 'Unvan', address: 'Adres', email: 'E-posta', phone: 'Telefon' },
  useLabels: { purpose: 'Amaç', basis: 'Hukuki sebep' },
  sections: [
    { title: 'Veri sorumlusu', blocks: ['Kişisel verilerinizden sorumlu şirket:'] },
    {
      title: 'Hangi verileri, hangi amaçla ve hangi hukuki sebeple işliyoruz?',
      blocks: [
        {
          uses: [
            {
              data: 'Ad soyad, telefon, e-posta',
              purpose: 'Bilgi talebinizi yanıtlamak ve sizinle iletişime geçmek',
              basis: 'Sözleşmenin kurulmasıyla doğrudan ilgili olması (Kanun md. 5/2-c)',
            },
            {
              data: 'İlgilendiğiniz paket veya villa, mesajınızda yazdıklarınız',
              purpose: 'Size uygun üyelik bilgisini ve teklifi hazırlamak',
              basis: 'Sözleşmenin kurulmasıyla doğrudan ilgili olması (Kanun md. 5/2-c)',
            },
            {
              data: 'Bizimle yaptığınız yazışmalar',
              purpose: 'Talebinizi takip etmek; bir uyuşmazlık olursa haklarımızı korumak',
              basis: 'Meşru menfaat (md. 5/2-f); bir hakkın tesisi, kullanılması veya korunması (md. 5/2-e)',
            },
            {
              data: 'IP adresi, tarayıcı ve cihaz bilgisi, bağlantı zamanı',
              purpose: 'Siteyi açmak, güvenliğini sağlamak ve saldırıları önlemek',
              basis: 'Meşru menfaat (md. 5/2-f)',
            },
            {
              data: 'Görüntülenen sayfa, siteye nereden gelindiği, ülke, tarayıcı ve cihaz türü, sayfanın açılma hızı',
              purpose: 'Sitenin ne kadar ziyaret edildiğini ve hızlı çalışıp çalışmadığını görmek',
              basis: 'Meşru menfaat (md. 5/2-f)',
            },
          ],
        },
        'Bilgi talebi için sağlık, din gibi özel nitelikli verilere ihtiyacımız yoktur. Lütfen mesajınıza bu tür bilgileri, kimlik numaranızı veya kart bilgilerinizi yazmayın.',
        'Bilgi talebiniz için verdiğiniz iletişim bilgilerini reklam veya kampanya mesajı göndermek için kullanmayız.',
      ],
    },
    {
      title: 'Verilerinizi nasıl topluyoruz?',
      blocks: [
        {
          list: [
            ...whenForm('Sitedeki bilgi talebi formunu doldurduğunuzda,'),
            'Bize e-posta, telefon, WhatsApp veya Instagram üzerinden ulaştığınızda,',
            'Siteyi ziyaret ettiğinizde, teknik bağlantı bilgileri üzerinden otomatik olarak.',
          ],
        },
        'Yazılı iletişim verileri elektronik ortamda, kısmen veya tamamen otomatik yollarla; telefonda verdiğiniz bilgiler ise sözlü olarak alınır ve kayıt sistemimize işlenir.',
      ],
    },
    {
      title: 'Verilerinizi kimlerle paylaşıyoruz?',
      blocks: [
        'Verilerinizi satmayız. Yalnızca aşağıdaki alıcılarla ve belirtilen amaçlarla paylaşırız:',
        {
          list: [
            ['E-posta hizmeti sağlayıcımız (Google):', 'Talebinizin bize ulaşması ve yanıtlanması için.'],
            ['Site barındırma ve güvenlik hizmeti sağlayıcımız (Cloudflare):', ['Sitenin çalışması ve korunması, ziyaret sayısının ve sayfa hızının ölçülmesi için.', ...whenForm('Bilgi talebi formunun bize iletilmesi için.')].join(' ')],
            [
              'Yazı tipi ve harita sağlayıcıları (Google Fonts, OpenStreetMap):',
              'Sayfadaki yazıların ve villa sayfasındaki haritanın görünmesi için. Bu sağlayıcılara yalnızca IP adresi gibi teknik bağlantı bilgileri gider.',
            ],
            ['WhatsApp ve Instagram (Meta):', 'Yalnızca bize bu kanallardan yazmayı siz seçerseniz.'],
            ['Yetkili kamu kurumları ve mahkemeler:', 'Yalnızca hukuki bir yükümlülük olduğunda.'],
          ],
        },
        'Google, Cloudflare, Meta ve OpenStreetMap’in sunucuları yurt dışında bulunabilir. Bu nedenle verileriniz yurt dışına aktarılabilir. Yurt dışına aktarımda Kanun’un 9. maddesi uygulanır.',
      ],
    },
    {
      title: 'Verilerinizi ne kadar saklıyoruz?',
      blocks: [
        'Verilerinizi, yukarıdaki amaçlar için gerekli olduğu sürece saklarız. Bu amaçlar ortadan kalktığında verileriniz Kanun’un 7. maddesine göre silinir, yok edilir veya anonim hâle getirilir. Verilerinizin silinmesini siz de isteyebilirsiniz (bkz. 7. bölüm).',
        'Üye olursanız, üyelik sırasında işlenecek veriler için size ayrıca bilgilendirme yapılır.',
      ],
    },
    {
      title: 'Çerezler',
      blocks: [
        'Sitemizde reklam veya ziyaretçi takip çerezi kullanmıyoruz. Ziyaret sayısını ve sayfa hızını Cloudflare’in çerez kullanmayan ölçüm aracıyla ölçüyoruz. Seçtiğiniz dil ve açılış ekranını görüp görmediğiniz, yalnızca sitenin düzgün çalışması için kendi tarayıcınızda saklanır; bu bilgiler bize gönderilmez.',
      ],
    },
    {
      title: 'Haklarınız',
      blocks: [
        'Kanun’un 11. maddesine göre bize başvurarak:',
        {
          list: [
            'Kişisel verilerinizin işlenip işlenmediğini öğrenebilir,',
            'İşlenmişse buna ilişkin bilgi isteyebilir,',
            'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenebilir,',
            'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri öğrenebilir,',
            'Eksik veya yanlış işlenmişse düzeltilmesini isteyebilir,',
            'Kanun’daki şartlar çerçevesinde silinmesini veya yok edilmesini isteyebilir,',
            'Düzeltme, silme ve yok etme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini isteyebilir,',
            'Verilerin yalnızca otomatik sistemlerle analiz edilmesi nedeniyle aleyhinize bir sonuç çıkmasına itiraz edebilir,',
            'Kanuna aykırı işleme nedeniyle zarara uğrarsanız zararınızın giderilmesini isteyebilirsiniz.',
          ],
        },
      ],
    },
    {
      title: 'Bize nasıl başvurabilirsiniz?',
      blocks: [
        'Başvurunuzu yukarıdaki adresimize imzalı ve yazılı olarak ya da bize daha önce bildirdiğiniz ve sistemimizde kayıtlı e-posta adresinizden yukarıdaki e-posta adresimize iletebilirsiniz. Kayıtlı elektronik posta (KEP), güvenli elektronik imza ve mobil imza ile de başvurabilirsiniz.',
        'Mevzuat gereği başvurunuzda ad soyadınız, T.C. kimlik numaranız (yabancıysanız uyruğunuz ve pasaport ya da kimlik numaranız), tebligat adresiniz, varsa e-posta ve telefon numaranız ile talebinizin konusu yer almalıdır.',
        'Başvurunuzu en kısa sürede, en geç 30 gün içinde sonuçlandırırız. Başvuru ücretsizdir; işlem ayrıca bir maliyet gerektirirse Kişisel Verileri Koruma Kurulu’nun belirlediği ücret istenebilir.',
      ],
    },
  ],
}

const en: PrivacyText = {
  title: 'Privacy Notice (KVKK)',
  updated: 'Last updated: 24 December 2026',
  intro:
    'This notice explains how we use your personal data when you visit our website or contact us for information about membership. It is prepared under Article 10 of the Turkish Personal Data Protection Law No. 6698 (KVKK, “the Law”).',
  binding: 'This is a translation. If the versions differ, the Turkish text applies.',
  company: { name: 'Company', address: 'Address', email: 'Email', phone: 'Phone' },
  useLabels: { purpose: 'Purpose', basis: 'Legal basis' },
  sections: [
    { title: 'Data controller', blocks: ['The company responsible for your personal data:'] },
    {
      title: 'Which data do we process, why, and on what legal basis?',
      blocks: [
        {
          uses: [
            {
              data: 'Name, phone, email',
              purpose: 'To answer your enquiry and get in touch with you',
              basis: 'Directly related to entering into a contract (Law, Art. 5/2-c)',
            },
            {
              data: 'The package or villa you are interested in, and what you write in your message',
              purpose: 'To prepare the membership information and offer that suit you',
              basis: 'Directly related to entering into a contract (Law, Art. 5/2-c)',
            },
            {
              data: 'Your correspondence with us',
              purpose: 'To follow up your enquiry and, in a dispute, to protect our rights',
              basis: 'Legitimate interest (Art. 5/2-f); establishing, exercising or protecting a right (Art. 5/2-e)',
            },
            {
              data: 'IP address, browser and device information, connection time',
              purpose: 'To deliver the site, keep it secure and prevent attacks',
              basis: 'Legitimate interest (Art. 5/2-f)',
            },
            {
              data: 'Page viewed, where you came to the site from, country, browser and device type, page loading speed',
              purpose: 'To see how much the site is visited and whether it runs fast',
              basis: 'Legitimate interest (Art. 5/2-f)',
            },
          ],
        },
        'We do not need special categories of data, such as health or religion, for an enquiry. Please do not include such information, your ID number or your card details in your message.',
        'We do not use the contact details you give for an enquiry to send advertising or campaign messages.',
      ],
    },
    {
      title: 'How do we collect your data?',
      blocks: [
        {
          list: [
            ...whenForm('When you fill in the enquiry form on the site,'),
            'When you contact us by email, phone, WhatsApp or Instagram,',
            'Automatically, through technical connection data, when you visit the site.',
          ],
        },
        'Written communication is collected electronically, by partly or fully automated means. Information you give by phone is received verbally and entered into our records.',
      ],
    },
    {
      title: 'Who do we share your data with?',
      blocks: [
        'We do not sell your data. We share it only with the recipients below and for the purposes stated:',
        {
          list: [
            ['Our email provider (Google):', 'So that your enquiry reaches us and can be answered.'],
            ['Our hosting and security provider (Cloudflare):', ['To run and protect the site, and to measure visits and page speed.', ...whenForm('To deliver the enquiry form to us.')].join(' ')],
            [
              'Font and map providers (Google Fonts, OpenStreetMap):',
              'To display the text on the pages and the map on the villa pages. They receive only technical connection data such as your IP address.',
            ],
            ['WhatsApp and Instagram (Meta):', 'Only if you choose to write to us through these channels.'],
            ['Competent public authorities and courts:', 'Only where there is a legal obligation.'],
          ],
        },
        'The servers of Google, Cloudflare, Meta and OpenStreetMap may be located outside Türkiye, so your data may be transferred abroad. Article 9 of the Law applies to transfers abroad.',
      ],
    },
    {
      title: 'How long do we keep your data?',
      blocks: [
        'We keep your data for as long as it is needed for the purposes above. When those purposes no longer apply, your data is deleted, destroyed or anonymised under Article 7 of the Law. You can also ask us to delete your data (see section 7).',
        'If you become a member, you will be informed separately about the data processed during your membership.',
      ],
    },
    {
      title: 'Cookies',
      blocks: [
        'We do not use advertising or visitor-tracking cookies. We measure visits and page speed with Cloudflare’s measurement tool, which does not use cookies. Your chosen language and whether you have already seen the opening screen are stored in your own browser, only so that the site works properly; this information is not sent to us.',
      ],
    },
    {
      title: 'Your rights',
      blocks: [
        'Under Article 11 of the Law, you can apply to us to:',
        {
          list: [
            'Learn whether your personal data is processed,',
            'Request information about it if it has been processed,',
            'Learn the purpose of processing and whether the data is used accordingly,',
            'Know the third parties in Türkiye or abroad to whom it is transferred,',
            'Request correction if it is incomplete or inaccurate,',
            'Request its deletion or destruction under the conditions set by the Law,',
            'Request that correction, deletion or destruction be notified to third parties who received the data,',
            'Object to a result against you that arises solely from analysis by automated systems,',
            'Claim compensation if you suffer damage because of unlawful processing.',
          ],
        },
      ],
    },
    {
      title: 'How can you apply to us?',
      blocks: [
        'You can send your application signed and in writing to our address above, or to our email address above from an email address that you gave us before and that is registered in our system. You can also apply by registered electronic mail (KEP), secure electronic signature or mobile signature. Applications under the Law must be made in Turkish.',
        'By law, your application must include your full name, your Turkish ID number (or, if you are not a Turkish citizen, your nationality and your passport or ID number), your postal address, your email and phone number if available, and the subject of your request.',
        'We conclude your application as soon as possible and within 30 days at the latest. Applying is free of charge; if the process involves an additional cost, the fee set by the Personal Data Protection Board may be requested.',
      ],
    },
  ],
}

const de: PrivacyText = {
  title: 'Datenschutzhinweis (KVKK)',
  updated: 'Letzte Aktualisierung: 24. Dezember 2026',
  intro:
    'Dieser Hinweis erklärt, wie wir Ihre personenbezogenen Daten verwenden, wenn Sie unsere Website besuchen oder sich bei uns über die Mitgliedschaft informieren. Er wurde gemäß Artikel 10 des türkischen Gesetzes Nr. 6698 zum Schutz personenbezogener Daten (KVKK, „Gesetz“) erstellt.',
  binding: 'Dies ist eine Übersetzung. Bei Abweichungen gilt der türkische Text.',
  company: { name: 'Firma', address: 'Adresse', email: 'E-Mail', phone: 'Telefon' },
  useLabels: { purpose: 'Zweck', basis: 'Rechtsgrundlage' },
  sections: [
    { title: 'Verantwortlicher', blocks: ['Für Ihre personenbezogenen Daten verantwortliches Unternehmen:'] },
    {
      title: 'Welche Daten verarbeiten wir, wozu und auf welcher Rechtsgrundlage?',
      blocks: [
        {
          uses: [
            {
              data: 'Name, Telefon, E-Mail',
              purpose: 'Um Ihre Anfrage zu beantworten und Sie zu kontaktieren',
              basis: 'Unmittelbarer Zusammenhang mit dem Abschluss eines Vertrags (Gesetz, Art. 5/2-c)',
            },
            {
              data: 'Das Paket oder die Villa, für die Sie sich interessieren, und der Inhalt Ihrer Nachricht',
              purpose: 'Um passende Informationen und ein Angebot zur Mitgliedschaft vorzubereiten',
              basis: 'Unmittelbarer Zusammenhang mit dem Abschluss eines Vertrags (Gesetz, Art. 5/2-c)',
            },
            {
              data: 'Ihr Schriftwechsel mit uns',
              purpose: 'Um Ihre Anfrage zu verfolgen und im Streitfall unsere Rechte zu schützen',
              basis: 'Berechtigtes Interesse (Art. 5/2-f); Begründung, Ausübung oder Schutz eines Rechts (Art. 5/2-e)',
            },
            {
              data: 'IP-Adresse, Browser- und Geräteinformationen, Zeitpunkt der Verbindung',
              purpose: 'Um die Website bereitzustellen, zu sichern und Angriffe zu verhindern',
              basis: 'Berechtigtes Interesse (Art. 5/2-f)',
            },
            {
              data: 'Aufgerufene Seite, Herkunft des Besuchs, Land, Browser- und Gerätetyp, Ladegeschwindigkeit der Seite',
              purpose: 'Um zu sehen, wie oft die Website besucht wird und ob sie schnell läuft',
              basis: 'Berechtigtes Interesse (Art. 5/2-f)',
            },
          ],
        },
        'Für eine Anfrage benötigen wir keine besonderen Kategorien von Daten wie Gesundheit oder Religion. Bitte schreiben Sie solche Angaben, Ihre Ausweisnummer oder Ihre Kartendaten nicht in Ihre Nachricht.',
        'Die Kontaktdaten, die Sie uns für eine Anfrage geben, verwenden wir nicht für Werbe- oder Aktionsnachrichten.',
      ],
    },
    {
      title: 'Wie erheben wir Ihre Daten?',
      blocks: [
        {
          list: [
            ...whenForm('Wenn Sie das Anfrageformular auf der Website ausfüllen,'),
            'Wenn Sie uns per E-Mail, Telefon, WhatsApp oder Instagram kontaktieren,',
            'Automatisch über technische Verbindungsdaten, wenn Sie die Website besuchen.',
          ],
        },
        'Schriftliche Kommunikation wird elektronisch, teilweise oder vollständig automatisiert erhoben. Telefonische Angaben werden mündlich entgegengenommen und in unserem System erfasst.',
      ],
    },
    {
      title: 'An wen geben wir Ihre Daten weiter?',
      blocks: [
        'Wir verkaufen Ihre Daten nicht. Wir geben sie nur an die folgenden Empfänger und zu den genannten Zwecken weiter:',
        {
          list: [
            ['Unser E-Mail-Anbieter (Google):', 'Damit Ihre Anfrage uns erreicht und beantwortet werden kann.'],
            ['Unser Hosting- und Sicherheitsanbieter (Cloudflare):', ['Für Betrieb und Schutz der Website sowie zur Messung von Besuchen und Ladegeschwindigkeit.', ...whenForm('Zur Übermittlung des Anfrageformulars an uns.')].join(' ')],
            [
              'Schrift- und Kartenanbieter (Google Fonts, OpenStreetMap):',
              'Damit die Texte und die Karte auf den Villa-Seiten angezeigt werden. Sie erhalten nur technische Verbindungsdaten wie Ihre IP-Adresse.',
            ],
            ['WhatsApp und Instagram (Meta):', 'Nur wenn Sie uns über diese Kanäle schreiben.'],
            ['Zuständige Behörden und Gerichte:', 'Nur bei einer gesetzlichen Verpflichtung.'],
          ],
        },
        'Die Server von Google, Cloudflare, Meta und OpenStreetMap können sich außerhalb der Türkei befinden. Ihre Daten können daher ins Ausland übermittelt werden. Für Übermittlungen ins Ausland gilt Artikel 9 des Gesetzes.',
      ],
    },
    {
      title: 'Wie lange speichern wir Ihre Daten?',
      blocks: [
        'Wir speichern Ihre Daten so lange, wie es für die oben genannten Zwecke erforderlich ist. Entfallen diese Zwecke, werden Ihre Daten gemäß Artikel 7 des Gesetzes gelöscht, vernichtet oder anonymisiert. Sie können die Löschung auch selbst verlangen (siehe Abschnitt 7).',
        'Wenn Sie Mitglied werden, informieren wir Sie gesondert über die während der Mitgliedschaft verarbeiteten Daten.',
      ],
    },
    {
      title: 'Cookies',
      blocks: [
        'Wir verwenden keine Werbe- oder Tracking-Cookies. Besuche und Ladegeschwindigkeit messen wir mit dem Messwerkzeug von Cloudflare, das ohne Cookies arbeitet. Ihre gewählte Sprache und die Information, ob Sie den Startbildschirm bereits gesehen haben, werden nur für die Funktion der Website in Ihrem eigenen Browser gespeichert und nicht an uns übermittelt.',
      ],
    },
    {
      title: 'Ihre Rechte',
      blocks: [
        'Nach Artikel 11 des Gesetzes können Sie bei uns:',
        {
          list: [
            'erfahren, ob Ihre personenbezogenen Daten verarbeitet werden,',
            'Auskunft darüber verlangen, falls sie verarbeitet wurden,',
            'den Zweck der Verarbeitung erfahren und ob die Daten zweckgemäß verwendet werden,',
            'erfahren, an welche Dritten im In- oder Ausland sie übermittelt werden,',
            'die Berichtigung unvollständiger oder unrichtiger Daten verlangen,',
            'unter den gesetzlichen Voraussetzungen die Löschung oder Vernichtung verlangen,',
            'verlangen, dass Berichtigung, Löschung oder Vernichtung den Dritten mitgeteilt wird, die die Daten erhalten haben,',
            'einem Ergebnis zu Ihrem Nachteil widersprechen, das ausschließlich auf automatisierter Analyse beruht,',
            'Schadenersatz verlangen, wenn Ihnen durch rechtswidrige Verarbeitung ein Schaden entsteht.',
          ],
        },
      ],
    },
    {
      title: 'Wie können Sie einen Antrag stellen?',
      blocks: [
        'Sie können Ihren Antrag unterschrieben und schriftlich an unsere oben genannte Adresse senden oder an unsere oben genannte E-Mail-Adresse, und zwar von einer E-Mail-Adresse, die Sie uns zuvor mitgeteilt haben und die in unserem System registriert ist. Möglich sind auch registrierte elektronische Post (KEP), sichere elektronische Signatur und mobile Signatur. Anträge nach dem Gesetz müssen auf Türkisch gestellt werden.',
        'Ihr Antrag muss gesetzlich Ihren vollständigen Namen, Ihre türkische Identitätsnummer (oder, wenn Sie keine türkische Staatsangehörigkeit haben, Ihre Staatsangehörigkeit und Ihre Pass- oder Ausweisnummer), Ihre Zustelladresse, falls vorhanden E-Mail und Telefonnummer sowie den Gegenstand Ihres Antrags enthalten.',
        'Wir schließen Ihren Antrag so schnell wie möglich ab, spätestens innerhalb von 30 Tagen. Der Antrag ist kostenlos; verursacht die Bearbeitung zusätzliche Kosten, kann die vom Ausschuss für den Schutz personenbezogener Daten festgelegte Gebühr verlangt werden.',
      ],
    },
  ],
}

const ru: PrivacyText = {
  title: 'Уведомление о персональных данных (KVKK)',
  updated: 'Последнее обновление: 24 декабря 2026 г.',
  intro:
    'В этом уведомлении описано, как мы используем ваши персональные данные, когда вы посещаете наш сайт или обращаетесь к нам за информацией о членстве. Оно подготовлено в соответствии со статьёй 10 Закона Турции № 6698 о защите персональных данных (KVKK, далее — Закон).',
  binding: 'Это перевод. При расхождениях применяется текст на турецком языке.',
  company: { name: 'Компания', address: 'Адрес', email: 'Эл. почта', phone: 'Телефон' },
  useLabels: { purpose: 'Цель', basis: 'Правовое основание' },
  sections: [
    { title: 'Ответственный за данные', blocks: ['Компания, ответственная за ваши персональные данные:'] },
    {
      title: 'Какие данные мы обрабатываем, зачем и на каком основании?',
      blocks: [
        {
          uses: [
            {
              data: 'Имя и фамилия, телефон, эл. почта',
              purpose: 'Ответить на ваш запрос и связаться с вами',
              basis: 'Непосредственная связь с заключением договора (Закон, ст. 5/2-c)',
            },
            {
              data: 'Интересующий вас пакет или вилла и текст вашего сообщения',
              purpose: 'Подготовить подходящую вам информацию и предложение о членстве',
              basis: 'Непосредственная связь с заключением договора (Закон, ст. 5/2-c)',
            },
            {
              data: 'Ваша переписка с нами',
              purpose: 'Сопровождать ваш запрос, а в случае спора — защищать наши права',
              basis: 'Законный интерес (ст. 5/2-f); установление, осуществление или защита права (ст. 5/2-e)',
            },
            {
              data: 'IP-адрес, сведения о браузере и устройстве, время подключения',
              purpose: 'Обеспечить работу и безопасность сайта, предотвращать атаки',
              basis: 'Законный интерес (ст. 5/2-f)',
            },
            {
              data: 'Просмотренная страница, источник перехода на сайт, страна, тип браузера и устройства, скорость загрузки страницы',
              purpose: 'Чтобы видеть, сколько посещений у сайта и быстро ли он работает',
              basis: 'Законный интерес (ст. 5/2-f)',
            },
          ],
        },
        'Для запроса нам не нужны особые категории данных, например сведения о здоровье или религии. Пожалуйста, не указывайте в сообщении такие сведения, номер удостоверения личности или данные карты.',
        'Контактные данные, которые вы оставляете для запроса, мы не используем для рекламных рассылок.',
      ],
    },
    {
      title: 'Как мы получаем ваши данные?',
      blocks: [
        {
          list: [
            ...whenForm('когда вы заполняете форму запроса на сайте;'),
            'когда вы обращаетесь к нам по эл. почте, телефону, через WhatsApp или Instagram;',
            'автоматически, через технические данные подключения, когда вы посещаете сайт.',
          ],
        },
        'Письменные обращения поступают в электронном виде и обрабатываются частично или полностью автоматически. Сведения, сообщённые по телефону, принимаются устно и вносятся в нашу систему учёта.',
      ],
    },
    {
      title: 'Кому мы передаём ваши данные?',
      blocks: [
        'Мы не продаём ваши данные. Мы передаём их только следующим получателям и только в указанных целях:',
        {
          list: [
            ['Наш почтовый сервис (Google):', 'чтобы ваш запрос дошёл до нас и мы могли на него ответить.'],
            ['Наш хостинг и сервис безопасности (Cloudflare):', ['для работы и защиты сайта, а также для измерения посещений и скорости страниц.', ...whenForm('Для передачи нам формы запроса.')].join(' ')],
            [
              'Сервисы шрифтов и карт (Google Fonts, OpenStreetMap):',
              'для отображения текста на страницах и карты на страницах вилл. Они получают только технические данные подключения, например IP-адрес.',
            ],
            ['WhatsApp и Instagram (Meta):', 'только если вы сами пишете нам через эти каналы.'],
            ['Уполномоченные государственные органы и суды:', 'только при наличии правовой обязанности.'],
          ],
        },
        'Серверы Google, Cloudflare, Meta и OpenStreetMap могут находиться за пределами Турции, поэтому ваши данные могут передаваться за границу. К такой передаче применяется статья 9 Закона.',
      ],
    },
    {
      title: 'Как долго мы храним ваши данные?',
      blocks: [
        'Мы храним ваши данные столько, сколько это необходимо для указанных выше целей. Когда эти цели отпадают, данные удаляются, уничтожаются или обезличиваются в соответствии со статьёй 7 Закона. Вы также можете сами попросить удалить ваши данные (см. раздел 7).',
        'Если вы станете членом клуба, мы отдельно сообщим вам о данных, обрабатываемых в период членства.',
      ],
    },
    {
      title: 'Файлы cookie',
      blocks: [
        'Мы не используем рекламные и отслеживающие файлы cookie. Посещения и скорость страниц мы измеряем инструментом Cloudflare, который не использует файлы cookie. Выбранный язык и отметка о том, что вы уже видели начальную заставку, хранятся только в вашем браузере, чтобы сайт работал правильно; нам эти сведения не отправляются.',
      ],
    },
    {
      title: 'Ваши права',
      blocks: [
        'В соответствии со статьёй 11 Закона вы можете обратиться к нам, чтобы:',
        {
          list: [
            'узнать, обрабатываются ли ваши персональные данные;',
            'запросить информацию об обработке, если она велась;',
            'узнать цель обработки и используются ли данные по назначению;',
            'узнать, каким третьим лицам в Турции или за рубежом они переданы;',
            'потребовать исправления неполных или неверных данных;',
            'потребовать удаления или уничтожения данных на условиях, предусмотренных Законом;',
            'потребовать уведомить об исправлении, удалении или уничтожении третьих лиц, получивших данные;',
            'возразить против неблагоприятного для вас результата, полученного исключительно путём автоматического анализа;',
            'потребовать возмещения ущерба, причинённого незаконной обработкой.',
          ],
        },
      ],
    },
    {
      title: 'Как к нам обратиться?',
      blocks: [
        'Вы можете направить подписанное письменное заявление на наш адрес, указанный выше, или написать на указанную выше эл. почту с адреса, который вы ранее нам сообщили и который зарегистрирован в нашей системе. Также можно обратиться через зарегистрированную электронную почту (KEP), с защищённой электронной или мобильной подписью. Заявления по Закону подаются на турецком языке.',
        'По закону в заявлении нужно указать имя и фамилию, турецкий идентификационный номер (для иностранцев — гражданство и номер паспорта или удостоверения личности), почтовый адрес, эл. почту и телефон при наличии, а также предмет обращения.',
        'Мы рассматриваем заявление в кратчайший срок, не позднее 30 дней. Обращение бесплатно; если его выполнение требует дополнительных расходов, может взиматься плата, установленная Советом по защите персональных данных.',
      ],
    },
  ],
}

export const privacy: Record<Lang, PrivacyText> = { tr, en, de, ru }
