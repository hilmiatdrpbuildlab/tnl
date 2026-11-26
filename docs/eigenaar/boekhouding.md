# Boekhouding koppelen

*Handleiding voor TNL Group. Stand van zaken: 29 oktober 2026.*

## Waar staan we vandaag?

De website ontvangt boekingsaanvragen. U bevestigt datum en prijs. Daarna maakt u de offerte en factuur apart, in een ander programma of op papier. **Er is nog geen koppeling met een boekhoudprogramma.** Deze gids legt uit hoe we dat kunnen veranderen en wat u eerst moet regelen.

## Eerst: de regels in België (e-facturatie)

### Facturen aan bedrijven (B2B)

- Sinds **1 januari 2026** moeten Belgische btw-plichtige bedrijven elkaar **gestructureerde elektronische facturen** sturen.
- Dat gebeurt via **Peppol**. *Peppol* is een beveiligd netwerk waarlangs boekhoudprogramma's facturen rechtstreeks naar elkaar sturen. Een pdf per e-mail telt niet als e-factuur.
- De FOD Financiën gaf een **tolerantieperiode** tot eind maart 2026. Die is **afgelopen** (bericht van april 2026). U moet nu dus in orde zijn.
- Ook als u zelf vooral aan particulieren factureert, moet u **facturen van leveranciers via Peppol kunnen ontvangen**.
- Boetes: vakbronnen vermelden € 1.500 bij een eerste overtreding, € 3.000 bij een tweede en € 5.000 daarna. **Niet kunnen controleren** op de officiële website van de FOD Financiën (die was niet bereikbaar voor ons). Vraag dit na bij uw boekhouder.

### Facturen aan particulieren (B2C)

- Facturen aan **particuliere klanten** vallen **niet** onder de verplichting. U mag die nog als pdf of op papier sturen.
- De meeste klanten van TNL Group zijn particulieren. Werkt u ook voor bedrijven, syndici of VME's (verenigingen van mede-eigenaars), dan moeten die facturen wel via Peppol.

**Tip:** de overheid kondigt voor 2028 bijkomende regels aan (*e-reporting*: facturen ook digitaal melden aan de belastingdienst). Wat dat precies inhoudt, is nog niet volledig beslist. Uw boekhouder volgt dit op.

## Wat kan een koppeling voor u doen?

Een *koppeling* (via een *API*: een beveiligde verbinding tussen twee programma's) kan het volgende automatisch doen:

1. Een klant boekt op tnlgroup.be en u bevestigt de opdracht.
2. In uw boekhoudprogramma verschijnt een **ontwerp-offerte of ontwerp-factuur** met de klantgegevens, de diensten (bijvoorbeeld "gazon maaien, 3 uur") en de prijs.
3. U controleert en past aan (extra uren, groenafval) en verstuurt.
4. Is de factuur betaald, dan ziet u dat ook in het CMS van de website.

U hoeft zo niets twee keer in te typen. De laatste controle blijft altijd bij u.

## Welke programma's zijn er?

Hieronder een overzicht van gangbare programma's in België. "API" betekent: wij kunnen er technisch mee koppelen.

| Programma | Wat is het? | Peppol | API voor koppeling |
|---|---|---|---|
| **Billit** | Facturatie, Belgisch | Ja | Ja, gedocumenteerd, ook voor Peppol-verzending |
| **Teamleader Focus** | Klantbeheer + offertes + facturen, Belgisch | Ja (aan te zetten door een beheerder) | Ja (volgens externe bronnen; officiële documentatie niet kunnen openen) |
| **Exact Online** | Volledige boekhouding | Niet zelf gecontroleerd | Ja, via eigen app-registratie |
| **Yuki** | Boekhouding, vaak via de boekhouder | Niet zelf gecontroleerd | Ja, met een API-sleutel die u in Yuki aanmaakt |
| **Octopus** | Boekhouding, Belgisch | Niet zelf gecontroleerd | Ja, maar de "webservice"-module moet apart besteld worden |
| **Odoo** | Alles-in-één bedrijfssoftware | Ja | Alleen bij het duurdere "Custom"-abonnement, niet bij One App Free of Standard |
| **Accountable** | Boekhouding voor zelfstandigen | Niet zelf gecontroleerd | **Geen openbare API gevonden** |
| **Silverfin** | Software **voor boekhoudkantoren**, niet voor u | – | Niet van toepassing |

Prijzen van deze programma's hebben we niet opgenomen: ze verschillen per abonnement en veranderen vaak. Vraag een offerte of kijk op hun website.

---

## Stap 1 — Praat met uw boekhouder

Dit is de belangrijkste stap. Vraag:

1. Met welk programma werkt u (de boekhouder)? Kan ik daar zelf in factureren?
2. Ben ik al aangemeld op **Peppol**? Via welk programma ontvang ik leveranciersfacturen?
3. Welk programma raadt u aan voor mijn offertes en facturen?
4. Wil de boekhouder de facturen automatisch ontvangen, en hoe?

Kies bij voorkeur een programma dat uw boekhouder al kent. Dat bespaart u tijd en kosten.

## Stap 2 — Kies of bevestig het programma

- Gebruikt u al een programma dat goed werkt? Behoud het, als het een API heeft.
- Zoekt u iets nieuws en eenvoudigs voor offertes en facturen? Dan zijn **Billit** of **Teamleader Focus** logische kandidaten.
- Neem geen beslissing zonder ons even te laten meekijken. Wij controleren of de koppeling haalbaar is.

## Stap 3 — Controleer Peppol en API

Vraag bij de leverancier van het programma, of laat ons dat doen:

1. Kan ik **Peppol-facturen versturen én ontvangen**?
2. Is er een **API**, en zit die in **mijn abonnement**? (Bij sommige programma's kost dat extra, zoals bij Odoo en Octopus.)

## Stap 4 — Maak het account aan en geef ons toegang

1. Maak het account aan **op naam van TNL Group**, met uw eigen e-mailadres. U blijft eigenaar.
2. Zet tweestapsverificatie aan als dat kan.
3. Geef DRP BuildLab toegang. Dat gaat bij de meeste programma's op één van deze manieren:
   - **Ons uitnodigen als gebruiker** met beperkte rechten. Dit heeft onze voorkeur.
   - **Een koppeling goedkeuren**: u klikt op "toestaan" in een venster van het programma (zo werken Exact Online, Teamleader en Billit). U ziet dan precies welke rechten wij krijgen.
   - **Een API-sleutel aanmaken** in de instellingen (zo werkt Yuki). Deel die sleutel nooit per gewone e-mail; gebruik een wachtwoordmanager.
4. U kunt de toegang op elk moment intrekken.

## Stap 5 — Beslis welke gegevens waarheen gaan

Wij stellen een voorstel op; u keurt het goed. Bijvoorbeeld:

| Van website naar boekhouding | Van boekhouding naar website |
|---|---|
| Klant: naam, adres, e-mail, telefoon, btw-nummer (indien bedrijf) | Factuurnummer |
| Diensten en geschatte prijs | Betaalstatus (open / betaald) |
| Datum van de opdracht | |

Belangrijke keuzes:
- Wordt een bevestigde boeking een **offerte** of meteen een **ontwerp-factuur**?
- Komt er een **betaallink** (zie de gids *Online betalingen*) op de factuur?

## Privacy (GDPR)

Klantgegevens gaan van de website naar het boekhoudprogramma. Dat is toegelaten, maar:

- Het programma verwerkt gegevens **in uw opdracht**. Daarvoor is een **verwerkersovereenkomst** nodig: een contract waarin de leverancier belooft zorgvuldig met de gegevens om te gaan. Bij de meeste programma's zit die in de algemene voorwaarden; bewaar een kopie.
- Vermeld het programma in de **privacyverklaring** op uw website. Wij passen die aan.
- Stuur alleen gegevens door die nodig zijn voor offerte en factuur.

---

## Wat wij van u nodig hebben

- [ ] Gesprek gehad met uw boekhouder (zie vragen in stap 1)
- [ ] Naam van het gekozen programma en het abonnement
- [ ] Bevestiging dat u op Peppol kunt versturen en ontvangen
- [ ] Bevestiging dat de API in uw abonnement zit
- [ ] Toegang voor DRP BuildLab (uitnodiging of goedgekeurde koppeling; geen sleutels per e-mail)
- [ ] Uw keuze: offerte of ontwerp-factuur na bevestiging
- [ ] Kopie of link van de verwerkersovereenkomst van het programma
- [ ] Contactgegevens van uw boekhouder (voor technische vragen)

## Bronnen

- e-Facturatie, officiële website (verplichting en einde tolerantieperiode): https://efactuur.belgium.be/nl
- Unizo, e-facturatie en B2C: https://www.unizo.be/ondernemersgids/financieel/factuur/e-facturatie-correct-werken-met-peppol-en-je-digitale
- Banqup, tolerantieperiode: https://www.banqup.com/nl-be/resources/blog/e-facturatie-tolerantieperiode-2026-belgie
- Wolters Kluwer, boetes (secundaire bron): https://www.wolterskluwer.com/nl-be/expert-insights/e-invoicing-2026-fines-up-to-5000
- Billit API: https://docs.billit.be/
- Teamleader Focus, Peppol: https://support.focus.teamleader.eu/hc/en-150/articles/25693204310673-Enable-Peppol-in-Teamleader-Focus
- Teamleader Focus, API: https://developer.focus.teamleader.eu/
- Exact, ontwikkelaars: https://exact.com/developers
- Yuki, ontwikkelaars: https://developer.yukisoftware.com/
- Yuki, API-sleutel: https://support.yuki.nl/en/support/solutions/articles/80000787670-yuki-api-link
- Octopus, webservice: https://login.octopus.be/manual/octopus-webservice/api/introduction.htm
- Odoo, externe API: https://www.odoo.com/documentation/20.0/developer/reference/external_rpc_api.html
