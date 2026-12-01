# 3D Scroll Animasyonu: Exploded-View Kulaklık

Scroll ile kontrol edilen bir canvas image sequence. Kulaklık, sayfa kaydırıldıkça parçalarına ayrılıyor ve parçaların yanında açıklamalar beliriyor. Video etiketi kullanılmıyor; 100 kare tek tek canvas'a çiziliyor.

![Önizleme](docs/preview.png)

**Canlı demo:** https://ytscript.github.io/3d-marshall/

> Ticari olmayan bir portfolyo demosudur. Marshall ile bir bağlantısı yoktur; Marshall adı ve logosu sahibine aittir. Ürün görselleri yapay zekâ ile üretilmiş bir videodan alınmıştır, metinler ve teknik değerler temsilidir.

## Nasıl çalışıyor

**Kare hazırlığı (FFmpeg + Python)**
- Kaynak videodan 121 kare alındı (784×1180, 24 fps).
- Köşelerdeki filigranlar kırpıldı, arka planı beyaza solan son 21 kare atıldı.
- Dizi ters çevrildi: önce birleşik ürün, scroll ilerledikçe patlama.
- Arka plandaki vinyet, karelerden düz bir yüzey olarak modellenip çıkarıldı (flat-field). Her karenin parlaklığı eşitlendi, böylece arka plan tek bir renge indi.
- İki set üretildi, WEBP kalite 80:

| Set | Çözünürlük | Boyut |
|---|---|---|
| Masaüstü | 784×1044 | 2.2 MB |
| Mobil | 640×852 | 1.7 MB |

**Çizim** ([src/lib/frame-sequence.ts](src/lib/frame-sequence.ts))
- Canvas `devicePixelRatio`'ya göre ölçekleniyor (en fazla 2×).
- Görsel cover mantığıyla büyütülüyor, ama ürünün kapladığı alan hiçbir ekranda kesilmiyor ([src/lib/layout.ts](src/lib/layout.ts)).
- Görselin kenarları degradelerle sayfa zeminine eriyor. Sayfa rengi çalışma anında ilk karenin kenar piksellerinden okunuyor, bu yüzden canvas ile sayfa arasında sınır görünmüyor.
- Scroll kesirli bir kare değeri üretiyor (ör. 42.37). Komşu iki kare bu orana göre harmanlanıyor, görüntü her ekran karesinde güncelleniyor. Aynı görüntü ikinci kez çizilmiyor.

**Scroll ve yükleme**
- Lenis ile yumuşak kaydırma. GSAP ScrollTrigger ile 400vh boyunca `position: sticky` bir sahne; metin blokları, çizgiler, parça işaretleri ve çerçevedeki kare sayacı tek bir zaman çizelgesinde.
- İlk kare öncelikli yükleniyor ve hemen çiziliyor. Kalanlar kabadan inceye sırayla iniyor, yükleme yüzdesi gösteriliyor.
- Ekran genişliğine göre masaüstü ya da mobil set seçiliyor.
- `prefers-reduced-motion` açıksa animasyon yerine son kare statik gösteriliyor.

## Teknolojiler

Next.js 16 (App Router, statik export) · TypeScript · Tailwind CSS 4 · GSAP ScrollTrigger · Lenis · FFmpeg

## Yerelde çalıştırma

```bash
npm install
npm run dev
```

Ardından http://localhost:3000 adresini aç.

## Düzenleme

| Ne | Dosya |
|---|---|
| Marka adı, sayfa metinleri, teknik özellikler | [src/config/site.ts](src/config/site.ts) |
| Scroll sırasında beliren metin blokları (konum, metin, gösterdiği parça) | [src/config/annotations.ts](src/config/annotations.ts) |
| Kare sayısı, scroll uzunluğu, mobil eşiği | [src/config/sequence.ts](src/config/sequence.ts) |

## GitHub Pages'e yayınlama

1. Repoyu GitHub'a gönder (`main` dalı).
2. **Settings → Pages → Build and deployment → Source** ayarını **GitHub Actions** yap. "Deploy from a branch" seçili kalırsa Next.js derlenmez, repo olduğu gibi yayınlanır.
3. Her push'ta [.github/workflows/deploy.yml](.github/workflows/deploy.yml) statik siteyi derleyip yayınlar. Repo adı `basePath` olarak otomatik ayarlanır. Workflow'u elle çalıştırmak için: **Actions → Deploy to GitHub Pages → Run workflow**.
