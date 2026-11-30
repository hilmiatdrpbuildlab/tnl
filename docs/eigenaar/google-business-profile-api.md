# Google-reviews automatisch op uw website: toegang aanvragen

*Handleiding voor TNL Group. Stand van zaken: 26 november 2026.*

Met deze stappen kan de website uw Google-reviews later zelf ophalen. U kiest in het CMS welke reviews getoond worden; niets verschijnt zonder uw akkoord.

Er zijn drie onderdelen:

1. DRP BuildLab toevoegen als **beheerder** van uw Google-bedrijfsprofiel (kan meteen).
2. Een **Google Cloud-project** aanmaken en ons toegang geven (kan meteen).
3. Bij Google **toegang tot de API aanvragen** (kan pas als uw profiel 60 dagen geverifieerd is).

*API* betekent: een beveiligde koppeling waarmee onze software gegevens bij Google kan opvragen. U hoeft niets te programmeren en u deelt geen wachtwoorden.

**Wat u nodig hebt:** een computer, het Google-account waarmee u het bedrijfsprofiel beheert, en ongeveer 20 minuten.

---

## Eerst: waar vind ik mijn review-link?

De QR-code die u ons stuurde, opent uw linkpagina (linko.page/tnlgroup) en niet het reviewformulier van Google. Zo vindt u de juiste link:

1. Zoek op een computer in Google naar **TNL Group**, terwijl u aangemeld bent met het account dat het profiel beheert.
2. Klik in uw profiel op **Reviews lezen** en daarna op **Meer reviews krijgen** (soms heet de knop **Reviews vragen**).
3. Klik op **Kopiëren** en stuur de link naar ons. U kunt daar ook de QR-code downloaden.

Op de gsm kan het ook in de Google Maps-app: tik op uw profiel → **Klanten** → **Reviews** → **Meer reviews krijgen**.

Klanten die deze link of QR-code gebruiken, komen meteen bij het formulier om een review te schrijven.

---

## Stap 1 — DRP BuildLab toevoegen als beheerder

1. Ga naar **business.google.com** en meld u aan.
2. Klik op **Meer** (het icoon met drie puntjes) → **Instellingen bedrijfsprofiel** → **Personen en toegang**.
3. Klik linksboven op **Toevoegen** (het icoon met een poppetje en een plus).
4. Vul in: **info@drpbuildlab.com**.
5. Kies bij **Toegang** de rol **Beheerder** (niet "Eigenaar").
6. Klik op **Uitnodigen**.

Wij aanvaarden de uitnodiging; u krijgt daarvan een e-mail.

**Waarom beheerder en geen eigenaar?** Een beheerder kan bijna alles, maar kan geen gebruikers toevoegen of verwijderen en het profiel niet verwijderen. U blijft dus altijd baas over uw profiel en kunt ons later met één klik weer verwijderen.

---

## Stap 2 — Een Google Cloud-project aanmaken

Google vraagt een "project" om te weten wie de koppeling gebruikt. Het project staat op naam van TNL Group, zodat de koppeling van u blijft, ook als u later van webbureau verandert.

1. Ga naar **console.cloud.google.com** en meld u aan met **hetzelfde Google-account** als uw bedrijfsprofiel.
2. Aanvaard de voorwaarden als Google daarom vraagt. U hoeft **geen** kredietkaart of betaalgegevens in te vullen; sla dat over als Google het voorstelt.
3. Klik bovenaan op de projectkiezer en daarna op **Nieuw project**.
4. Projectnaam: **TNL Group website**. Klik op **Maken**.
5. Open het project. Op het **Dashboard** staat de kaart **Projectinfo**. Noteer het **Projectnummer** (een lang getal, bijvoorbeeld 123456789012). U hebt het nodig in stap 3.

### Ons toegang geven tot het project

1. Klik in het menu links op **IAM en beheer** → **IAM**.
2. Klik op **Toegang verlenen**.
3. Bij **Nieuwe principals**: **info@drpbuildlab.com**.
4. Bij **Rol**: kies **Basis** → **Bewerker**.
5. Klik op **Opslaan**.

Daarna zetten wij de technische instellingen in het project klaar. Daar hoeft u niets voor te doen.

---

## Stap 3 — Toegang tot de API aanvragen bij Google

**Wanneer?** Google aanvaardt de aanvraag pas als uw bedrijfsprofiel **minstens 60 dagen geverifieerd en actief** is. Werd uw profiel rond 25 november 2026 geverifieerd, dan kan dit **ten vroegste eind januari 2027**. Vraagt u het eerder aan, dan wordt het geweigerd.

Google stelt nog twee voorwaarden:
- Het profiel is **volledig ingevuld** en up-to-date.
- Uw **website** staat in het profiel. Vul **https://tnlgroup.be** in.

**Zo vraagt u het aan:**

1. Ga naar **support.google.com/business/contact/api_default** en meld u aan met het account van uw bedrijfsprofiel. Dat e-mailadres moet eigenaar of beheerder van het profiel zijn.
2. Kies in de keuzelijst **Application for Basic API Access** (aanvraag voor basistoegang tot de API).
3. Vul de gevraagde gegevens in, waaronder het **projectnummer** uit stap 2. Het formulier is in het Engels. Twijfelt u bij een vraag, stuur ons dan een schermafbeelding; we helpen u graag.
4. Verstuur het formulier.

**Hoe lang duurt het?** Google noemt geen termijn. Reken op enkele dagen tot enkele weken. U krijgt een e-mail van Google.

**Hoe weten we dat het goedgekeurd is?** Wij zien dat in uw project. Is het nog niet goedgekeurd, dan staat de limiet op 0 aanvragen per minuut; na goedkeuring op 300. Laat ons wel weten als u de e-mail van Google krijgt.

---

## Daarna

Wij maken de koppeling. Vanaf dan:

1. Haalt de website elke nacht de nieuwe Google-reviews op.
2. Ziet u ze in het CMS onder **Reviews**, als voorstel.
3. Klikt u op **Tonen** bij de reviews die u op de website wilt.
4. Na het publiceren staan ze op de website, met de vermelding dat ze van Google komen.

Tot dan kunt u de beste reviews met de hand in het CMS zetten (zie de handleiding "Google-reviews koppelen aan uw website", stap 4, manier A).

---

## Wat wij van u nodig hebben

- [ ] De **review-link** (en eventueel de QR-code) van Google
- [ ] DRP BuildLab (**info@drpbuildlab.com**) uitgenodigd als **beheerder** van het bedrijfsprofiel
- [ ] Google Cloud-project **TNL Group website** aangemaakt, met DRP BuildLab als **Bewerker**
- [ ] Het **projectnummer**
- [ ] De **datum** waarop uw profiel geverifieerd werd (staat in de bevestigingsmail van Google), zodat we weten wanneer u de aanvraag kunt doen
- [ ] Na 60 dagen: de **aanvraag** verstuurd, en een seintje wanneer Google antwoordt

## Bronnen

- Google, voorwaarden voor de Business Profile API: https://developers.google.com/my-business/content/prereqs
- Google, project instellen: https://developers.google.com/my-business/content/basic-setup
- Google, aanvraagformulier: https://support.google.com/business/contact/api_default
- Google, reviews via de API: https://developers.google.com/my-business/content/review-data
- Google, gebruikers toevoegen aan uw profiel: https://support.google.com/business/answer/3403100?hl=nl
