# BlokKod Atölyesi

Ortaokul öğrencileri için blok tabanlı kodlama uygulaması. Öğrenciler blokları sıralayarak robotu labirentte bayrağa götürür, yıldız toplar ve kaplumbağa ile geometrik şekiller çizer. Uygulama tarayıcıda çalışır, kurulum gerektirmez; tablet, akıllı telefon, akıllı tahta ve bilgisayar uyumludur.

## Özellikler

- **10 robot görevi**: sıralama → döngü → iç içe döngü → koşul → algoritma (sol el kuralı)
- **7 kaplumbağa çizimi**: kare, üçgen, altıgen, merdiven, yıldız, kare çiçek, serbest çizim
- **Sahne içinde kod paneli**: Bloklar sahnenin sağındaki panelde. Saydamlığı ayarlanabilir, kenarından sürüklenerek genişletilebilir, gizlenebilir. Çalışırken otomatik saydamlaşır.
- **2B ve 3B sahne**: 3B'de kamera parmakla/fareyle döndürülür, iki parmakla yakınlaştırılır.
- **10 karakter**: Robot, Araba, Kız, Erkek, Top, Robot Kedi, Köpek, Penguen, UFO, Kaplumbağa
- **Puan ve yıldız**, her bölümde **2 ipucu**, 2 ipucundan sonra **cevabı göster** (en fazla 3 bölümde)
- **Sertifika**: Tüm bölümleri bitiren öğrenciye adının yazılı olduğu sertifika (PNG)
- **Öğretmen paneli**: öğrenci listesi, puan verme, cevap hakkı yenileme, istenen öğrenciye sertifika
- **Ayarlar**: 10 tema, yazı boyutu (A− / A+), ekran ölçeği, ses düzeyi, ses kapatma, arka plan müziği
- Dikey ve yatay ekranda çalışır.

## Öğretmen girişi

Ana sayfanın altındaki **Öğretmen girişi** bağlantısı ya da Ayarlar menüsü. Şifre: `a1s2d3`

Şifreyi değiştirmek için `js/app.js` dosyasında `TEACHER_PW` değerini düzenleyin.

> Not: Uygulama tamamen tarayıcıda çalıştığı için şifre kodun içinde görünür. Sınıf kullanımı için yeterlidir, gerçek bir güvenlik önlemi değildir.

## Veriler nerede saklanır?

Öğrenci adları, puanlar ve programlar uygulamanın açıldığı cihazın tarayıcısında (localStorage) saklanır. Her tablet / bilgisayar kendi kayıtlarını tutar; cihazlar arasında paylaşılmaz.

## GitHub Pages'te yayınlama

1. GitHub'da yeni bir depo (repository) oluşturun, örneğin `blokkod-atolyesi`.
2. Bu klasördeki dosyaları **klasör yapısını bozmadan** yükleyin:
   ```
   index.html
   css/style.css
   js/app.js
   README.md
   ```
   (Depo sayfasında **Add file → Upload files** ile klasörleri sürükleyip bırakabilirsiniz.)
3. **Settings → Pages** bölümünde *Source* olarak **Deploy from a branch**, dal olarak **main** ve klasör olarak **/ (root)** seçip kaydedin.
4. Birkaç dakika sonra uygulama `https://KULLANICI-ADI.github.io/blokkod-atolyesi/` adresinde açılır.

## Kullanılan kütüphaneler (CDN)

- [Bootstrap 5.3](https://getbootstrap.com/) ve Bootstrap Icons
- [SortableJS](https://sortablejs.github.io/Sortable/) — sürükle-bırak
- [Three.js r128](https://threejs.org/) — 3B sahne
- Nunito yazı tipi (Fontsource)

İnternet bağlantısı gereklidir (kütüphaneler CDN'den yüklenir).

## Dosya yapısı

| Dosya | İçerik |
|---|---|
| `index.html` | Sayfa yapısı, ekranlar ve pencereler |
| `css/style.css` | Tasarım, temalar, telefon/tablet uyumu |
| `js/app.js` | Bloklar, görevler, 2B/3B sahne, karakterler, puan, ipucu, sertifika, öğretmen paneli |
