# İstifadəçi tələbləri — Yoga / Pilates studiya rezervasiya tətbiqi

Mənbə: Mindbody, ClassPass, Glofox, Momence, Arketa, Mariana Tek, Eversports kimi qlobal platformaların
funksiyaları və bu platformalar haqqında studiya/müştəri şikayətlərinin ən çox təkrarlanan mövzuları.

Prioritet: **P0** = olmasa tətbiq işə yaramaz · **P1** = ilk aylarda lazımdır · **P2** = sonra

---

## A. Müştəri (dərsə gələn şəxs)

| # | Tələb | Prioritet | Bu versiyada |
|---|---|---|---|
| A1 | Studiyanın həftəlik cədvəlini görmək: dərs, saat, müəllim, **neçə boş yer qalıb** | P0 | ✅ |
| A2 | Bir toxunuşla dərsə yazılmaq | P0 | ✅ |
| A3 | Yer yoxdursa **gözləmə siyahısına** düşmək; yer boşalanda avtomatik keçmək | P0 | ✅ |
| A4 | **Gələcəyini təsdiq etmək** ("Gəlirəm") və ya ləğv etmək | P0 | ✅ |
| A5 | Ləğv qaydasını əvvəlcədən görmək (məs. "12 saat qalmış ləğv etsən dərs geri qaytarılır") | P0 | ✅ |
| A6 | Paketində neçə dərs qaldığını və bitmə tarixini görmək | P0 | ✅ |
| A7 | Öz rezervasiyalarının siyahısı (gələcək / keçmiş) | P0 | ✅ |
| A8 | Qeydiyyat sadə olsun: ad, telefon, e-poçt | P0 | ✅ |
| A9 | Dərsdən əvvəl xatırlatma (WhatsApp / push) | P1 | ⏳ (sxemdə hazırlıq var) |
| A10 | Tətbiqi yükləmədən də veb linklə yazılmaq (Instagram bio linki) | P1 | ✅ (veb tətbiqdir, telefona "əlavə et" olur) |
| A11 | Onlayn ödənişlə paket almaq | P1 | ⏳ |
| A12 | Pilates reformer üçün konkret aparat seçmək | P2 | ⏳ |
| A13 | Azərbaycan və rus dili | P1 | 🇦🇿 yalnız AZ |

## B. Studiya (admin / resepsiya)

| # | Tələb | Prioritet | Bu versiyada |
|---|---|---|---|
| B1 | Dərs yaratmaq: ad, növ, müəllim, saat, müddət, **tutum** | P0 | ✅ |
| B2 | Dərsi bir həftə üçün təkrarlamaq (eyni saatda hər həftə) | P1 | ✅ |
| B3 | Dərsə kim yazılıb, kim **təsdiq edib**, kim gözləmədədir — siyahı | P0 | ✅ |
| B4 | Studiyada **check-in** (gəldi) və **gəlmədi** qeyd etmək | P0 | ✅ |
| B5 | Paket növləri: "8 dərs / 30 gün", "limitsiz ay" | P0 | ✅ |
| B6 | Müştəriyə paket vermək və **nağd / kart** ödənişi qeyd etmək | P0 | ✅ |
| B7 | Abunəliyi dondurmaq (xəstəlik, səfər) — bitmə tarixi uzanır | P1 | ✅ |
| B8 | Ləğv qaydası parametri (neçə saat qalmış pulsuz ləğv) | P0 | ✅ |
| B9 | Dərsi ləğv edəndə hamının dərsi avtomatik geri qayıtsın | P0 | ✅ |
| B10 | Təsdiq etməyənlərin yerini avtomatik boşaltmaq (istəyə görə) | P1 | ✅ (pg_cron ilə, könüllü) |
| B11 | Müəllim və adminlər üçün ayrıca giriş | P1 | ✅ (owner / admin / instructor rolları) |
| B12 | Hesabat: doluluq %, gəlməyənlər %, gəlir | P1 | ✅ (sadə) |
| B13 | Bir neçə studiyanı bir hesabla idarə etmək | P2 | ✅ |

## C. Sistem

| # | Tələb | Prioritet |
|---|---|---|
| C1 | İki nəfər eyni anda son yerə yazılanda **ikisi də yazılmamalıdır** (yarış vəziyyəti) | P0 ✅ |
| C2 | Müştəri başqasının məlumatını görə bilməməlidir (Row Level Security) | P0 ✅ |
| C3 | Paket dərsləri yalnız server tərəfində silinsin/qaytarılsın (müştəri saxtalaşdıra bilməsin) | P0 ✅ |
| C4 | Bakı vaxtı ilə düzgün işləmək | P0 ✅ |
| C5 | Telefonda rahat işləmək (mobile-first) | P0 ✅ |

---

## Ən vacib 5 tələb (bütün araşdırmanın xülasəsi)

1. **Boş yer sayı real vaxtda və düzgün** görünməlidir.
2. **Təsdiq → ləğv → gözləmə siyahısı** dövrü avtomatik işləməlidir. No-show problemini bu həll edir.
3. **Ləğv qaydası aydın** olmalı və avtomatik tətbiq olunmalıdır: vaxtında ləğv edilən dərs geri qayıdır, gec ləğv edilən qayıtmır.
4. **Paket balansı** (qalan dərs, bitmə tarixi) həmişə görünməlidir.
5. Studiya üçün **sadəlik**: resepsiya 10 saniyədə check-in etməlidir.
