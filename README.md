# BlokKod Atölyesi

Ortaokul öğrencileri için blok tabanlı kodlama uygulaması. Öğrenciler blokları sıralayarak robotu labirentte bayrağa götürür, yıldız toplar ve kaplumbağa ile geometrik şekiller çizer. Uygulama tarayıcıda çalışır, kurulum gerektirmez; tablet, akıllı telefon, akıllı tahta ve bilgisayar uyumludur.

## Özellikler

- **10 robot görevi**: sıralama → döngü → iç içe döngü → koşul → algoritma (sol el kuralı)
- **7 kaplumbağa çizimi**: kare, üçgen, altıgen, merdiven, yıldız, kare çiçek, serbest çizim
- **Robotik Atölyesi (Arduino / Tinkercad benzeri)**: BlokKart UNO kartına LED (6 renk), fan, buzzer, anahtar, buton, ışık / sıcaklık / mesafe sensörü bağlanır. Kablo, parçanın ucundaki noktadan karttaki pine sürüklenerek ya da listeden pin seçilerek bağlanır. 2B ve 3B görünüm. Arduino blokları (Pini ayarla, Güç ayarla/PWM, Ses çal, Bekle, Eğer, Sürekli tekrarla, Seri ekrana yaz) ve gerçek Arduino C++ kodu görünümü. 8 aşamalı görev: İlk LED → Blink → Trafik lambası → Anahtarlı lamba → Butonlu fan → Gece lambası → Akıllı vantilatör → Park sensörü, ve Serbest Devre.
- **Araç Kitleri**: İki bölümlü ekran: sağda **Atölye** (Montaj + Kod), solda **Test Alanı** (2B/3B), ikisi aynı anda görünür. Montajda doğru kit araca takılır/sökülür, motorlar ve sensörler kite bağlanır/sökülür; takılı olmayan parçayı kullanan program uyarı verir. Kitler aşama aşama:
  - **Basit Kit – Araba**: tekerlek motorları (ileri, geri, sağ, sol), mesafe ve çizgi sensörleri → İlk sürüş, Viraj, **Engelden kaçan araba**, **Çizgi izleyen araba**
  - **Orta Kit – Model uçak**: motor gücü, yükseklik ve yön dümeni, irtifa ve hız sensörü → Kalkış, Güvenli iniş, Otomatik pilot
  - **Uzman Kit – Drone**: kalk, in, yüksel, alçal, ileri uç, dön; yükseklik, engel, hedef alan ve batarya sensörü → Kalkış ve iniş, Halka parkuru, Engel sensörlü drone
  - **Uzman+ Kit – SİHA / İHA**: GPS ile noktaya git, kamera ile fotoğraf, batarya ve üsse uzaklık sensörü → Keşif görevi, Devriye ve batarya yönetimi
  - “Kodu gör”: araba ve uçakta Arduino (C++), drone ve SİHA’da Python kodu
- **Sahne içinde kod paneli**: Panel sağa, sola ya da alta taşınabilir (dikey telefonda otomatik alta geçer). Saydamlığı ayarlanabilir, kenarındaki tutamaçtan büyütülüp küçültülebilir, gizlenebilir. Bloklar − / + ile büyütülüp küçültülür.
- **Sahneyi kaydırma ve yakınlaştırma**: 2B sahnede parmakla/fareyle sürükleyerek kaydır, iki parmakla ya da tekerlekle yakınlaştır, “Ortala” ile sıfırla. 3B'de tek parmak döndürür, iki parmak yakınlaştırır ve kaydırır.
- **10 karakter**: Robot, Araba, Kız, Erkek, Top, Robot Kedi, Köpek, Penguen, UFO, Kaplumbağa
- **Dersler**: Araç Kitleri'nde kolaydan zora 3 animasyonlu anlatım dersi (Araba nasıl gider? · Sensörler ve “Eğer” · Otonom drone uçuşu). Önce kısa anlatım ekranları, sonra program canlı çalışırken her blokta ne olduğu adım adım anlatılır; ders bitince ilgili göreve geçilir.
- **Puan**: Her öğrenci 1000 puanla başlar; görevleri çözdükçe puan artar, ipucu ve cevap kullandıkça azalır.
- **Sayı kutuları**: Bekle, Tekrarla gibi bloklarda sayı − / + ile ya da doğrudan yazılarak girilir (Bekle bloğu saniye karşılığını da gösterir).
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
2. Zip dosyasını bilgisayarda açın. `blokkod-atolyesi` klasörünün **içindeki** her şeyi (index.html, README.md, css, js, lib klasörleri) GitHub'da **Add file → Upload files** sayfasına bilgisayardan sürükleyip bırakın. Klasörler bozulmadan yüklenir.
   > Telefondan yüklerken klasörler genelde kaybolur ve dosyalar tek tek yüklenir; bu yüzden yüklemeyi bilgisayardan yapın.
3. **Settings → Pages** bölümünde *Source* olarak **Deploy from a branch**, dal olarak **main** ve klasör olarak **/ (root)** seçip kaydedin.
4. Birkaç dakika sonra uygulama `https://KULLANICI-ADI.github.io/blokkod-atolyesi/` adresinde açılır.

## Kullanılan kütüphaneler

Tüm kütüphaneler `lib/` klasöründe, uygulamanın içinde gelir. İnternetteki sunuculara (CDN) bağlı değildir; okul ağında, mobil veride, hatta internet olmadan da açılır.

- [Bootstrap 5.3](https://getbootstrap.com/) ve Bootstrap Icons
- [SortableJS](https://sortablejs.github.io/Sortable/) — sürükle-bırak
- [Three.js r128](https://threejs.org/) — 3B sahne
- Nunito yazı tipi (Fontsource)

## Dosya yapısı

GitHub'a **bütün klasörlerle birlikte** yükleyin:

```
index.html
README.md
css/style.css
js/app.js
lib/bootstrap/...
lib/bootstrap-icons/...   (fonts klasörü dahil)
lib/nunito/...            (files klasörü dahil)
lib/sortable/Sortable.min.js
lib/three/three.min.js
```

Bir dosya eksik ya da yanlış klasördeyse ana sayfada kırmızı bir uyarı hangi dosyanın bulunamadığını gösterir.

## Sorun giderme

- **Başlıklar görünüyor ama bölümler görünmüyor:** `js/app.js` veya `lib` klasörü yüklenmemiştir. Ana sayfadaki kırmızı uyarı hangi dosyanın eksik olduğunu söyler.
- **Değişiklik telefonda görünmüyor:** GitHub Pages yeni sürümü birkaç dakikada yayınlar; tarayıcıda sayfayı yenileyin veya önbelleği temizleyin.
