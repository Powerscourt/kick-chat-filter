# Kick Chat Filter — 0.3.0 önizleme

[English](README.md) | **Türkçe**

**Mesaj metninde** engellediğiniz bir kelime veya ifade geçen Kick sohbet satırlarını gizleyen küçük bir Manifest V3 eklentisi. Tamamen tarayıcınızda çalışır; çalışma zamanı bağımlılığı, hesap, telemetri veya ağ isteği yoktur. Arayüz varsayılan olarak İngilizcedir, Türkçe seçeneği vardır ve seçiminiz kaydedilir. İsteğe bağlı koyu tema sitelerini küçük bir arka plan betiği yönetir.

**Sürüm durumu:** Canlı DOM seçicileri ve Chrome'a yüklenmiş eklentideki temel filtreleme 2026-10-27 tarihinde doğrulandı. Bu bir önizlemedir, tamamlanmış bir v1 sürümü değildir. Canlı sohbette birebir `Is John streaming today?` mesajı, tarayıcı yeniden başlatıldığında ayarların korunması, uzun süreli kaydırma, yoğun trafik ve yerleşim testleri ile Firefox henüz doğrulanmadı. Ayrıntılar: [doğrulama](docs/VALIDATION.md) ve [seçici kanıtları](docs/PHASE_A.md) (İngilizce).

## Ekran görüntüleri

Açılır pencereden engellenen kelime ve ifadeleri yönetebilir, filtrelemeyi açıp kapatabilir, İngilizce ile Türkçe arasında geçiş yapabilirsiniz. Ayarlarda eşleşme biçimi, koyu tema siteleri ve geçerli sekmede gizlenen mesaj sayısı bulunur. Görüntülerde örnek veriler kullanılmıştır.

| Ana ekran | Ayarlar |
| --- | --- |
| <img src="ui1.tr.png" alt="Filtreleme anahtarı, ifade giriş alanı ve engellenen kelime etiketleriyle ana ekran" width="360"> | <img src="ui2.tr.png" alt="Eşleşme biçimi, koyu tema siteleri, sohbet durumu ve gizlenen mesaj sayısıyla ayarlar" width="360"> |

## Chrome / Chromium'a kurulum

1. `chrome://extensions` sayfasını açın ve Geliştirici modunu etkinleştirin.
2. **Paketlenmemiş öğe yükle**'ye tıklayıp bu `kick-chat-filter` klasörünü (içinde `manifest.json` olan klasörü) seçin. Kullanmak için derleme veya npm kurulumu gerekmez.
3. Açık olan Kick sekmelerini yenileyin. Yeni açılan sekmelerde eklenti kendiliğinden yüklenir.
4. Araç çubuğundan **Kick Chat Filter**'ı açın. Türkçe arayüz için sağ üstteki **EN / TR** düğmesini kullanın; seçiminiz tarayıcınızda saklanır. Bir ifade yazıp Enter'a veya **Ekle**'ye basın. İfadeyi silmek için etiketindeki **×** işaretine tıklayın. Filtrelemeyi **Filtreleme aktif** anahtarıyla açıp kapatın.

Kaynak kodu değiştirdikten sonra eklentiyi `chrome://extensions` sayfasından yeniden yükleyin, ardından Kick sekmelerini yenileyin. Eklentiyi kaldırmak ayarlarını da siler; açık sayfada kalan işaret stillerini temizlemek için sonrasında Kick'i yenileyin.

## Nasıl çalışır?

- Varsayılan olarak metnin herhangi bir yerinde eşleşme aranır: `john`, hem `John is here` hem de `johnson` ile eşleşir. **Yalnızca tam kelime** seçeneği ikincisini dışarıda bırakır.
- Birden fazla ifadeden herhangi birinin geçmesi yeterlidir. Boş ifadeler kabul edilmez; baştaki ve sondaki boşluklar silinir, eşdeğer ifadeler bir kez kaydedilir. İfadenin içindeki boşluklar aynen korunur.
- Metin önce Unicode NFC'ye, ardından `toLocaleLowerCase('tr')` ile küçük harfe, sonra yeniden NFC'ye dönüştürülür. `İ/i` ve `I/ı` ayrı çiftlerdir. Aksanlar korunur. Bu, bilinçli bir Türkçe kuralıdır: büyük harfli İngilizce `KICK`, `kıck` olur ve küçük harfli `kick` ile eşleşmez. İngilizce harf dönüşümü beklemek yerine ifadeyi istediğiniz Türkçe yazımla ekleyin.
- Tam kelime/ifade modunda eşleşmenin iki yanında Unicode harfi, birleşen işaret, rakam veya alt çizgi bulunmamalıdır. Noktalama işaretleri, kesme işaretleri, emojiler ve URL ayırıcıları sınır sayılır. `john's`, `john` ile eşleşir; `_john` eşleşmez. İfadelerin içindeki boşluklar birebir aynı olmalıdır.
- Yalnızca doğrulanmış mesaj metni alanı okunur. Gönderen adı, saat, rozetler, yanıtlardaki alıntılar, sabitlenmiş denetimler ve menü yazıları eşleşmeye katılmaz. Mesaj metninin içindeki bahsetmeler metnin parçası sayılır.
- Görsel emote'lar ve SVG'ler atlanır, yerlerine bir ayırıcı konur; alternatif metinleri ve adları aranmaz. Unicode emojiler aranabilir. `jo[emote]hn`, `john` sayılmaz.
- Eşleşen satırın tamamı eklentiye ait bir CSS işaretiyle gizlenir. Kick'in öğeleri silinmez, kullanıcılara moderasyon uygulanmaz, sunucudaki sohbet değişmez. Filtrelemeyi kapatmak veya ifadeyi kaldırmak, hâlâ DOM'da bulunan satırları geri getirir.
- Sayaç, **bu sekmede şu anda DOM'da bulunan gizli satırları** gösterir; toplam veya oturum sayısı değildir. Yeniden tarama sayıyı şişirmez. Kick eski satırları DOM'dan çıkardıkça sayı düşer; sayfa geçişlerinde ve sohbet alanı değiştiğinde yeniden hesaplanır. Kick'in DOM'a yüklemediği geçmiş mesajlar sayılmaz.
- Ayarlar `storage.local` içinde tutulur, `storage.onChanged` ile ilgili tüm sekmelere yansır ve sayfa yenilendiğinde korunur. Geçerli şema 1'dir; sürüm 0 veya sürümsüz `blockedTerms` verisi okunurken dönüştürülür ve sonraki düzenlemede şema 1 olarak kaydedilir. Desteklenmeyen daha yeni bir sürümde tahmin yürütülmez, filtreleme kapatılır. Ayrı pencerelerde aynı anda yapılan değişikliklerde son yazılan geçerli olur.

## Geliştirme ve testler

Desteklenen bir Node.js sürümü (tercihen Node 22 LTS veya üzeri) ve npm kullanın:

```sh
npm ci --ignore-scripts
npm test
npm run check
npm run test:performance
```

Testler `node:test` ile çalışır; jsdom **yalnızca geliştirme** sırasında DOM örnekleri için kullanılan bir bağımlılıktır. Paketleyici veya derleme adımı yoktur. Dinamik site kayıtları için Chrome 96+ gerekir. `package-lock.json` bağımlılık sürümlerini sabitler. `npm run check`; kaynak sözdizimini, başvurulan paket dosyalarını, izinleri ve belirgin ağ/HTML çalıştırma API'lerini denetler.

Kaynak dosyaların sırası doğrudan manifest'te belirtilir. Saf eşleşme ve ayar yardımcıları yalıtılmış `KCF` ad alanını doldurur; tüm Kick seçicileri adaptördedir. Denetleyici başlangıçta yalnızca sohbet alanını tarar, değişen satırları her animasyon karesinde tekilleştirir, alt öğe ve metin değişiklikleriyle seçili yapısal öznitelikleri izler. 750 ms'de bir yapılan sohbet alanı/adres kontrolü; geç yüklenmeyi, aynı alan içindeki geçişleri ve alan değişimlerini, belgenin tamamını sürekli izlemeden yakalar. Bağlantı kesildiğinde bekleyen işler temizlenir ve eklentinin işaretleri kaldırılır. Arka plan sekmelerinde animasyon kareleri durdurulsa bile DOM'dan çıkmış satırlar kuyruktan atılır.

## Sorun giderme ve sınırlamalar

"Sohbet bekleniyor" durumu, sohbetin kapalı veya yüklenmemiş olduğunu ya da sayfa yapısının desteklenmediğini gösterebilir. Tanınmayan mesaj yapısı uyarısı, bu satırların görünür bırakıldığı anlamına gelir. Eklentiyi kurduktan veya yeniden yükledikten sonra sayfayı yenileyin. Yeni bir sohbet alanına bağlanmak yaklaşık 750 ms ve tarayıcı zamanlaması kadar sürebilir; akan satırlar normalde bir sonraki animasyon karesinde işlenir. Özellikle yoğun veya arka plandaki sekmelerde mesajlar kısa süre görünebilir; hiç titreme olmayacağı garanti edilmez.

Yalnızca normal kanal sohbeti ve Phase A'da incelenen yanıt biçimi hedeflenir. Özel etkinlik ve sistem satırları görünür bırakılır. Yönetim paneli, ayrı sohbet penceresi, sinema/tam ekran, duraklatılmış veya yukarı kaydırılmış geçmiş ve diğer gelişmiş yerleşimler için ek elle test gerekir. Chrome kontrolleri sırasında Mo'Kick 3.3.1 açıktı; bu sınırlı bir uyumluluk sonucudur, her Mo'Kick ayarı için garanti değildir. Firefox test edilmedi ve ayrıca paketlenmedi.

İngilizce belgeler: [gizlilik](PRIVACY.md), [sürüm notları](RELEASE_NOTES.md) ve [uygulama planı](KICK_CHAT_FILTER_PLAN.md).

Arayüz dili, yukarıda açıklanan Türkçe harf kuralını değiştirmez. Dil tercihi bulunmayan mevcut ayarlarda arayüz İngilizce açılır.

Ana ekranda yalnızca filtreleme anahtarı, ifade girişi ve engellenen ifadeler bulunur. Eşleşme biçimi, sohbet durumu ve gizlilik bilgisi için EN / TR düğmesinin sağındaki dişli simgesiyle Ayarlar'ı açın. Ana ekrana dönmek için Escape'e veya yeniden dişliye basın.

## Koyu tema siteleri (0.2.0)

EN / TR düğmesinin yanındaki dişliyle Ayarlar'ı açın. **Koyu tema siteleri** altına `example.com` (varsayılan olarak HTTPS) veya `http://example.com` gibi bir alan adı yazın, **Ekle**'ye tıklayın ve Chrome'un o site için istediği izni verin. Temayı satırdaki anahtarla açıp kapatın, tamamen bırakmak için **Kaldır**'a tıklayın. Liste tarayıcınızda saklanır; Kick kelime ayarlarından ve **Filtreleme aktif** anahtarından bağımsızdır.

Her kayıt, birebir o protokol ve alan adındaki tüm sayfaları kapsar; alt alan adları ayrıca eklenmedikçe kapsam dışıdır. Yol, sorgu, giriş bilgisi, joker karakter veya özel port içeren adresler sessizce genişletilmez, reddedilir. `http://example.com` ile `https://example.com` ayrı kayıtlardır. Chrome'un kendi sayfaları, eklenti sayfaları ve dosya sayfaları desteklenmez. Chrome izin penceresinde kapsamı kaydedilen protokolden daha geniş gösterebilir; tema yine yalnızca birebir eşleşen adreste uygulanır.

Liste boş başlar ve kaldırılan siteler geri gelmez. Sitelerde, açık renkli sayfaları tersine çeviren ve görsellere ters filtre uygulayan genel bir tema kullanılır. Zaten koyu olan siteler açılabilir; görseller, arka plan görselleri, grafikler, gömülü çerçeveler ve sabit konumlu yerleşimler farklı görünebilir. Sonuç uygun değilse kaydı kapatın. Uzaktan stil kitaplığı yüklenmez.

Arka plan betiği, paketteki tema betiklerini yalnızca etkin ve izin verilmiş siteler için kaydeder ve eşleşen açık sekmelere uygular. Bir site kapatıldığında veya kaldırıldığında eklentinin stili de kaldırılır. İzin geri alınırsa ilgili kayıtlar kapatılır. Kapanan, başka sayfaya geçen veya tarayıcının kısıtladığı sekmelerde yenileme gerekebilir. Bir siteyi kapatmak veya kaldırmak temayı durdurur ama daha önce verilen Chrome iznini geri almaz; bunu Chrome'un eklenti site erişimi ayarlarından yönetebilirsiniz.

Manifest'teki `optional_host_permissions`, HTTP/HTTPS adreslerini izin istenebilir olarak tanımlar; bu, tüm sitelere erişim anlamına **gelmez**. Her yeni adresin izni, eklerken veya etkinleştirirken ayrı ayrı istenir. Kurulum sırasında site izni gerekmez. `scripting` izni, paketteki temanın kaydedilmesi ve uygulanması içindir. Geniş kapsamlı `tabs`, `activeTab`, çerez, kimlik bilgisi, ağ veya uzaktan kod izni eklenmemiştir.

Doğrulama: `npm test` 29 testi hatasız ve atlamasız geçti. Testler; adres doğrulamayı, izin reddini, açma/kapama ve kaldırmayı, temanın geri alınmasını, yinelenen eklemenin önlenmesini, başlangıçtaki yarış durumlarını ve yalnızca izinli sitelerin arka planda kaydedilmesini kapsar. `npm run check` geçti. Chrome izin penceresi akışı ve genel temanın farklı canlı sitelerdeki görünümü elle doğrulanmadı; önceki canlı Kick doğrulaması ayrıca belgelenmiştir.
