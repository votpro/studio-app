# 40 persona: yekun (Raund 1)

> 40 uydurma persona: 20 müştəri və 20 pilates mərkəzi. Bunlara bir internet araşdırması əlavə olunub.
> Ballar və saylar **simulyasiyanın nəticəsidir, bazar statistikası deyil**. Real insanlarla yoxlanmalıdır.
> Ətraflı fayllar: `A_musteriler_genc.md`, `B_musteriler_premium_yasli.md`, `C_studiyalar_kicik_orta.md`,
> `D_studiyalar_premium.md`, `R_bazar_arasdirmasi.md`.

## Ballar (0–10)

| Qrup | Kimlər | Orta bal |
|---|---|---|
| A | 10 müştəri, 19–35 yaş | **5.2** |
| B | 10 müştəri: premium, yaşlı, rusdilli, əcnəbi | **3.3** (rusdilli 2.0, yaşlı 3.0) |
| C | 10 kiçik və orta pilates mərkəzi | **5.5** |
| D | 10 premium və butik studiya, şəbəkə | **3.8** |
| **Hamısı** | 40 nəfər | **≈4.5** |

**Ən çox bəyənilən:** boş yer sayının görünməsi, gözləmə siyahısının avtomatik işləməsi, sadə və təmiz interfeys.
**Ən böyük qorxu:** xəbər almadan dərsi itirmək. Studiyalar üçün isə "müştəri qeydiyyatdan keçməz, iki sistem işlətməli olacağıq".

---

## Kodda tapılan real problemlər (uydurma deyil, kod oxunaraq yoxlanılıb)

| # | Problem | Kim tapdı | Ciddilik |
|---|---|---|---|
| K1 | `find_clients` funksiyası **platformadakı bütün istifadəçiləri** axtarır. İstənilən şəxs yoxlamasız studiya açıb başqa studiyanın müştərilərinin telefonunu görə bilər. | C, D | **Kritik** |
| K2 | Gözləmə siyahısından son 12 saatda avtomatik keçən müştəri ləğv etsə, bu "gec ləğv" sayılır və dərsi silinir. Ona heç bir xəbər getmir. | A, B | **Yüksək** |
| K3 | İşçini silmək üçün ekranda düymə yoxdur. İşdən çıxan admin girişini saxlayır. | C | Yüksək |
| K4 | `wa.me` linki `050…` kimi yazılmış nömrəni səhv qurur, `994` əlavə olunmur. | C | Orta |
| K5 | Paketi olmayan müştəri gözləmə siyahısına belə yazıla bilmir, yalnız xəta görür. | A | Orta |
| K6 | Studiyanın telefonu bazada saxlanılır, amma müştəri ekranında görünmür. | B | Orta |

## Problemlər cədvəli (təkrarlar birləşdirilib)

| Problem / tələb | Neçə persona (40-dan) | Ciddilik | Həll | Zəhmət |
|---|---|---|---|---|
| Avtomatik xatırlatma və bildiriş yoxdur | **32** (A10, B9, C8, D5) | Kritik | Mərhələ 1: tətbiqdaxili bildiriş mərkəzi + e-poçt. Mərhələ 2: WhatsApp/SMS (provayder və mesaj başına xərc lazımdır) | Orta → Böyük |
| Rus dili yoxdur (ingilis dili də) | **18** (A3, B4, C6, D5) | Yüksək | RU/EN tərcümə, dil seçimi | Orta |
| Brend: studiyanın loqosu, rəngi, öz linki, rəqiblərsiz səhifə | **16 / 20 studiya** (C9, D7) | Yüksək | Studiya profili: loqo, rəng, `/s/ad` linki, Instagram, ünvan, xəritə | Orta |
| Admin müştərini özü yaratsın (telefonla) və onun adından yazsın | **≥14** (C9, B, D3) | Kritik (studiya tərəfi) | Studiyanın öz müştəri kartı; sonradan hesabla birləşdirilir | Böyük |
| Şifrə bərpası, profil redaktəsi | **14** (A4, B5, C5) | Yüksək | "Şifrəni unutdum" (Supabase-də hazırdır) + profil ekranı | Kiçik |
| Onlayn ödəniş, paketi tətbiqdə almaq | **14** (A7, B4, D3) | Orta (lansmandan sonra) | Payriff / Epoint inteqrasiyası | Böyük |
| Dərs və müəllim haqqında məlumat (təsvir, səviyyə, foto) | **≥9** | Orta | Dərsə təsvir və səviyyə, müəllim profilləri | Kiçik-Orta |
| Reformer aparatı seçimi | **10 / 20 studiya** (C4, D6) | Orta (premium üçün yüksək) | Aparat xəritəsi | Orta-Böyük |
| Fərdi (1:1) / duet dərs | **9** (B4, D5) | Orta | Fərdi dərs tipi, tutum 1–2, sorğu axını | Orta |
| Yeni gələn üçün yol: qeydiyyatsız cədvəl, sınaq dərsi | **≥8** (A3, C5) | Orta | Açıq cədvəl, "sınaq dərsinə yazıl" sorğusu | Kiçik-Orta |
| Studiyaya zəng / WhatsApp düyməsi | **8** (A3, B5) | Orta | Cədvəl səhifəsində düymə | Kiçik |
| Dərsi redaktə etmək, həftəlik şablon | **6** (C) | Orta | "Dərsi düzəlt" + cədvəli kopyalamaq | Kiçik-Orta |
| Məxfilik siyasəti, razılıq, studiya təsdiqi | C, D (hamısı K1 ilə birlikdə) | Kritik (hüquqi) | Qeydiyyatda razılıq, siyasət səhifəsi; studiyanı platforma təsdiq etsin | Kiçik |
| "Gəlmədi" və "Gec ləğv" qırmızı nişanları cəza kimi görünür; müştəriyə "İdarə" bölməsi görünür | A | Aşağı | Yumşaq rəng və mətn; "İdarə" yalnız işçilərə | Kiçik |

## VIP ideyalar (persona sayı və araşdırma ilə)

| VIP funksiya | Kim istədi | Qlobal nümunə (araşdırma) | Zəhmət |
|---|---|---|---|
| **Studiyanın öz brendi** (loqo, rəng, link) | 16 studiya | Mindbody Branded App, Arketa | Orta |
| **Sevimli müəllim / "həmişəki slotum"** | A6, B3, D | Arketa Favorites | Kiçik |
| **Ad günü təbriki / hədiyyə dərs** | A5, C4, D | SoulCycle | Kiçik |
| **Nailiyyətlər:** 10, 50 və 100-cü dərs, gəliş seriyası, ay xülasəsi | A4, C4, D | Arketa "100 Class Club" | Kiçik-Orta |
| **Sağlamlıq / zədə qeydi**, yalnız müəllimə görünür, "yeni başlayan" işarəsi | A4, B4, D | — | Kiçik |
| **"Mənim adminim"**: şəxsi əlaqə, bir toxunuşla WhatsApp | B4, D | — | Kiçik |
| **Reformer xəritəsi, "sevimli aparatım"** | D6, C4 | Mariana Tek, bsport, SoulCycle | Orta-Böyük |
| **Daimi müştəriyə erkən bron / gözləmədə üstünlük** | B2 | Solidcore (üzvlər 1 gün əvvəl) | Kiçik |
| **Fərdi dərs sorğusu** | B4, D5 | Momence, Arketa | Orta |
| **Dərs sonrası rəy** | — | Mariana Tek | Kiçik |
| **Qonaq gətirmək, dost gətir** | D | Mariana Tek, Solidcore | Orta |
| **Yaşlılar üçün qayğı:** böyük "Növbəti dərsim" kartı, böyük şrift | B3 | — | Kiçik |

## Qiymət qərarı (simulyasiyaya görə, yoxlanmalıdır)

- **İndiki versiya üçün:** premium studiyaların 7/10-u **0 ₼** verir. Kiçik studiyalar 0–80 ₼ deyir, əksəriyyət 20–50 ₼.
- **Model:** sabit aylıq ödəniş, **komissiyasız** (C 7/10). Bu, 1Fit-dən fərqlənmək üçün də vacibdir.
- **Təklif (fərziyyə):**
  - Start: ~29–39 ₼/ay (kiçik studiya)
  - Premium/Brend: ~79–119 ₼/ay (loqo, rəng, aparat xəritəsi, VIP funksiyalar)
  - Şəbəkə: filial başına ~60–80 ₼
- **Pulsuz pilot:** 30 gün. Texnologiyanı zəif bilən studiyalar 60–90 gün və quraşdırmaya kömək istəyir.
- **Bazar:** Bakıda reformer paketi 8 dərs ~139–160 ₼, tək dərs 20–35 ₼. Mənbələr azdır, bəziləri köhnədir.

## Ən vacib 10 düzəliş (tövsiyə sırası)

1. **K1 təhlükəsizlik:** müştəri axtarışı yalnız öz studiyasının müştəriləri arasında aparılsın, studiya platforma tərəfindən təsdiqlənsin.
2. **K2 ədalət:** gözləmə siyahısından keçənə gec ləğv cəzası tətbiq olunmasın; son N saatda keçid olmasın və ya müştəri razılığı alınsın.
3. **Bildiriş:** tətbiqdaxili bildiriş mərkəzi + e-poçt. WhatsApp/SMS üçün provayder seçimi sizdən asılıdır.
4. **Admin müştəri yaratsın** (yalnız ad və telefon) və onun adından yazsın.
5. **Rus dili**, sonra ingilis dili.
6. **Şifrə bərpası və profil ekranı**, qeydiyyatda razılıq və məxfilik siyasəti.
7. **Studiya brend səhifəsi:** loqo, rəng, öz link, zəng/WhatsApp/xəritə düymələri.
8. **Dərs və müəllim məlumatı**, dərsi redaktə etmək, işçini silmək (K3), nömrə formatı (K4).
9. **Yeni gələn yolu:** qeydiyyatsız cədvəl, paketsiz şəxs üçün "sınaq dərsi istə" (K5).
10. **VIP paket 1:** sevimli müəllim, ad günü, nailiyyətlər, sağlamlıq qeydi.

## Real insanlarla yoxlanmalı 5 fərziyyə

1. Bakıda kiçik studiya ayda 30–40 ₼ ödəyərmi? Hansı funksiya olmasa ödəməz?
2. Müştərilərin neçə faizi studiya istəyəndə qeydiyyatdan keçir?
3. WhatsApp xatırlatma no-show-u nə qədər azaldır? Bunu 2 studiyada 4 həftəlik pilotla yoxlamaq olar.
4. Premium studiyalar üçün brend (loqo, rəng) "olmasa olmaz"dır, yoxsa sadəcə yaxşı olardı?
5. 1Fit-də olan studiyalar ikinci sistemi işlədərmi?

## Simulyasiyanın məhdudiyyətləri

- Personaları süni intellekt yazıb. Real bazarın qiymət həssaslığını və davranışını dəqiq bilmir.
- Personalar tətbiqi əllə sınamayıb, kodu və brief-i oxuyub qiymətləndiriblər.
- Persona saylarını faiz kimi ümumiləşdirmək olmaz.
- Araşdırmadakı rəqəmlərin çoxu axtarış nəticələrinin xülasəsindən götürülüb, bəziləri köhnədir.
- Hüquqi nəticələr hüquqşünas rəyi deyil.
