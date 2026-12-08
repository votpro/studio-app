# QRUP C: Bakıda 10 kiçik və orta pilates mərkəzi (lansman provası)

> **Diqqət:** Bütün personalar uydurmadır. Ballar, qiymətlər və saylar bazar statistikası deyil, yalnız simulyasiyadır.
> Personalar `Product_brief.md`-dəki indiki versiyanı (demo) "görür". Rəylər kod (`StudioAdmin.tsx`, `Roster.tsx`, `AdminHome.tsx`, `Schedule.tsx`, `MyBookings.tsx`, `schema.sql`) və ekran şəkilləri əsasında yazılıb.

## Koddan çıxan və hamıya təsir edən faktlar

Personalar bunları axın zamanı "görür":

- **Studiya yaratmaq:** yalnız ad və ünvan. Loqo, rəng, şəkil yoxdur. Bu sahələr cədvəldə də yoxdur.
- **Dərs əlavə etmək:** hər slot üçün ayrıca forma doldurulur: ad, növ, müəllim, tarix, saat, müddət, tutum, zal, təkrar (1/2/4/8/12 həftə). "B.e./Çərş./Cümə" kimi bir neçə günü birdən seçmək mümkün deyil. 12 həftədən sonra yenidən yaratmaq lazımdır.
- **Dərsi redaktə etmək olmur:** yalnız "Ləğv" var. Müəllim və ya saat dəyişsə, dərsi ləğv edib yenisini yaratmaq lazımdır. Ləğvdə müştəriyə xəbər getmir.
- **Müştəri:** admin müştərini **yarada bilmir**. Ekranda belə yazılıb: "Tapılmadı. Müştəri əvvəlcə tətbiqdə qeydiyyatdan keçməlidir." Qeydiyyat e-poçt və şifrə ilə olur.
- **Müştəri axtarışı (`find_clients`):** axtarış yalnız öz studiyanın müştəriləri arasında aparılmır, tətbiqdəki **bütün** profillər arasında aparılır (ad, telefon, e-poçt, 20 nəticə). Başqa studiyanın admini də sizin müştərinin telefonunu görə bilər.
- **Müştərilər tabı:** tam müştəri siyahısı yoxdur, yalnız "Son paketlər" (son 50) görünür. "Paketi bitənlər" və ya "borcu olanlar" kimi siyahı yoxdur.
- **Check-in:** "Gəldi / Gəlmədi" düymələri dərsdən 1 saat əvvəl açılır. QR yoxdur. Reformer aparatı seçmək yoxdur.
- **WhatsApp xatırlatma:** yalnız "Təsdiq gözləyir" statusundakı müştəri üçün görünür, `wa.me` linkini hər müştəri üçün ayrıca açmaq lazımdır. Telefondan yalnız rəqəmlər götürülür. Müştəri nömrəni "050..." kimi yazıbsa (994 olmadan), link çox güman ki səhv nömrəyə gedəcək. Bunu real mühitdə yoxlamaq lazımdır.
- **Hesabat:** "Ayarlar" tabının içindədir. Yalnız son 30 gün görünür. Tarix seçmək, ixrac və müəllim üzrə bölgü yoxdur.
- **Komanda:** işçini e-poçtla əlavə etmək olur, ancaq o əvvəlcə qeydiyyatdan keçməlidir. **İşçini silmək üçün ekranda düymə yoxdur.** Verilənlər bazasında icazə qaydası var, interfeys yoxdur. İşdən çıxan admin girişini saxlayır.
- Dil yalnız Azərbaycan dilidir. Şifrəni bərpa etmək mümkün deyil. Sınaq dərsi və ya tək dərs yoxdur.

---

## 1. Nigar Həsənova: "Core Lab Pilates", Nərimanov

**Profil:** 34 yaş, sahib-müəllim. 1 zal, 4 reformer, axşamlar mat dərsləri. Təxminən 70 aktiv müştəri, 3 müəllim (özü daxil). Dil: Azərbaycan və rus dili. Aylıq dövriyyə təxminən 9–11 min ₼. 4 ildir işləyir. İndi rezervasiyanı WhatsApp qrupu və Excel ilə aparır. Texnologiyanı yaxşı bilir.
**Ən böyük ağrısı:** reformer yeri azdır (4 nəfər). Gec ləğv edən olanda yer boş qalır, gözləyən isə xəbər tutmur.

1. **İlk fikir:** "Gözləmə siyahısı və avtomatik keçid məhz mənə lazım olan şeydir. Dizayn səliqəlidir, amma studiyamın adı və loqosu heç yerdə yoxdur."
2. **Qoşulma ehtimalı:** **orta-yüksək.** Gözləmə siyahısı və gec ləğv qaydası birbaşa onun ağrısını həll edir. Ancaq gözləmədən keçən müştəriyə xəbər yalnız tətbiqin içində çıxır, bu onu narahat edir.
3. **Admin axını:**
   - *Studiya yaratmaq:* 1 dəqiqə. "Bu qədər? Loqo yükləmək yoxdur?"
   - *Paket növləri:* asandır. "8 dərs / 30 gün", "12 dərs", "limitsiz" yaradır. Reformer və mat üçün ayrı qiymət istəyir. Ayrı paket yaratmaq olur, ancaq hər paket bütün dərslərə keçir: mat paketi ilə reformerə yazılmaq olar. Bu onu dayandırır.
   - *Dərs əlavə etmək:* həftədə 18 slot var, hər biri üçün ayrıca forma doldurulur. Təxminən 40 dəqiqə vaxt aparır. "B.e.-Çərş.-Cümə 09:00 birdən niyə olmur?"
   - *Müştəriyə paket vermək:* 70 müştərinin hamısına link göndərib qeydiyyatı gözləməlidir. Ən çox vaxtı burada itirir.
   - *Siyahı/check-in:* tutum 4 olduğu üçün rahatdır, bəyənir.
   - *WhatsApp xatırlatma:* "4 nəfərdir, əl ilə göndərmək olar, amma bu, onsuz da indi gördüyüm işdir."
   - *Hesabat:* gec ləğv sayı xoşuna gəlir. "Hesabat niyə Ayarlarda gizlənib?"
4. **Əlavə iş:** ilk 2–3 həftə iş artır (qeydiyyat, paketləri daxil etmək). Sonra azalır, çünki qrupda "kim gəlir?" sorğusu lazım olmur.
5. **Əskiklər:** paketi dərs növünə bağlamaq (reformer və mat ayrı), reformer aparatı seçmək, bir neçə günü birdən seçmək, avtomatik push/WhatsApp, rus dili.
6. **VIP:** studiya loqosu və rəngi; müştəri öz aparatını seçsin ("2 nömrəli reformer mənimdir"); gözləmədən keçəndə telefona bildiriş gəlsin; 50-ci dərsə təbrik.
7. **Pul:** ayda **40 ₼**, aylıq sabit ödəniş. Pulsuz sınaq **30 gün**.
8. **Risk:** müştəri "yenə nə yükləyim?" deyə bilər. Bir neçə yaşlı müştəri e-poçtla qeydiyyatdan keçə bilməz.
9. **Real şərh:** "Vallah, gözləmə siyahısı əladır, mən bunu hər gün WhatsApp-da əllə edirəm. Amma 70 nəfərə 'qeydiyyatdan keç' demək... yarısı keçəcək, yarısı yox. Admin özü əlavə edə bilsəydi, sabah başlayardım."
10. **İmtina səbəbi:** reformer və mat paketlərini ayırmaq mümkün olmasa, müştərilər "yanlış" dərsə yazılacaq.
11. **Bal:** **7**

---

## 2. Səbinə Məmmədova: "Harmoniya Yoga & Pilates", Yasamal

**Profil:** 52 yaş, sahib (dərs keçmir). 2 zal, mat pilates, yoga və stretching. Təxminən 150 müştəri, 6 müəllim. **8 ildir işləyir.** Müştərilərin yarıdan çoxu rusdillidir, çoxu 40+ yaşdadır. Aylıq dövriyyə təxminən 14–16 min ₼. Resepsiyada kağız jurnal və telefon var, admin 2 ildə 3 dəfə dəyişib. Texnologiyanı zəif bilir: WhatsApp və Instagram-dan istifadə edir, Excel-dən yox.
**Ən böyük ağrısı:** ödəniş izləmək. Kimin paketi bitib, kim borcludur, kağızda qarışır.

1. **İlk fikir:** "Rusca yoxdur? Mənim müştərilərimin yarısı azərbaycanca oxumur."
2. **Qoşulma ehtimalı:** **aşağı.** Səbəbləri: dil, yaşlı müştərilərin e-poçtla qeydiyyatı, adminin tez-tez dəyişməsi.
3. **Admin axını** (admini ilə birlikdə baxır):
   - *Studiya yaratmaq:* admin edir, problem yoxdur.
   - *Paket növləri:* "Dondurmaq varmı?" Var, bunu bəyənir.
   - *Dərs əlavə etmək:* 2 zalda həftədə 35 dərs var. "Bunu kim dolduracaq? Hər 12 həftədən bir yenidən?"
   - *Müştəri tapmaq və paket vermək:* "Zinaida xanım 63 yaşındadır, e-poçtu yoxdur. Onu necə əlavə edək?" Burada axın tamamilə dayanır.
   - *Siyahı/check-in:* jurnaldan asandır, bunu qəbul edir.
   - *WhatsApp xatırlatma:* "Hər birinə ayrıca bas? Biz qrupa bir mesaj yazırıq."
   - *Hesabat:* "Satılan paketlər" xoşuna gəlir, amma "Borcu olanlar hanı?" deyə soruşur.
4. **Əlavə iş:** resepsiyaya **iş artır.** Kağız jurnal da qalacaq, çünki yaşlı müştərilər tətbiqə keçməyəcək. Nəticədə iki sistem işləyəcək.
5. **Əskiklər:** rus dili, admin tərəfindən müştəri yaratmaq (e-poçtsuz), borc və hissə-hissə ödəniş, paketi bitənlərin siyahısı, işçini silmək.
6. **VIP:** studiyanın adı və rəngi; müştəriyə ad günü təbriki; "sevimli müəllim" seçimi.
7. **Pul:** ayda ən çox **25 ₼**, aylıq sabit. Rus dili olmasa, ümumiyyətlə ödəməz. Pulsuz sınaq **60 gün**.
8. **Risk:** 8 illik müştərini "tətbiqə məcbur edirlər" deyə itirmək. Admin işdən çıxanda girişi qalır, bu ona qorxulu görünür. Dəstəyə kim zəng edəcək?
9. **Real şərh:** "Qızım, mənim müştərilərim telefonla zəng edir, 'Səbinə xanım, sabah gəlirəm' deyir. Bunlara indi e-poçt, şifrə... Olmaz. Rusca olsa, admin özü əlavə edə bilsə, onda bəlkə."
10. **İmtina səbəbi:** rus dili yoxdur və müştərini admin əlavə edə bilmir.
11. **Bal:** **4**

---

## 3. Aytən Quliyeva: "Flow Reformer Studio", Gənclik

**Profil:** 26 yaş, baş admin (qərarı sahiblə birlikdə verir). 6 reformer, 1 zal. Təxminən 120 müştəri, 5 müəllim. Aylıq dövriyyə təxminən 18–20 min ₼. Rezervasiya Instagram DM və Google Sheets ilə aparılır. Texnologiyanı çox yaxşı bilir, əvvəllər Mindbody demosuna baxıb.
**Ən böyük ağrısı:** gün ərzində 60–80 DM gəlir: "Sabah 10-da yer var?" No-show təxminən 10–15%-dir (onun öz təxminidir).

1. **İlk fikir:** "Boş yer sayı müştəriyə görünür, bu DM-ləri azaldar. Amma Instagram-dan gələn adam qeydiyyatsız cədvələ baxa bilmir, bu pisdir."
2. **Qoşulma ehtimalı:** **orta.** Konsepsiyanı bəyənir, amma avtomatik xatırlatma və onlayn ödəniş olmadan "yarımçıq" sayır.
3. **Admin axını:**
   - *Studiya yaratmaq:* 30 saniyə.
   - *Paket növləri:* sürətlidir. "Sınaq dərsi 25 ₼" yaratmaq istəyir, amma "1 dərs / 7 gün" paketi kimi yaratmaq lazımdır və müştəri yenə də əvvəl qeydiyyatdan keçməlidir.
   - *Dərs əlavə etmək:* həftədə 30 slot var. "12 həftə" seçimini bəyənir, amma 30 forma doldurmaq lazımdır. Dərsi redaktə etmək olmur. Müəllim xəstələnəndə ləğv edib yenidən yaratmaq və 6 nəfərə əl ilə xəbər vermək lazımdır.
   - *Müştəri və paket:* müştəriyə qeydiyyat linki göndərib gözləyir. Bəzən axtarışda başqa studiyanın müştəriləri də çıxır: "Bu normaldır?"
   - *Siyahı/check-in:* rahatdır.
   - *WhatsApp xatırlatma:* "120 müştərim var, gündə 15–20 dəfə bu linki açacağam. Bu, avtomatlaşdırma deyil."
   - *Hesabat:* gəlməyənlərin faizini bəyənir. Ayı seçib Excel-ə çıxarmaq istəyir.
4. **Əlavə iş:** DM-lər azalır, amma qeydiyyat və paketləri əl ilə daxil etmək **yeni iş** yaradır. Balansı demək olar ki sıfırdır.
5. **Əskiklər:** qeydiyyatsız cədvəl, avtomatik WhatsApp/SMS xatırlatma, dərsi redaktə edib müştəriyə xəbər vermək, reformer aparatı seçmək, onlayn ödəniş, hesabatın ixracı.
6. **VIP:** studiyanın öz linki (məs. app/flow) və Instagram bio-da cədvəl; brend rəngləri; gəliş "seriyası" (10 dərs ardıcıl); müəllim profili şəkil ilə.
7. **Pul:** ayda **60 ₼**, aylıq sabit. Onlayn ödəniş gəlsə, komissiyaya da razıdır (1–2%). Pulsuz sınaq **30 gün**.
8. **Risk:** müştəri bazası bütün platformada axtarışa açıqdır. Rəqib studiya müştərilərini görə bilər. Bu onun üçün ciddi məsələdir.
9. **Real şərh:** "Fikir yaxşıdır, amma indiki halı 'Excel-in gözəl versiyası'dır. Push yoxdur, ödəniş yoxdur, rus dili yoxdur. Rəqibim müştərimin nömrəsini axtarışda görə bilirsə, bu, ümumiyyətlə, söhbət mövzusu deyil."
10. **İmtina səbəbi:** məlumat məxfiliyi (axtarış başqa studiyalara açıqdır) və avtomatik xatırlatmanın olmaması.
11. **Bal:** **6**

---

## 4. Lalə Rzayeva: "Lalə Pilates Home", Əhmədli (evdə dərs)

**Profil:** 31 yaş, müəllim. Evində 1 otaq ayırıb, mat pilates keçir, bir dərsdə 4–5 nəfər olur. Təxminən 20 müştəri, işçisi yoxdur. Aylıq dövriyyə təxminən 1 500–1 800 ₼, ödəniş nağd və ya kartdan karta olur. Rezervasiya WhatsApp qrupu ilə aparılır. Telefondan yaxşı istifadə edir.
**Ən böyük ağrısı:** kim neçə dərs ödəyib, kimin dərsi bitib, unudur. "Sonra verərəm" deyənlər çoxdur.

1. **İlk fikir:** "Paket balansı və 'neçə dərs qalıb' görünür, bu yaxşıdır. Amma bu, mənim üçün çox böyük sistemdir."
2. **Qoşulma ehtimalı:** **orta**, yalnız pulsuz olarsa.
3. **Admin axını:**
   - *Studiya yaratmaq:* "Evimin ünvanını bütün tətbiqə yazmaq istəmirəm." Studiyalar hamıya görünür, bu onu narahat edir.
   - *Paket növləri:* 2 paket yaradır, asandır.
   - *Dərs əlavə etmək:* həftədə 6 dərs var, 12 həftəlik təkrar ilə 10 dəqiqə çəkir. Bəyənir.
   - *Müştəri və paket:* 20 nəfərə link atır. "Qrupdakı qızlar edər."
   - *Siyahı/check-in:* 5 nəfər üçün lazım deyil, amma "Gəlmədi" qeydini bəyənir.
   - *WhatsApp xatırlatma:* "Mən onsuz da qrupa yazıram."
   - *Hesabat:* "Satılan paketlər" ona maraqlıdır, amma borcu görmək istəyir. Məbləğ sahəsi var, borc sahəsi yoxdur.
4. **Əlavə iş:** bir az artır. Qrupda bir mesaj yazmaq tətbiqdən sürətlidir.
5. **Əskiklər:** borc və "sonra ödəyəcək" qeydi, studiyanı ümumi siyahıda gizlətmək (yalnız link ilə giriş), sınaq dərsi.
6. **VIP:** müştəriyə "paketin bitir" xatırlatması gəlsin; ad günü təbriki; öz şəkli və qısa təqdimatı.
7. **Pul:** **0–10 ₼.** Pulsuz plan və premium olsun, ya da 20 müştəriyə qədər pulsuz. Pulsuz sınaq: "Pulsuz olsa, sınağa ehtiyac yoxdur."
8. **Risk:** ev ünvanının açıq görünməsi, vergi sualı ("Mən rəsmi deyiləm, bu tətbiqdə gəlirim görünəcək?").
9. **Real şərh:** "Qızlarla qrupda hər şey rahatdır, sadəcə kimin pulu bitib, onu unuduram. Bu, mənə dəftər kimi lazımdır. 30 manat versəm, ona dəyməz."
10. **İmtina səbəbi:** qiymət, ünvanın görünməsi, vergi qorxusu.
11. **Bal:** **5**

---

## 5. Rauf Əliyev: "Balance Point", Sumqayıt

**Profil:** 38 yaş, sahib. Biznes tərəfi ona baxır, həyat yoldaşı baş müəllimdir. 1 zalda mat dərsləri və 2 reformer. Təxminən 45 müştəri, 2 müəllim. Aylıq dövriyyə təxminən 4–5 min ₼, ödənişin 80%-i nağddır. Rezervasiya Excel və telefonla aparılır. Texnologiyanı orta səviyyədə bilir.
**Ən böyük ağrısı:** pulun uçotu. Nağd, kassa, vergi uyğunluğu. Gec ləğv edəndə mübahisə düşür.

1. **İlk fikir:** "Ödəniş üsulunu (nağd, kart) qeyd etmək olur, bu yaxşıdır. Bu, kassa yerinə keçmir, eləmi?"
2. **Qoşulma ehtimalı:** **orta.**
3. **Admin axını:**
   - *Studiya yaratmaq:* asandır.
   - *Paket növləri:* reformer 2 aparatdır, tutum 2 yazır, işləyir. Amma mat paketi ilə də reformerə yazılmaq olur. Bunu narahatlıqla qeyd edir.
   - *Dərs əlavə etmək:* həftədə 14 dərs var, 20–25 dəqiqə çəkir. Qəbul edir.
   - *Müştəri və paket:* Sumqayıtda müştərilərin bir hissəsinin e-poçtu yoxdur ya da şifrəni unudur. Şifrə bərpası olmadığını eşidəndə: "Bu, mənə hər gün zəng deməkdir."
   - *Siyahı/check-in:* yaxşıdır.
   - *WhatsApp xatırlatma:* nömrələr "050..." formatındadır, link işləməyə bilər. Real yoxlanmalıdır.
   - *Hesabat:* "Satılan paketlər 30 gündə" faydalıdır, amma ay sonu üçün təqvim ayı lazımdır.
4. **Əlavə iş:** əvvəlcə artır. Sonra gec ləğvdə mübahisə azalacağını gözləyir, çünki "qayda tətbiqdə yazılıb".
5. **Əskiklər:** şifrə bərpası, e-poçtsuz müştəri, paketi dərs növünə bağlamaq, ay üzrə hesabat və ixrac, rus dili (az lazımdır).
6. **VIP:** loqo; paket kartının görünüşü studiya üslubunda; müştəriyə "dərs sayınız bitir" mesajı.
7. **Pul:** ayda **20 ₼**, aylıq sabit. Müştəri başına ödəniş istəmir: "Müştəri artanda cərimələnmək istəmirəm." Pulsuz sınaq **30 gün**.
8. **Risk:** vergi və kassa (tətbiqdəki gəlir yoxlamada "sübut" ola bilərmi?), məlumatların xaricdə saxlanması, dəstəyin azərbaycanca və telefonla olması.
9. **Real şərh:** "Sumqayıtda adam studiyaya gəlib nağd verir, söhbət edir. Tətbiq olsun, problem yoxdur, amma gərək mənə iş azaltsın, artırmasın. Şifrəsini unudan hər müştəri mənə zəng edəcək."
10. **İmtina səbəbi:** şifrə bərpası yoxdur, müştərini admin yarada bilmir, vergi qorxusu.
11. **Bal:** **5**

---

## 6. Günay Kərimova: "Mint Pilates", Xətai (Ağ şəhər)

**Profil:** 29 yaş, sahib-müəllim. **Studiya 2 ay əvvəl açılıb.** 3 reformer və kiçik mat zalı var. Təxminən 25 müştəri, 2 müəllim. Aylıq dövriyyə təxminən 3–4 min ₼ (artır). Rezervasiya Instagram DM ilə aparılır. Texnologiyanı çox yaxşı bilir.
**Ən böyük ağrısı:** "Professional görünmək" istəyir, DM-lərə gecə də cavab verir.

1. **İlk fikir:** "Mən sıfırdan başlayıram, köhnə sistem yoxdur. Elə ilk gündən bununla getmək olar."
2. **Qoşulma ehtimalı:** **yüksək.** Köçürmə yükü yoxdur, müştəri azdır, yeni müştəriyə "bizim tətbiq var" demək ona üstünlük kimi görünür.
3. **Admin axını:**
   - *Studiya yaratmaq:* sürətlidir, amma dərhal loqo və rəng axtarır.
   - *Paket növləri:* 3 paket və "pulsuz" ödəniş üsulu ilə tanışlıq dərsi verir. Bu işləyir, amma müştəri yenə də qeydiyyatdan keçməlidir.
   - *Dərs əlavə etmək:* həftədə 12 slot, 15 dəqiqə.
   - *Müştəri və paket:* 25 nəfər, onlar gəncdir, problem gözləmir.
   - *Siyahı/check-in:* bəyənir.
   - *WhatsApp xatırlatma:* "Hazır mətn var, yaxşıdır, amma mətni öz üslubumda dəyişmək istəyirəm."
   - *Hesabat:* doluluq faizi ona maraqlıdır (yeni studiya üçün).
4. **Əlavə iş:** **azalır.** DM-lərin yarısı "yer var?" sualıdır.
5. **Əskiklər:** qeydiyyatsız cədvəl (Instagram linki üçün), sınaq dərsi, onlayn ödəniş, push bildiriş, App Store versiyası.
6. **VIP:** studiyanın brendli səhifəsi (loqo, örtük şəkli, rəng); müştərinin aparatı seçməsi; "ilk dərsinə xoş gəldin" mesajı; Instagram-da paylaşmaq üçün "bu ay 12 dərs" kartı.
7. **Pul:** ayda **50 ₼**, aylıq sabit. Studiya böyüdükcə daha çox verməyə hazırdır. Pulsuz sınaq **30 gün**.
8. **Risk:** tətbiq çökərsə, yeni studiyanın nüfuzu zədələnər. Real Supabase-də hələ test edilməyib, bunu eşidəndə narahat olur. Saxta studiya yaratmaq mümkündür, kimsə "Mint Pilates" adı ilə ikinci studiya aça bilər.
9. **Real şərh:** "Mən buna hazıram, açığı. Sadəcə loqomu qoyum, Instagram-da link verim, adam qeydiyyatsız baxa bilsin. Bir də ödənişi tətbiqdə qəbul eləsə, 80 manat da verərəm."
10. **İmtina səbəbi:** əsas risk sabitlikdir. Lansmanda xəta çıxarsa, gedər.
11. **Bal:** **8**

---

## 7. Elmira Babayeva: "Elmira Pilates Studiya", Nizami rayonu (8-ci km)

**Profil:** 45 yaş, sahib-müəllim. 1 zalda mat pilates və müalicəvi pilates (bel, boyun) keçir. Təxminən 60 müştəri, çoxu 45–65 yaşda qadınlardır. 3 müəllim. Aylıq dövriyyə təxminən 5–6 min ₼. Rezervasiya kağız jurnal və telefon zəngi ilə aparılır. Texnologiyanı **zəif** bilir.
**Ən böyük ağrısı:** müştəri zəng edib "gələ bilmirəm" deyir. Hər şey şəxsi münasibətə bağlıdır. Əsl ağrısı sistem deyil, vaxtdır.

1. **İlk fikir:** "Bu, gənclər üçündür. Mənim müştərim e-poçtunu bilmir."
2. **Qoşulma ehtimalı:** **aşağı.**
3. **Admin axını** (qızı ilə birlikdə baxır):
   - *Studiya yaratmaq:* qızı edir.
   - *Paket növləri:* "12 dərs / 45 gün" kimi paketi yaratmaq olur, bunu bəyənir.
   - *Dərs əlavə etmək:* forma çoxdur, "müddət, tutum, zal" sahələri çaşdırır.
   - *Müştəri və paket:* müştəri yarada bilmir. "Onda jurnal qalır." Burada dayanır.
   - *Siyahı/check-in:* "Mən dərsdəyəm, telefona baxmıram."
   - *WhatsApp xatırlatma:* ona maraqlıdır, amma onsuz da zəng edir.
   - *Hesabat:* "Bunu kim oxuyacaq?"
4. **Əlavə iş:** **artır**, çünki iki sistem olacaq.
5. **Əskiklər:** admin tərəfindən müştəri yaratmaq (telefon nömrəsi ilə, e-poçtsuz), rus dili, çox sadə rejim (yalnız siyahı və paket balansı).
6. **VIP:** müştəriyə xüsusi qeyd ("beli ağrıyır, aparat yox"); ad günü təbriki; böyük şrift.
7. **Pul:** **0–15 ₼**, pulsuz plan və premium olsun. Pulsuz sınaq **60–90 gün**, quraşdırmanı da kimsə gəlib etsin.
8. **Risk:** müştəri ilə şəxsi münasibətin pozulması ("Elmira xanım bizi tətbiqə saldı"). Sağlamlıq qeydləri olsa, məxfilik onun üçün vacibdir.
9. **Real şərh:** "Ay bala, mənim qızlarım zəng edir, mən də yazıram dəftərə. Proqram yaxşıdır, amma mənlik deyil. Qızım işlətsə, bəlkə sonra."
10. **İmtina səbəbi:** müştərilər qeydiyyatdan keçməyəcək. Texnologiya ona yükdür.
11. **Bal:** **3**

---

## 8. Tural Nəsirov: "Reform Club", Yasamal (Elmlər)

**Profil:** 33 yaş, baş admin və əməliyyat meneceri. Sahib onun tövsiyəsinə əsasən qərar verir. 5 reformer və ayrıca mat zalı var. Təxminən 110 müştəri, 6 müəllim. Aylıq dövriyyə təxminən 16–18 min ₼. Rezervasiya Excel və WhatsApp Business ilə aparılır. Texnologiyanı çox yaxşı bilir.
**Ən böyük ağrısı:** admin kadr axını. Hər yeni admini Excel-ə öyrətmək lazımdır, səhvlər olur. No-show var, müəllimin maaşı isə gələn adama görə hesablanır.

1. **İlk fikir:** "Server tərəfində kredit uçotu və eyni anda gələn sorğuların növbəyə düzülməsi yaxşı düşünülüb. Amma admin paneli hələ MVP-dir."
2. **Qoşulma ehtimalı:** **orta.**
3. **Admin axını:**
   - *Studiya yaratmaq:* sürətlidir. Komandanı əlavə edir. "İşçini necə silim?" Düymə yoxdur. Kadr axını olan studiya üçün bu kritikdir.
   - *Paket növləri:* reformer və mat ayrı satılır, amma paketi dərs növünə bağlamaq olmur.
   - *Dərs əlavə etmək:* həftədə 40 slot, 1 saatdan çox çəkir. Şablon həftə və ya kopyalama istəyir. Dərsi redaktə etmək mümkün deyil.
   - *Müştəri və paket:* 110 köhnə müştərini Excel-dən import etmək istəyir. Import yoxdur.
   - *Siyahı/check-in:* yaxşıdır. Müəllim rolunun yalnız siyahı görməsini bəyənir.
   - *WhatsApp xatırlatma:* əl ilə olması onun üçün "işləmir" deməkdir.
   - *Hesabat:* müəllim üzrə dərs və gəliş sayı lazımdır (maaş üçün). Bu yoxdur.
4. **Əlavə iş:** keçid dövründə çox artır (import yoxdur). Uzun müddətdə yeni admini öyrətmək Excel-dən asan olar, bu müsbətdir.
5. **Əskiklər:** Excel-dən import, işçini silmək, dərsi redaktə etmək, şablon həftə, müəllim üzrə hesabat və ixrac, avtomatik xatırlatma, paketi dərs növünə bağlamaq.
6. **VIP:** müştəri öz reformerini seçsin; "VIP / limitsiz" müştərilər üçün xüsusi nişan; studiyanın öz rəngləri; müəllimə rəy və ulduz.
7. **Pul:** ayda **80 ₼**, ya da müştəri başına (məs. aktiv müştəri başına 0,5 ₼), amma yuxarı həddi olsun. Pulsuz sınaq **30 gün**, import pulsuz edilsin.
8. **Risk:** işdən çıxan admin müştəri bazasını (telefonları) aparır, giriş də bağlanmır. Platformadakı axtarış bütün profilləri göstərir. Dəstək: problem axşam 19:00 dərsində çıxsa, kimə yazacaq?
9. **Real şərh:** "Texniki baza yaxşıdır, görünür ki, ağıllı adam yazıb. Amma studiyanı idarə etmək üçün hələ 'admin işi' yoxdur: import yoxdur, redaktə yoxdur, işçini silmək yoxdur. Bunlar gəlsin, birinci mən qoşularam."
10. **İmtina səbəbi:** import və işçi idarəsinin olmaması. Keçid xərci çox böyükdür.
11. **Bal:** **6**

---

## 9. Kamilla Sultanova: "Pilates & Stretch Room", Nəsimi (28 May)

**Profil:** 40 yaş, sahib-müəllim. Əsas dili rus dilidir, azərbaycanca danışır, amma oxumaqda çətinlik çəkir. 1 zalda mat pilates və stretching keçir. Təxminən 80 müştəri, 4 müəllim. Aylıq dövriyyə təxminən 7–8 min ₼. Rezervasiya WhatsApp qrupu, bir hissəsi Telegram ilə aparılır. Texnologiyanı orta səviyyədə bilir.
**Ən böyük ağrısı:** gec ləğv. "Mən dərsə görə başqasından imtina edirəm, sonra o gəlmir."

1. **İlk fikir:** "Интерфейс приятный, но всё на азербайджанском. Мои клиенты не поймут." (İnterfeys xoşdur, amma hər şey azərbaycancadır, müştərilərim başa düşməyəcək.)
2. **Qoşulma ehtimalı:** **aşağı**, rus dili gələnə qədər. Rus dili gəlsə, orta-yüksək olar.
3. **Admin axını:**
   - *Studiya yaratmaq:* asandır.
   - *Paket növləri:* başa düşür.
   - *Dərs əlavə etmək:* "Növ" siyahısında "Stretching" var, bunu bəyənir. Həftədə 20 slot.
   - *Müştəri və paket:* müştərilərə qeydiyyatı izah etmək dil səbəbindən çətin olacaq.
   - *Siyahı/check-in:* yaxşıdır.
   - *WhatsApp xatırlatma:* hazır mətn azərbaycancadır, hər dəfə rusca yazmalı olacaq.
   - *Hesabat:* gec ləğv sayı xoşuna gəlir. "İndi kimin gec ləğv etdiyini sübut edə bilərəm."
4. **Əlavə iş:** dil səbəbindən **artır.**
5. **Əskiklər:** rus dili (interfeys və xatırlatma mətni), avtomatik xatırlatma, şifrə bərpası, sınaq dərsi.
6. **VIP:** dil seçimi (AZ/RU/EN); studiyanın loqosu; "gəlişlər seriyası"; müştəriyə şəxsi mesaj (təbrik).
7. **Pul:** rus dili ilə ayda **30 ₼**, aylıq sabit. Rus dili olmadan **0**. Pulsuz sınaq **30 gün**.
8. **Risk:** rusdilli müştəri "anlamıram" deyib WhatsApp-a qayıdacaq. Məlumatların harada saxlandığını soruşur.
9. **Real şərh:** "Слушайте, идея отличная, штрафы за поздние отмены мне очень нужны. Но без русского языка я даже не буду пробовать." (İdeya əladır, gec ləğv qaydası mənə çox lazımdır, amma rus dili olmasa, sınamayacağam.)
10. **İmtina səbəbi:** rus dili yoxdur.
11. **Bal:** **4**

---

## 10. Ülviyyə Hüseynova: "Nəfəs Yoga & Pilates", Yeni Yasamal

**Profil:** 36 yaş, sahib-müəllim. 1 zalda qarışıq yoga və mat pilates keçir. Təxminən 40 müştəri, 2 müəllim. Aylıq dövriyyə təxminən 3,5–4,5 min ₼. Rezervasiya Google Sheets və WhatsApp ilə aparılır. Texnologiyanı yaxşı bilir.
**Ən böyük ağrısı:** gec ləğv mübahisəsi və dondurma xahişləri ("xəstələndim, paketimi uzadın").

1. **İlk fikir:** "Dondurma funksiyası və 'neçə saat əvvəl pulsuz ləğv' qaydası var. Bu, mənim mübahisələrimin yarısını həll edir."
2. **Qoşulma ehtimalı:** **orta-yüksək.**
3. **Admin axını:**
   - *Studiya yaratmaq:* asandır. "Gəlirəm təsdiqi" seçimini aktiv edir. Avtomatik yer boşaltmanın ayrıca quraşdırılmalı olduğunu (pg_cron) eşidəndə: "Bunu mən edə bilmərəm, siz edin."
   - *Paket növləri:* yoga və pilates üçün eyni paket istifadə olunur. Ona uyğundur.
   - *Dərs əlavə etmək:* həftədə 10 slot, 10 dəqiqə.
   - *Müştəri və paket:* 40 nəfər, əksəriyyəti qeydiyyatdan keçər. 3–4 nəfər keçməyəcək.
   - *Siyahı/check-in:* yaxşıdır.
   - *WhatsApp xatırlatma:* 40 müştəri üçün qəbul edilə bilər.
   - *Hesabat:* faydalıdır, amma Ayarlarda tapmaq çətindir.
4. **Əlavə iş:** ilk ay artır, sonra azalır.
5. **Əskiklər:** admin tərəfindən müştəri yaratmaq, avtomatik xatırlatma, şifrə bərpası, studiyaya xüsusi qaydalar mətni (məs. "mat özünüzlə").
6. **VIP:** loqo və rəng; müştəriyə "paket bitir" xəbərdarlığı; studiyanın foto qalereyası; ad günündə hədiyyə dərs.
7. **Pul:** ayda **35 ₼**, aylıq sabit. İllik ödəniş edərsə, endirim istəyir. Pulsuz sınaq **30 gün**.
8. **Risk:** gec ləğvdə dərsin silinməsi müştəri ilə münasibəti pozar ("tətbiq sildi" desə də, qınayan studiyanı qınayacaq). Məxfilik siyasəti yoxdur.
9. **Real şərh:** "Mən Sheets-dən yoruldum, buna keçərdim. Sadəcə müştərini özüm əlavə edə bilim, şifrəni unudana kömək edə bilim. Bir də avtomatik xatırlatma olsun, vəssalam."
10. **İmtina səbəbi:** müştərilərin bir hissəsi qeydiyyatdan keçməzsə, iki sistem işləməli olacaq.
11. **Bal:** **7**

---

## Qrup sonu

> Saylar 10 uydurma personaya aiddir, bazar payı deyil.

### Top 5 əskik (neçə studiya dedi)
1. **Admin müştərini özü yarada bilmir** (telefonla, e-poçtsuz): **9/10**
2. **Avtomatik xatırlatma** (WhatsApp, SMS, push): **8/10**
3. **Rus dili**: **6/10** (2 studiya üçün "olmasa, başlamaram")
4. **Dərsi redaktə etmək və həftəlik şablon** (bir neçə günü birdən seçmək, ləğvdə müştəriyə xəbər): **6/10**
5. **Şifrə bərpası**: **5/10**, **sınaq dərsi və qeydiyyatsız cədvəl**: **5/10**

Digər: paketi dərs növünə bağlamaq və reformer aparatı seçmək (reformerli 5 studiyanın 4-ü), borc və hissə-hissə ödəniş və "paketi bitənlər" siyahısı (4), işçini silmək (2, kadr axını olanlar), Excel-dən import (2), ay üzrə və müəllim üzrə hesabat, ixrac (3).

### Top 5 must-have (qoşulmaq üçün şərt)
1. Admin tərəfindən müştəri yaratmaq və köhnə bazanı import etmək
2. Avtomatik xatırlatma (heç olmasa "Gəlirəm" üçün push və ya SMS)
3. Rus dili (interfeys və xatırlatma mətni)
4. Müştəri bazasının məxfiliyi: axtarış yalnız öz studiyanın müştəriləri arasında olsun, işçini silmək mümkün olsun, məxfilik siyasəti olsun
5. Şifrə bərpası və dərsi redaktə etmək (müəllim və ya saat dəyişəndə müştəriyə xəbər getsin)

### Top 5 VIP ideya
1. **Studiyanın brendi:** loqo, rəng, örtük şəkli və öz linki (Instagram bio üçün): 9/10
2. **Reformer aparatını seçmək** ("mənim yerim"): 4/10
3. **Ad günü təbriki və ya hədiyyə dərs**: 4/10
4. **"Paketin bitir" xəbərdarlığı və gözləmədən keçəndə bildiriş**: 5/10
5. **Gəliş seriyası və təbrik** (10-cu, 50-ci dərs, paylaşıla bilən kart) və **müştəri haqqında şəxsi qeyd** (sağlamlıq, sevimli müəllim): 4/10

### Qiymət qərarı
- **Ödəmə hazırlığı:** ayda **0–80 ₼**. Əksəriyyətin aralığı **20–50 ₼**. Ortanca təxminən **32 ₼**. Ev müəllimi və texnologiyanı zəif bilən studiya 0–15 ₼ deyir. Reformerli orta studiyalar 50–80 ₼ deyir.
- **Ən çox seçilən model:** **aylıq sabit ödəniş** (7/10). Pulsuz plan və premium: 2/10 (ev müəllimi, kiçik və köhnə studiya). Müştəri başına: 1/10 (yuxarı həddi olmaq şərti ilə). Komissiya: indi heç kim istəmir, çünki pul tətbiqdən keçmir. Onlayn ödəniş gəlsə, 2 studiya 1–2% komissiyaya razıdır.
- **Pulsuz sınaq:** əksəriyyət **30 gün** istəyir. Texnologiyanı zəif bilən və köhnə studiyalar **60–90 gün** və quraşdırmaya kömək istəyir.
- **Şərt:** rus dili və müştərini admin yaratmaq olmasa, bir neçə studiya pulsuz da istifadə etməz.

### Top 3 maneə
1. **"Müştəri qeydiyyatdan keçməyəcək":** e-poçt və şifrə tələb olunur, admin müştərini əlavə edə bilmir, şifrə bərpası yoxdur. Nəticədə kağız və ya Excel də qalır, iki sistem işləyir.
2. **Avtomatik xatırlatma yoxdur:** "Gəlirəm" ideyası işləmir. Əl ilə WhatsApp göndərmək indiki işdən azını qənaət etdirir. "050..." formatlı nömrələrdə `wa.me` linkinin işləməməsi riski var.
3. **Etibar və məxfilik:** müştəri axtarışı bütün platformaya açıqdır, işçini silmək olmur, məxfilik siyasəti yoxdur, real mühitdə test edilməyib, saxta studiya yaratmaq mümkündür. Rus dili də yoxdur.

### Orta bal
Ballar: 7, 4, 6, 5, 5, 8, 3, 6, 4, 7. **Orta: 5,5 / 10.**
Yüksək bal yeni açılan və gənc, texnologiyanı yaxşı bilən studiyalardandır. Aşağı bal köhnə studiyalardan, rusdilli və yaşlı müştərisi olan studiyalardandır.
