# BlokKod Atölyesi

Ortaokul öğrencileri için blok tabanlı kodlama uygulaması. Öğrenciler blokları sıralayarak robotu labirentte bayrağa götürür, yıldız toplar ve kaplumbağa ile geometrik şekiller çizer. Uygulama tarayıcıda çalışır, kurulum gerektirmez; tablet, akıllı telefon, akıllı tahta ve bilgisayar uyumludur.

## Özellikler

- **10 robot görevi**: sıralama → döngü → iç içe döngü → koşul → algoritma (sol el kuralı)
- **7 kaplumbağa çizimi**: kare, üçgen, altıgen, merdiven, yıldız, kare çiçek, serbest çizim
- **Robotik Atölyesi (Arduino / Tinkercad benzeri)**: BlokKart UNO kartına LED (6 renk), fan, buzzer, anahtar, buton, ışık / sıcaklık / mesafe sensörü bağlanır. Kablo, parçanın ucundaki noktadan karttaki pine sürüklenerek ya da listeden pin seçilerek bağlanır. 2B ve 3B görünüm. Arduino blokları (Pini ayarla, Güç ayarla/PWM, Ses çal, Bekle, Eğer, Sürekli tekrarla, Seri ekrana yaz) ve gerçek Arduino C++ kodu görünümü. 8 aşamalı görev: İlk LED → Blink → Trafik lambası → Anahtarlı lamba → Butonlu fan → Gece lambası → Akıllı vantilatör → Park sensörü, ve Serbest Devre.
- **Araç Kitleri**: İki bölümlü ekran: sağda **Atölye** (Montaj + Kod), solda **Test Alanı** (2B/3B), ikisi aynı anda görünür. Montajda doğru kit araca takılır/sökülür, motorlar ve sensörler kite bağlanır/sökülür; takılı olmayan parçayı kullanan program uyarı verir. Kitler aşama aşama:
  - **Basit Kit – Araba**: tekerlek motorları (ileri, geri, sağ, sol); mesafe, çizgi, ışık ve yağmur sensörleri; farlar ve silecek motoru → İlk sürüş, Viraj, **Engelden kaçan araba**, **Çizgi izleyen araba**, **Kendi Çizgini Çiz** (sahneye “Çiz” düğmesiyle kendi siyah çizgini çizersin, araba onu takip eder), **Akıllı Farlar** (ışık sensörü tünelde farları yakar, çıkışta söndürür), **Yağmur Sensörü ve Silecekler** (yağmurlu bölgede silecekler çalışır)
  - **Orta Kit – Model uçak**: motor gücü, yükseklik ve yön dümeni, irtifa ve hız sensörü → Kalkış, Güvenli iniş, Otomatik pilot
  - **Uzman Kit – Drone**: kalk, in, yüksel, alçal, ileri uç, dön; yükseklik, engel, hedef alan ve batarya sensörü sıcaklık sensörü ve su pompası → Kalkış ve iniş, Halka parkuru, Engel sensörlü drone, **Orman Yangını** (sıcaklıkla yangının üstünü bul, su bırak, in)
  - **Uzman+ Kit – SİHA / İHA**: GPS ile noktaya git, kamera ile fotoğraf, batarya ve üsse uzaklık sensörü termal kamera → Keşif görevi, Devriye ve batarya yönetimi, **Arama-Kurtarma** (kayıp kişi her denemede başka noktada; termal kamerayla bul, konum bildir)
  - “Kodu gör”: araba ve uçakta Arduino (C++), drone ve SİHA’da Python kodu
- **Labirent Çözen Robot** (yeni bölüm, 11 görev): Gerçek robotların algoritmalarını aşama aşama öğretir. Labirentler her turda rastgele üretilir; ezber kod işe yaramaz, algoritma 2–3 farklı labirentte de çalışmalıdır.
  - 1. Basamak: Şaşkın Fare (rastgele yürüyüş)
  - 2. Basamak: Sağ El Kuralı, Sol El Kuralı (sağ el ile adım karşılaştırması), Ada Tuzağı (duvar takibinin sonsuz döngüye girdiğini keşfetme), Yol Kısaltma (L/S/R/B kararları ve LBR→B gibi kurallarla hız turu)
  - 3. Basamak: İşaret Bırakan Robot (Trémaux fikri, “İşaret bırak” + “En az işaretli yöne dön”), Hafızalı Kaşif (çıkmazlardaki yıldızları toplama)
  - 4. Basamak: Sayılarla Hedefe (taşkın doldurma, karelerde hedefe uzaklık), Bilinmeyen Labirent (Micromouse gibi; soluk duvarlar bilinmiyor, “Duvarları ölç” ile öğrenilir), Keşif ve Hız Turu
  - 5. Basamak · Karar zamanı: Ortadaki Hazine (ada), Pil Az! (sadece en kısa yola yeten pil), Hafızasız Robot. Öğrenci durumu okur, algoritma kartlarındaki güçlü/zayıf yanlara bakarak algoritmasını seçer, seçimi hakkında geri bildirim alır ve sonra kodlar. İlk seçimi riskliyse en fazla 2 yıldız alır.
  - **Adım adım dersler** (7 ders: Şaşkın Fare, Sağ El, Sol El, Ada Tuzağı, Yol Kısaltma, İşaret Bırakan Robot, Taşkın Doldurma): algoritma önce anlatılır, sonra kod blok blok yazılır (her blok paletten kod alanına uçar ve “Neden bu blok?” notu çıkar), robot alt yazılarla çalıştırılır, güçlü/zayıf yanlar gösterilir ve kısa bir soru sorulur. Oynat/Duraklat, Geri, İleri ve Yavaş/Normal/Hızlı animasyon hızı vardır. Ana sayfadaki ders satırından ya da Algoritma Kartı'ndaki “Adım adım ders” düğmesinden başlar.
  - **Algoritma Sınavı**: 18 soruluk havuzdan karışık 10 soru; her sorudan sonra açıklama, sonunda öğrencinin adını taşıyan indirilebilir **sonuç kartı** (PNG). 8 ve üzeri doğru “Algoritma Bilgini” rozeti kazandırır.
  - **Çalışma Kâğıtları (PDF)**: `calisma-kagitlari/` klasöründe 7 algoritma için yazdırılabilir A4 etkinlik sayfası + cevap anahtarı (Şaşkın Fare, Sağ El, Sağ El/Sol El karşılaştırma, Ada Tuzağı, Yol Kısaltma, İşaret Bırakan Robot, Taşkın Doldurma) ve hepsi bir arada `tum-calisma-kagitlari.pdf`. Uygulamada “Çalışma Kâğıtları” düğmesinden indirilir.
  - Bonus: Algoritma Yarışı (5 robot aynı labirentte; önce tahmin et, sonra izle)
  - Her algoritmanın **Algoritma Kartı** (hikâye, kurallar, bloklarla hali, güçlü/zayıf yanı, yarışmalarda kullanımı) ve **Animasyonla izle** gösterimi vardır. Sahne 2B/3B; kod paneli sahnenin içinde taşınır, büyütülür/küçültülür, saydamlığı ayarlanır.
- **Adım adım çalıştırma**: ⏭ düğmesiyle program her basışta bir blok ilerler; sıradaki blok sarı yanar, “Eğer” bloklarında koşulun DOĞRU mu YANLIŞ mı olduğu yazılır. Araç simülasyonu adım beklerken durur. ▶ ile kalan program normal hızda devam eder.
- **Hata ipucu balonu**: Program başarısız olunca ne olduğunu ve neye bakılacağını anlatan ücretsiz bir balon çıkar (ör. “Robot bayrağa 2 kare uzakta kaldı”, “Sensöre bakan Eğer bloğunu Sürekli tekrarla içine koy”). Balondan tek dokunuşla adım adım izlemeye geçilir.
- **Kendi Labirentini Tasarla**: Öğrenci duvar, yol, robot, bayrak ve yıldız yerleştirerek labirent yapar; robotun yönünü ve kullanılacak blokları seçer. Uygulama labirentin çözülebilir olduğunu kontrol eder. “Kaydet ve paylaş” bir bağlantı ve kod verir; arkadaş bağlantıyı açınca ya da kodu “Arkadaşımın kodunu gir”e yapıştırınca labirenti oynar. Tasarım labirentleri puan vermez, rozet kazandırır.
- **Robot El (robotik kol)**: Labirent Çözen Robot bölümünün altında, 6 eklemli (taban, omuz, dirsek, bilek, bilek dönüşü, kıskaç) Braccio benzeri bir kol. Sahne 2B'de **üstten ve yandan görünüm** olarak ikiye bölünür (yandan görünümde eklem açıları yazar), 3B'de kol eklem eklem döner.
  - **Kol blokları**: Eklemi döndür (açı), Eklemi biraz çevir (± derece), Kıskacı aç/kapat, Kolu kaldır, Başlangıç pozu, Uca git (x, y, z – ters kinematik), Eğer küp KIRMIZI/MAVİ/… ise (renk sensörü). Kod görünümü Arduino `Servo` kodu olarak gösterilir.
  - **Aşama aşama 9 görev + serbest atölye**: 1) Tabanı döndür · Omuz-dirsek-bilek · Kıskaçla tut → 2) Al ve bırak · Duvarın üstünden → 3) Bant robotu (döngü) · Renk ayıklama (koşul + sensör) → 4) Koordinatla hedef · Kule kur.
  - **Gerçekçi kurallar**: Kol masaya, duvara ya da küplere çarparsa durur ve nedenini söyler; kapalı kıskaçla küpün üstüne inilemez; bırakılan küp altındaki kutuya ya da küpe düşer.
  - **Elle kontrol**: Kaydırıcılarla kolu oynat, beğendiğin pozu “Koda ekle” ile bloklara dönüştür.
  - **5 adım adım ders**: Eklemleri tanı · Al ve bırak · Döngüyle tekrar · Renk sensörü · Koordinatla kontrol. Bloklar uçarak eklenir, her bloğun nedeni anlatılır, sonunda kısa soru. Yeni rozet: **Robot Kol Ustası**.
- **Günün Görevi**: Her öğrenciye her gün açık görevlerden biri seçilir; bitirince +25 bonus puan ve 🔥 seri sayacı (üst üste günler).
- **Rozetler**: 22 rozet (İlk Adım, İpucusuz, En Az Blok, Döngü Ustası, İlk Sensör, Hata Avcısı, Labirent Ustası, Pilot, Drone Kaptanı, Tasarımcı, Takım Oyuncusu, Ateşli Seri…). Ana sayfada “Rozetlerim” bölümünde görünür; rozete dokununca nasıl kazanıldığı yazar.
- **Telefonda tek ekran**: Akıllı telefonda sayfa hiç kaymaz. Dikey tutunca sahne üstte, kod paneli altta; yatay tutunca yan yana durur. Görev adına dokununca açıklama ve görev listesi açılır, mesajlar birkaç saniye görünüp kaybolur, sensörler tek satırda kayar. Montaj/Kod sekmeleri, blok sayısı ve yakınlaştırma panelin başlığında; Çalıştır, Durdur ve Başa al düğmeleri kod alanının sağ altında yüzer.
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
