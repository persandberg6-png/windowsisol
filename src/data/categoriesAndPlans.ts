import { CategoryMeta, DiagnosticOption, PhaseInfo, ResourceLink } from '../types/windowGuide';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'diagnostics',
    number: '01',
    title: { en: 'Find the Draft First', sv: 'Hitta draget först' },
    subtitle: {
      en: '7 zero-guesswork diagnostic tests to locate exact leak paths before spending money.',
      sv: '7 enkla tester för att hitta exakta luftläckor innan du köper material.',
    },
    coreRule: {
      en: 'Test on a cold, windy evening and mark every leak with painter’s tape.',
      sv: 'Testa en kall, blåsig kväll och markera varje läcka med maskeringstejp.',
    },
  },
  {
    id: 'sealing',
    number: '02',
    title: { en: 'Seal Gaps & Joints', sv: 'Täta springor och fogar' },
    subtitle: {
      en: '12 weatherstripping, caulking, and foam methods—the highest comfort gain per krona.',
      sv: '12 metoder med tätningslist, fogmassa och skum – störst komfortvinst per krona.',
    },
    coreRule: {
      en: 'Clean surfaces with rubbing alcohol or soapy water first, or strips peel off within weeks.',
      sv: 'Rengör alla ytor med sprit eller såpvatten först, annars lossnar listerna inom några veckor.',
    },
  },
  {
    id: 'glazing',
    number: '03',
    title: { en: 'Glass Upgrades: Film & Extra Panes', sv: 'Glasuppgradering: Folie och extra glas' },
    subtitle: {
      en: '10 ways to trap a still layer of insulating air or reflect radiant heat back indoors.',
      sv: '10 sätt att fånga ett orörligt luftlager eller reflektera värmestrålning tillbaka in i rummet.',
    },
    coreRule: {
      en: 'Leave a tiny weep vent at the bottom of sealed acrylic panels if the frame has no trickle vent.',
      sv: 'Lämna en liten ventilationsöppning i botten av slutna skivor om fönstret saknar spaltventil.',
    },
  },
  {
    id: 'coverings',
    number: '04',
    title: { en: 'Curtains, Blinds & Insulating Boards', sv: 'Gardiner, persienner och skivor' },
    subtitle: {
      en: '8 soft-furnishing and removable panel methods that block nighttime radiant chill.',
      sv: '8 inrednings- och skivlösningar som stoppar nattens kalla strålning.',
    },
    coreRule: {
      en: 'Cap the top with a pelmet or closed rail and run fabric to the floor to stop the convection loop.',
      sv: 'Täta överdelen med en gardinkappa och låt gardinen nå golvet för att stoppa konvektionsloopen.',
    },
  },
  {
    id: 'frames',
    number: '05',
    title: { en: 'Frame & Hardware Fixes', sv: 'Karm- och beslagsfixar' },
    subtitle: {
      en: '6 mechanical and carpentry adjustments so the sash compresses evenly against its seals.',
      sv: '6 mekaniska och snickerimässiga fixar så att bågen pressar jämnt mot tätningslisten.',
    },
    coreRule: {
      en: 'Do hardware adjustments in autumn when frames contract slightly in cold weather.',
      sv: 'Gör beslagsjusteringar på hösten när karmar krymper något i kallt väder.',
    },
  },
  {
    id: 'surroundings',
    number: '06',
    title: { en: 'Around the Window', sv: 'Runt fönstret' },
    subtitle: {
      en: '4 low-cost ways to insulate window reveals, sills, and stop radiator heat loss.',
      sv: '4 prisvärda åtgärder för nischer, fönsterbrädor och radiatorer.',
    },
    coreRule: {
      en: 'Place reflective foil between radiator and exterior wall—shiny side facing the room.',
      sv: 'Montera reflekterande folie mellan radiator och yttervägg med blanka sidan utåt.',
    },
  },
  {
    id: 'outdoor',
    number: '07',
    title: { en: 'Outdoor Measures', sv: 'Utomhusåtgärder' },
    subtitle: {
      en: '5 exterior shields, shutters, and weatherproof seals that block wind and rain outside.',
      sv: '5 utvändiga skydd, luckor och fogar som stoppar vind och vatten innan de når karmen.',
    },
    coreRule: {
      en: 'Respect ladder limits; focus on intact exterior caulk to prevent expensive water rot.',
      sv: 'Respektera steghöjder; intakta utomhusfogar förhindrar dyrbara vattenskador.',
    },
  },
  {
    id: 'habits',
    number: '08',
    title: { en: 'Seasonal & Daily Habits', sv: 'Säsongs- och beteendevanor' },
    subtitle: {
      en: '3 zero-cost daily routines that multiply the performance of every physical upgrade.',
      sv: '3 kostnadsfria vanor som förstärker effekten av varje fysisk uppgradering.',
    },
    coreRule: {
      en: 'Cross-ventilate wide open for 3 minutes instead of leaving a window cracked all evening.',
      sv: 'Tvärvädra på vid gavel i 3 minuter istället för att ha ett fönster på glänt hela kvällen.',
    },
  },
];

export const DIAGNOSTIC_OPTIONS: DiagnosticOption[] = [
  {
    id: 'all',
    label: { en: 'Show All 55 Methods', sv: 'Visa alla 55 metoder' },
    description: {
      en: 'Browse the complete DIY manual from 10-minute tape fixes to secondary glazing.',
      sv: 'Bläddra i hela guiden från snabba tejplösningar till komplett mellanglas.',
    },
    recommendedFirst: 'Start with Phase 1 airtightness before insulating glass.',
  },
  {
    id: 'drafts',
    label: { en: 'I Feel Cold Air / Whistling Drafts', sv: 'Jag känner kalldrag eller vindbrus' },
    description: {
      en: 'Air is leaking through worn gaskets, loose hinges, or frame-to-wall gaps.',
      sv: 'Luft läcker genom slitna lister, lösa gångjärn eller fogar mellan karm och vägg.',
    },
    recommendedFirst: 'Test with smoke or damp hand, adjust hinges, then apply EPDM or V-strip.',
  },
  {
    id: 'cold-glass',
    label: { en: 'Window Is Sealed, But Glass Radiates Cold', sv: 'Fönstret är tätt, men glaset strålar kyla' },
    description: {
      en: 'Single or older double panes conduct heat rapidly even with zero air leaks.',
      sv: 'Enkelglas eller äldre dubbelglas kyler rumsluften även utan luftläckage.',
    },
    recommendedFirst: 'Add shrink-film, magnetic acrylic secondary glazing, or cellular shades.',
  },
  {
    id: 'renter',
    label: { en: 'Renter-Friendly (Zero Permanent Changes)', sv: 'Hyresgästvänligt (helt avtagbart)' },
    description: {
      en: 'Reversible upgrades that leave zero marks or screw holes when moving out.',
      sv: 'Reversibla lösningar som tas bort rent utan skruvhål eller märken.',
    },
    recommendedFirst: 'Use removable rope caulk, shrink-film, bubble wrap, or tension curtains.',
  },
  {
    id: 'old-wood',
    label: { en: 'Old Wooden Windows (Rattling / Swollen)', sv: 'Äldre träfönster (skramlar / svullna)' },
    description: {
      en: 'Cracked glazing putty, paint buildup, or minor wood rot stopping tight closure.',
      sv: 'Sprucket glaskitt, färgavlagringar eller begynnande röta i träbågen.',
    },
    recommendedFirst: 'Clear weep holes, scrape & re-putty glass, install spring V-strip.',
  },
  {
    id: 'zero-cost',
    label: { en: 'Free / Zero-Budget Tonight', sv: 'Gratis åtgärder ikväll (0 kr)' },
    description: {
      en: 'Immediate warmth improvements using tools and textiles you already own.',
      sv: 'Omedelbara värmeförbättringar med verktyg och textilier du redan har hemma.',
    },
    recommendedFirst: 'Adjust sash latches, clear radiator paths, close coverings at dusk.',
  },
  {
    id: 'condensation',
    label: { en: 'Condensation & Moisture on Interior Panes', sv: 'Kondens och fukt på insidan av glaset' },
    description: {
      en: 'Warm humid indoor air hitting freezing glass surfaces and trapping water.',
      sv: 'Varm inomhusluft möter iskallt glas och skapar vattendroppar vid listen.',
    },
    recommendedFirst: 'Warm the interior pane with shrink-film/acrylic and cross-ventilate 3 min/day.',
  },
  {
    id: 'summer-heat',
    label: { en: 'Solar Glare & Summer Overheating', sv: 'Sommarvärme och bländande sol' },
    description: {
      en: 'Block solar heat gain before it heats the glass or enters the room.',
      sv: 'Stoppa solvärmen innan den värmer upp fönsterglaset.',
    },
    recommendedFirst: 'Apply reflective solar film or exterior awnings/shutters.',
  },
];

export const PHASE_PLAN: PhaseInfo[] = [
  {
    phase: 1,
    label: { en: 'Phase 1: One Weekend', sv: 'Fas 1: En helg' },
    timeframe: { en: '1 Weekend · 4–6 windows', sv: '1 helg · 4–6 fönster' },
    budgetSek: '300–900 kr',
    summary: {
      en: 'Run draft tests, adjust every hinge and latch, apply EPDM or foam tape to all operable sashes, caulk interior frame-to-wall joints, and start dusk & short-ventilation habits.',
      sv: 'Kör dragtesterna, justera varje gångjärn och lås, applicera EPDM- eller skumtejp på alla öppningsbara bågar, täta fogar mellan karm och vägg inomhus och börja skymnings- och vädringsvanorna.',
    },
    why: {
      en: 'Airtightness delivers the largest comfort gain per krona; most draft complaints end right here.',
      sv: 'Lufttäthet ger den största komfortvinsten per krona; de flesta dragbesvär slutar här.',
    },
    includedIds: [
      'diag-damp-hand',
      'diag-incense',
      'diag-flashlight',
      'frame-adjust-hinges',
      'seal-epdm-tape',
      'seal-acrylic-caulk',
      'habit-dusk-close',
      'habit-short-vent',
    ],
  },
  {
    phase: 2,
    label: { en: 'Phase 2: Next Payday', sv: 'Fas 2: Nästa lönedag' },
    timeframe: { en: '1–2 afternoons · Priority rooms', sv: '1–2 eftermiddagar · Värsta rummen' },
    budgetSek: '1 000–2 500 kr',
    summary: {
      en: 'Add shrink-film or magnetic acrylic secondary glazing to your two worst windows, mount reflective radiator foil, replace hardened rubber gaskets, refresh exterior caulk, and fit a curtain pelmet.',
      sv: 'Lägg till krympfolie eller magnetiskt mellanglas på de två sämsta fönstren, montera radiatorfolie, byt härdade tätningslister, fräscha upp utomhusfogar och lägg till en gardinkappa över gardinerna.',
    },
    why: {
      en: 'Adds your first true thermal insulating air layer and closes whatever tape and caulk missed.',
      sv: 'Lägger till det första riktiga isolerskiktet och stänger det som tejp och fogmassa missade.',
    },
    includedIds: [
      'glaze-shrink-film',
      'glaze-magnetic-acrylic',
      'surr-radiator-foil',
      'seal-replace-gaskets',
      'out-exterior-caulk',
      'cov-curtain-pelmet',
    ],
  },
  {
    phase: 3,
    label: { en: 'Phase 3: This Season', sv: 'Fas 3: Denna säsong' },
    timeframe: { en: 'Full weekend projects', sv: 'Större helgprojekt' },
    budgetSek: '2 000–8 000 kr+',
    summary: {
      en: 'Build aluminum U-channel or wooden secondary glazing frames, hang thermal curtains or cellular blinds, insulate sills & reveals with XPS, repair wood rot and repaint, and add storm shutters or a 3rd pane.',
      sv: 'Bygg mellanglasram i aluminium eller trä, häng termogardiner eller vaxkakepersienner, isolera fönsterbrädor och nischer, laga röta och måla om, lägg till stormluckor eller tredje glas på det sämsta fönstret.',
    },
    why: {
      en: 'Larger projects requiring carpentry, curing time, and measuring—do these after the cheap wins are banked.',
      sv: 'Större projekt med verktyg, torktider och snickeri; gör dem när de billiga vinsterna är säkrade.',
    },
    includedIds: [
      'glaze-alu-u-channel',
      'glaze-wood-storm',
      'cov-thermal-curtains',
      'cov-cellular-blinds',
      'surr-xps-reveal',
      'frame-epoxy-rot',
      'out-wooden-shutters',
      'glaze-third-pane',
    ],
  },
];

export const CURATED_RESOURCE_HUB: {
  category: string;
  links: ResourceLink[];
}[] = [
  {
    category: 'Official Weatherization & Energy Diagrams',
    links: [
      {
        title: 'U.S. DOE Energy Saver: Energy Efficient Window Coverings & Attachments',
        source: 'energy.gov',
        kind: 'diagram',
        url: 'https://www.energy.gov/energysaver/energy-efficient-window-coverings',
        durationOrFormat: 'Illustrated Guide + R-Value Charts',
        description: 'Official building-science diagrams comparing storm windows, cellular shades, drapes, and exterior shutters.',
      },
      {
        title: 'U.S. DOE: Weatherstripping & Air Sealing Windows',
        source: 'energy.gov',
        kind: 'diagram',
        url: 'https://www.energy.gov/energysaver/weatherstripping',
        durationOrFormat: 'Cross-Section Chart & Material Selector',
        description: 'Detailed guide showing exactly where V-strip, felt, EPDM rubber, and door sweeps mount on double-hung and casement sashes.',
      },
      {
        title: 'U.S. DOE: Caulking Air Leaks Around Window Trim & Frames',
        source: 'energy.gov',
        kind: 'guide',
        url: 'https://www.energy.gov/energysaver/caulking',
        durationOrFormat: 'Step-by-Step Spec',
        description: 'Comparison of acrylic latex, silicone, and foam backer rod sizing for gaps wider than 6–10 mm.',
      },
      {
        title: 'Energimyndigheten (Swedish Energy Agency): Fönster & Energibesparing',
        source: 'energimyndigheten.se',
        kind: 'guide',
        url: 'https://www.energimyndigheten.se/energieffektivisering/jag-vill-energieffektivisera-hemma/fonster-och-dorrar/',
        durationOrFormat: 'Swedish National Guide',
        description: 'Official Swedish advice on U-values, weatherstripping maintenance, and adding a 3rd inner glass pane.',
      },
    ],
  },
  {
    category: 'Step-by-Step DIY Video Tutorials',
    links: [
      {
        title: 'This Old House: How to Weatherstrip Old Drafty Windows (V-Strip & Rope Caulk)',
        source: 'YouTube · This Old House',
        kind: 'video',
        url: 'https://www.youtube.com/results?search_query=This+Old+House+how+to+weatherstrip+windows',
        durationOrFormat: 'Video Tutorial Series (6–10 min)',
        description: 'Clear close-up demonstrations of brass/plastic V-strip placement, sash lock adjustment, and removable rope caulk.',
      },
      {
        title: '3M / Frost King: Window Shrink-Film Insulation Kit Installation',
        source: 'YouTube · DIY Tutorials',
        kind: 'video',
        url: 'https://www.youtube.com/results?search_query=how+to+install+window+insulation+shrink+film+kit',
        durationOrFormat: 'Video Tutorial (5 min)',
        description: 'Shows double-sided tape placement around trim, pressing film wrinkle-free, and shrinking taut with a hair dryer.',
      },
      {
        title: 'DIY Magnetic Acrylic Interior Storm Window (Indow-Style Build)',
        source: 'YouTube · DIY Secondary Glazing',
        kind: 'video',
        url: 'https://www.youtube.com/results?search_query=DIY+magnetic+acrylic+interior+storm+window',
        durationOrFormat: 'Video Build Guide (10–15 min)',
        description: 'Measuring, cutting polycarbonate/acrylic sheets, adhering magnetic tape strips, and sealing the bottom weep notch.',
      },
      {
        title: 'Adjusting Tilt-and-Turn & Casement Window Hinges (Allen Key Compression)',
        source: 'YouTube · Window Hardware',
        kind: 'video',
        url: 'https://www.youtube.com/results?search_query=how+to+adjust+window+hinges+and+cams+for+drafts',
        durationOrFormat: 'Video Tutorial (4 min)',
        description: 'Explains eccentric locking cams (summer vs. winter pressure mode) and vertical/lateral hinge screw adjustments.',
      },
      {
        title: 'Byggmax: Täta och kitta gamla träfönster steg för steg',
        source: 'Byggmax DIY (Swedish)',
        kind: 'video',
        url: 'https://www.youtube.com/results?search_query=Byggmax+t%C3%A4ta+och+kitta+f%C3%B6nster',
        durationOrFormat: 'Swedish DIY Video Guides',
        description: 'Scandinavian carpenter guides on scraping old putty, applying linseed putty, and replacing silicone/EPDM seals.',
      },
    ],
  },
  {
    category: 'DIY Cut-Lists, Schematics & Carpentry Blueprints',
    links: [
      {
        title: 'Family Handyman: How to Seal Air Leaks Around Windows (Annotated Diagrams)',
        source: 'familyhandyman.com',
        kind: 'diagram',
        url: 'https://www.familyhandyman.com/list/how-to-seal-air-leaks-around-windows/',
        durationOrFormat: 'Illustrated Cutaway Diagrams',
        description: 'Visual cutaway illustrations showing trim removal, low-expansion spray foam cavities, and sill pan sealing.',
      },
      {
        title: 'Historic England / SPAB: Draught-Proofing Traditional Timber Windows',
        source: 'historicengland.org.uk',
        kind: 'diagram',
        url: 'https://historicengland.org.uk/advice/your-home/saving-energy/older-windows/',
        durationOrFormat: 'Technical Cross-Section PDFs',
        description: 'Architectural conservation drawings for adding secondary glazing and brush seals without damaging heritage wood frames.',
      },
      {
        title: 'Build It Solar: DIY Interior Storm Windows & Insulated Shutters Plans',
        source: 'builditsolar.com',
        kind: 'diagram',
        url: 'https://www.builditsolar.com/Projects/Conservation/conserving_energy.htm#Windows',
        durationOrFormat: 'Open-Source DIY Blueprints',
        description: 'Tested plans with R-value test data for wood storm frames, XPS window plugs, and polycarbonate inserts.',
      },
    ],
  },
];
