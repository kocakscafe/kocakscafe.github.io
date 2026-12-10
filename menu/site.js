/* Koçak's Plus · menü ortak ayarları
 * Menü (index.html) ve Menü yönetimi (yonetim.html) bu dosyayı kullanır.
 * Buradakiler VARSAYILAN değerlerdir: yönetici panelden kaydettiği ayarlar bunların önüne geçer.
 */
window.KS = (() => {
'use strict';
const SUPABASE_URL = 'https://wxwjdnzjbaqmqwxkatzn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rdLksU6ulOTA3G2M2Frgeg_vpKCpouO';
const norm = (s) => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');

const DEFAULTS = {
  announcement: '',        // örn. 'Hafta içi 08:00–12:00 kahvaltıda çay sınırsız'
  address: '',             // örn. 'Atatürk Cd. No:1, Sivas'
  mapsUrl: '',             // Google Haritalar linki
  phone: '',               // örn. '05xx xxx xx xx'
  hours: '',               // örn. 'Her gün 08:00 – 00:00'
  instagram: '',           // örn. 'kocaksplus'
  wifi: '',                // Wi-Fi adı
  wifiPass: 'kocaks.1881', // Wi-Fi şifresi (yalnızca açılış ekranında görünür)
  // Önerilen alerjenler (ürün içeriğine göre; yönetici Menü > Sağlık & alerjen'den kontrol edip değiştirebilir).
  // [] = bildirimi zorunlu alerjen içermez. Aynı adlı ürünler için 'Kategori/Ürün'.
  allergens: {
    // Sıcak kahveler
    'Americano': [], 'Espreso': [], 'Filtre kahve': [], 'Türk kahvesi': [], 'Türk kahvesi dapıl': [],
    'Dibek kahvesi': ['sut'], 'Menengiç kahvesi': ['sut', 'kuruyemis'], 'Beyaz mocha': ['sut', 'soya'],
    'Sıcak kahveler/Karamel latte': ['sut'], 'Karemel machiato': ['sut'], 'Latte': ['sut'], 'Mocha': ['sut', 'soya'], 'Nescaffe': ['sut'],
    // Soğuk kahveler
    'Beyaz ıce mocha': ['sut', 'soya'], 'Ice americano': [], 'Ice filtre': [], 'Ice karemel maccihato': ['sut'],
    'Ice latte': ['sut'], 'Ice mocha': ['sut', 'soya'], 'Soğuk kahveler/Karamel latte': ['sut'],
    // Sıcak içecekler
    'Bitki çayı': [], 'Kupa çay': [], 'Salep': ['sut'], 'Sıcak çikolata': ['sut', 'soya'],
    'Karadut oralet': [], 'Portakal oralet': [], 'Muz oralet': [], 'Atom oralet': [], 'Çilek oralet': [], 'Şeftali oralet': [], 'Elma oralet': [], 'Kivi oralet': [],
    // Soğuk içecekler
    'Fındıklı enerji': ['kuruyemis'], 'Fındıklı meyvesuyu': ['kuruyemis'], 'Frozen çilek': [], 'Frozen ormanmeyveli': [], 'Limonata': [],
    'Milkshake çikolata': ['sut', 'soya'], 'Milkshake çilek': ['sut'], 'Milkshake karamel': ['sut'], 'Millshake vanilya': ['sut'],
    'Nar portakal suyu': [], 'Portakal suyu': [],
    // Meşrubatlar
    'Açma simit': ['gluten', 'sut', 'yumurta', 'susam'], 'Çay küçük': [], 'Churcıl': [], 'Elmalı soda': [], 'Enerji içeçegi': [], 'Fanta': [],
    'Fındıklı kola': ['kuruyemis'], 'Ice. Tea': [], 'Ictea': [], 'Karışık soda karadutlu': [], 'Karpuz çilek soda': [], 'Kola': [],
    'Kupa oralet': [], 'Limon soda': [], 'Mango ananas soda': [], 'Sade soda': [], 'Su': [],
    // Tatlılar
    'Tatlılar/Açık büfe': ['gluten', 'sut', 'yumurta', 'soya', 'kuruyemis'], 'Browni': ['gluten', 'sut', 'yumurta', 'soya'],
    'Chescake': ['gluten', 'sut', 'yumurta'], 'Çikolata cup': ['gluten', 'sut', 'soya'], 'Çilekli pasta': ['gluten', 'sut', 'yumurta'],
    'Ekler': ['gluten', 'sut', 'yumurta', 'soya'], 'Magnolya çikolata': ['gluten', 'sut', 'yumurta', 'soya'], 'Magnolya çilek': ['gluten', 'sut', 'yumurta'],
    'Magnolya muz': ['gluten', 'sut', 'yumurta'], 'Sütlaç': ['sut'], 'Tiramisu cup': ['gluten', 'sut', 'yumurta'],
    'Waffel': ['gluten', 'sut', 'yumurta', 'soya', 'kuruyemis'],
    // Yiyecekler
    'Yiyecekler/Açık büfe': ['gluten', 'sut', 'yumurta', 'susam'], 'Ayvalık tost': ['gluten', 'sut', 'yumurta', 'hardal'],
    'Combo tabagı': ['gluten', 'sut', 'yumurta'], 'Karışık tost': ['gluten', 'sut'], 'Kaşarlı tost': ['gluten', 'sut'],
    'Makarna': ['gluten', 'sut', 'yumurta'], 'Patates': [],
  },
  // Ürün fotoğrafları (her ürüne ayrı; Pexels lisansı). Yönetici Menü > Ürünler'den değiştirebilir.
  photos: {
    "Türk kahvesi": "lib:u-turk-kahvesi",
    "Türk kahvesi dapıl": "lib:u-turk-kahvesi-dapil",
    "Dibek kahvesi": "lib:u-dibek-kahvesi",
    "Menengiç kahvesi": "lib:u-menengic-kahvesi",
    "Espreso": "lib:u-espreso",
    "Filtre kahve": "lib:u-filtre-kahve",
    "Nescaffe": "lib:u-nescaffe",
    "Beyaz mocha": "lib:u-beyaz-mocha",
    "Mocha": "lib:u-mocha",
    "Sıcak kahveler/Karamel latte": "lib:u-sicak-kahveler-karamel-latte",
    "Ice americano": "lib:u-ice-americano",
    "Ice filtre": "lib:u-ice-filtre",
    "Ice mocha": "lib:u-ice-mocha",
    "Beyaz ıce mocha": "lib:u-beyaz-ice-mocha",
    "Ice karemel maccihato": "lib:u-ice-karemel-maccihato",
    "Soğuk kahveler/Karamel latte": "lib:u-soguk-kahveler-karamel-latte",
    "Salep": "lib:u-salep",
    "Kupa oralet": "lib:u-kupa-oralet",
    "Karadut oralet": "lib:u-karadut-oralet",
    "Portakal oralet": "lib:u-portakal-oralet",
    "Elma oralet": "lib:u-elma-oralet",
    "Çilek oralet": "lib:u-cilek-oralet",
    "Şeftali oralet": "lib:u-seftali-oralet",
    "Muz oralet": "lib:u-muz-oralet",
    "Atom oralet": "lib:u-atom-oralet",
    "Kivi oralet": "lib:u-kivi-oralet",
    "Churcıl": "lib:u-churcil",
    "Elmalı soda": "lib:u-elmali-soda",
    "Karışık soda karadutlu": "lib:u-karisik-soda-karadutlu",
    "Karpuz çilek soda": "lib:u-karpuz-cilek-soda",
    "Limon soda": "lib:u-limon-soda",
    "Mango ananas soda": "lib:u-mango-ananas-soda",
    "Kola": "lib:u-kola",
    "Fanta": "lib:u-fanta",
    "Fındıklı kola": "lib:u-findikli-kola",
    "Enerji içeçegi": "lib:u-enerji-icecegi",
    "Fındıklı enerji": "lib:u-findikli-enerji",
    "Ice. Tea": "lib:u-ice-tea",
    "Ictea": "lib:u-ictea",
    "Nar portakal suyu": "lib:u-nar-portakal-suyu",
    "Fındıklı meyvesuyu": "lib:u-findikli-meyvesuyu",
    "Milkshake çilek": "lib:u-milkshake-cilek",
    "Milkshake çikolata": "lib:u-milkshake-cikolata",
    "Milkshake karamel": "lib:u-milkshake-karamel",
    "Tatlılar/Açık büfe": "lib:u-tatlilar-acik-bufe",
    "Browni": "lib:u-browni",
    "Çikolata cup": "lib:u-cikolata-cup",
    "Çilekli pasta": "lib:u-cilekli-pasta",
    "Ekler": "lib:u-ekler",
    "Magnolya çikolata": "lib:u-magnolya-cikolata",
    "Magnolya çilek": "lib:u-magnolya-cilek",
    "Magnolya muz": "lib:u-magnolya-muz",
    "Sütlaç": "lib:u-sutlac",
    "Waffel": "lib:u-waffel",
    "Ayvalık tost": "lib:u-ayvalik-tost",
    "Karışık tost": "lib:u-karisik-tost",
    "Kaşarlı tost": "lib:u-kasarli-tost",
  },
  // Sağlık ve bilgilendirme
  healthIntro: 'Ürünlerimizin içerik, alerjen ve enerji bilgilerini ürün detayında bulabilirsiniz. Gıda alerjiniz veya intoleransınız varsa lütfen siparişten önce personelimize bildirin.',
  allergenNote: 'Ürünlerimiz aynı mutfakta hazırlandığından alerjen içermeyen ürünlerde de eser miktarda çapraz bulaşma olabilir.',
  energyNote: '',          // örn. 'Enerji değerleri bir porsiyon içindir ve yaklaşıktır.'
  alcoholNote: '',         // örn. 'Ürünlerimiz alkol ve domuz kaynaklı bileşen içermez.'
  // Öne çıkanlar şeridinde görünecek ürünler (adlar paneldeki gibi). Boşsa her kategoriden biri seçilir.
  featured: ['Latte', 'Ice latte', 'Chescake', 'Milkshake çilek', 'Limonata', 'Tiramisu cup', 'Sıcak çikolata', 'Combo tabagı'],
  // Kategorilerin menüdeki sırası (listede olmayanlar sona eklenir)
  categoryOrder: ['Sıcak kahveler', 'Soğuk kahveler', 'Sıcak içecekler', 'Soğuk içecekler', 'Meşrubatlar', 'Tatlılar', 'Yiyecekler'],
  // Menüde gösterilecek düzeltilmiş adlar (panel adı → menüde görünen ad). Panelde düzeltince buraya gerek kalmaz.
  rename: {
    'Sıçak içekler': 'Sıcak içecekler', 'Soğuk içekler': 'Soğuk içecekler',
    'Beyaz ıce mocha': 'Beyaz ice mocha', 'Browni': 'Brownie', 'Chescake': 'Cheesecake', 'Churcıl': 'Churchill',
    'Combo tabagı': 'Combo tabağı', 'Enerji içeçegi': 'Enerji içeceği', 'Espreso': 'Espresso',
    'Fındıklı meyvesuyu': 'Fındıklı meyve suyu', 'Frozen ormanmeyveli': 'Frozen orman meyveli',
    'Ice karemel maccihato': 'Ice karamel macchiato', 'Karemel machiato': 'Karamel macchiato',
    'Ice. Tea': 'Ice tea', 'Ictea': 'Ice tea', 'Millshake vanilya': 'Milkshake vanilya', 'Nescaffe': 'Nescafé',
    'Türk kahvesi dapıl': 'Türk kahvesi (duble)', 'Waffel': 'Waffle',
  },
  // Ürün içerikleri (panelde açıklama yazılıysa o gösterilir). Aynı adlı ürünler için 'Kategori/Ürün' yazın.
  descriptions: {
    // Sıcak kahveler
    'Americano': 'Espresso, sıcak su', 'Beyaz mocha': 'Espresso, beyaz çikolata, sıcak süt', 'Dibek kahvesi': 'Taş dibekte öğütülmüş geleneksel kahve',
    'Espreso': 'Tek shot yoğun espresso', 'Filtre kahve': 'Taze demlenmiş filtre kahve', 'Sıcak kahveler/Karamel latte': 'Espresso, karamel, sıcak süt',
    'Karemel machiato': 'Sıcak süt, espresso, karamel sos', 'Latte': 'Espresso, sıcak süt, ince köpük', 'Menengiç kahvesi': 'Yabani fıstıktan geleneksel kahve',
    'Mocha': 'Espresso, çikolata, sıcak süt', 'Nescaffe': 'Hazır kahve, sıcak su veya süt', 'Türk kahvesi': 'Geleneksel Türk kahvesi', 'Türk kahvesi dapıl': 'Duble Türk kahvesi',
    // Soğuk kahveler
    'Beyaz ıce mocha': 'Espresso, beyaz çikolata, soğuk süt, buz', 'Ice americano': 'Espresso, soğuk su, buz', 'Ice filtre': 'Soğuk filtre kahve, buz',
    'Ice karemel maccihato': 'Soğuk süt, espresso, karamel sos, buz', 'Ice latte': 'Espresso, soğuk süt, buz', 'Ice mocha': 'Espresso, çikolata, soğuk süt, buz',
    'Soğuk kahveler/Karamel latte': 'Espresso, karamel, soğuk süt, buz',
    // Sıcak içecekler
    'Bitki çayı': 'Bitki çayı çeşitleri', 'Kupa çay': 'Kupada taze demlenmiş çay', 'Salep': 'Sıcak süt, salep, tarçın', 'Sıcak çikolata': 'Sıcak süt, çikolata',
    'Karadut oralet': 'Karadut aromalı sıcak içecek', 'Portakal oralet': 'Portakal aromalı sıcak içecek', 'Muz oralet': 'Muz aromalı sıcak içecek',
    'Atom oralet': 'Karışık meyve aromalı sıcak içecek', 'Çilek oralet': 'Çilek aromalı sıcak içecek', 'Şeftali oralet': 'Şeftali aromalı sıcak içecek',
    'Elma oralet': 'Elma aromalı sıcak içecek', 'Kivi oralet': 'Kivi aromalı sıcak içecek',
    // Soğuk içecekler
    'Fındıklı enerji': 'Enerji içeceği, fındık aroması, buz', 'Fındıklı meyvesuyu': 'Meyve suyu, fındık aroması, buz', 'Frozen çilek': 'Buzla çekilmiş çilek',
    'Frozen ormanmeyveli': 'Buzla çekilmiş orman meyveleri', 'Limonata': 'Limon, şeker, buz', 'Milkshake çikolata': 'Süt, dondurma, çikolata',
    'Milkshake çilek': 'Süt, dondurma, çilek', 'Milkshake karamel': 'Süt, dondurma, karamel', 'Millshake vanilya': 'Süt, vanilyalı dondurma',
    'Nar portakal suyu': 'Nar ve portakal suyu', 'Portakal suyu': 'Sıkma portakal suyu',
    // Meşrubatlar
    'Açma simit': 'Fırından yumuşak açma', 'Çay küçük': 'İnce belli bardakta çay', 'Churcıl': 'Limon, maden suyu, tuz', 'Elmalı soda': 'Elma aromalı maden suyu',
    'Enerji içeçegi': 'Enerji içeceği', 'Fanta': 'Portakallı gazlı içecek', 'Fındıklı kola': 'Kola, fındık aroması', 'Ice. Tea': 'Soğuk çay', 'Ictea': 'Soğuk çay',
    'Karışık soda karadutlu': 'Karadut aromalı maden suyu', 'Karpuz çilek soda': 'Karpuz-çilek aromalı maden suyu', 'Kola': 'Gazlı içecek',
    'Kupa oralet': 'Kupada sıcak oralet', 'Limon soda': 'Limon aromalı maden suyu', 'Mango ananas soda': 'Mango-ananas aromalı maden suyu',
    'Sade soda': 'Maden suyu', 'Su': 'Şişe su',
    // Tatlılar
    'Tatlılar/Açık büfe': 'Kiloyla tatlı çeşitleri', 'Browni': 'Bol çikolatalı brownie', 'Chescake': 'Kremalı cheesecake dilimi',
    'Çikolata cup': 'Bardakta çikolatalı tatlı', 'Çilekli pasta': 'Çilekli, kremalı yaş pasta', 'Ekler': 'Krema dolgulu, çikolata kaplı',
    'Magnolya çikolata': 'Bisküvi, krema, çikolata', 'Magnolya çilek': 'Bisküvi, krema, çilek', 'Magnolya muz': 'Bisküvi, krema, muz',
    'Sütlaç': 'Sütlü pirinç tatlısı', 'Tiramisu cup': 'Bardakta tiramisu: kedi dili, krema, kakao', 'Waffel': 'Sıcak waffle, çikolata, meyve',
    // Yiyecekler
    'Ayvalık tost': 'Sucuk, salam, kaşar, turşu, domates, sos', 'Combo tabagı': 'Karışık atıştırmalık tabağı', 'Karışık tost': 'Sucuk, kaşar',
    'Kaşarlı tost': 'Bol kaşarlı tost', 'Makarna': 'Soslu makarna', 'Patates': 'Çıtır patates kızartması',
  },
};


const PHOTO_RULES = [
  [/ice ?tea|ictea|icetea/, null], [/(ice|buzlu|iced|soguk) .*(latte|mocha|americano|filtre|macchiato|maccihato|kahve)|frappe/, 'icelatte'],
  [/latte|mocha/, 'latte'], [/cappuccino|kapucino|macchiato|machiato|nescaf/, 'cappuccino'],
  [/americano|espres|filtre|turk kahve|dibek|menengic|kahve/, 'americano'],
  [/sicak cikolata|salep/, 'sicakcik'], [/oralet|ihlamur|papatya|bitki|yesil cay|kis cayi|adacay/, 'bitki'],
  [/kupa cay|fincan/, 'fincancay'], [/(^|\s)cay/, 'cay'], [/cilek.*limonata|limonata.*cilek/, 'cilekli'], [/limonata|churc/, 'limonata'],
  [/portakal|meyve ?suyu|sikma/, 'portakal'], [/ayran/, 'ayran'], [/soda|maden suyu/, 'soda'], [/(^|\s)su(\s|$)/, 'su'],
  [/mojito/, 'mojito'], [/passion|mango/, 'passion'], [/orman ?meyve|berry|bogurtlen/, 'berry'], [/mil+k ?shake|shake/, 'milkshake'],
  [/smoothie|frozen/, 'smoothie'], [/cheese|chescake|san sebastian/, 'cheesecake'], [/sufle|souffle|browni|cikolata cup/, 'sufle'],
  [/tiramisu|magnolya/, 'tiramisu'], [/dondurma|gelato/, 'dondurma'], [/serpme/, 'serpme'], [/kahvalti|acik bufe/, 'kahvalti'], [/menemen/, 'menemen'],
  [/sucuk/, 'sucuk'], [/omlet/, 'omlet'], [/corba/, 'corba'], [/borek|gozleme|simit|acma/, 'borek'], [/patates|cips/, 'patates'],
  [/atistirma|combo|sogan halka|nugget/, 'atistirma'], [/sezar/, 'sezar'], [/akdeniz|coban/, 'akdeniz'], [/salata/, 'keci'],
  [/kofte/, 'kofte'], [/bonfile|biftek/, 'bonfile'], [/(^|\s)sis|tavuk izgara|kanat/, 'sis'], [/levrek|cipura|balik/, 'levrek'],
  [/mantarli tavuk|kremali tavuk/, 'mantarli'], [/alfredo|fettuccine/, 'alfredo'], [/penne|arrabbiata/, 'arrabbiata'],
  [/karides/, 'karides'], [/pesto|makarna|spagetti/, 'pesto'], [/margherita|margarita/, 'margherita'], [/dort peynir|4 peynir/, 'dortpeynir'],
  [/pizza/, 'karisik'], [/cheddar/, 'cheddar'], [/mantarli burger/, 'mantarb'], [/tavuk burger|chicken burger/, 'tavukb'], [/burger/, 'klasikb'],
  [/premium nargile/, 'premium'], [/meyveli lule|lule/, 'lule'], [/nargile/, 'nargile'],
];
const CAT_RULES = [[/soguk kahve/, 'icelatte'], [/sicak kahve|kahve/, 'latte'], [/mesrubat/, 'soda'], [/kahvalti/, 'kahvalti'],
  [/corba|baslangic|aperatif|atistirma|yiyecek/, 'atistirma'], [/salata/, 'keci'], [/ana yemek|izgara/, 'bonfile'],
  [/makarna/, 'alfredo'], [/pizza/, 'margherita'], [/burger/, 'klasikb'], [/tatli/, 'cheesecake'], [/soguk/, 'limonata'], [/sicak/, 'bitki'],
  [/cay/, 'cay'], [/mocktail|kokteyl|shake/, 'milkshake'], [/nargile/, 'nargile']];
/* Hazır fotoğraf kütüphanesi (Pexels lisansı) */
const PHOTO_LABELS = {"u-turk-kahvesi": "Türk kahvesi", "u-turk-kahvesi-dapil": "Türk kahvesi dapıl", "u-dibek-kahvesi": "Dibek kahvesi", "u-menengic-kahvesi": "Menengiç kahvesi", "u-espreso": "Espreso", "u-filtre-kahve": "Filtre kahve", "u-nescaffe": "Nescaffe", "u-beyaz-mocha": "Beyaz mocha", "u-mocha": "Mocha", "u-sicak-kahveler-karamel-latte": "Karamel latte (sıcak)", "u-ice-americano": "Ice americano", "u-ice-filtre": "Ice filtre", "u-ice-mocha": "Ice mocha", "u-beyaz-ice-mocha": "Beyaz ıce mocha", "u-ice-karemel-maccihato": "Ice karemel maccihato", "u-soguk-kahveler-karamel-latte": "Karamel latte (soğuk)", "u-salep": "Salep", "u-kupa-oralet": "Kupa oralet", "u-karadut-oralet": "Karadut oralet", "u-portakal-oralet": "Portakal oralet", "u-elma-oralet": "Elma oralet", "u-cilek-oralet": "Çilek oralet", "u-seftali-oralet": "Şeftali oralet", "u-muz-oralet": "Muz oralet", "u-atom-oralet": "Atom oralet", "u-kivi-oralet": "Kivi oralet", "u-churcil": "Churcıl", "u-elmali-soda": "Elmalı soda", "u-karisik-soda-karadutlu": "Karışık soda karadutlu", "u-karpuz-cilek-soda": "Karpuz çilek soda", "u-limon-soda": "Limon soda", "u-mango-ananas-soda": "Mango ananas soda", "u-kola": "Kola", "u-fanta": "Fanta", "u-findikli-kola": "Fındıklı kola", "u-enerji-icecegi": "Enerji içeçegi", "u-findikli-enerji": "Fındıklı enerji", "u-ice-tea": "Ice. Tea", "u-ictea": "Ictea", "u-nar-portakal-suyu": "Nar portakal suyu", "u-findikli-meyvesuyu": "Fındıklı meyvesuyu", "u-milkshake-cilek": "Milkshake çilek", "u-milkshake-cikolata": "Milkshake çikolata", "u-milkshake-karamel": "Milkshake karamel", "u-tatlilar-acik-bufe": "Açık büfe (tatlı)", "u-browni": "Browni", "u-cikolata-cup": "Çikolata cup", "u-cilekli-pasta": "Çilekli pasta", "u-ekler": "Ekler", "u-magnolya-cikolata": "Magnolya çikolata", "u-magnolya-cilek": "Magnolya çilek", "u-magnolya-muz": "Magnolya muz", "u-sutlac": "Sütlaç", "u-waffel": "Waffel", "u-ayvalik-tost": "Ayvalık tost", "u-karisik-tost": "Karışık tost", "u-kasarli-tost": "Kaşarlı tost"};
const LIBRARY = ["akdeniz", "alfredo", "americano", "arrabbiata", "atistirma", "ayran", "berry", "bitki", "bonfile", "borek", "cappuccino", "cay", "cheddar", "cheesecake", "cilekli", "corba", "dondurma", "dortpeynir", "fincancay", "icelatte", "kahvalti", "karides", "karisik", "keci", "klasikb", "kofte", "latte", "levrek", "limonata", "lule", "mantarb", "mantarli", "margherita", "menemen", "milkshake", "mojito", "nargile", "omlet", "passion", "patates", "pesto", "portakal", "premium", "serpme", "sezar", "sicakcik", "sis", "smoothie", "soda", "su", "sucuk", "sufle", "tavukb", "tiramisu", "u-atom-oralet", "u-ayvalik-tost", "u-beyaz-ice-mocha", "u-beyaz-mocha", "u-browni", "u-churcil", "u-cikolata-cup", "u-cilek-oralet", "u-cilekli-pasta", "u-dibek-kahvesi", "u-ekler", "u-elma-oralet", "u-elmali-soda", "u-enerji-icecegi", "u-espreso", "u-fanta", "u-filtre-kahve", "u-findikli-enerji", "u-findikli-kola", "u-findikli-meyvesuyu", "u-ice-americano", "u-ice-filtre", "u-ice-karemel-maccihato", "u-ice-mocha", "u-ice-tea", "u-ictea", "u-karadut-oralet", "u-karisik-soda-karadutlu", "u-karisik-tost", "u-karpuz-cilek-soda", "u-kasarli-tost", "u-kivi-oralet", "u-kola", "u-kupa-oralet", "u-limon-soda", "u-magnolya-cikolata", "u-magnolya-cilek", "u-magnolya-muz", "u-mango-ananas-soda", "u-menengic-kahvesi", "u-milkshake-cikolata", "u-milkshake-cilek", "u-milkshake-karamel", "u-mocha", "u-muz-oralet", "u-nar-portakal-suyu", "u-nescaffe", "u-portakal-oralet", "u-salep", "u-seftali-oralet", "u-sicak-kahveler-karamel-latte", "u-soguk-kahveler-karamel-latte", "u-sutlac", "u-tatlilar-acik-bufe", "u-turk-kahvesi", "u-turk-kahvesi-dapil", "u-waffel"];
const autoKey = (name, rules = PHOTO_RULES) => { const n = norm(name); for (const [re, k] of rules) if (re.test(n)) return k; return null; };
/* Fotoğraf değeri: "lib:latte" (hazır), "https://..." (yüklenen), "" (fotoğrafsız) */
const photoUrl = (v) => !v ? null : v.startsWith('lib:') ? `photos/${v.slice(4)}.jpg` : /^https:\/\//.test(v) ? v : null;

const RN = Object.fromEntries(Object.entries(DEFAULTS.rename).map(([k, v]) => [norm(k), v]));
const DS = Object.fromEntries(Object.entries(DEFAULTS.descriptions).map(([k, v]) => [norm(k), v]));
const FEAT = new Set(DEFAULTS.featured.map(norm));
const PH = Object.fromEntries(Object.entries(DEFAULTS.photos || {}).map(([k, v]) => [norm(k), v]));
const AL = Object.fromEntries(Object.entries(DEFAULTS.allergens || {}).map(([k, v]) => [norm(k), v]));
const ORD = DEFAULTS.categoryOrder.map(norm);
const GENERAL_KEYS = ['announcement', 'address', 'mapsUrl', 'phone', 'hours', 'instagram', 'wifi', 'wifiPass', 'healthIntro', 'allergenNote', 'energyNote', 'alcoholNote'];
/* Türk Gıda Kodeksi'ne göre bildirimi zorunlu 14 alerjen */
const ALLERGENS = [
  ['gluten', 'Gluten', 'Gluten içeren tahıllar (buğday, çavdar, arpa, yulaf vb.)'],
  ['kabuklu', 'Kabuklular', 'Kabuklular (karides, yengeç, ıstakoz vb.)'],
  ['yumurta', 'Yumurta', 'Yumurta ve yumurta ürünleri'],
  ['balik', 'Balık', 'Balık ve balık ürünleri'],
  ['yerfistigi', 'Yer fıstığı', 'Yer fıstığı ve ürünleri'],
  ['soya', 'Soya', 'Soya fasulyesi ve ürünleri'],
  ['sut', 'Süt', 'Süt ve süt ürünleri (laktoz dahil)'],
  ['kuruyemis', 'Sert kabuklu meyve', 'Fındık, badem, ceviz, kaju, antep fıstığı vb.'],
  ['kereviz', 'Kereviz', 'Kereviz ve ürünleri'],
  ['hardal', 'Hardal', 'Hardal ve ürünleri'],
  ['susam', 'Susam', 'Susam tohumu ve ürünleri'],
  ['sulfit', 'Sülfit', 'Kükürt dioksit ve sülfitler (10 mg/kg veya 10 mg/L üzeri)'],
  ['lupin', 'Acı bakla', 'Acı bakla (lupin) ve ürünleri'],
  ['yumusakca', 'Yumuşakçalar', 'Midye, kalamar, ahtapot vb.'],
];
const allergenName = (k) => (ALLERGENS.find((a) => a[0] === k) || [k, k])[1];

/* Ham veritabanı menüsü + yönetici ayarları → menüde gösterilecek hâl */
function apply(d) {
  d = { categories: [], products: [], ...(d || {}) };
  const s = d.site || {};
  const sc = s.categories || {}, sp = s.products || {};
  const general = {};
  for (const k of GENERAL_KEYS) general[k] = (s.general && s.general[k] !== undefined ? s.general[k] : DEFAULTS[k]) || '';
  const craw = {};
  const cats = d.categories.map((c, i) => {
    const o = sc[c.id] || {};
    craw[c.id] = c.name;
    const name = o.name || RN[norm(c.name)] || c.name;
    const dr = Math.min(...[norm(c.name), norm(name)].map((n) => { const j = ORD.indexOf(n); return j < 0 ? 999 : j; }));
    return { id: c.id, raw: c.name, name, photoSet: o.photo, i, rank: dr };
  });
  if (Array.isArray(s.categoryOrder)) {
    const pos = new Map(s.categoryOrder.map((id, i) => [id, i]));
    for (const c of cats) c.rank = pos.has(c.id) ? pos.get(c.id) : 1000 + c.rank;
  }
  cats.sort((a, b) => a.rank - b.rank || a.i - b.i);
  const products = d.products.map((p) => {
    const o = sp[p.id] || {};
    const name = o.name || RN[norm(p.name)] || p.name;
    const defDesc = p.description || DS[norm((craw[p.category_id] || '') + '/' + p.name)] || DS[norm(p.name)] || '';
    const fixed = PH[norm((craw[p.category_id] || '') + '/' + p.name)] || PH[norm(p.name)];
    const key = fixed ? fixed.slice(4) : (autoKey(name) || autoKey(p.name));
    return {
      ...p, raw: p.name, name,
      description: (o.desc !== undefined ? o.desc : defDesc) || null,
      defDesc, autoPhoto: key ? 'lib:' + key : '',
      photoSet: o.photo,
      photo: photoUrl(o.photo !== undefined ? o.photo : (key ? 'lib:' + key : '')),
      featured: o.featured !== undefined ? !!o.featured : FEAT.has(norm(p.name)),
      hidden: !!o.hidden,
      ...(() => { // alerjen: yöneticinin girdiği > önerilen; null = bilgi yok
        const def = AL[norm((craw[p.category_id] || '') + '/' + p.name)] || AL[norm(p.name)];
        const a = Array.isArray(o.allergens) ? o.allergens : o.allergens === null ? null : def;
        return { allergens: Array.isArray(a) ? a.filter((k) => ALLERGENS.some((x) => x[0] === k)) : [], allergenSet: Array.isArray(a),
          allergenSuggested: o.allergens === undefined && Array.isArray(def) };
      })(),
      kcal: Number(o.kcal) > 0 ? Math.round(Number(o.kcal)) : null,
    };
  });
  for (const c of cats) {
    const k = autoKey(c.name, CAT_RULES) || autoKey(c.raw, CAT_RULES);
    const first = products.find((p) => p.category_id === c.id && p.photo && !p.hidden);
    c.autoPhoto = k ? 'lib:' + k : '';
    c.photo = c.photoSet !== undefined ? photoUrl(c.photoSet) : (k ? photoUrl('lib:' + k) : first ? first.photo : null);
  }
  return { categories: cats, products, general };
}

return { SUPABASE_URL, SUPABASE_KEY, DEFAULTS, LIBRARY, PHOTO_LABELS, ALLERGENS, allergenName, norm, apply, photoUrl, autoKey, GENERAL_KEYS };
})();
