/**
 * TNL's real launch content, the single source for `seed-content.ts` (database) and
 * `export-seed.ts` (scripts/seed.json, the build's fallback when Neon is unreachable).
 *
 * Every text here comes from TNL's current site or from design-system-v2, which quotes it.
 * Project titles and sentences only describe what the photos show: replace them with TNL's own
 * project details (open item "Real content" in docs/cms-plan/12-open-items.md). No reviews are
 * seeded: reviews need the customer's permission. No blog posts: the blog link stays hidden.
 *
 * IDs are fixed so running the seed twice leaves the same rows.
 */

export interface SeedMedia {
	id: string;
	file: string; // path under seed/photos
	alt: string;
}

export const seedMedia: SeedMedia[] = [
	{
		id: '0e5a4c0e-0000-4000-8000-000000000001',
		file: 'aanleg-kasseien-oprit.jpg',
		alt: 'Oprit in kasseien tussen strak gesnoeide hagen en buxusbollen'
	},
	{
		id: '0e5a4c0e-0000-4000-8000-000000000002',
		file: 'aanleg-pad-haag.jpg',
		alt: 'Betonpad langs een gevel tussen twee hoge beukenhagen'
	},
	{
		id: '0e5a4c0e-0000-4000-8000-000000000003',
		file: 'onderhoud-snoeien.jpg',
		alt: 'Medewerker van TNL snoeit een hoge haag vanaf een ladder'
	},
	{
		id: '0e5a4c0e-0000-4000-8000-000000000004',
		file: 'onderhoud-gazon.jpg',
		alt: 'Pas gemaaid gazon met strepen voor een villa'
	},
	{
		id: '0e5a4c0e-0000-4000-8000-000000000005',
		file: 'project-voor.jpg',
		alt: 'Voor: omgewoelde grond met een minigraver'
	},
	{
		id: '0e5a4c0e-0000-4000-8000-000000000006',
		file: 'project-na.jpg',
		alt: 'Na: grindpad, nieuw gazon en hagen'
	},
	{
		id: '0e5a4c0e-0000-4000-8000-000000000007',
		file: 'stock/klus-bomen-vellen.jpg',
		alt: 'Kettingzaag naast een gevelde boomstam'
	},
	// TNL's own photos (New Assets, October 2026): service photos and before/after pairs.
	...(
		[
			['08', 'aanleg-voortuin-pad', 'Voortuin met een pad in klinkers en betontegels tussen buxushagen en grind'],
			['09', 'klus-keuken-herstelling', 'Medewerker van TNL herstelt de afvoer onder een keukenspoelbak'],
			['10', 'onderhoud-boom-snoeien', 'Medewerker van TNL snoeit een boom vanaf een hoge ladder'],
			['11', 'aanleg-oprit-herenhuis-voor', 'Voor: verzakte betontegels en onkruid op de oprit van een herenhuis'],
			['12', 'aanleg-oprit-herenhuis-na', 'Na: brede oprit in steenslag tot aan het herenhuis'],
			['13', 'aanleg-gazon-achtertuin-voor', 'Voor: verwilderde achtertuin met onkruid en oud hout'],
			['14', 'aanleg-gazon-achtertuin-na', 'Na: strak gazon langs de betonschutting'],
			['15', 'aanleg-terras-pergola-voor', 'Voor: kale tuin met losse grond en struiken'],
			['16', 'aanleg-terras-pergola-na', 'Na: terras in klinkers met verhoogde plantenbakken en een pergola'],
			['17', 'aanleg-border-gazon-voor', 'Voor: smalle strook langs de gevel met een houten schutting'],
			['18', 'aanleg-border-gazon-na', 'Na: beplante border met boordsteen naast het gazon'],
			['19', 'klus-terras-reinigen-voor', 'Voor: terras vol mos en groene aanslag'],
			['20', 'klus-terras-reinigen-na', 'Na: gereinigd terras met propere tegels'],
			['21', 'klus-tennisterrein-voor', 'Voor: tennisterrein in gravel met vervaagde lijnen'],
			['22', 'klus-tennisterrein-na', 'Na: vlak gelegd tennisterrein met nieuwe lijnen'],
			['23', 'klus-toilet-voor', 'Voor: toilet met oude vloertegels'],
			['24', 'klus-toilet-na', 'Na: toilet met een nieuwe vloer in motieftegels'],
			['25', 'klus-tuinhuis-voor', 'Voor: bouwpakket van een houten tuinhuis op het gazon'],
			['26', 'klus-tuinhuis-na', 'Na: afgewerkt houten tuinhuis in de tuin'],
			['27', 'klus-boom-vellen', 'Boomverzorger met klimuitrusting hoog in een dode boom'],
			['28', 'onderhoud-haag-stoep-voor', 'Voor: uitgegroeide haag over het voetpad'],
			['29', 'onderhoud-haag-stoep-na', 'Na: strak gesnoeide haag langs het voetpad'],
			['30', 'onderhoud-hagen-vorm-voor', 'Voor: golvende haag en haagblokken die uit vorm groeien'],
			['31', 'onderhoud-hagen-vorm-na', 'Na: hagen in vorm gesnoeid met strakke gazonranden'],
			['32', 'onderhoud-coniferenhaag-voor', 'Voor: hoge coniferenhaag, uitgegroeid, met een zeil op de grond'],
			['33', 'onderhoud-coniferenhaag-na', 'Na: hoge coniferenhaag strak gesnoeid']
		] as const
	).map(([n, name, alt]) => ({ id: `0e5a4c0e-0000-4000-8000-0000000000${n}`, file: `tnl/${name}.jpg`, alt }))
];

const M = Object.fromEntries(seedMedia.map((m) => [m.file.replace(/^(stock|tnl)\//, '').replace('.jpg', ''), m.id]));

export const seedSettings = {
	company: {
		name: 'TNL Group',
		street: 'Dorpstraat 64',
		postcode: '2040',
		city: 'Berendrecht',
		// Open item: look up in the KBO register and have TNL confirm. Empty = hidden in the footer,
		// and verify-build prints a warning, because Belgian law requires it on the site.
		companyNumber: '',
		email: 'grouptnl@outlook.com',
		phone: '+32 (0) 495 75 54 37'
	},
	socials: {
		// Open item: TNL's page address. The share link is what the current site uses.
		facebook: 'https://www.facebook.com/share/1CctZ3XtTg/',
		instagram: 'https://www.instagram.com/grouptnl'
	},
	notifyEmail: 'grouptnl@outlook.com',
	calculator: {
		vatRate: 21,
		minimumCents: 7500,
		travelCents: 0,
		marginPercent: 15,
		intro:
			'Kies wat u wilt laten doen en vul de hoeveelheid in. U ziet meteen een richtprijs. Stuur daarna uw aanvraag: wij bekijken uw tuin en bevestigen de datum en de definitieve prijs.',
		disclaimer:
			'Dit is een vrijblijvende richtprijs inclusief 21% btw. De definitieve prijs hangt af van de toestand ter plaatse, de bereikbaarheid en de gekozen materialen, en bevestigen wij na een plaatsbezoek of op basis van foto’s.'
	}
};

/**
 * Starting prices for the calculator: estimates by the web team for the Antwerp region (2026),
 * excluding VAT. Open item "Prijzen": TNL checks and changes them in the CMS under Prijzen.
 */
export const seedPriceItems = (
	[
		// [n, service, label, description, unit, euro excl. VAT, min, max]
		['01', 'aanleg', 'Gazon inzaaien', 'Grond voorbereiden, egaliseren en inzaaien.', 'm2', 8, 10, 5000],
		['02', 'aanleg', 'Graszoden leggen', 'Grond voorbereiden en graszoden leggen, meteen een groen gazon.', 'm2', 16, 10, 3000],
		['03', 'aanleg', 'Terras of pad in klinkers of tegels', 'Inclusief uitgraven en fundering, materiaal naar keuze apart te bespreken.', 'm2', 95, 5, 1000],
		['04', 'aanleg', 'Oprit in steenslag', 'Uitgraven, worteldoek en steenslag.', 'm2', 35, 10, 1000],
		['05', 'aanleg', 'Schutting plaatsen', 'Houten schutting of draadafsluiting, palen inbegrepen.', 'm', 110, 2, 300],
		['06', 'aanleg', 'Grondwerken met minigraver', 'Afgraven, nivelleren of afbraakwerk, met machinist.', 'uur', 75, 2, 80],
		['07', 'onderhoud', 'Gazon maaien', 'Maaien en randen afwerken, maaisel afgevoerd.', 'm2', 0.2, 50, 20000],
		['08', 'onderhoud', 'Haag snoeien tot 2 m', 'Zijkanten en bovenkant, snoeisel afgevoerd.', 'm', 6, 5, 1000],
		['09', 'onderhoud', 'Hoge haag snoeien boven 2 m', 'Met ladder of hoogwerker, snoeisel afgevoerd.', 'm', 11, 5, 1000],
		['10', 'onderhoud', 'Gazon verticuteren', 'Mos en vilt verwijderen, eventueel bijzaaien.', 'm2', 0.6, 50, 10000],
		['11', 'onderhoud', 'Tuinonderhoud per uur', 'Wieden, snoeien, opruimen: wat uw tuin nodig heeft.', 'uur', 45, 2, 200],
		['12', 'klusjesdienst', 'Boom vellen tot 10 m', 'Vellen en afvoeren, stronk niet inbegrepen.', 'stuk', 350, 1, 20],
		['13', 'klusjesdienst', 'Boomstronk frezen', 'Stronk tot onder het maaiveld uitfrezen.', 'stuk', 90, 1, 30],
		['14', 'klusjesdienst', 'Terras of oprit reinigen', 'Hogedrukreiniging, mos en aanslag verwijderd.', 'm2', 4, 10, 2000],
		['15', 'klusjesdienst', 'Dakgoten reinigen', 'Leegmaken en doorspoelen.', 'm', 5, 5, 300],
		['16', 'klusjesdienst', 'Groenafval of puin afvoeren', 'Per volle aanhangwagen, stortkosten inbegrepen.', 'stuk', 95, 1, 20],
		['17', 'klusjesdienst', 'Kleine karweien per uur', 'Herstellingen en klusjes in en rond het huis.', 'uur', 45, 1, 100]
	] as const
).map(([n, service, label, description, unit, euro, minQuantity, maxQuantity], i) => ({
	id: `9e1c0000-0000-4000-8000-0000000000${n}`,
	serviceId: service as 'aanleg' | 'onderhoud' | 'klusjesdienst',
	label,
	description,
	unit,
	unitPriceCents: Math.round(euro * 100),
	minQuantity,
	maxQuantity,
	sortOrder: i + 1
}));

export const seedPages = [
	{
		id: '5a9e0000-0000-4000-8000-000000000001',
		slug: 'home',
		title: 'Home',
		intro:
			'TNL Group is een bedrijf waar kwaliteit en service hand in hand gaan. We zoeken samen met u de beste oplossing om uw project tot een mooi einde te brengen.',
		body: '',
		heroMediaId: M['aanleg-kasseien-oprit'],
		blocks: {
			eyebrow: 'Aanleg · Onderhoud · Klusjesdienst',
			statement: 'Van A tot Z.',
			panelText:
				'TNL Group is een bedrijf waar kwaliteit en service hand in hand gaan. We zoeken samen met u de beste oplossing om uw project tot een mooi einde te brengen.',
			primaryLabel: 'Contacteer ons',
			secondaryLabel: 'Onze diensten',
			servicesTitle: 'Onze diensten',
			servicesLead:
				'Tuinaanleg, onderhoud en een uitgebreide klusjesdienst, voor particuliere tuinen, bedrijfsterreinen, parkings en openbaar groen.',
			projectsTitle: 'Ons werk',
			projectsLead: 'Een greep uit de tuinen en terreinen die wij aanlegden en onderhouden.',
			faqTitle: 'Vragen?',
			faqLead: 'Staat uw vraag er niet tussen? Neem zeker vrijblijvend contact op.'
		},
		seoTitle: 'TNL Group | Tuinaanleg, onderhoud en klusjesdienst',
		metaDescription:
			'TNL Group uit Berendrecht: tuinaanleg, tuinonderhoud en klusjesdienst voor particulieren, bedrijven, parkings en openbaar groen. Van A tot Z.'
	},
	{
		id: '5a9e0000-0000-4000-8000-000000000002',
		slug: 'diensten',
		title: 'Onze diensten',
		intro:
			'Tuinaanleg, onderhoud en een uitgebreide klusjesdienst, voor particuliere tuinen, bedrijfsterreinen, parkings en openbaar groen.',
		body: '',
		heroMediaId: null,
		blocks: {},
		seoTitle: 'Diensten | TNL Group',
		metaDescription:
			'Aanleg, onderhoud en klusjesdienst: van gazon en verharding tot snoeien, maaien, bomen vellen en puin afvoeren. Bekijk wat TNL Group voor u doet.'
	},
	{
		id: '5a9e0000-0000-4000-8000-000000000003',
		slug: 'projecten',
		title: 'Projecten',
		intro: 'Tuinen en terreinen die wij aanlegden en onderhouden, van oprit tot volledige tuinrenovatie.',
		body: '',
		heroMediaId: null,
		blocks: {},
		seoTitle: 'Projecten | TNL Group',
		metaDescription:
			'Bekijk projecten van TNL Group: opritten, tuinpaden, tuinrenovaties en onderhoud in en rond Berendrecht.'
	},
	{
		id: '5a9e0000-0000-4000-8000-000000000004',
		slug: 'over-ons',
		title: 'Over ons',
		intro:
			'Wat begon als een bedrijf gericht op particuliere tuinen, is uitgegroeid tot een betrouwbare partner voor het onderhoud van bedrijfsterreinen, parkings en openbaar groen.',
		body: [
			'## Het verhaal achter TNL Group',
			'',
			'Wat vandaag TNL Group is, begon ooit met een eenvoudig idee.',
			'',
			'### *2020* Een idee in coronatijd',
			'',
			'In 2020, tijdens de coronaperiode, gingen enkele jonge kerels op zoek naar een alternatieve manier om in het weekend samen buiten aan de slag te gaan. Wat voor sommigen begon als een leuke bezigheid, groeide voor Tibo & Levi uit tot het begin van een groter verhaal.',
			'',
			'### *2021* TNL Tuinen',
			'',
			'In 2021 werd TNL opgericht onder de naam TNL Tuinen. Naast hun toenmalige jobs bouwden Tibo & Levi stap voor stap aan hun eigen onderneming. Al van bij het begin hadden ze één duidelijke ambitie: hun passie omzetten in een professioneel bedrijf en hun ondernemerschap naar een hoger niveau tillen.',
			'',
			'### *2024* TNL Group',
			'',
			'In 2024 besloten ze voluit voor hun ondernemersverhaal te gaan. Een belangrijke stap waarbij TNL Tuinen verder evolueerde naar TNL Group.',
			'',
			'### *Vandaag* Kwaliteit en service',
			'',
			'Vandaag staat TNL Group voor twee jonge, gedreven ondernemers met een duidelijke visie en een groot respect voor hun klanten. Doorheen de jaren zijn kwaliteit en service uitgegroeid tot de fundamenten van onze werking. Twee waarden waar we elke dag opnieuw op inzetten en die ons motiveren om te blijven verbeteren, groeien en ontwikkelen.',
			'',
			'---',
			'',
			'Want stilstaan is achteruitgaan. Net zoals de natuur blijft groeien en evolueren, geloven ook wij in vooruitgang. Met de juiste aanpak, een sterke samenwerking en oog voor kwaliteit bouwen we elke dag verder aan de toekomst van TNL Group.',
			'',
			'Uw vertrouwen is daarbij onze grootste groeikans. Samen maken we van uw project een nieuw hoofdstuk in ons verhaal.'
		].join('
'),
		heroMediaId: M['onderhoud-gazon'],
		blocks: {
			statement: 'Kwaliteit en service gaan hand in hand.',
			pillars: [
				{
					title: 'Samen de beste oplossing',
					text: 'We zoeken samen met u de beste oplossing om uw project tot een mooi einde te brengen.'
				},
				{
					title: 'Goede voorbereiding',
					text: 'Door onze focus op goeie voorbereiding en duidelijke communicatie staan wij garant voor 100% klanttevredenheid.'
				},
				{
					title: 'Kwaliteit en innovatie',
					text: 'Elke dag streven wij naar kwaliteit en innovatie, zodat wij u met de beste en efficiëntste methodes kunnen helpen.'
				}
			]
		},
		seoTitle: 'Over ons | TNL Group',
		metaDescription:
			'TNL Group: kwaliteit en service gaan hand in hand. Tuinaanleg en onderhoud voor particulieren, bedrijfsterreinen, parkings en openbaar groen.'
	},
	{
		id: '5a9e0000-0000-4000-8000-000000000005',
		slug: 'contact',
		title: 'Contacteer ons',
		intro: 'Vul uw gegevens in en wij nemen zo snel mogelijk contact met u op.',
		body: '',
		heroMediaId: M['onderhoud-snoeien'],
		blocks: {
			// Draft by the team, to be approved by TNL (open item "Privacy notice").
			privacyNotice:
				'Wij gebruiken uw gegevens alleen om uw vraag te beantwoorden. Berichten bewaren wij maximaal 12 maanden. Vragen over uw gegevens? Mail naar grouptnl@outlook.com.'
		},
		seoTitle: 'Contact | TNL Group',
		metaDescription:
			'Contacteer TNL Group, Dorpstraat 64, 2040 Berendrecht. Mail grouptnl@outlook.com of bel +32 (0) 495 75 54 37. Wij nemen zo snel mogelijk contact op.'
	},
	{
		id: '5a9e0000-0000-4000-8000-000000000006',
		slug: 'blog',
		title: 'Blog',
		intro: 'Advies en nieuws over tuinaanleg en tuinonderhoud.',
		body: '',
		heroMediaId: null,
		blocks: {},
		seoTitle: 'Blog | TNL Group',
		metaDescription: 'Advies en nieuws van TNL Group over tuinaanleg, tuinonderhoud en klusjes rond het huis.'
	},
	{
		id: '5a9e0000-0000-4000-8000-000000000007',
		slug: 'prijs-berekenen',
		title: 'Prijs berekenen',
		intro: 'Bereken zelf een richtprijs voor tuinaanleg, tuinonderhoud of een klus, en vraag meteen een afspraak aan.',
		body: '',
		heroMediaId: null,
		blocks: {},
		seoTitle: 'Prijs berekenen voor tuinwerk | TNL Group',
		metaDescription:
			'Wat kost tuinaanleg, haag snoeien of een terras reinigen? Bereken een richtprijs per m², meter of uur en vraag een afspraak aan bij TNL Group.'
	}
];

export const seedServices = [
	{
		id: '5e7c0000-0000-4000-8000-000000000001',
		slug: 'aanleg',
		title: 'Aanleg',
		summary: 'Van gazon tot volledige tuinprojecten.',
		body:
			'Wij leggen uw tuin aan van A tot Z: van een nieuw gazon tot een volledig tuinproject.\n\nVerharding hoort bij onze tuinaanleg: terrassen, opritten en tuinpaden. Daarnaast plaatsen wij schuttingen en omheiningen, en voeren wij grond- en afbraakwerken uit.',
		items: [
			{ name: 'Tuinaanleg', detail: 'gazon en volledige tuinprojecten' },
			{ name: 'Verharding', detail: 'terrassen, opritten en tuinpaden' },
			{ name: 'Schuttingen & omheiningen', detail: '' },
			{ name: 'Grond- en afbraakwerken', detail: '' }
		],
		tileTheme: 'forest' as const,
		heroMediaId: M['aanleg-voortuin-pad'],
		sortOrder: 1,
		seoTitle: 'Tuinaanleg en verharding | TNL Group',
		metaDescription:
			'Tuinaanleg van A tot Z: gazon, volledige tuinprojecten, terrassen, opritten, tuinpaden, schuttingen en grondwerken door TNL Group.'
	},
	{
		id: '5e7c0000-0000-4000-8000-000000000002',
		slug: 'onderhoud',
		title: 'Onderhoud',
		summary: 'Voor particuliere tuinen, bedrijfsterreinen, parkings en openbaar groen.',
		body:
			'Snoeien, maaien en verticuteren, voor tuinen van particulieren en voor bedrijfsterreinen en openbare ruimtes.\n\nWat begon als een bedrijf gericht op particuliere tuinen, is uitgegroeid tot een betrouwbare partner voor het onderhoud van bedrijfsterreinen, parkings en openbaar groen.',
		items: [
			{ name: 'Tuinen', detail: 'snoeien, maaien en verticuteren' },
			{
				name: 'Industrie, parkings & openbaar groen',
				detail: 'onderhoud van bedrijfsterreinen en openbare ruimtes'
			}
		],
		tileTheme: 'olive' as const,
		heroMediaId: M['onderhoud-boom-snoeien'],
		sortOrder: 2,
		seoTitle: 'Tuinonderhoud | TNL Group',
		metaDescription:
			'Snoeien, maaien en verticuteren voor particuliere tuinen, bedrijfsterreinen, parkings en openbaar groen. Tuinonderhoud door TNL Group.'
	},
	{
		id: '5e7c0000-0000-4000-8000-000000000003',
		slug: 'klusjesdienst',
		title: 'Klusjesdienst',
		summary: 'Zwaar werk? Daar hoeft u zich geen zorgen over te maken.',
		body:
			'Kleine karweien en zwaar werk, zodat u zich nergens zorgen over hoeft te maken.\n\nWij voeren stort en puin af, vellen bomen en verwijderen stronken, en reinigen verharding en dakgoten.',
		items: [
			{ name: 'Kleine karweien', detail: '' },
			{ name: 'Stort en puin afvoeren', detail: '' },
			{ name: 'Bomen vellen & stronken verwijderen', detail: '' },
			{ name: 'Reinigen', detail: 'verharding en dakgoten' }
		],
		tileTheme: 'light' as const,
		heroMediaId: M['klus-keuken-herstelling'],
		sortOrder: 3,
		seoTitle: 'Klusjesdienst | TNL Group',
		metaDescription:
			'Kleine karweien, stort en puin afvoeren, bomen vellen, stronken verwijderen en verharding en dakgoten reinigen: de klusjesdienst van TNL Group.'
	}
];

const S = Object.fromEntries(seedServices.map((s) => [s.slug, s.id]));

export const seedProjects = [
	{
		id: '9a0f0000-0000-4000-8000-000000000001',
		slug: 'tuinrenovatie-grind-en-gazon',
		title: 'Tuinrenovatie met grind en gazon',
		serviceId: S.aanleg,
		subService: 'Grondwerken',
		summary: 'Van kale grond naar een grindpad, nieuw gazon en hagen.',
		body: 'Van omgewoelde grond naar een afgewerkte tuin met een grindpad, een nieuw gazon en hagen.',
		coverMediaId: M['project-na'],
		beforeMediaId: M['project-voor'],
		afterMediaId: M['project-na'],
		isFeatured: true,
		sortOrder: 1
	},
	{
		id: '9a0f0000-0000-4000-8000-000000000002',
		slug: 'oprit-in-kasseien',
		title: 'Oprit in kasseien',
		serviceId: S.aanleg,
		subService: 'Verharding',
		summary: 'Nieuwe oprit in kasseien, geflankeerd door strak gesnoeide hagen en bolvormige buxus.',
		body: 'Een nieuwe oprit in kasseien, geflankeerd door strak gesnoeide hagen en bolvormige buxus.',
		coverMediaId: M['aanleg-kasseien-oprit'],
		beforeMediaId: null,
		afterMediaId: null,
		isFeatured: true,
		sortOrder: 2
	},
	{
		id: '9a0f0000-0000-4000-8000-000000000003',
		slug: 'tuinpad-tussen-beukenhagen',
		title: 'Tuinpad tussen beukenhagen',
		serviceId: S.aanleg,
		subService: 'Verharding',
		summary: 'Betonpad langs de gevel, tussen twee hoge beukenhagen.',
		body: 'Een betonpad langs de gevel, tussen twee hoge beukenhagen.',
		coverMediaId: M['aanleg-pad-haag'],
		beforeMediaId: null,
		afterMediaId: null,
		isFeatured: true,
		sortOrder: 3
	},
	{
		id: '9a0f0000-0000-4000-8000-000000000004',
		slug: 'gazon-en-hagen-onderhoud',
		title: 'Gazon en hagen in onderhoud',
		serviceId: S.onderhoud,
		subService: 'Tuinen',
		summary: 'Een gazon in streepjes gemaaid en hagen strak gesnoeid.',
		body: 'Een gazon in streepjes gemaaid en hoge hagen strak gesnoeid, vanaf de ladder.',
		coverMediaId: M['onderhoud-gazon'],
		beforeMediaId: null,
		afterMediaId: null,
		isFeatured: false,
		sortOrder: 4
	},
	// TNL's own before/after pairs (New Assets, October 2026). Cover = the "na" photo.
	...(
		[
			['05', 'oprit-in-steenslag-herenhuis', 'Oprit in steenslag bij een herenhuis', 'aanleg', 'Verharding', 'aanleg-oprit-herenhuis',
				'Een oude oprit in verzakte betontegels maakt plaats voor een brede oprit in steenslag.',
				'De oude oprit in betontegels was verzakt en overwoekerd. Wij braken ze uit en legden een brede oprit in steenslag aan, van de poort tot aan het herenhuis.'],
			['06', 'verwilderde-achtertuin-wordt-gazon', 'Verwilderde achtertuin wordt gazon', 'aanleg', 'Tuinaanleg', 'aanleg-gazon-achtertuin',
				'Een verwilderde achtertuin, leeggemaakt en aangelegd als strak gazon.',
				'Onkruid, oud hout en wilde opslag gingen eruit. De grond werd geëgaliseerd en er kwam een nieuw gazon langs de betonschutting.'],
			['07', 'terras-met-plantenbakken-en-pergola', 'Terras met plantenbakken en pergola', 'aanleg', 'Verharding', 'aanleg-terras-pergola',
				'Van kale grond naar een terras in klinkers met verhoogde plantenbakken en een pergola.',
				'Een kale tuin werd een terras in klinkers, met verhoogde plantenbakken om te kweken en een pergola met zonnezeil.'],
			['08', 'border-langs-het-gazon', 'Border langs het gazon', 'aanleg', 'Tuinaanleg', 'aanleg-border-gazon',
				'Een smalle strook langs de gevel wordt een beplante border naast het gazon.',
				'Langs de gevel legden wij een border aan met boordsteen en nieuwe beplanting, netjes afgewerkt tegen het gazon.'],
			['09', 'terras-gereinigd', 'Terras gereinigd', 'klusjesdienst', 'Reinigen', 'klus-terras-reinigen',
				'Een terras vol mos en groene aanslag, weer proper.',
				'Mos en groene aanslag hadden het terras glad en grauw gemaakt. Na een grondige reiniging zijn de tegels weer als nieuw.'],
			['10', 'tennisterrein-in-gravel-opgeknapt', 'Tennisterrein in gravel opgeknapt', 'klusjesdienst', 'Kleine karweien', 'klus-tennisterrein',
				'Een tennisterrein in gravel, vlak gelegd en opnieuw belijnd.',
				'Het gravel werd aangevuld en vlak gelegd en de lijnen opnieuw aangebracht, zodat het terrein klaar is voor het nieuwe seizoen.'],
			['11', 'toilet-met-nieuwe-vloertegels', 'Toilet met nieuwe vloertegels', 'klusjesdienst', 'Kleine karweien', 'klus-toilet',
				'Een verouderd toilet krijgt een nieuwe vloer in motieftegels.',
				'De oude vloertegels gingen eruit. In de plaats kwam een vloer in motieftegels die het toilet een frisse look geeft.'],
			['12', 'houten-tuinhuis-geplaatst', 'Houten tuinhuis geplaatst', 'klusjesdienst', 'Kleine karweien', 'klus-tuinhuis',
				'Van bouwpakket tot afgewerkt houten tuinhuis.',
				'Wij bouwden het tuinhuis op vanuit het bouwpakket, van fundering tot dak, klaar om te gebruiken.'],
			['14', 'haag-langs-de-stoep-gesnoeid', 'Haag langs de stoep gesnoeid', 'onderhoud', 'Tuinen', 'onderhoud-haag-stoep',
				'Een uitgegroeide haag langs het voetpad, strak teruggesnoeid.',
				'De haag groeide over het voetpad. Na het snoeien is ze weer smal en strak, en kan iedereen er vlot langs.'],
			['15', 'hagen-in-vorm-gesnoeid', 'Hagen in vorm gesnoeid', 'onderhoud', 'Tuinen', 'onderhoud-hagen-vorm',
				'Golvende hagen en haagblokken bijgesnoeid, met strakke gazonranden.',
				'De golvende haag en de hoge haagblokken kregen opnieuw hun vorm, en de gazonranden werden strak afgestoken.'],
			['16', 'hoge-coniferenhaag-gesnoeid', 'Hoge coniferenhaag gesnoeid', 'onderhoud', 'Tuinen', 'onderhoud-coniferenhaag',
				'Een hoge coniferenhaag strak gesnoeid, zonder rommel achter te laten.',
				'Een hoge coniferenhaag werd strak gesnoeid. Een zeil op de grond vangt het snoeisel op, zodat de tuin proper blijft.']
		] as const
	).map(([n, slug, title, service, subService, photo, summary, body]) => ({
		id: `9a0f0000-0000-4000-8000-0000000000${n}`,
		slug,
		title,
		serviceId: S[service],
		subService,
		summary,
		body,
		coverMediaId: M[`${photo}-na`],
		beforeMediaId: M[`${photo}-voor`],
		afterMediaId: M[`${photo}-na`],
		isFeatured: false,
		sortOrder: Number(n)
	})),
	{
		id: '9a0f0000-0000-4000-8000-000000000013',
		slug: 'dode-boom-geveld',
		title: 'Dode boom geveld',
		serviceId: S.klusjesdienst,
		subService: 'Bomen vellen & stronken verwijderen',
		summary: 'Een dode boom, stuk voor stuk afgezaagd vanuit de kruin.',
		body: 'Een dode boom stond te dicht bij de tuin om in één keer om te zagen. Met klimuitrusting werd hij vanuit de kruin stuk voor stuk afgezaagd.',
		coverMediaId: M['klus-boom-vellen'],
		beforeMediaId: null,
		afterMediaId: null,
		isFeatured: false,
		sortOrder: 13
	}
];

export const seedProjectMedia = [
	{ id: 'a11e0000-0000-4000-8000-000000000001', projectId: seedProjects[3]!.id, mediaId: M['onderhoud-snoeien'], sortOrder: 1 }
];

export const seedFaqs = [
	{
		id: 'fa900000-0000-4000-8000-000000000001',
		question: 'Werken jullie ook voor bedrijven?',
		answer:
			'Ja. Wat begon als een bedrijf gericht op particuliere tuinen, is uitgegroeid tot een betrouwbare partner voor het onderhoud van bedrijfsterreinen, parkings en openbaar groen.',
		serviceId: null,
		sortOrder: 1
	},
	{
		id: 'fa900000-0000-4000-8000-000000000002',
		question: 'Wat valt onder de klusjesdienst?',
		answer:
			'Kleine karweien, stort en puin afvoeren, bomen vellen en stronken verwijderen, en het reinigen van verharding en dakgoten.',
		serviceId: null,
		sortOrder: 2
	},
	{
		id: 'fa900000-0000-4000-8000-000000000003',
		question: 'Welk tuinonderhoud doen jullie?',
		answer:
			'Snoeien, maaien en verticuteren, voor tuinen van particulieren en voor bedrijfsterreinen en openbare ruimtes.',
		serviceId: null,
		sortOrder: 3
	},
	{
		id: 'fa900000-0000-4000-8000-000000000004',
		question: 'Leggen jullie ook terrassen en opritten aan?',
		answer: 'Ja. Verharding hoort bij onze tuinaanleg: terrassen, opritten en tuinpaden.',
		serviceId: null,
		sortOrder: 4
	},
	{
		id: 'fa900000-0000-4000-8000-000000000005',
		question: 'Hoe vraag ik een prijs aan?',
		answer:
			'Vul het contactformulier in, mail naar grouptnl@outlook.com of bel +32 (0) 495 75 54 37. Wij nemen zo snel mogelijk contact met u op.',
		serviceId: null,
		sortOrder: 5
	}
];

export const seedStats = [
	{
		id: '57a70000-0000-4000-8000-000000000001',
		value: '100%',
		label: 'klanttevredenheid, dankzij goede voorbereiding en duidelijke communicatie.',
		sortOrder: 1
	},
	{
		id: '57a70000-0000-4000-8000-000000000002',
		value: '3',
		label: 'diensten onder één dak: aanleg, onderhoud en klusjesdienst.',
		sortOrder: 2
	},
	{
		id: '57a70000-0000-4000-8000-000000000003',
		value: 'A–Z',
		label: 'Wij voorzien alles voor uw projecten van A tot Z.',
		sortOrder: 3
	}
];

export const seedRedirects = [
	{ id: '4ed10000-0000-4000-8000-000000000001', fromPath: '/services-4', toPath: '/diensten', status: 301, note: 'Oude Wix-pagina' },
	{ id: '4ed10000-0000-4000-8000-000000000002', fromPath: '/projects-8', toPath: '/projecten', status: 301, note: 'Oude Wix-pagina' }
];
