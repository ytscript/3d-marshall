/** Change the brand name here; it is used across the whole page. */
export const BRAND = "Marshall";

export const site = {
  brand: BRAND,
  nav: [
    { label: "Genel Bakış", href: "#overview" },
    { label: "Özellikler", href: "#features" },
    { label: "Teknik Özellikler", href: "#specs" },
  ],
  navCta: { label: "Nasıl yapıldı", href: "#how" },
  hero: {
    eyebrow: "Kablosuz ANC kulaklık",
    tagline: "Sessizlik, yeniden tasarlandı.",
    sub: "Hibrit ANC · 40mm özel sürücü · 40 saat",
  },
  features: {
    label: "Özellikler",
    title: "Her detay, tek bir amaç için: ses.",
    items: [
      {
        stat: "−42 dB",
        title: "Hibrit aktif gürültü engelleme",
        body: "Altı mikrofon ortamı saniyede 50.000 kez dinler. Uçak motoru da kafe uğultusu da geride kalır.",
        wide: true,
      },
      { stat: "360°", title: "Uzamsal ses", body: "Dinamik baş takibiyle ses, siz döndükçe sahnede sabit kalır." },
      { stat: "40 sa", title: "Batarya", body: "ANC açıkken 40, kapalıyken 60 saate kadar dinleme." },
      { stat: "15 dk", title: "Hızlı şarj", body: "15 dakikalık USB-C şarjla 10 saat müzik." },
      { stat: "2", title: "Multipoint", body: "Dizüstü ve telefon arasında kesintisiz geçiş." },
      {
        stat: "250 g",
        title: "Hafif, katlanabilir",
        body: "Alüminyum gövde ve memory foam yastıklar. Gün boyu konfor, çantada küçük yer.",
        wide: true,
      },
    ],
  },
  specs: {
    label: "Teknik Özellikler",
    title: `Rakamlarla ${BRAND}.`,
    note: "Konsept içerik: değerler temsilidir.",
    groups: [
      {
        title: "Ses",
        rows: [
          ["Sürücü", "40 mm özel dinamik sürücü"],
          ["Frekans yanıtı", "20 Hz – 40 kHz"],
          ["Empedans", "32 Ω"],
          ["Hi-Res Audio", "Kablolu ve kablosuz (LDAC)"],
        ],
      },
      {
        title: "Gürültü engelleme",
        rows: [
          ["Tip", "Hibrit ANC"],
          ["Mikrofon", "6 adet (4 ANC, 2 görüşme)"],
          ["Modlar", "ANC, Şeffaf, Kapalı"],
        ],
      },
      {
        title: "Batarya",
        rows: [
          ["Dinleme süresi", "40 sa (ANC açık) · 60 sa (ANC kapalı)"],
          ["Hızlı şarj", "15 dk → 10 sa"],
          ["Tam şarj", "2 sa, USB-C"],
        ],
      },
      {
        title: "Bağlantı",
        rows: [
          ["Bluetooth", "5.4, LE Audio"],
          ["Codec", "SBC, AAC, LDAC"],
          ["Multipoint", "2 cihaz"],
          ["Kablolu", "3.5 mm, USB-C ses"],
        ],
      },
      {
        title: "Tasarım",
        rows: [
          ["Ağırlık", "250 g"],
          ["Malzeme", "Alüminyum, protein deri, memory foam"],
          ["Katlanabilir", "Evet"],
          ["Renk", "Grafit"],
        ],
      },
    ],
  },
  how: {
    label: "Nasıl yapıldı",
    title: "Videodan scroll'a bağlı 100 kare.",
    lead: "Yapay zekâ ile üretilmiş bir exploded-view videosundan çıkarılan kareler, scroll pozisyonuna göre canvas üzerine çiziliyor. Video etiketi yok; her kare tek tek kontrol ediliyor.",
    figures: [
      ["100", "kare"],
      ["2.2 MB", "masaüstü seti, 784 px"],
      ["1.7 MB", "mobil seti, 640 px"],
      ["400vh", "scroll mesafesi"],
    ],
    steps: [
      [
        "Kare çıkarma",
        "FFmpeg ile 121 kare alındı. Köşelerdeki filigranlar kırpıldı, arka planı beyaza solan son kareler atıldı ve dizi ters çevrildi: önce birleşik ürün, scroll ilerledikçe patlama. Kareler WEBP (kalite 80) olarak kaydedildi.",
      ],
      [
        "Arka plan düzeltmesi",
        "Videodaki vinyet, karelerden düz bir yüzey olarak modellenip çıkarıldı (flat-field) ve her karenin parlaklığı eşitlendi. Sayfa rengi çalışma anında ilk karenin kenar piksellerinden okunuyor; canvas ile sayfa arasında sınır yok.",
      ],
      [
        "Canvas çizimi",
        "Canvas devicePixelRatio'ya göre ölçekleniyor. Görsel cover mantığıyla büyütülüyor ama ürün hiçbir ekranda kesilmiyor; kenarlar zemine eriyor. Komşu iki kare scroll'un kesirli konumuna göre harmanlandığı için görüntü her ekran karesinde güncelleniyor, aynı görüntü ikinci kez çizilmiyor.",
      ],
      [
        "Scroll",
        "Lenis ile yumuşak kaydırma, GSAP ScrollTrigger ile 400vh boyunca sticky bir sahne. Metin blokları, ince çizgiler, parça işaretleri ve çerçevedeki kare sayacı aynı zaman çizelgesine bağlı.",
      ],
      [
        "Yükleme",
        "İlk kare öncelikli yüklenip hemen çiziliyor, kalanlar kabadan inceye sırayla iniyor ve yüzde göstergesi ilerliyor. Ekran genişliğine göre masaüstü ya da mobil set seçiliyor; reduced-motion açıksa son kare statik gösteriliyor.",
      ],
    ],
    stack: "Next.js (App Router) · TypeScript · Tailwind CSS · GSAP ScrollTrigger · Lenis · FFmpeg",
  },
  frame: {
    badge: "Portfolyo demosu",
    stack: "Canvas image sequence · GSAP ScrollTrigger · Lenis",
    stackShort: "Canvas · GSAP",
    disclaimer: `Konsept çalışma · Resmî ${BRAND} sitesi değildir`,
    disclaimerShort: "Resmî site değildir",
  },
  footer: {
    label: "Konsept çalışma",
    note: `Bu sayfa, scroll ile kontrol edilen animasyon tekniğini göstermek için hazırlanmış ticari olmayan bir portfolyo demosudur. ${BRAND} ile bir bağlantısı yoktur; ${BRAND} adı ve logosu sahibine aittir. Ürün görselleri yapay zekâ ile üretilmiş bir videodan alınmıştır, metinler ve teknik değerler temsilidir.`,
  },
} as const;
