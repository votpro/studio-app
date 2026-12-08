# Product brief — "Studio" (lansman provası üçün)

> Status: **QARALAMA (v1)**, təsdiq gözləyir. `[?]` ilə işarələnən yerləri sahibi doldurmalıdır.
> Mənbə: layihənin kodu (`src/`, `supabase/schema.sql`), `TELEBLER.md`, demo link. Kod yalnız oxunub.

---

## 1. Məhsul nədir

Yoga, pilates, stretching kimi qrup dərsləri keçən studiyalar üçün **dərs rezervasiyası tətbiqi** (veb tətbiq, telefonda açılır).

- **Müştəri** dərsə yazılır, dərs günü **"Gəlirəm ✓"** ilə gəlişini təsdiq edir və ya ləğv edir. Yer yoxdursa gözləmə siyahısına düşür.
- **Studiya** dərsləri, paketləri (abunəlikləri), müştəriləri və check-in-i bir yerdən idarə edir.
- Əsas problem: **gəlməyən müştərilər (no-show)** və boş qalan yerlər. İndi bu iş çox vaxt WhatsApp, Instagram DM və Excel ilə aparılır.

Bir tətbiqin içində bir neçə studiya var (müştəri studiyanı seçir). Hər studiya üçün ayrıca brendli tətbiq yoxdur.

## 2. Hazırda işləyən funksiyalar (kodda var)

### Müştəri
| Funksiya | Qeyd |
|---|---|
| Qeydiyyat / giriş | E-poçt + şifrə. Ad və telefon qeydiyyatda alınır, telefon **təsdiqlənmir**. |
| Studiyalar siyahısı və axtarış | Bütün studiyalar hamıya görünür. |
| 14 günlük cədvəl | Dərs, saat, müəllim, zal, **boş yer sayı**, doluluq zolağı. 30 saniyədən bir yenilənir. |
| Yazılmaq | Aktiv paket lazımdır. Paketdən 1 dərs çıxılır. |
| Gözləmə siyahısı | Yer boşalanda növbədəki şəxs **avtomatik** keçir, paketindən 1 dərs çıxılır. Xəbər yalnız tətbiqin içində görünür ("Gözləmə siyahısından keçdiniz!"). |
| "Gəlirəm ✓" təsdiqi | Rezervasiyanı "təsdiqlənib" edir. |
| Ləğv | Studiyanın qaydasına görə (standart 12 saat): vaxtında ləğvdə dərs qayıdır, gec ləğvdə qayıtmır. Gec ləğvdən əvvəl xəbərdarlıq çıxır. |
| Rezervlərim | Gələcək / keçmiş, paket balansı (qalan dərs, bitmə tarixi), 24 saat içində təsdiq gözləyən dərslər üçün xatırlatma. |

### Studiya (rollar: sahib, admin, müəllim)
| Funksiya | Qeyd |
|---|---|
| Studiya yaratmaq | **İstənilən qeydiyyatlı istifadəçi** studiya yarada bilər, yoxlama yoxdur. |
| Dərs yaratmaq | Ad, növ, müəllim, zal, tarix, saat, müddət, tutum. 1–12 həftə təkrar. |
| Dərsi ləğv etmək | Yazılanların hamısının dərsi geri qaytarılır. Müştəriyə ayrıca xəbər **getmir**. |
| Dərs siyahısı (roster) | Kim yazılıb, kim təsdiq edib, gözləmə siyahısı. "Gəldi / Gəlmədi" düymələri dərsdən 1 saat əvvəl açılır. |
| WhatsApp xatırlatma | Admin hər müştəri üçün **əl ilə** `wa.me` linkini açır, mətn hazır gəlir. Avtomatik göndəriş yoxdur. |
| Paket növləri | "8 dərs / 30 gün", "limitsiz ay" və s., qiymət AZN ilə. |
| Müştəriyə paket vermək | Müştəri **əvvəlcə özü qeydiyyatdan keçməlidir**. Admin onu ad/telefon/e-poçtla axtarır, paket verir, ödənişi qeyd edir (nağd / kart / köçürmə / onlayn / pulsuz). Pul tətbiqdən keçmir. |
| Abunəliyi dondurmaq | Bitmə tarixi dondurulan gün qədər uzanır. |
| Ayarlar | Pulsuz ləğv saatı, "təsdiq tələb olunsun" seçimi və təsdiq son saatı. |
| Avtomatik yer boşaltma | Təsdiq etməyənin yeri boşaldılır (dərs geri qaytarılır). **Könüllüdür**, Supabase-də pg_cron ayrıca qurulmalıdır. |
| Komanda | Sahib e-poçtla admin və ya müəllim əlavə edir. |
| Hesabat (son 30 gün) | Dərs sayı, orta doluluq %, gəlməyənlər %, gec ləğv sayı, satılan paketlərin cəmi. |

### Texniki
- React veb tətbiq (PWA manifest var, ikon yoxdur) + Supabase (Postgres, Auth).
- Kredit və yer əməliyyatları serverdə aparılır. Müştəri birbaşa yaza bilmir (Row Level Security).
- Son yer üçün eyni anda gələn sorğular növbəyə düzülür.
- Lokal Postgres-də ssenari testləri keçib. **Real Supabase layihəsində hələ yoxlanmayıb, canlı yayım yoxdur.**
- Demo link: https://claude.ai/artifact/PqXkjuTAh72xj2cTEU8ygi (saxta backend, məlumat brauzerdə saxlanılır, link şəxsidir).

## 3. Hələ olmayanlar

| Yoxdur | Təsiri |
|---|---|
| Avtomatik xatırlatma (push, SMS, WhatsApp API) | "Gəlirəm" ideyası müştərinin tətbiqi özünün açmasından asılıdır. |
| Onlayn ödəniş / paketi tətbiqdə almaq | Müştəri paket üçün studiyaya getməli və ya yazmalıdır. |
| Rus dili (yalnız Azərbaycan dili var) | Bakıda rusdilli auditoriya üçün maneə. |
| App Store / Google Play versiyası | Yalnız brauzer. |
| Şifrəni bərpa etmək ekranı | Şifrəni unudan müştəri ilişib qalır. |
| Profili redaktə etmək, hesabı silmək | Ad və telefon səhvdirsə, müştəri düzəldə bilmir. |
| Məxfilik siyasəti, istifadə şərtləri | Hüquqi boşluq. |
| Qeydiyyatsız cədvələ baxmaq | Instagram-dan gələn şəxs əvvəlcə hesab açmalıdır. |
| Admin tərəfindən müştəri yaratmaq | Telefonla zəng edən yaşlı müştərini admin sistemə əlavə edə bilmir. |
| Sınaq dərsi / tək dərs alışı | Yeni gələn üçün paketsiz yol yoxdur. |
| QR check-in, reformer aparatı seçmək, onlayn dərs | — |
| Müəllim maaşı, kassa, marketinq | Bilərəkdən çıxarılıb. |
| Studiyanın təsdiqlənməsi | Saxta studiya yaratmaq mümkündür. |

## 4. Qiymət

- **Studiya üçün tətbiq qiyməti: `[?]` naməlum.** İlkin müzakirədə yalnız "aylıq abunə" modeli təklif olunub, rəqəm yoxdur.
- **Müştəri üçün:** tətbiq pulsuzdur. Müştəri studiyanın öz paketini ödəyir (demoda nümunə: 8 dərs 80 ₼, 12 dərs 110 ₼, limitsiz ay 150 ₼).
- Pulsuz sınaq müddəti, komissiya, quraşdırma haqqı: `[?]`.

## 5. Hədəf istifadəçi

1. **Studiya sahibləri və resepsiya** (alıcı): Bakıda kiçik və orta yoga/pilates studiyaları, 1–3 zal, 5–15 müəllim. `[?]` Başqa şəhərlər?
2. **Müştərilər** (istifadəçi): əsasən 20–45 yaş, çoxu qadın, aktiv Instagram/WhatsApp istifadəçisi. Daha yaşlı və rusdilli seqment də var.
3. **Müəllimlər**: siyahıya baxır, check-in edir.

Bazar: Azərbaycan, Bakı `[?]`. Dil: Azərbaycan dili (tətbiqdə), rus dili (bazarda var, tətbiqdə yoxdur), ingilis dili (əcnəbilər).

## 6. Rəqiblər

- **Qlobal proqramlar:** Mindbody (+ClassPass), Glofox, Momence, Arketa, Mariana Tek, WellnessLiving, Eversports, Bsport, Fresha, Vagaro, TeamUp.
- **Yerli status-kvo (əsas rəqib):** WhatsApp qrupları, Instagram DM, Excel / Google Sheets, kağız jurnal.
- **Regional:** MDB bazarındakı rezervasiya proqramları, adları dəqiqləşdirilməyib.
- `[?]` Bakıda konkret istifadə olunan proqram bilirsinizmi?

## 7. Risklər

**Sahibin siyahısı:** `[?]` təqdim olunmayıb.

**Koddan və araşdırmadan görünənlər:**
1. Avtomatik xatırlatma olmadan no-show problemi tam həll olunmaya bilər.
2. Müştəri yalnız bir studiya üçün ayrıca tətbiqə qeydiyyat etmək istəməyə bilər ("WhatsApp-da yazmaq daha asandır").
3. Resepsiyaya əlavə iş: hər müştərinin qeydiyyatını gözləmək, paketləri əl ilə daxil etmək.
4. Rusdilli müştərilər üçün dil maneəsi.
5. Gec ləğvdə dərsin silinməsi mübahisə yarada bilər (müştəri studiyanı günahlandırır).
6. Şəxsi məlumat (telefon, e-poçt, gəliş tarixçəsi) — məxfilik siyasəti yoxdur, Azərbaycanın şəxsi məlumatlar qanununa uyğunluq yoxlanmayıb.
7. Supabase serverləri xaricdədir (məs. Frankfurt).
8. Hər kəsin studiya yarada bilməsi: saxta studiya, spam.
9. Qiymət müəyyən deyil; studiyaların ödəmə hazırlığı yoxlanmayıb.
10. Real mühitdə test edilməyib (yük, e-poçt təsdiqi, vaxt zonası).

## 8. Açıq suallar

1. Studiya üçün aylıq qiymət nə qədərdir? Pulsuz sınaq varmı?
2. Bazar yalnız Bakıdır, yoxsa regionlar da?
3. Rus dili lansmanda olacaqmı?
4. Sizin bildiyiniz risklər hansılardır?
5. Raund 1-də personalar hansı versiyanı "görür": demo linkdəki indiki versiya (yuxarıdakı funksiyalar), yoxsa planlaşdırılan versiya?
6. Studiyalarla hər hansı real söhbət olubmu? (Olubsa, nəticələri personalara təsir etməlidir.)

---

## Version 2 changes (40 personanın rəyinə görə)

**Təhlükəsizlik və ədalət**
- Müştəri axtarışı yalnız studiyanın öz müştəriləri arasında aparılır. Başqaları yalnız TAM telefon və ya e-poçt ilə tapılır.
- Studiyanı yalnız platforma təsdiq edir. Təsdiqlənməmiş studiya ümumi siyahıda görünmür.
- Gözləmə siyahısından avtomatik keçən müştəri istənilən vaxt cərimə olmadan ləğv edə bilər.
- Sahib işçini komandadan çıxara bilir.
- WhatsApp və zəng üçün nömrə 994 formatına salınır.

**Hesab və hüquqi**
- "Şifrəni unutdum" və yeni şifrə təyin etmək əlavə olundu.
- Qeydiyyatda məxfilik razılığı alınır, məxfilik siyasəti səhifəsi var (qaralama, hüquqşünas yoxlamalıdır).
- Profil ekranı: ad, telefon, doğum tarixi, sağlamlıq qeydi və "müəllim görsün" razılığı.

**Bildirişlər (tətbiqdaxili)**
- Gözləmə siyahısından keçəndə, dərs ləğv olunanda və yeni paket əlavə ediləndə bildiriş gəlir.
- Bildirişlər nişanı oxunmamış bildirişlərin sayını göstərir.
- Avtomatik WhatsApp/SMS göndərişi hələ YOXDUR.

**Müştəri ekranları**
- Studiya səhifəsində Zəng, WhatsApp, Instagram və Xəritə düymələri var.
- Dərsin səviyyəsi və təsviri ("Ətraflı") göstərilir.
- Paketi olmayan müştəri xəta görmür. Əvəzində "Studiyaya yaz: paket / sınaq dərsi" düyməsi çıxır.
- "Gec ləğv" və "Gəlmədi" nişanları qırmızı yox, yumşaq rəngdədir.
- "İdarə" bölməsi yalnız işçilərə görünür.

**VIP**
- Sevimli müəllim (★) və "Sevimli müəllimlərim" filtri.
- Böyük "Növbəti dərsim" kartı: geri sayım və təsdiq düyməsi ilə.
- Nailiyyətlər: keçilən dərs sayı, bu ay neçə dərs, növbəti hədəf (5, 10, 25, 50, 100...).
- Ad günü təbriki (müştəriyə), müəllimin siyahısında 🎂 nişanı.
- Müəllimin siyahısında bu nişanlar görünür: "İlk dərsi", "10-cu dərsi", "Paket bitir", "Gözləmədən keçib" və sağlamlıq qeydi (yalnız müştərinin razılığı ilə).

**Admin**
- Dərsi redaktə etmək mümkündür, dərsə səviyyə və təsvir əlavə olunur.
- Komanda siyahısı göstərilir, işçini çıxarmaq olur.

**Hələ də yoxdur:** admin tərəfindən müştəri yaratmaq, rus və ingilis dili, studiyanın loqosu, rəngi və öz linki, avtomatik WhatsApp/SMS, onlayn ödəniş, reformer xəritəsi, fərdi dərs axını.

## Versiya 3 dəyişiklikləri (salon üzvlüyü + yeni dizayn)

**Necə işləyir**
1. Adam qeydiyyatdan keçir: Ad, Soyad, telefon, e-poçt. Burada "Hansı salona gedirsiniz?" sualından salonunu özü seçir.
2. Seçməsə, "Salonunuzu seçin" ekranı açılır. Burada ya siyahıdan seçir, ya da adını, telefonunu və e-poçtunu admininə deyir. Admin "Üzvlər" bölməsində tam telefon nömrəsi ilə tapıb "Üzv kimi əlavə et" basır, adama bildiriş gedir.
3. Ana səhifə salon seçiləndən sonra açılır.
4. Dərsdən 30 dəqiqə əvvəldən dərs bitənə qədər "📍 Studiyadayam ✓" düyməsi görünür. Adam özü qeyd olunur, resepsiyaya iş düşmür. Bunu salon "Ayarlar"da söndürə bilər.
5. "Gəliş təqvimim": gəlinən günlər ay-ay işarələnir. Paket bitəndə, salondan çıxanda və ya admin üzvlükdən çıxaranda da tarixçə silinmir.

**Sahibkar üçün (Üzvlər bölməsi)**
- Göstərir: üzv sayı, bu həftə yeni gələnlər, paketsizlər, bu həftə gələnlər.
- Hər üzvün yanında: gəliş sayı, son gəlişi, qalan dərsi.
- Paket verəndə adam avtomatik üzv olur.
- Başqa salonun müştərisi yalnız tam telefon və ya e-poçtla tapılır, ad ilə axtarışda görünmür.

**Dizayn**
- Yumşaq çəhrayı-krem rəng və zərif başlıq şrifti (Fraunces).
- Yumru, oxunaqlı mətn şrifti (Nunito).
- Dairəvi düymələr, üzən alt menyu.
- Qaranlıq rejim də var.

## Versiya 4 (dizayn)
- Tətbiqdə heç bir emoji yoxdur. Hamısı vahid xətt ikonları ilə əvəz olunub (Lucide, ISC lisenziyası, pulsuz).
- Ana səhifə:
  - Yuxarıda tarix və adın baş hərfləri ilə profil dairəsi.
  - Salon kartında dairəvi sürətli düymələr: Cədvəl, Zəng, WhatsApp, Salon.
- Cədvəldə hər dərs növünün öz yumşaq rəngi var: yoga yaşıl, pilates çəhrayı, reformer bənövşəyi, stretching şaftalı.
- Növbəti dərs və salon kartlarında dekorativ dairəvi formalar var.
