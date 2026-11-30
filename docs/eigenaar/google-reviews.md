# Google-reviews koppelen aan uw website

*Handleiding voor TNL Group. Stand van zaken: 29 oktober 2026.*

## Wat levert het op?

- **Vertrouwen.** Nieuwe klanten lezen eerst wat anderen over u zeggen.
- **Beter gevonden worden.** Een volledig Google-bedrijfsprofiel met veel reviews helpt om op te duiken bij zoekopdrachten zoals "tuinaanleg Berendrecht".
- **Sterren op uw website.** Goede reviews tonen we op tnlgroup.be, bij de juiste dienst.

**Wat de website vandaag al kan:** in het CMS staat een onderdeel **Reviews**. Daar kunt u een review met de hand invullen: tekst, naam, gemeente, dienst, 1 tot 5 sterren en de bron (Google, Facebook of rechtstreeks). Een review wordt pas gepubliceerd als u het vakje **"klant gaf toestemming"** aanvinkt. Een automatische koppeling met Google bestaat nog niet.

---

## Stap 1 — Uw bedrijfsprofiel claimen en verifiëren

Een *Google-bedrijfsprofiel* is de fiche van uw bedrijf in Google Zoeken en Google Maps.

1. Ga op een computer naar **business.google.com** en meld u aan met een Google-account. Gebruik bij voorkeur een account op naam van het bedrijf, niet een privé-account.
2. Zoek "TNL Group". Bestaat de fiche al, kies dan **dit profiel claimen**. Bestaat ze niet, maak dan een nieuw profiel aan.
3. Google vraagt daarna om te **verifiëren**: bewijzen dat u echt de eigenaar bent.

Google kiest zelf welke verificatiemethode u krijgt. U kunt die niet zelf kiezen. Mogelijke methoden:

- **Telefoon of sms:** u krijgt een code. Neem meteen op; een keuzemenu (IVR) ontvangt de code niet.
- **E-mail:** u volgt de stappen in een mail.
- **Video-opname:** u filmt in één doorlopende opname bewijs dat u het bedrijf runt (bijvoorbeeld uw bedrijfsvoertuig met belettering, uw materiaal, de toegang tot uw opslagplaats). Toon geen gezichten of gevoelige documenten.
- **Live videogesprek:** een medewerker van Google begeleidt u. Alleen mogelijk tijdens de openingsuren in uw profiel.
- **Briefkaart:** een code van 5 cijfers per post, meestal binnen 14 dagen. De code vervalt na 30 dagen.

Soms vraagt Google meer dan één methode. Beoordeling kan enkele werkdagen duren.

## Stap 2 — Het profiel volledig invullen

1. **Hoofdcategorie:** kies "Hovenier" of "Hoveniersbedrijf" (de exacte naam die Google voorstelt). Voeg extra categorieën toe, zoals tuinarchitect of klusjesdienst, als die bestaan en kloppen.
2. **Adres of servicegebied:** ontvangt u geen klanten op Dorpstraat 64? Dan vraagt Google om het adres **te verwijderen** uit het openbare profiel en een **servicegebied** in te stellen. U kunt tot 20 gebieden opgeven, bijvoorbeeld Berendrecht, Zandvliet, Stabroek, Kapellen, Antwerpen.
3. **Openingsuren:** vul uw bereikbaarheidsuren in. Pas ze aan bij vakantie.
4. **Contact:** telefoonnummer, grouptnl@outlook.com en de website **https://tnlgroup.be**.
5. **Diensten:** zet tuinaanleg, tuinonderhoud en klusjesdienst erin, met een korte beschrijving.
6. **Foto's:** voeg regelmatig echte foto's toe: voor/na, uw ploeg aan het werk, uw voertuig, uw logo.

## Stap 3 — Reviews verzamelen

### Uw review-link en QR-code

1. Ga op een **computer** naar business.google.com (de QR-code kan niet op een smartphone gemaakt worden).
2. Klik op **Reviews lezen** en daarna op **Meer reviews krijgen**.
3. Klik op **Kopiëren** om de link te kopiëren.
4. Klik met de rechtermuisknop op de QR-code en kies **Afbeelding opslaan als…**.

Stuur ons de link en de QR-code. Dan kunnen we die ook op de website en in uw bevestigingsmails zetten.

### Wanneer en hoe vragen?

- **Na elke afgewerkte opdracht**, als de klant tevreden is. Liefst dezelfde dag.
- Via **WhatsApp of sms**: "Bedankt voor uw vertrouwen. Wilt u kort uw ervaring delen? [link]"
- Via **e-mail**, samen met de factuur.
- De **QR-code** op uw visitekaartje, factuur of bestelwagen.

### Wat niet mag (regels van Google)

- **Geen reviews kopen** of laten schrijven, ook niet "in natura".
- **Geen beloning** in ruil voor een review: geen korting, geen gratis werk, geen cadeau.
- **Niet alleen tevreden klanten vragen** en ontevreden klanten overslaan.
- Klanten niet onder druk zetten om ter plaatse een review te schrijven.

Google verwijdert zulke reviews en kan uw profiel bestraffen.

### Antwoord op elke review

Bedank positieve reviewers kort en persoonlijk. Reageer op een negatieve review rustig en zakelijk, en bied een oplossing aan. Toekomstige klanten lezen uw antwoorden ook.

## Stap 4 — Reviews tonen op uw website

### Manier A: met de hand (werkt vandaag, gratis)

1. Kies een goede review op Google.
2. Vraag de klant of u de review op uw website mag tonen, met naam en gemeente. Een kort "ja" via WhatsApp of e-mail volstaat; bewaar dat bericht.
3. Open in het CMS het onderdeel **Reviews** en vul tekst, naam, gemeente, dienst, sterren en bron "google" in.
4. Vink **"klant gaf toestemming"** aan en publiceer.

### Manier B: automatisch via Google (later)

Er zijn twee technische wegen. *API* betekent: een beveiligde koppeling waarmee onze software gegevens bij Google kan opvragen.

**B1. Business Profile API (uw eigen profiel)**
- U voegt DRP BuildLab toe als **beheerder** van uw profiel: business.google.com → menu → **Instellingen bedrijfsprofiel** → **Personen en toegang** → **Toevoegen** → ons e-mailadres → rol **Beheerder** → **Uitnodigen**. Een beheerder kan bijna alles, maar geen gebruikers toevoegen of het profiel verwijderen.
- U maakt een Google Cloud-project aan en vraagt toegang aan bij Google. Stap voor stap: zie [Google-reviews automatisch op uw website](google-business-profile-api.md).
- Google stelt voorwaarden: het profiel moet **minstens 60 dagen geverifieerd en actief** zijn, en er moet een website bij horen.
- Google noemt **geen termijn** voor goedkeuring. Reken op enkele weken; dat kunnen we niet versnellen.
- Voordeel: alle reviews zijn beschikbaar, niet alleen een selectie.

**B2. Places API (openbare gegevens)**
- Hiervoor is een Google Cloud-project **met betaalgegevens** (een kredietkaart) nodig.
- Google geeft per aanvraag **maximaal 5 reviews**, door Google gekozen "op relevantie". U kiest dus niet zelf welke.
- Kostprijs (Google-tarief, oktober 2026): de reviews vallen onder "Place Details Enterprise + Atmosphere", **25 USD per 1.000 opvragingen**, met **1.000 gratis opvragingen per maand**. Omdat de website de gegevens niet bij elk bezoek opnieuw hoeft op te vragen, blijft u voor een site als de uwe naar verwachting binnen de gratis grens. Dat is een inschatting, geen garantie.

**Regels van Google bij het tonen (Places API):**
- Bij elke review moet de **auteur** vermeld worden (minstens de profielfoto, liefst ook naam en link).
- Het **Google Maps-logo** of de vermelding "Google" moet zichtbaar zijn.
- Bezoekers moeten via een link de **originele review op Google Maps** kunnen openen.
- U moet vermelden **hoe de reviews gekozen en gesorteerd** zijn.
- Review-teksten mogen niet onbeperkt opgeslagen worden.

**Niet kunnen controleren:** of de Business Profile API in 2026 nog kosteloos is. Google's documentatie vermeldt geen prijs. We bevestigen dat bij de aanvraag.

### Ons advies

1. **Nu:** profiel in orde brengen, review-link verspreiden na elke opdracht, de beste reviews met de hand in het CMS zetten.
2. **Na 60 dagen geverifieerd profiel en een tiental reviews:** automatische koppeling via de Business Profile API aanvragen.

---

## Wat wij van u nodig hebben

- [ ] Geverifieerd Google-bedrijfsprofiel van TNL Group
- [ ] Profiel volledig ingevuld (categorie, servicegebied, uren, diensten, foto's, website)
- [ ] Uw review-link en QR-code (per e-mail aan ons)
- [ ] Per review die u op de site wilt: toestemming van de klant (bewaard bericht)
- [ ] Later, voor automatisch: DRP BuildLab toegevoegd als **beheerder** van het profiel
- [ ] Later, alleen voor de Places API: akkoord om een Google Cloud-project met betaalgegevens aan te maken

## Bronnen

- Google, verificatiemethoden: https://support.google.com/business/answer/7107242?hl=nl
- Google, link of QR-code om reviews te vragen: https://support.google.com/business/answer/16816815?hl=nl
- Google, reviews vragen: https://support.google.com/business/answer/3474122?hl=nl
- Google, servicegebied: https://support.google.com/business/answer/9157481?hl=nl
- Google, gebruikers toevoegen: https://support.google.com/business/answer/3403100?hl=nl
- Google, regels voor bijdragen (verboden reviews): https://support.google.com/contributionpolicy/answer/7400114?hl=en
- Business Profile API, voorwaarden: https://developers.google.com/my-business/content/prereqs
- Places API, max. 5 reviews: https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places
- Places API, SKU voor reviews: https://developers.google.com/maps/documentation/places/web-service/data-fields
- Google Maps Platform, prijzen: https://developers.google.com/maps/billing-and-pricing/pricing
- Places API, weergaveregels: https://developers.google.com/maps/documentation/places/web-service/policies
