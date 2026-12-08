# QRUP D — Premium / butik pilates mərkəzləri və şəbəkələr (Bakı)

> **Diqqət:** Bütün personalar, studiya adları, rəqəmlər və ballar **uydurmadır**. Bu, lansman provasıdır, bazar araşdırması deyil. Ballar və qiymətlər statistika kimi istifadə edilməməlidir.
>
> Personalar məhsulun **indiki versiyasını** görür: `Product_brief.md`, kod (`StudioAdmin.tsx`, `Roster.tsx`, `AdminHome.tsx`, `Schedule.tsx`, `MyBookings.tsx`, `styles.css`, `schema.sql`) və `screenshots/*.png`.

## Personaların gördüyü əsas faktlar (koddan)

- Dizayn hamı üçün eynidir: bənövşəyi `--brand: #5b4b8a`, sistem şrifti, studiya loqosu yoxdur. Studiya kartında loqo əvəzinə adın **ilk hərfi** görünür ("L", "P", "Z"). `studios` cədvəlində loqo, rəng, foto sahəsi yoxdur.
- Müştəri tətbiqi açanda **bütün studiyaların siyahısını** görür. Yəni premium studiya rəqibləri ilə yan-yana, eyni kartda durur.
- Dərs növləri: Yoga, Pilates (mat), Reformer, Stretching, Meditasiya, Digər. Reformer yalnız "növ"dür: **aparat seçimi, aparat nömrəsi yoxdur**. Tutum sadəcə rəqəmdir.
- Fərdi (1:1), duet dərs axını yoxdur. Müəllim adı sadəcə mətndir (profil, foto yoxdur).
- Filial anlayışı yoxdur: hər filial ayrıca "studiya" yaradılır, paketlər, müştərilər, hesabat ayrı-ayrı.
- Onlayn ödəniş yoxdur. Admin ödənişi əl ilə qeyd edir (nağd / kart / köçürmə / onlayn / pulsuz).
- Müştəri əvvəlcə **özü qeydiyyatdan keçməlidir**, admin müştəri yarada bilmir.
- WhatsApp xatırlatma: admin hər müştəri üçün düyməni əl ilə basır. Hazır mətn: *"Salam {ad}! {studiya}: "{dərs}" dərsi {tarix}. Gəlişinizi tətbiqdə "Gəlirəm" ilə təsdiq edin 🙏"*.
- Dərs ləğv edilsə, müştəriyə xəbər **getmir**.
- Hesabat: son 30 gün, 5 rəqəm (dərs sayı, orta doluluq, gəlməyən %, gec ləğv, satılan paketlər). Eksport yoxdur.
- Yalnız Azərbaycan dili. Rus və ingilis dili yoxdur.
- Məxfilik siyasəti yoxdur. Server xaricdədir (Supabase, məs. Frankfurt).
- **Məlumat riski (kod):** `find_clients` funksiyası studiya admininə **platformadakı bütün istifadəçilər** arasında ad / telefon / e-poçtla axtarış imkanı verir, yalnız öz müştəriləri arasında yox. İstənilən şəxs yoxlamasız studiya yarada və sahib ola bildiyi üçün, nəzəri olaraq rəqib studiya başqa studiyanın müştərilərinin telefonunu tapa bilər. Premium seqment üçün bu ciddi məsələdir (aşağıda personalar buna toxunur).

---

## 1. Leyla Rzayeva — "Atelier Reform" (butik reformer)

**Profil**
| | |
|---|---|
| Yaş, rol | 36, sahib |
| Rayon | Ağ şəhər |
| Ölçü | 1 filial, 12 reformer, ~140 aktiv müştəri, 6 müəllim |
| Dil | Müştərilər: rus 55%, az 35%, en 10% (öz təxmini) |
| Qiymət | Tək qrup dərs ~45 ₼, 8 dərs ~320 ₼, fərdi ~90 ₼ |
| İndiki üsul | WhatsApp Business + Google Sheets, 2 resepsiya admini |
| Ən böyük ağrı | Gecə 23:00-da "yer varmı?" mesajları; adminlər bir-birinin yazdığını görmür, ikiqat rezerv |

1. **İlk fikir:** "Funksional, amma bu bizim studiya deyil, ümumi bir yoga tətbiqidir. Bənövşəyi rəng və 'L' hərfi, bu bizim brend deyil."
2. **Qoşulma ehtimalı:** aşağı. Brend olmadan və rus dili olmadan müştərilərə link göndərə bilmərəm.
3. **"Ucuz" görünən yerlər:** studiyalar siyahısında rəqiblərlə yan-yana durmaq; loqo əvəzinə hərf; emoji ikonlar (🧘, 📅, ⚙️) alt menyuda; "Reformer zalı · 5 boş yer" — premium müştəri "boş yer" yox, "öz aparatını" görmək istəyir; WhatsApp mətnindəki 🙏.
4. **Əskiklər:** studiyanın loqosu, rəngi, şrifti; reformer aparatı seçimi (müştəri "pəncərə yanındakı 3 nömrə" istəyir); fərdi və duet dərs; rus dili; onlayn ödəniş (kartla Apple Pay / yerli bank).
5. **VIP təcrübə:** öz loqosu ilə açılan ayrıca səhifə (başqa studiyalar görünməsin); aparat xəritəsi və "sevimli aparatım"; müəllim profilləri foto ilə; dərsdən sonra "necə idi?" sorğusu; ad günü təbriki və bonus dərs.
6. **Pul:** brend + rus dili + aparat seçimi olarsa ayda **100–120 ₼**. İndiki versiyaya: 0 ₼. Model: sabit aylıq, komissiyasız.
7. **Nüfuz riski:** müştəri rəqib studiyanı eyni siyahıda görür; dərs ləğv olunanda xəbər getməməsi ("niyə mənə yazmadınız?") VIP müştəri üçün qəbuledilməz; şifrə bərpası yoxdur, müştəri ilişib qalanda adminə zəng edəcək.
8. **Rəqib müqayisəsi:** Arketa/Mindbody brendli tətbiq verir, bu verməz. Üstünlük: Azərbaycan dili, sadəlik, "Gəlirəm" təsdiqi.
9. **Şərh (ru):** «Идея с подтверждением "Gəlirəm" хорошая, no-show у нас реально проблема. Но я не могу дать клиенту за 320 манат приложение, где мы выглядим как все остальные. Сделайте white-label — поговорим.»
10. **İmtina səbəbi:** brendin görünməməsi, rus dilinin olmaması.
11. **Bal:** 4/10

---

## 2. Nigar Hacıyeva — "SALT Pilates" (butik reformer, Instagram-yönümlü)

**Profil**
| | |
|---|---|
| Yaş, rol | 31, həmtəsisçi və marketinq meneceri |
| Rayon | Port Baku ətrafı (Neftçilər pr.) |
| Ölçü | 1 filial, 10 reformer, ~110 aktiv müştəri, 4 müəllim |
| Dil | en / ru / az qarışıq, ekspat müştərilər çox |
| Qiymət | Tək dərs ~50 ₼, 10 dərs ~420 ₼ |
| İndiki üsul | Instagram DM + Linktree + Google Calendar |
| Ən böyük ağrı | Instagram-dan gələn şəxs dərhal yer görüb yazılmalıdır, arada DM yazışması müştərini itirir |

1. **İlk fikir:** "Instagram linkindən gələn şəxs əvvəlcə hesab açmalıdır? Bu konversiyanı öldürür."
2. **Qoşulma ehtimalı:** çox aşağı indiki versiya ilə.
3. **"Ümumi" görünən yerlər:** bənövşəyi palitra bizim "qum və ağ" estetikamızla uyğun deyil; şəkil yoxdur, dərs kartları Excel kimi; studiya qeydiyyatı "məs. Lotus Yoga" nümunəsi ilə — yoga tətbiqi təəssüratı; "Demonu sıfırla" kimi düymələr (demoda) etibarı azaldır.
4. **Əskiklər:** qeydiyyatsız cədvələ baxmaq; sınaq dərsi və tək dərs alışı; onlayn ödəniş; ingilis dili; Instagram bio üçün birbaşa studiya linki (yalnız bizim studiya).
5. **VIP təcrübə:** dərs kartında foto və müəllimin qısa təqdimatı; "Book in 2 taps" — ödəniş daxil; dərsdən əvvəl avtomatik mesaj (ad ilə, öz brend tonu ilə); gözləmə siyahısından keçəndə push və SMS (indi yalnız tətbiq içində görünür); dəvət et / dost gətir kodu.
6. **Pul:** onlayn ödəniş + brend olarsa **80 ₼** sabit, yaxud satışdan 2–3% komissiya. İndi: 0 ₼.
7. **Nüfuz riski:** Instagram-da "link işləmir / qeydiyyat çətindir" şərhləri; ekspat müştəri Azərbaycan dilini oxumur.
8. **Rəqib müqayisəsi:** Momence/Arketa onlayn ödəniş və brendli səhifə verir. Bu tətbiqin yeganə üstünlüyü — yerli kontekst və pulsuz/ucuz olma ehtimalı.
9. **Şərh (en):** "Love the idea of the 'I'm coming' button, but my whole funnel is Instagram → book → pay. Right now it's Instagram → sign up → DM us to buy a package → wait. That's three steps too many."
10. **İmtina səbəbi:** qeydiyyatsız baxış və onlayn ödəniş yoxdur; ingilis dili yoxdur.
11. **Bal:** 3/10

---

## 3. Aytən Məmmədli — "Forma Studio" (butik reformer, sakit seqment)

**Profil**
| | |
|---|---|
| Yaş, rol | 42, sahib, özü də dərs keçir |
| Rayon | Badamdar |
| Ölçü | 1 filial, 8 reformer, ~85 aktiv müştəri, 3 müəllim |
| Dil | az 60%, ru 40% |
| Qiymət | 8 dərs ~240 ₼, fərdi ~70 ₼ |
| İndiki üsul | Kağız jurnal + WhatsApp qrupu |
| Ən böyük ağrı | Gec ləğv və gəlməyənlər, 8 aparatdan 1-i boş qalsa itki hiss olunur |

1. **İlk fikir:** "Bu mənim real problemimi görür: 'Gəlirəm' təsdiqi və gözləmə siyahısı. Sadədir, xoşuma gəldi."
2. **Qoşulma ehtimalı:** orta-yüksək, pulsuz sınaq olarsa yoxlayaram.
3. **"Ucuz" görünən yerlər:** loqo yoxdur, amma "kiçik studiyayıq, dözərəm"; WhatsApp xatırlatmasının hər müştəri üçün əl ilə basılması — 8 nəfər üçün olar, amma yorucudur.
4. **Əskiklər:** aparat seçimi; avtomatik xatırlatma; rus dili; admin müştəri yarada bilsin (50+ yaşlı müştərilərim özləri qeydiyyat keçməyəcək); fərdi dərs.
5. **VIP təcrübə:** müştərinin sağlamlıq qeydi (bel yırtığı, hamiləlik) yalnız müəllimə görünsün; müştərinin "sevimli aparatı" yadda qalsın; abunə bitməzdən 3 gün əvvəl nəzakətli xatırlatma; dondurma istəyini müştəri özü göndərə bilsin.
6. **Pul:** ayda **50–70 ₼**. Model: sabit aylıq, ilk 1–2 ay pulsuz.
7. **Nüfuz riski:** müştərinin telefonu başqa studiyaya görünə bilərsə ("axtarış bütün istifadəçilər arasındadır") — bu barədə eşitsəm dərhal çıxaram.
8. **Rəqib müqayisəsi:** Mindbody mənim üçün baha və mürəkkəbdir. Bu tətbiq sadəliyi ilə üstündür, brend və aparat seçimində geri qalır.
9. **Şərh (az):** "Mənə çox şey lazım deyil. Kim gəlir, kim gəlmir — bunu görsəm, yarı problem həll olunur. Amma yaşlı xanımları özüm əlavə edə bilməliyəm."
10. **İmtina səbəbi:** admin müştəri yarada bilmir; rus dili yoxdur.
11. **Bal:** 6/10

---

## 4. Rauf Əliyev — "CoreLine Pilates" (şəbəkə, 3 filial)

**Profil**
| | |
|---|---|
| Yaş, rol | 45, idarəedici direktor |
| Rayon | Nəsimi, Yasamal, Ağ şəhər |
| Ölçü | 3 filial, cəmi 30 reformer, ~420 aktiv müştəri, 14 müəllim |
| Dil | az / ru |
| Qiymət | 8 dərs ~260 ₼, limitsiz ay ~450 ₼ |
| İndiki üsul | Yerli 1C mühasibat + Google Sheets + hər filialda WhatsApp nömrəsi |
| Ən böyük ağrı | Filiallar arası hesabat; müştəri bir filialda paket alır, digərində dərsə gəlmək istəyir |

1. **İlk fikir:** "Filial yoxdur? Deməli 3 ayrı studiya, 3 ayrı paket, 3 ayrı hesabat. Bu, şəbəkə üçün deyil."
2. **Qoşulma ehtimalı:** aşağı.
3. **"Ümumi" görünən yerlər:** müştəri 3 filialı siyahıda 3 ayrı "studiya" kimi görür, rəqiblərlə qarışıq; hesabat yalnız 30 gün, 5 rəqəm, eksport yoxdur.
4. **Əskiklər:** filial anlayışı və filiallararası paket; ümumi müştəri bazası; hesabat eksportu (Excel) və mühasibat üçün e-qaimə ilə uyğun məlumat; rol və icazələr filial səviyyəsində (filial meneceri yalnız öz filialını görsün); müəllim maaşı üçün dərs sayı hesabatı.
5. **VIP təcrübə:** "istənilən filialda" yazılma; müştəri üçün vahid tarixçə (hər filialda tanınsın); sadiqlik səviyyələri (Silver/Gold); şəxsi menecer təyini və müştəri kartında qeyd; filial dəyişəndə dərs köçürmə.
6. **Pul:** filial anlayışı ilə **filial başına 60–80 ₼**, ümumi 200 ₼-a qədər. İndiki versiyaya: 0 ₼.
7. **Nüfuz riski:** məlumatın xaricdə saxlanması və məxfilik siyasəti olmaması — korporativ müştərilərimiz (bank, neft şirkəti əməkdaşları) soruşur; 3 filialda paket uyğunsuzluğu müştəri mübahisəsi yaradır.
8. **Rəqib müqayisəsi:** Mindbody/Glofox çox filiallı idarəni verir. Bu tətbiq yalnız tək studiya üçündür.
9. **Şərh (ru):** «Для одной студии — нормально. Для сети — нет. Мне нужен один экран: три филиала, выручка, загрузка, кто из тренеров сколько провёл.»
10. **İmtina səbəbi:** filial və ümumi hesabat yoxdur.
11. **Bal:** 4/10

---

## 5. Səbinə Quliyeva — "Pilates Lab" (şəbəkə, 2 filial)

**Profil**
| | |
|---|---|
| Yaş, rol | 34, əməliyyat meneceri |
| Rayon | Yasamal, Bayıl |
| Ölçü | 2 filial, 18 reformer + mat zalı, ~260 aktiv müştəri, 9 müəllim |
| Dil | az / ru |
| Qiymət | 8 dərs ~200 ₼, mat dərsi ~20 ₼ |
| İndiki üsul | Excel + WhatsApp Business, hər filialda 1 admin |
| Ən böyük ağrı | Adminlərin vaxtı: gündə 2–3 saat "yer varmı / ləğv edirəm" yazışması |

1. **İlk fikir:** "Admin üçün vaxt qənaəti real ola bilər: cədvəl, gözləmə siyahısı avtomatik."
2. **Qoşulma ehtimalı:** orta. 2 filialı ayrı studiya kimi açmağa razıyam, müvəqqəti.
3. **"Ucuz" görünən yerlər:** dizayn sadə, amma "təmizdir"; problem — müştəri 2 filial üçün 2 ayrı paket görür.
4. **Əskiklər:** avtomatik xatırlatma (WhatsApp API və ya SMS); admin müştəri yaratsın; dərs ləğvində müştəriyə avtomatik bildiriş; filiallararası paket; aparat seçimi.
5. **VIP təcrübə:** dərs ləğv olunanda dərhal şəxsi mesaj + alternativ dərs təklifi; gözləmə siyahısından keçəndə SMS; müştəri kartında "üstünlüklər" (sevimli müəllim, saat); ayın sonunda "bu ay 12 dərs" xülasəsi.
6. **Pul:** hər iki filial üçün **cəmi 100 ₼**. Model: aylıq, illik ödəsək endirim.
7. **Nüfuz riski:** avtomatik yer boşaltma (pg_cron) səhv işləsə, VIP müştərinin yeri "itəcək" — bu, skandaldır; telefon təsdiqlənmir, saxta nömrələr.
8. **Rəqib müqayisəsi:** Glofox-u sınamışıq, ingiliscə və bahalı göründü. Burada üstünlük — Azərbaycan dili və sadəlik.
9. **Şərh (az):** "Adminlərimin yükünü azaldarsa, dizayna göz yumaram. Amma xatırlatmanı hər müştəri üçün əl ilə basmaq — bu elə WhatsApp-ın özüdür."
10. **İmtina səbəbi:** avtomatik xatırlatma olmaması; filial anlayışı olmaması.
11. **Bal:** 5/10

---

## 6. Elvin Babayev — otel daxilində "Spa & Pilates" zonası

**Profil**
| | |
|---|---|
| Yaş, rol | 39, otelin spa və fitness müdiri |
| Rayon | Səbail (dəniz kənarı, 5 ulduzlu otel, adı uydurma: "Caspian Crown") |
| Ölçü | 1 zona, 6 reformer, ~70 klub üzvü + otel qonaqları, 3 müəllim |
| Dil | en / ru / az |
| Qiymət | Klub üzvlüyünə daxil; qonaq üçün tək dərs ~60 ₼ |
| İndiki üsul | Otelin PMS və spa proqramı (qlobal), qonaq otaq nömrəsi ilə yazılır |
| Ən böyük ağrı | Qonaq dərsi otaq hesabına yazmaq; brend standartları |

1. **İlk fikir:** "Bu, otel üçün deyil. Bizim qonaq hesab açmaz, otaq nömrəsi ilə yazılır."
2. **Qoşulma ehtimalı:** çox aşağı.
3. **"Ümumi" görünən yerlər:** otelin brend kitabçası var, bənövşəyi ümumi interfeys qəbul olunmaz; studiyalar siyahısında otel adının yerli studiyalarla yan-yana durması.
4. **Əskiklər:** ingilis dili; qonaq üçün qeydiyyatsız və ya otaq nömrəsi ilə yazılma; PMS/spa proqramı ilə inteqrasiya (naməlum, yoxdur); fərdi dərs; hesabın otel brendi ilə ayrıca səhifəsi.
5. **VIP təcrübə:** concierge vasitəsilə yazılma; dərsdən sonra dəsmal / su hazırlığı üçün qeyd; qonağın dil üstünlüyü; dərs xatırlatması otel tətbiqində.
6. **Pul:** 0 ₼ — IT və satınalma şöbəsi bunu təsdiq etməz. Məlumat Azərbaycandan kənarda, müqavilə və DPA yoxdur.
7. **Nüfuz riski:** qonaq məlumatı (VIP, xarici şəxslər) naməlum serverə; məxfilik siyasəti yoxdur; korporativ audit keçməz.
8. **Rəqib müqayisəsi:** bizim mövcud qlobal spa proqramı onsuz da var. Bu tətbiq əlavə dəyər vermir.
9. **Şərh (en):** "Nice for a neighbourhood studio. For a hotel, without English, a privacy policy and a data processing agreement, procurement won't even look at it."
10. **İmtina səbəbi:** korporativ tələblər (DPA, ingilis dili, inteqrasiya).
11. **Bal:** 3/10

---

## 7. Anna Petrova — xarici franşiza meneceri ("Reform Republic Baku", uydurma beynəlxalq franşiza)

**Profil**
| | |
|---|---|
| Yaş, rol | 38, Bakı franşizasının ölkə meneceri |
| Rayon | Ağ şəhər (1 filial), Nəsimi (ikinci filial açılır) |
| Ölçü | 1 filial (+1 açılır), 15 reformer, ~200 aktiv müştəri, 7 müəllim |
| Dil | ru / en |
| Qiymət | 10 dərs ~400 ₼, intro paket ~99 ₼ |
| İndiki üsul | Franşizanın məcburi qlobal proqramı (Mindbody tipli), əvvəllər Arketa ilə də işləyib |
| Ən böyük ağrı | Qlobal proqramın yerli ödəniş və Azərbaycan dili ilə zəif işləməsi |

1. **İlk fikir:** "Mən proqramı seçə bilmirəm — franşiza müqaviləsi qlobal sistemi tələb edir. Amma yerli alternativə maraqla baxıram."
2. **Qoşulma ehtimalı:** praktiki olaraq sıfır (müqavilə).
3. **"Ümumi" görünən yerlər:** Arketa ilə müqayisədə: brendli tətbiq, intro offer axını, avtomatik e-poçt/SMS, aparat seçimi — hamısı yoxdur.
4. **Əskiklər:** API və ya inteqrasiya; intro offer (sınaq paketi); aparat seçimi; avtomatik marketinq; çox dil; müştəri məlumatının eksportu/importu.
5. **VIP təcrübə:** "spot picker" (aparat xəritəsi); müəllim reytinqi və profili; ilk dərsdən sonra avtomatik "welcome" seriyası; milestone bildirişləri (50-ci dərs); Apple Wallet üzvlük kartı.
6. **Pul:** 0 ₼. Qlobal proqrama franşiza üzrə ödənir (məbləği naməlum, persona deyir: "yüzlərlə dollar").
7. **Nüfuz riski:** franşiza brend standartlarını pozmaq; məlumatın üçüncü tərəfə ötürülməsi müqaviləni pozur.
8. **Rəqib müqayisəsi:** qlobal proqram funksiya baxımından xeyli irəlidədir. Bu tətbiqin üstünlüyü yalnız yerlilik: Azərbaycan dili, yerli ödəniş üsullarının qeydi, "Gəlirəm" konsepsiyası.
9. **Şərh (ru):** «Честно — функционально это уровень 2015 года для глобальных систем. Но "Gəlirəm" подтверждение у нас в Mindbody так просто не сделать. Если сделаете интеграцию — может быть, как надстройку.»
10. **İmtina səbəbi:** franşiza müqaviləsi; funksiya boşluğu.
11. **Bal:** 2/10

---

## 8. Dr. Fidan Kərimova — "MoveWell" fizioterapiya və pilates klinikası

**Profil**
| | |
|---|---|
| Yaş, rol | 47, həkim-fizioterapevt, sahib |
| Rayon | Yasamal |
| Ölçü | 1 klinika, 6 reformer + 2 Cadillac/Tower, ~120 aktiv pasiyent/müştəri, 5 fizioterapevt-müəllim |
| Dil | az / ru |
| Qiymət | Fərdi reabilitasiya seansı ~80 ₼, kiçik qrup ~35 ₼ |
| İndiki üsul | Klinika qeydiyyat proqramı (yerli) + WhatsApp |
| Ən böyük ağrı | Əksəriyyəti fərdi və kiçik qrup (2–3 nəfər) dərslərdir; pasiyent tarixçəsi |

1. **İlk fikir:** "Bu qrup dərsləri üçündür. Bizdə dərslərin 60%-i fərdidir."
2. **Qoşulma ehtimalı:** aşağı-orta, yalnız qrup dərsləri üçün.
3. **"Ümumi" görünən yerlər:** tibbi müəssisə üçün emoji ilə dolu interfeys ciddi görünmür; "Yoga" nümunələri.
4. **Əskiklər:** fərdi (1:1) və duet axını, müəllimin boş saatları; aparat növü (reformer, Cadillac); pasiyent qeydi (məxfi, yalnız terapevtə görünən); həkim göndərişi / müayinə forması; şəxsi məlumat razılığı (consent).
5. **VIP təcrübə:** fərdi proqram və ev tapşırığı (video) müştəri profilində; terapevt ilə birbaşa mesaj; seans sonrası qısa hesabat; növbəti seansın avtomatik təklifi; ailə üzvü üçün yazılma.
6. **Pul:** fərdi axın + məxfi qeydlər olarsa **80 ₼**. İndi: 0 ₼.
7. **Nüfuz riski:** sağlamlıq məlumatı xaricdə saxlanmamalıdır; məxfilik siyasəti yoxdur; platformadakı hər studiya adminin bütün istifadəçiləri axtara bilməsi — tibbi müəssisə üçün qəbuledilməzdir.
8. **Rəqib müqayisəsi:** qlobal proqramlar (məs. WellnessLiving tipli) fərdi və klinik axını daha yaxşı dəstəkləyir. Bu tətbiq bu seqmentdə geri qalır.
9. **Şərh (az):** "Qrup üçün pis deyil, amma mənim pasiyentimin bel yırtığı barədə qeydi harada saxlanacaq? Bu sualın cavabı olmadan danışa bilmərik."
10. **İmtina səbəbi:** fərdi dərs axını və tibbi məxfilik yoxdur.
11. **Bal:** 4/10

---

## 9. Kamran Nəsirov — "Studio Nine" (tez böyüyən yeni studiya, investorlu)

**Profil**
| | |
|---|---|
| Yaş, rol | 33, həmtəsisçi və CEO |
| Rayon | Bayıl (1-ci filial), 2027-də Nəsimi və Badamdar planı |
| Ölçü | 1 filial, 12 reformer, ~150 aktiv müştəri (6 ayda), 6 müəllim |
| Dil | az / ru / en |
| Qiymət | 8 dərs ~280 ₼, intro 3 dərs ~99 ₼ |
| İndiki üsul | Google Forms + Sheets + WhatsApp, Glofox demo baxıblar |
| Ən böyük ağrı | İnvestor üçün metriklər (doluluq, retention, LTV) əl ilə yığılır |

1. **İlk fikir:** "Sürətli başlamaq üçün yararlıdır, hesabatda doluluq və no-show artıq var."
2. **Qoşulma ehtimalı:** orta-yüksək, erkən tərəfdaş kimi, əgər yol xəritəsi aydın olsa.
3. **"Ümumi" görünən yerlər:** brend yoxdur; investor demo görəndə "bu ümumi bir tətbiqdir" deyəcək.
4. **Əskiklər:** filial (2027 planı üçün kritik); retention / churn hesabatı, eksport; onlayn ödəniş; intro paket və tək dərs; brend.
5. **VIP təcrübə:** sadiqlik proqramı; dost gətir bonusu; aparat seçimi; doğum günü dərsi; müştəri tətbiqində "mənim irəliləyişim" (ay üzrə dərs sayı).
6. **Pul:** ilk 6 ay **50 ₼** (erkən tərəfdaş), sonra filial anlayışı olarsa **120 ₼**. Komissiya modelinə qarşıdır.
7. **Nüfuz riski:** canlı yayım və real Supabase test edilməyib — açılış həftəsində sistem çökərsə, Instagram-da biabırçılıq.
8. **Rəqib müqayisəsi:** Glofox daha tam, amma 2–3 dəfə baha göründü (öz təxmini). Bu tətbiqin üstünlüyü: yerli komanda, birbaşa təsir imkanı.
9. **Şərh (en/az):** "If you ship branding and multi-location by spring, I'm in. Hələlik yalnız bir filialda pilot edə bilərik."
10. **İmtina səbəbi:** filial planı ilə uyğunsuzluq; investor hesabatlarının olmaması.
11. **Bal:** 6/10

---

## 10. Zərifə Hüseynova — "Maison Pilates" (şübhəçi sahib)

**Profil**
| | |
|---|---|
| Yaş, rol | 51, sahib |
| Rayon | Səbail (köhnə şəhər yaxınlığı) |
| Ölçü | 1 filial, 8 reformer, ~60 VIP müştəri, 3 müəllim |
| Dil | ru 70%, az 30% |
| Qiymət | Fərdi ~120 ₼, 8 qrup dərsi ~400 ₼ |
| İndiki üsul | Şəxsi admin (Ülviyyə) hər müştəriyə WhatsApp-da yazır, kağız jurnal |
| Ən böyük ağrı | "Ağrı yoxdur. Admin xərci var, amma bu, xidmətin bir hissəsidir." |

1. **İlk fikir:** "Bizim müştərilər VIP-dir, admin şəxsən yazır. Müştərimə 'tətbiqə girin, Gəlirəm basın' deyə bilmərəm."
2. **Qoşulma ehtimalı:** demək olar sıfır.
3. **"Ucuz" görünən yerlər:** hər şey: emoji, "boş yer" zolağı (dolu/boş göstərmək premium deyil), studiyaların ümumi siyahısı, hazır WhatsApp mətnindəki "tətbiqdə təsdiq edin 🙏".
4. **Əskiklər:** yalnız adminin işlətdiyi daxili rejim (müştəri tətbiq görmür); admin müştəri yarada bilsin; fərdi dərs.
5. **VIP təcrübə:** müştəri heç nə yükləmir, admin onun adından yazır; xatırlatma admin adı ilə, şəxsi tonda; müştərinin üstünlükləri (müəllim, saat, aparat) adminin kartında; doğum günü və təbrik siyahısı.
6. **Pul:** 0 ₼. Ən çox: "admin üçün daxili jurnal" olarsa **30–40 ₼**.
7. **Nüfuz riski:** müştəri "məni tətbiqə yönləndirdilər" deyib incisə, itirəcəyəm; telefonu naməlum serverdə; rəqib studiyanın bizim müştərini axtarıb tapa bilməsi (find_clients) — "bu, son nöqtədir".
8. **Rəqib müqayisəsi:** qlobal proqramlara da ehtiyac duymuram. Rəqibim WhatsApp və Ülviyyədir.
9. **Şərh (ru):** «Мои клиентки не будут нажимать кнопки. Им пишет Ульвия, по имени, с теплом. Приложение — это для фитнес-клубов.»
10. **İmtina səbəbi:** fəlsəfi: şəxsi xidmət > avtomatlaşdırma; müştəri tətbiqi istəmir.
11. **Bal:** 1/10

---

# QRUP SONU

## Ballar
| # | Persona | Tip | Bal |
|---|---|---|---|
| 1 | Leyla — Atelier Reform | Butik | 4 |
| 2 | Nigar — SALT Pilates | Butik | 3 |
| 3 | Aytən — Forma Studio | Butik | 6 |
| 4 | Rauf — CoreLine (3 filial) | Şəbəkə | 4 |
| 5 | Səbinə — Pilates Lab (2 filial) | Şəbəkə | 5 |
| 6 | Elvin — otel spa | Otel | 3 |
| 7 | Anna — franşiza | Franşiza | 2 |
| 8 | Dr. Fidan — MoveWell | Klinika | 4 |
| 9 | Kamran — Studio Nine | Yeni, investorlu | 6 |
| 10 | Zərifə — Maison Pilates | Şübhəçi | 1 |
| | **Orta bal** | | **3.8 / 10** |

## Top 5 əskik (neçə studiya dedi)
1. **Studiyanın brendi / ayrıca səhifə, rəqiblərsiz** (loqo, rəng, foto) — **7/10** (1, 2, 3, 4, 6, 7, 9)
2. **Reformer aparatı seçimi / aparat xəritəsi** — **6/10** (1, 3, 5, 7, 8, 9)
3. **Rus və ingilis dili** — **5/10** (1, 2, 3, 6, 7); rusdilli müştəri payı yüksək olan 4 və 10 da dolayı qeyd etdi
4. **Fərdi (1:1) və duet dərs axını** — **5/10** (1, 3, 6, 8, 10)
5. **Avtomatik xatırlatma və bildiriş** (push/SMS/WhatsApp API; dərs ləğvi, gözləmədən keçmə) — **5/10** (1, 2, 3, 5, 7)

Yaxın izləyənlər: onlayn ödəniş (3: 1, 2, 9), filial anlayışı (3: 4, 5, 9), admin müştəri yaratsın (3: 3, 5, 10), qeydiyyatsız baxış + sınaq dərsi (2: 2, 7), hesabat eksportu (3: 4, 7, 9).

## Top 5 must-have (premium seqmentə girmək üçün)
1. Brendli studiya səhifəsi/linki: loqo, rəng, foto, başqa studiyalar görünmür.
2. Məlumat təhlükəsizliyi: admin axtarışı **yalnız öz müştəriləri** arasında (`find_clients` indi bütün platformanı axtarır), məxfilik siyasəti, studiya təsdiqi, məlumatın harada saxlandığı yazılı izah.
3. Aparat seçimi + fərdi dərs axını.
4. Avtomatik bildiriş: dərs ləğvi, gözləmədən keçmə, dərs xatırlatması (studiya adı və tonu ilə).
5. Rus və ingilis dili + admin tərəfindən müştəri yaratmaq.

## Top 7 VIP ideya
| # | İdeya | Müştəri tərəfi | Studiya tərəfi |
|---|---|---|---|
| 1 | Aparat xəritəsi + "sevimli aparatım" | Öz yerini seçir | Doluluğu aparat üzrə görür |
| 2 | Müştəri kartında "üstünlüklər və qeydlər" (sevimli müəllim, saat, sağlamlıq qeydi yalnız müəllimə) | Hər dəfə izah etmir | Admin/müəllim müştərini "tanıyır" |
| 3 | Şəxsi tonda avtomatik mesajlar (ad günü, abunə bitməsi, dərs ləğvi + alternativ dərs) | Diqqət hiss edir | Adminin əl işi azalır |
| 4 | Müəllim profilləri (foto, ixtisas) | Müəllim seçir | Müəllim brendi böyüyür |
| 5 | Sadiqlik səviyyələri, milestone (50-ci dərs), dost gətir | Status, bonus | Retention, yeni müştəri |
| 6 | "Admin rejimi": admin müştərinin adından yazır, müştəri tətbiq yükləməyə məcbur deyil | Heç nə etmir | VIP xidmət qorunur (Zərifə tipi) |
| 7 | Ay sonu xülasəsi / "mənim irəliləyişim" | Motivasiya | Retention və investor metrikləri |

## Qiymət qərarı (uydurma persona cavabları)
- İndiki versiyaya: **10 personadan 7-si 0 ₼**, yalnız 3, 5, 9 kiçik məbləğ (50–100 ₼) ilə sınaq/pilot edər.
- Əskiklər bağlanarsa: butik studiya **60–120 ₼/ay**, şəbəkə **filial başına 60–80 ₼** (cəmi 200 ₼-a qədər), şübhəçi yalnız daxili jurnal üçün 30–40 ₼.
- Model: **sabit aylıq abunə, komissiyasız** üstünlük təşkil edir (yalnız Nigar onlayn ödəniş olarsa 2–3% komissiyaya razıdır). 1–2 ay pulsuz pilot və erkən tərəfdaş endirimi istənilir.
- Təklif: premium seqment üçün ayrıca "Premium/Brend" tarifi; baza tarif kiçik studiyalar üçün qalsın. Qəti rəqəm naməlumdur, real söhbətlə yoxlanmalıdır.

## Top 3 maneə
1. **Brend görünmür və rəqiblərlə ümumi siyahıdadır** — premium studiya öz VIP müştərisinə "ümumi" tətbiq göndərmir.
2. **Məlumat və etibar** — admin axtarışı bütün platformanı əhatə edir, studiya yaratmaq yoxlamasızdır, məxfilik siyasəti yoxdur, server xaricdədir; otel, klinika və şəbəkələr üçün bu, müzakirəni dayandırır.
3. **Premium iş axınının olmaması** — aparat seçimi, fərdi dərs, filial, rus/ingilis dili, avtomatik bildirişlər yoxdur.

## Orta bal: **3.8 / 10** (uydurma, yalnız prova üçün)
