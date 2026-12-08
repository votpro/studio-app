# Qrup B: Bakıda pilates/yoga mərkəzlərinin müştəriləri (premium, yaşlı, rusdilli, əcnəbi)

> **Diqqət:** bunlar uydurma personalardır, real müsahibə deyil. Ballar və saylar 10 personanın təxmini fikridir, statistika deyil.
> Personalar tətbiqin **indiki versiyasını** görür: `Product_brief.md`, `src/pages`, `src/components`, `supabase/schema.sql` və `screenshots/`.

## Məhsul barədə personaların gördüyü faktlar (koddan)

- Giriş ekranı: "Giriş / Qeydiyyat". Qeydiyyatda **Ad, soyad**, **Telefon** (`+994` hazır yazılıb), **E-poçt**, **Şifrə** (min. 6 simvol). Real Supabase-də e-poçta təsdiq linki gələ bilər. "Şifrəni unutmusunuz?" linki **yoxdur**.
- Alt menyu: **Studiyalar / Rezervlərim / İdarə**. "İdarə" bölməsi adi müştəriyə də görünür.
- Studiyalar: yalnız ad (baş hərf avatarda) və ünvan. Şəkil, telefon, Instagram göstərilmir (sxemdə studiyanın telefonu və Instagram-ı var, amma müştəri ekranında yoxdur).
- Cədvəl: 14 gün, saat, müddət, dərs adı, növ, müəllimin adı, zal, "X boş yer" və doluluq zolağı. Dərsin təsviri, səviyyəsi, müəllimin şəkli yoxdur. Yuxarıda paket kartı ("5 dərs qalıb") və qayda: "Dərsdən 12 saat əvvələdək ləğv etsəniz, dərs paketinizə qaytarılır" (+ studiya istəsə: "2 saat əvvələdək 'Gəlirəm' basmasanız, yeriniz başqasına verilir").
- Düymələr: **Yazıl** / **Gözləmə siyahısı** / **Gəlirəm ✓** / **Ləğv et** / **Çıx**. Gec ləğvdə qırmızı xəbərdarlıq: "...dərs paketinizdən SİLİNƏCƏK. Davam edək?"
- Gözləmə siyahısından keçəndə paketdən avtomatik 1 dərs çıxılır, xəbər yalnız "Rezervlərim"də görünür ("🎉 Gözləmə siyahısından keçdiniz!"). Push/SMS yoxdur.
- Rezervlərim: "Salam, Aysel 👋", 24 saat içində təsdiqlənməmiş dərs üçün yaşıl xatırlatma (yalnız tətbiqi açanda görünür), paketlər, Gələcək / Keçmiş.
- Paket yalnız studiyadan alınır, admin əlavə edir. Müştəri əvvəlcə özü qeydiyyatdan keçməlidir.
- Fərdi (1:1) dərs üçün ayrıca axın, reformer aparatı seçimi, sağlamlıq qeydi sahəsi, profil redaktəsi, hesabı silmək, məxfilik siyasəti, rus/ingilis dili yoxdur.

---

## PREMIUM MÜŞTƏRİLƏR (4)

### 1. Leyla Məmmədova

**Profil:** 42 yaş, Səbail (Bulvar yaxını). Dil: az, rus dilini də yaxşı bilir. Hüquq firmasında partnyor. İdman büdcəsi: ~700 ₼/ay. iPhone 15 Pro. Instagram-a baxır, özü az paylaşır, iş üçün WhatsApp. Dərs: həftədə 2 fərdi reformer + 1 kiçik qrup reformer. Problem: işi qeyri-sabitdir, dərs saatını tez-tez dəyişir. İndiki həll: studiyanın admini Günelə WhatsApp-da yazır, "Günel, cümə axşamını cüməyə keçirək" deyir, Günel hər şeyi həll edir.

1. **İlk fikir:** "Yəni indi Günelə yazmayacam, özüm düymə basacam? Mən bu studiyaya ayda 700 manat verirəm ki, kimsə mənim əvəzimə düşünsün."
2. **Qeydiyyat:** Keçər, iPhone e-poçtu və şifrəni yadda saxlayır. Amma "İdarə" bölməsini görüb "Bu nədir, mən admin-əm?" deyə çaşar.
3. **Əsas axın:**
   - *Studiya:* Siyahıda öz studiyasını tapır, amma kart boşdur: baş hərf, ünvan. "Bu premium studiyadır, şəklini də qoymayıblar."
   - *Cədvəl:* Qrup reformeri görür, rahatdır. Öz fərdi dərsini axtarır, yoxdur. "Mənim əsas dərslərim haradadır?"
   - *Yazıl:* Qrup dərsinə bir toxunuşla yazılır, xoşuna gəlir.
   - *Gəlirəm:* "Bunu niyə basmalıyam? Yazılmışam da." Ehtiyacını anlamır.
   - *Ləğv:* Xəbərdarlıq aydındır.
   - *Gözləmə siyahısı:* Reformer doludur, gözləməyə yazılır. Sonra keçirsə ona xəbər getmir, yalnız tətbiqi açanda görəcək. "Mən bilməsəm, gəlməyəcəm, dərsim də yanacaq."
   - *Rezervlərim:* Səliqəlidir, paket qalığını görmək faydalıdır.
4. **12 saat qaydası:** Qrup üçün normaldır. Amma "Günel mənə həmişə güzəşt edirdi. Tətbiq güzəşt etmir." Gözləmə siyahısından son anda keçib gələ bilməsə, gec ləğv sayılması onu əsəbiləşdirər.
5. **Əskiklər:** fərdi dərs axını; avtomatik xatırlatma (push/WhatsApp); reformer aparatını seçmək (həmişə pəncərə yanındakı); müəllim profili; adminlə birbaşa əlaqə düyməsi.
6. **VIP hissiyyatı:**
   - "Mənim adminim" bloku: Günelin adı, şəkli, bir toxunuşla WhatsApp.
   - "Həmişəki saatım": hər həftə eyni slot avtomatik saxlanılsın.
   - Gözləmə siyahısında daimi müştəriyə üstünlük.
   - Sevimli aparat/müəllim seçimi.
7. **Məxfilik:** Telefonu admin onsuz da bilir. Narahat olduğu: "Bu tətbiqdə hamı studiya yarada bilir? Mənim nömrəmi kim görür?" Məxfilik siyasəti olmaması hüquqşünas kimi gözünə dəyir.
8. **Keçərdimi:** Qrup dərsləri üçün qismən. Fərdi dərslər üçün yox, Günellə WhatsApp qalır.
9. **Real şərh:** "Normal, səliqəlidir. Amma mənim fərdi dərslərim burada yoxdursa, mənə yarısı lazımdır. Günel olmasa, heç nə işləməz."
10. **Silərdi əgər:** gözləmə siyahısından xəbərsiz keçib dərsi yansa.
11. **Bal: 4/10**

### 2. Nərmin Əliyeva

**Profil:** 38 yaş, Ağ şəhər. Dil: az (rusca da başa düşür). Öz geyim butiki var. Büdcə: ~1000 ₼/ay (reformer + fərdi + bəzən stretching). iPhone 16. Instagram-da çox aktivdir, hər şeyi stories-ə qoyur. Dərs: 4 nəfərlik reformer qrupu və fərdi dərs. Problem: sevdiyi müəllimin dərsləri tez dolur. İndiki həll: studiya sahibi ilə şəxsən tanışdır, "mənə yer saxla" deyir.

1. **İlk fikir:** "Maraqlıdır, amma dizayn necədir? Instagram-a qoymağa utanmayacam?"
2. **Qeydiyyat:** Keçər. E-poçt təsdiq linki gəlsə, "spam-a düşdü" deyə 10 dəqiqə itirə bilər.
3. **Əsas axın:**
   - *Studiya:* "Logo yox, şəkil yox. Bu boz kartlar premium görünmür."
   - *Cədvəl:* Doluluq zolağını bəyənir, "2 boş yer" sarı rəngdə görünür, tələsdirir. Müəllim yalnız adla yazılıb ("Leyla"), şəkil yoxdur.
   - *Yazıl:* Rahatdır.
   - *Gəlirəm:* "Bəli, başa düşdüm, studiya məni gözləsin." Problem yoxdur.
   - *Ləğv:* Normal.
   - *Gözləmə siyahısı:* "Mən sahibənin rəfiqəsiyəm, niyə növbədə 3-cü olum?"
   - *Rezervlərim:* "Salam, Nərmin 👋" xoşuna gəlir.
4. **12 saat qaydası:** Ədalətlidir, amma xəbərdarlıq mətni sərtdir ("SİLİNƏCƏK" böyük hərflə). Daha yumşaq dil istəyər.
5. **Əskiklər:** fərdi dərs axını; Apple Pay ilə paket almaq; xatırlatma; müəllimin şəkli və haqqında; studiyanın şəkilləri.
6. **VIP hissiyyatı:**
   - Fərdi dərs üçün müəllimin boş vaxtlarını görüb sorğu göndərmək.
   - Daimi/premium müştəriyə gözləmə siyahısında üstünlük və ya yeni dərslərə erkən yazılış.
   - Ad günündə və ya 50-ci dərsdə kiçik təbrik ("50 dərs, afərin!").
   - Paketin gözəl "kart" görünüşü, Apple Wallet-ə əlavə.
7. **Məxfilik:** Az narahatdır. Bir şeyə görə: "Gəlmədi" statusunu kim görür?
8. **Keçərdimi:** Qrup üçün bəli. Paket almağa yenə studiyaya gedəcək, bu onu bezdirir.
9. **Real şərh:** "Fikri yaxşıdır, amma çox sadə görünür. Mən ayda min manat verirəm, tətbiq də ona uyğun olsun."
10. **Silərdi əgər:** sahibə ilə münasibəti əvəz etməyə çalışsa, "sistemdə yer yoxdur" cavabı alsa.
11. **Bal: 5/10**

### 3. Tamilla Hüseynova

**Profil:** 53 yaş, Nəsimi (28 May yaxını). Dil: evdə rus, işdə az; oxumaqda rus dilini üstün tutur. Stomatoloji klinika sahibi. Büdcə: ~450 ₼/ay. iPhone 13 (böyük şrift qoyub). Sosial media: az, WhatsApp. Dərs: fərdi reformer, yüngül boyun və bel problemi. Problem: həkim kimi müəllimin onun diaqnozunu bilməsini istəyir. İndiki həll: müəlliməsinin şəxsi nömrəsi var, birbaşa yazır.

1. **İlk fikir:** "Опять новое приложение... Müəllimə Şəbnəmlə yazışmam qalırmı?"
2. **Qeydiyyat:** Keçər, amma şifrəni harasa yazacaq. Unutsa bərpa linki yoxdur, ilişəcək.
3. **Əsas axın:**
   - *Studiya:* Tapır.
   - *Cədvəl:* Azərbaycan dilində qısaltmalar ("B.e.", "Ç.a.") onu yavaşladır. Fərdi dərsini tapmır.
   - *Yazıl:* Qrupa yazılmaq istəmir.
   - *Gəlirəm:* Anlayır.
   - *Ləğv / Gözləmə:* Fərdi dərs olmadığı üçün az aidiyyəti var.
   - *Rezervlərim:* Paket balansı faydalıdır.
4. **12 saat qaydası:** "Klinikada da eyni qayda var, pasiyent gəlmirsə, itki bizimdir." Başa düşür. Amma xəstə olsa, istisna edilməsini gözləyir.
5. **Əskiklər:** rus dili; fərdi dərs axını; sağlamlıq/məhdudiyyət qeydi; studiyanın telefonu görünmür; şifrə bərpası.
6. **VIP hissiyyatı:**
   - "Mənim müəllimim" bloku, birbaşa yazmaq.
   - Müəllimin dərsdən sonra qısa qeydi və irəliləyiş tarixçəsi.
   - Fərdi dərsin vaxtını tətbiqdən istəmək.
7. **Məxfilik:** Sağlamlıq qeydi sahəsi olsa belə, onu kim oxuyur, harada saxlanılır? Server xaricdədirsə (Frankfurt) bilmək istəyər. Telefon nömrəsinin bütün adminlərə görünməsi onu narahat edir.
8. **Keçərdimi:** Hazırkı versiyaya yox. Rus dili və fərdi dərs olsa, bəlkə.
9. **Real şərh:** "Удобно для групповых, но я хожу на индивидуальные. Мне это пока не нужно."
10. **Silərdi əgər:** şifrəni unudub girə bilməsə.
11. **Bal: 3/10**

### 4. Rauf Qasımov

**Profil:** 47 yaş, Badamdar. Dil: az, ingiliscə iş dilidir. Enerji şirkətində layihə meneceri, tez-tez ezamiyyətə gedir. Büdcə: ~350 ₼/ay. iPhone 15. Sosial media: LinkedIn, WhatsApp. Dərs: bel ağrısına görə reformer, fərdi və 2–3 nəfərlik qrup. Problem: ezamiyyət vaxtı dərslər yanır. İndiki həll: adminə zəng edir, paketi dondurur.

1. **İlk fikir:** "Yaxşıdır, zəng etmək mənə vaxt itkisidir. Görək."
2. **Qeydiyyat:** Problemsiz.
3. **Əsas axın:**
   - *Studiya → cədvəl:* 14 günlük cədvəl ezamiyyət planına uyğundur. "Gəlirəm" anlaşıqlıdır.
   - *Yazıl:* Bir neçə dərsə tez yazılır.
   - *Ləğv:* Xəbərdarlıq aydındır, 12 saatdan çox qalıbsa dərsin geri qayıtdığını görür.
   - *Gözləmə siyahısı:* Səfərdə olanda gözləmədən keçsə, xəbəri olmayacaq. "Bu, tələdir."
   - *Rezervlərim:* Paket bitmə tarixi faydalıdır. Dondurmanı özü edə bilmir, yenə zəng.
4. **12 saat qaydası:** Ədalətlidir. Amma gözləmə siyahısından son 12 saatda avtomatik keçəndə ləğv cəzası ədalətsizdir: "Mən razılıq verməmişəm, sistem məni yazıb."
5. **Əskiklər:** fərdi dərs axını; xatırlatma (push); onlayn ödəniş (kartla); təqvimə (Apple Calendar) əlavə etmək; sağlamlıq qeydi (bel); paketi özü dondurmaq.
6. **VIP hissiyyatı:**
   - "Həmişəki slotum" sabit rezerv.
   - Dərs tarixçəsi və irəliləyiş (neçə dərs, nə vaxtdan).
   - Gözləmə siyahısında "son X saatda keçirmə" seçimi.
7. **Məxfilik:** Gəliş tarixçəsi ilə harada, nə vaxt olduğu görünür. Çox narahat deyil, amma hesabı silmək imkanı olmalıdır.
8. **Keçərdimi:** Qrup üçün bəli, ən rahat personadır. Fərdi üçün zəng qalır.
9. **Real şərh:** "Fine, it works. Zəng etməkdən yaxşıdır. Amma push olmasa, yenə yaddan çıxaracam."
10. **Silərdi əgər:** gözləmədən xəbərsiz keçib dərsi yansa (ikinci dəfə).
11. **Bal: 5/10**

---

## YAŞLI MÜŞTƏRİLƏR (3)

### 5. Zemfira Rəhimova

**Profil:** 64 yaş, Nərimanov. Dil: az, rus dilini də bilir. Təqaüdçü riyaziyyat müəllimi. Büdcə: ~120 ₼/ay (qızı kömək edir). Köhnə Samsung (Android), yalnız WhatsApp və zəng. Dərs: terapevtik pilates, bel yırtığı. Problem: hansı dərsin ona uyğun olduğunu bilmir. İndiki həll: resepsiyaya zəng edir, "qızım, sabah mənim dərsim var?" soruşur.

1. **İlk fikir:** "Ay bala, mən o tətbiqləri bilmirəm. Zəng etsəm olmaz?"
2. **Qeydiyyat:** Özü keçə bilməz. E-poçtu qızı açıb, şifrəni bilmir. Qızı və ya nəvəsi qeydiyyat edəcək. Admin onu özü sistemə əlavə edə bilmir, bu da ilişki yeridir. Şifrəni unutsa, bərpa yolu yoxdur.
3. **Əsas axın:** (nəvəsi göstərir)
   - *Studiya:* Siyahını görür, amma studiyanın telefonu yoxdur. "Zəng etmək üçün nömrə hanı?"
   - *Cədvəl:* "Pilates (mat)", "Reformer", "Stretching" – hansı terapevtikdir, anlamır. Dərsin təsviri yoxdur.
   - *Yazıl:* Səhvən başqa dərsə yaza bilər.
   - *Gəlirəm:* "Gəlirəm deyirəm də, telefonda niyə basım?" Tətbiqi açmayacaq, xatırlatma gəlmir. Studiya "Gəlirəm" tələb edirsə, yerini itirə bilər.
   - *Ləğv:* "SİLİNƏCƏK" sözü onu qorxudur.
   - *Gözləmə:* Mənasını anlamır.
   - *Rezervlərim:* Şriftlər kiçikdir.
4. **12 saat qaydası:** "Səhər belim tutsa, nə edim? Əvvəl zəng edirdim, qız deyirdi 'eybi yox, xala'." Gec ləğvdə dərsin silinməsini ədalətsiz sayar.
5. **Əskiklər:** admin onun adından qeydiyyat/yazılış etsin; studiyaya zəng düyməsi; şifrə bərpası; SMS və ya zəng ilə xatırlatma; böyük şrift və sadə görünüş.
6. **Qayğı hissi:**
   - Studiyanın telefonu hər səhifədə, bir toxunuşla zəng.
   - Dərsdən əvvəl SMS/WhatsApp: "Zemfira xanım, sabah saat 11-də dərsiniz var."
   - Müəllim onun bel yırtığını bilsin (admin qeyd etsin).
   - "Bu dərs sizə uyğundur" işarəsi (terapevtik/yüngül).
7. **Məxfilik:** "Xəstəliyimi telefona yazmaram, müəllimə özüm deyərəm." Nömrəsinin harasa getməsindən qorxur.
8. **Keçərdimi:** Yox. Resepsiya onun adından yazsa, bəlkə nəvəsi baxar.
9. **Real şərh:** "Qızım, mən zəng edəcəm, sən də məni yaz ora. Mənə telefonda düymə basmaq lazım deyil."
10. **Silərdi əgər:** bir dəfə "Gəlirəm" basmadığı üçün yeri başqasına verilsə.
11. **Bal: 2/10**

### 6. Valeh Səfərov

**Profil:** 67 yaş, Yasamal. Dil: az. Təqaüdçü mühəndis. Büdcə: ~100 ₼/ay. Xiaomi (Android), WhatsApp, Facebook. Dərs: həkim məsləhəti ilə terapevtik pilates/stretching, diz artrozu. Problem: qrupda tək kişi olur, müəllimin onu xüsusi izləməsini istəyir. İndiki həll: hər dəfə studiyaya zəng edir.

1. **İlk fikir:** "Yaxşı, amma kim mənə öyrədəcək?"
2. **Qeydiyyat:** E-poçtu var (Gmail, telefon açılanda yaradılıb), şifrəsini bilmir. Şifrə qutusunda "minimum 6" qaydası, təsdiq linki – burada ilişər.
3. **Əsas axın:**
   - *Studiya:* Tapır, amma "Studiyalar" siyahısında başqa studiyaları da görür, "mənim studiyam hansıdır?" deyə çaşır.
   - *Cədvəl:* Saat və müəllimin adı aydındır. "Boş yer" yaxşıdır.
   - *Yazıl:* Paketi yoxdursa, "studiyadan paket alın" yazısı çıxır, anlayır.
   - *Gəlirəm:* Anlaşıqlı, amma yadından çıxacaq.
   - *Ləğv:* "İmtina" və "Bəli" düymələri dialoqda – "İmtina" ləğvdən imtina, yoxsa dərsdən imtina? Çaşdırır.
   - *Rezervlərim:* "Keçmiş" bölməsində "Gəlmədi" qırmızı yazısı onu incidər.
4. **12 saat qaydası:** "Qaydadır, başa düşürəm. Amma əvvəlcədən zəng edib desəm də silinəcək?"
5. **Əskiklər:** admin onu sistemə əlavə etsin; studiyaya zəng düyməsi; şifrə bərpası; sağlamlıq qeydi (diz); xatırlatma.
6. **Qayğı hissi:**
   - Resepsiyanın ona zəng edib təsdiq alması (tətbiqdə deyil, insanla).
   - Müəllimin onun dizini bilməsi.
   - Böyük, sadə "Növbəti dərsim" kartı.
7. **Məxfilik:** Telefon nömrəsi barədə narahat deyil. Sağlamlıq məlumatını yalnız müəllim bilsin.
8. **Keçərdimi:** Yox, zəng edəcək.
9. **Real şərh:** "Cavanlar üçün yaxşıdır. Mən zəng edirəm, qız yazır, iş bitdi."
10. **Silərdi əgər:** şifrəni unudub bir də girə bilməsə (çox ehtimal).
11. **Bal: 2/10**

### 7. Səbinə Kərimova

**Profil:** 56 yaş, Bayıl. Dil: az. Mühasib, hələ işləyir. Büdcə: ~150 ₼/ay. Samsung Galaxy A-seriyası. WhatsApp, Instagram-a az baxır. Dərs: boyun və çiyin üçün terapevtik pilates mat. Problem: iş qrafiki sabit deyil, axşam dərslərinə yer tapmır. İndiki həll: WhatsApp-da adminə yazır, cavab gec gəlir.

1. **İlk fikir:** "Bəlkə rahat olar, ən azından gecə yarısı da yazıla bilərəm."
2. **Qeydiyyat:** Özü keçər, bir az vaxt alar. E-poçt təsdiqi gəlsə, onu tapmaqda çətinlik çəkər.
3. **Əsas axın:**
   - *Studiya → cədvəl:* Boş yer sayı ən xoşuna gələn şeydir: "Artıq WhatsApp-da 'yer var?' soruşmayacam."
   - *Yazıl:* Rahatdır.
   - *Gəlirəm:* Başa düşür, amma xatırlatma olmadığı üçün unudacaq.
   - *Ləğv:* Xəbərdarlıq aydındır.
   - *Gözləmə siyahısı:* Faydalı hesab edir, amma keçəndə paketdən dərs çıxıldığını bilmir.
   - *Rezervlərim:* Aydındır.
4. **12 saat qaydası:** Normal sayır. Gözləmədən gec keçib gələ bilməsə, "mən bilmirdim" deyə mübahisə edər.
5. **Əskiklər:** xatırlatma; sağlamlıq qeydi; dərsin təsviri və səviyyəsi; studiyanın telefonu; şifrə bərpası.
6. **Qayğı hissi:**
   - Dərs kartında "terapevtik / yüngül / yeni başlayanlar" işarəsi.
   - Müəllimə "boynumda problem var" qeydi.
   - Gözləmədən keçəndə SMS.
7. **Məxfilik:** Orta. "Mənim gəlib-gəlmədiyimi bütün müəllimlər görür?"
8. **Keçərdimi:** Bəli, əgər xatırlatma olsa. İndi də 50/50 istifadə edər.
9. **Real şərh:** "Pis deyil, boş yerləri görmək çox rahatdır. Sadəcə xatırlatsın, mən unuduram."
10. **Silərdi əgər:** bir neçə dəfə "Gəlirəm" basmağı unudub yerini itirsə.
11. **Bal: 5/10**

---

## RUSDİLLİ MÜŞTƏRİLƏR (2)

### 8. İrina Axmedova (Ирина Ахмедова)

**Profil:** 41 yaş, Səbail (Bayıl tərəfi). Dil: rus, azərbaycanca danışıq səviyyəsində, oxumaqda çətinlik çəkir. Marketinq direktoru. Büdcə: ~250 ₼/ay. iPhone 14. Instagram, Telegram. Dərs: pilates mat və axşam yoga. Problem: studiyanın WhatsApp qrupunda mesaj çoxdur, cədvəli itirir. İndiki həll: hər həftə adminə yazır.

1. **İlk fikir:** "Наконец-то нормальное расписание. А на русском есть?"
2. **Qeydiyyat:** Keçər. "E-poçt", "Şifrə" sözlərini anlayır, mənasını təxmin edir.
3. **Əsas axın:**
   - *Studiya → cədvəl:* Saat və boş yer aydındır. Günlərin qısaltmaları ("Ç.a.", "C.a.") qarışıqdır.
   - *Yazıl:* Anlayır.
   - *Gəlirəm:* "Gəlirəm" sözünü bilir, problem yoxdur.
   - *Ləğv:* Uzun xəbərdarlıq mətnini Google Translate ilə oxuyar. "SİLİNƏCƏK" – qorxulu görünür, amma dəqiq anlamır.
   - *Gözləmə siyahısı:* "Gözləmə" sözünü bilmir, düyməni təxmin edir.
   - *Rezervlərim:* Aydındır.
4. **12 saat qaydası:** Normal. Amma qaydanı ana dilində oxumaq istəyər, "sonra mübahisə olmasın".
5. **Əskiklər:** rus dili; xatırlatma (Telegram/push); onlayn ödəniş; dərs təsviri/müəllim haqqında; profili redaktə etmək.
6. **VIP hissiyyatı (orta seqment):** Öz dilində müraciət ("Здравствуйте, Ирина"), sevimli müəllimin yeni dərsi açılanda xəbər.
7. **Məxfilik:** Məxfilik siyasəti olmalıdır, xüsusən rus dilində.
8. **Keçərdimi:** Bəli, cədvələ görə. Rus dili olsa, tam keçər.
9. **Real şərh:** "Удобно, но всё на азербайджанском. Половину текста перевожу. Сделайте русский — буду пользоваться каждый день."
10. **Silərdi əgər:** dil səbəbindən səhvən gec ləğv edib dərsi itirsə.
11. **Bal: 3/10**

### 9. Elmira Qafarova (Эльмира Гафарова)

**Profil:** 59 yaş, Nəsimi. Dil: rus; azərbaycanca danışır, amma latın qrafikasında oxumağa öyrəşməyib. Musiqi məktəbində fortepiano müəllimi. Büdcə: ~130 ₼/ay. Android (Honor). WhatsApp, Telegram. Dərs: oynaqlar üçün yumşaq yoga və terapevtik pilates. Problem: yazılmaq üçün zəng edir, bəzən telefonu götürmürlər. İndiki həll: zəng, yaxud dərsdən sonra resepsiyada növbəti dərsə yazılır.

1. **İlk fikir:** "Ой, нет. Я по телефону привыкла."
2. **Qeydiyyat:** Çətinlik çəkər: dil + e-poçt + şifrə. Qızı kömək etməlidir. Şifrə bərpası olmadığı üçün bir dəfə unutsa, bitdi.
3. **Əsas axın:** (qızı ilə)
   - *Studiya:* Studiya telefonunu tapmır.
   - *Cədvəl:* Növlər ("Stretching", "Meditasiya") anlaşılır, qalanı yox.
   - *Yazıl / Gəlirəm:* Düymələri basar, amma "Gəlirəm"in nə üçün olduğunu anlamaz.
   - *Ləğv / Gözləmə:* Mətni anlamır.
   - *Rezervlərim:* Rəqəmləri anlayır (qalan dərs).
4. **12 saat qaydası:** "А если я заболела? Я же позвоню." Zəngin hesaba alınmamasını anlamaz.
5. **Əskiklər:** rus dili; admin onun adından yazılış etsin; studiyaya zəng düyməsi; şifrə bərpası; xatırlatma.
6. **Qayğı hissi:** rus dilində sadə mətn, böyük şrift, dərsdən bir gün əvvəl WhatsApp mesajı, resepsiyanın insan kimi zəngi.
7. **Məxfilik:** "Kim mənim nömrəmi görür?" Sağlamlıq məlumatını tətbiqə yazmaz.
8. **Keçərdimi:** Yox.
9. **Real şərh:** "Дочка поставила, но я туда не захожу. Звоню Севиндж, она меня записывает."
10. **Silərdi əgər:** ilk həftədə, anlamadığı üçün.
11. **Bal: 1/10**

---

## ƏCNƏBİ MÜŞTƏRİ (1)

### 10. Sarah Whitfield

**Profil:** 36 yaş, Britaniyalı, 2 ildir Bakıda yaşayır, Səbail (İçərişəhər yaxını). Dil: ingilis, bir neçə Azərbaycan sözü bilir. Enerji şirkətində HSE məsləhətçisi. Büdcə: ~300 ₼/ay. iPhone 15. Instagram, WhatsApp. Dərs: reformer pilates, həftə sonu yoga. Problem: Londonda ClassPass/Mindbody ilə öyrəşib, Bakıda hər şey WhatsApp-dadır və mesajlar az/ru dilindədir. İndiki həll: adminlə ingiliscə WhatsApp, cavab gec gəlir.

1. **İlk fikir:** "Finally, a booking app! Oh wait... is it in English?"
2. **Qeydiyyat:** Sahələri brauzer avtomatik doldurur, keçər. "Qeydiyyat" sözünü təxminlə tapır. Telefon `+994` hazırdır, öz yerli nömrəsi var, problem yoxdur.
3. **Əsas axın:**
   - *Studiya:* Siyahı aydındır. Şəkil yoxdur, studiyanı müqayisə edə bilmir.
   - *Cədvəl:* Saat, "Reformer", müəllimin adı aydındır. "boş yer" – rəqəmdən anlayır. Qayda mətnini (12 saat) Google Lens ilə tərcümə edir.
   - *Yazıl:* Düyməni təxmin edir (bənövşəyi, əsas düymə).
   - *Gəlirəm:* "What does this mean? Check-in?" Anlamır, basmır. Studiya təsdiq tələb edirsə, yerini itirə bilər.
   - *Ləğv:* Qırmızı xəbərdarlığı tərcüməsiz başa düşmür, "Bəli"ni basıb dərsini itirə bilər.
   - *Gözləmə siyahısı:* "Gözləmə" – anlamır.
   - *Rezervlərim:* Kartlar aydındır.
4. **12 saat qaydası:** Mindbody-də də var, normaldır. Amma qayda ingiliscə yazılmalıdır.
5. **Əskiklər:** ingilis dili; onlayn ödəniş (kart, Apple Pay); dərs təsviri/səviyyəsi; xatırlatma (push, təqvim); sınaq dərsi/tək dərs alışı.
6. **VIP hissiyyatı:** İngiliscə danışan müəllimlərin işarəsi, ingiliscə xoş gəldin mesajı, dərsdən sonra "how was it?" rəyi.
7. **Məxfilik:** GDPR-a öyrəşib. Məxfilik siyasəti və hesabı silmək imkanı olmaması onun üçün ciddi qırmızı bayraqdır.
8. **Keçərdimi:** Bəli, əgər ingilis dili olsa. İndi isə WhatsApp-da ingiliscə yazmaq daha təhlükəsizdir.
9. **Real şərh:** "Love the idea, honestly. Seeing free spots is great. But I'm basically guessing which button does what. Add English and I'm in."
10. **Silərdi əgər:** dil səbəbindən səhvən dərsini itirsə.
11. **Bal: 3/10**

---

## QRUP SONU

### Top 5 əskik (neçə persona dedi, 10-dan)
1. **Avtomatik xatırlatma** (push / SMS / WhatsApp), xüsusən "Gəlirəm" və gözləmə siyahısından keçmə üçün: **9**
2. **Şifrə bərpası** ("unutsam, girə bilməyəcəm"): **5** (yaşlıların hamısı, rusdilli yaşlı, Tamilla)
3. **Studiyanın telefonu / zəng və WhatsApp düyməsi** (sxemdə var, ekranda yoxdur): **5**
4. **Dərsin təsviri, səviyyəsi, müəllim profili/şəkli** ("hansı dərs mənə uyğundur?"): **5**
5. **Rus / ingilis dili**: **4** (bərabər 4 səs: fərdi dərs axını, sağlamlıq qeydi, onlayn ödəniş)

Əlavə: admin müştərini özü yarada bilməməsi (3, hamısı yaşlı). "İdarə" bölməsinin adi müştəriyə görünməsi çaşdırır (2).

### Top 5 tələb (must-have)
1. Avtomatik xatırlatma və gözləmə siyahısından keçəndə **xəbər** (heç olmasa SMS və ya WhatsApp).
2. Yaşlılar üçün yol: **admin müştərini yaratsın və onun adından yazsın** + şifrə bərpası.
3. **Rus dili** (və ingilis dili), xüsusən ləğv qaydası və xəbərdarlıqlar üçün.
4. Cədvəldə **studiyaya zəng / WhatsApp düyməsi**.
5. **Gözləmə siyahısından son 12 saatda keçənə** gec ləğv cəzası tətbiq olunmasın və ya müştəri "son X saatda keçirmə" seçsin.
(Premium üçün 6-cı: fərdi dərs axını, 4 premiumun hamısı.)

### Top 5 VIP / qayğı ideyası
1. **"Mənim adminim / müəllimim" bloku**, ad, şəkil, bir toxunuşla WhatsApp: **4** (premiumların hamısı). Niyə: Bakıda premium xidmət şəxsi münasibətdir, tətbiq onu əvəz etməməli, gücləndirməlidir.
2. **Fərdi dərs sorğusu** (müəllimin boş vaxtlarını görüb istəmək): **4**. Niyə: premium müştərinin əsas pulu fərdi dərsə gedir, indi tətbiqdə heç yeri yoxdur.
3. **"Həmişəki slotum"** (sabit həftəlik rezerv) və sevimli müəllim/aparat: **3**. Niyə: hər həftə yenidən yazılmaq "xidmət" deyil.
4. **Daimi müştəriyə gözləmə siyahısında üstünlük / erkən yazılış**: **2**. Niyə: "özünü xüsusi hiss etmək" birbaşa buna bağlıdır. (Riskli: qrup müştərilərini incidə bilər.)
5. **Yaşlılar üçün qayğı:** böyük "Növbəti dərsim" kartı, dərsdən əvvəl insan zəngi və ya SMS, müəllimin sağlamlıq məhdudiyyətini bilməsi, "terapevtik/yüngül" işarəsi: **3** yaşlı + Elmira = **4**.

Əlavə tək-tük: irəliləyiş tarixçəsi və müəllimin qeydi (3), ad günü/50-ci dərs təbriki (1), Apple Wallet kartı (1).

### Top 3 maneə
1. **Yaşlılar qapıdan keçə bilmir:** e-poçt + şifrə + təsdiq linki, şifrə bərpası yoxdur, admin onları yarada bilmir, zəng düyməsi yoxdur. 4 personadan (3 yaşlı + Elmira) heç biri özü istifadə etməyəcək.
2. **Yalnız Azərbaycan dili:** rusdilli və əcnəbi müştərilər düymələri təxminlə basır, gec ləğv xəbərdarlığını anlamadan "Bəli" basıb dərs itirə bilər.
3. **Premium üçün dəyər azdır:** fərdi dərs axını yoxdur, şəxsi admin münasibətini əvəz edən heç nə yoxdur, görünüş "premium" deyil. Üstəlik xatırlatma olmadan "Gəlirəm" ideyası müştərinin yaddaşından asılıdır.

### Ballar və orta bal (uydurma, statistika deyil)
| # | Persona | Seqment | Bal |
|---|---|---|---|
| 1 | Leyla | Premium | 4 |
| 2 | Nərmin | Premium | 5 |
| 3 | Tamilla | Premium (rus dilini üstün tutur) | 3 |
| 4 | Rauf | Premium | 5 |
| 5 | Zemfira | Yaşlı | 2 |
| 6 | Valeh | Yaşlı | 2 |
| 7 | Səbinə | Yaşlı | 5 |
| 8 | İrina | Rusdilli | 3 |
| 9 | Elmira | Rusdilli (yaşlı) | 1 |
| 10 | Sarah | Əcnəbi | 3 |

**Orta bal: 3.3 / 10.** Premium: 4.25, yaşlı: 3.0, rusdilli: 2.0, əcnəbi: 3.

**Qısa nəticə:** Ən çox bəyənilən şey **boş yer sayını görmək** və 14 günlük cədvəldir (qrup dərsinə gedən, telefonla rahat olanlar: Rauf, Səbinə, Nərmin). Ən böyük qorxu **gözləmə siyahısından xəbərsiz keçib dərsi itirməkdir.** Bu qrup üçün tətbiq indiki halında WhatsApp/zəng/şəxsi admini əvəz etmir. Ən yaxşı halda onların yanında işləyən əlavə alət olar.
