<a id="english"></a>

# Kick Chat Filter — 0.3.0 preview

**English** | [Türkçe](#turkce)

A small Manifest V3 extension that hides Kick chat rows when their **message bodies** contain a blocked word or phrase. Runs locally, with an English-default popup and a saved Turkish option and no runtime dependencies, accounts, telemetry or network requests. A small background worker manages optional dark-mode sites.

**Release status:** live DOM selectors and basic installed Chrome filtering have been verified on 2026-10-27. This is a preview, not a completed v1 acceptance release. Exact live `Is John streaming today?`, browser-restart persistence, extended scroll/traffic/layout coverage and Firefox still need verification. See [validation](docs/VALIDATION.md) and [selector evidence](docs/PHASE_A.md).

## Screenshots

The popup lets you manage blocked words and phrases, toggle filtering, and switch between English and Turkish. Settings include the matching mode, dark mode websites and the current tab's hidden-message count. Shown with sample data.

| Main popup | Settings |
| --- | --- |
| <img src="ui1.png" alt="Main popup with filtering toggle, blocked phrase entry and keyword chips" width="360"> | <img src="ui2.png" alt="Settings with matching mode, dark mode websites, chat status and hidden-message count" width="360"> |

## Install in Chrome / Chromium

1. Open `chrome://extensions` and enable Developer mode.
2. Click **Load unpacked** and choose this `kick-chat-filter` directory (the one containing `manifest.json`). No build or npm install is needed to use it.
3. Refresh already-open Kick tabs. New Kick tabs load the extension automatically.
4. Open **Kick Chat Filter** from the toolbar. Enter a term and press Enter or **Add**. Click the **×** on a term to remove it and use **Filtering enabled** to enable/disable filtering. Use the compact **EN / TR** toggle at the top right for Turkish; the choice is saved locally.

After editing source, reload the extension on `chrome://extensions`, then refresh Kick tabs. Removing the extension removes its settings; refresh Kick afterward to clear any marker styles left in an existing document.

## Behavior

- Default: substring matching. `john` matches `John is here` and `johnson`. Optional **Whole words only** excludes the latter.
- Multiple rules use OR. Empty terms are rejected; outer spaces are trimmed and equivalent terms deduplicated. Inner spaces are preserved exactly.
- Unicode NFC plus `toLocaleLowerCase('tr')`, followed by NFC. `İ/i` and `I/ı` are respective pairs. Accents are preserved. This is a deliberately Turkish policy: uppercase English `KICK` folds to `kıck`, so it does not match lowercase `kick`. Store the intended Turkish spelling rather than expecting English case folding.
- Whole-word/phrase mode requires both external neighbors to be absent or outside Unicode letters, combining marks, numbers and underscore. Punctuation, apostrophes, emoji and URL separators are boundaries. `john's` matches `john`; `_john` does not. Phrases keep their exact internal whitespace.
- Reads only the verified body span. Sender identity, timestamps, badges, reply quotes, pinned controls and menu labels never form matching input. Inline mention text within a body counts as part of that body.
- Rendered image emotes and SVGs are skipped, replacing each with a separator; their alt/name text is not a keyword. Unicode emoji remain matchable. `jo[emote]hn` does not become `john`.
- Hides the complete individual row with an extension-owned CSS marker. Never deletes Kick nodes, moderates users or changes the server's chat. Disabling/removing rules restores rows still in the DOM.
- Counter: **currently hidden mounted DOM rows in this tab**, not a lifetime/session total. Repeat scans do not inflate it. Virtualized removal lowers it; navigation/root replacement reconciles it. Offscreen history not mounted by Kick is not counted.
- Settings use `storage.local`, update all applicable tabs through `storage.onChanged`, and remain saved across page reloads. Schema 1 is canonical; version 0/unversioned `blockedTerms` is normalized on read and saved as schema 1 at the next edit. Unsupported future versions disable filtering rather than guessing. Concurrent edits from separate popup windows use last-write-wins browser storage semantics.

## Development and tests

Use a supported Node.js release, preferably Node 22 LTS or newer, and npm:

```sh
npm ci --ignore-scripts
npm test
npm run check
npm run test:performance
```

`node:test` is the test runner; jsdom is a **development-only** DOM fixture dependency. No bundler or build step. Chrome 96+ is required for dynamic site registrations. `package-lock.json` pins dependencies. `npm run check` checks source syntax, referenced package files, permissions and obvious network/HTML-execution APIs.

Source order is declared directly in the manifest. Pure matching/settings helpers populate an isolated `KCF` namespace; the adapter contains all Kick selectors. The controller performs an initial root-only scan, deduplicates changed rows per animation frame and observes child/text changes and selected structural attributes. A 750ms root/path lookup handles late mount, same-root navigation and replacements without a permanent document observer. Disconnection clears pending work and restores owned markers. Background-tab queues discard detached rows even when animation frames are suspended.

## Troubleshooting / limitations

A waiting status can mean closed/unmounted chat or unsupported markup. A selector warning means unrecognized rows were left visible. Refresh after installing/reloading. New chat roots can take up to roughly 750ms plus browser scheduling to attach; streaming rows normally process at the next animation frame. Brief exposure is possible, especially on busy/background tabs; no universal flicker guarantee is made.

Only the ordinary channel chat and the specific reply form inspected in Phase A are targeted. Special event/system layouts fail open. Dashboard, pop-out, theater/full-screen, paused/scroll-up history and other enhanced layouts require additional manual coverage. Mo'Kick 3.3.1 was enabled during Chrome checks; this is a limited coexistence result, not a guarantee for every Mo'Kick setting. Firefox has not been tested or packaged separately.

See [privacy](PRIVACY.md), [release notes](RELEASE_NOTES.md) and the supplied [implementation plan](KICK_CHAT_FILTER_PLAN.md).

The interface language does not change the documented Turkish keyword normalization policy. Existing settings without a language preference default to English.

The home view contains only the filtering toggle, keyword entry and blocked phrases. Use the gear button to the right of EN / TR to open Settings for matching mode, chat status and privacy information. Press Escape or the gear again to return home.

## Dark mode websites (0.2.0)

Open Settings with the gear next to EN / TR. Under **Dark mode websites**, enter a domain such as `example.com` (defaults to HTTPS) or `http://example.com`, then click Add and grant Chrome's site-specific permission. Use each row's switch to enable/disable the theme or Remove to stop applying it. The list is stored locally; it is separate from Kick keyword settings and the Filtering enabled switch.

Each entry covers all pages on that exact scheme and host; it excludes subdomains unless separately added. Paths, queries, credentials, wildcards and custom ports are rejected rather than silently expanding the entry. `http://example.com` and `https://example.com` are separate entries. Chrome-internal, extension and file pages are unsupported. Chrome may describe host permission more broadly than the stored scheme; theme matching remains exact-origin.

The list starts empty and removals are persistent. Sites use a generic light-page inversion with counter-filtered media. Already dark sites may become lighter; images/background images, charts, embedded frames and fixed-position layouts can look different. Disable the entry if unsuitable. No remote styling library is loaded.

A service worker registers bundled theme scripts only for enabled sites with granted host access, and applies them to already-open matching tabs. Storage changes remove the extension's own style when disabled/removed. Permission revocation disables affected entries. Closed/navigating tabs and browser-restricted pages may need a refresh. Removing/disabling a site stops the theme but does not revoke a previously granted Chrome permission; that can be managed in Chrome's extension site-access controls.

Manifest `optional_host_permissions` declares HTTP/HTTPS as eligible origins; this is **not** blanket access. New origins are requested individually on Add or enabling a row. No host permission is required at install time. The new `scripting` permission supports packaged theme registration/application. No broad `tabs`, `activeTab`, cookie, credential, network or remote-code permissions are added.

Validation: `npm test` passed 29 tests, with 0 failures/skips, including origin validation, permission denial, toggles/removal, theme restoration, duplicate injection prevention, initialization races and permitted-site-only background registration. `npm run check` passed. This update's Chrome permission-dialog flow and generic rendering across arbitrary live websites have not been manually verified; earlier live Kick validation remains documented separately.

---

<a id="turkce"></a>

# Kick Chat Filter — 0.3.0 önizleme (Türkçe)

[English](#english) | **Türkçe**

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
