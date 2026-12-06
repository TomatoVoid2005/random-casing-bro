export const ASSET_IDS = {
  logo: 'zeroth-logo',
  heroSphere: 'hero-glass-sphere',
  querySet: 'search-query-set',
  resultCards: 'result-card-set',
  processDiagram: 'process-diagram',
  legalMark: 'legal-mark',
} as const;

export type AssetSlotId = (typeof ASSET_IDS)[keyof typeof ASSET_IDS];

export interface MotionPreferences {
  reducedMotionOverride: 'system' | 'reduce' | 'no-preference';
  smoothScrollDuration: number;
  sphereParallaxStrength: number;
  marqueeBaseSeconds: {
    clients: number;
    queries: number;
  };
}

export interface SiteConfig {
  brand: {
    name: string;
    wordmark: string;
    studioLabel: string;
    contactEmail: string;
    bookingHref: string;
  };
  colors: {
    void: string;
    stage: string;
    graphite: string;
    ash: string;
    smoke: string;
    mist: string;
    porcelain: string;
    card: string;
    slate: string;
    ink: string;
    you: string;
    youHover: string;
    pool: string;
  };
  motion: MotionPreferences;
  nav: {
    links: Array<{ label: string; href: string }>;
    filmCta: string;
    auditCta: string;
  };
  hero: {
    srHeadline: string;
    eyebrow: string;
    lines: [string, string];
    sub: string;
    primaryCta: string;
    secondaryCta: string;
    hint: string;
    readingLabel: string;
    dictionary: {
      word: string;
      ipa: string;
      pos: string;
      senses: string[];
    };
    queries: string[];
  };
  manifesto: {
    label: string;
    srHeading: string;
    paragraph: string;
    stats: Array<{
      value: string;
      text: string;
      source: string;
    }>;
  };
  film: {
    srHeading: string;
    defaultQuery: string;
    defaultClient: string;
    tag: string;
    sourcePrefix: string;
    chips: Array<{ front: string; back: string }>;
    captions: Array<{
      from: number;
      to: number;
      eyebrow: string;
      title: string;
      sub: string;
      source?: string;
      display?: boolean;
      center?: boolean;
    }>;
  };
  services: {
    eyebrow: string;
    title: string;
    sub: string;
    tag: string;
    cards: Array<{
      id: string;
      n: string;
      tab: string;
      headline: string;
      body: string;
      mark?: string;
      capabilities: string[];
      visualLabel: string;
      dark?: boolean;
    }>;
    visuals: {
      crawl: {
        readout: string;
        total: number;
        baseReachable: number;
        vitals: string[];
        good: string;
        vitalsLabel: string;
      };
      topics: {
        centre: string;
        questions: string[];
        answeredAtStart: number[];
        readout: string;
      };
      grid: {
        readout: string;
        readoutSub: string;
        legendTop: string;
        legendRest: string;
        before: number[][];
        after: number[][];
      };
      answer: {
        question: string;
        brand: string;
        rest: string;
        citation: string;
        engines: string[];
        cited: string;
        citedIn: string;
        mark: string;
      };
      authority: {
        sources: string[];
        gauge: string;
        from: number;
        to: number;
      };
      board: {
        notes: string[];
        here: string;
        chips: string[];
        values: number[];
      };
    };
  };
  results: {
    eyebrow: string;
    title: string;
    sub: string;
    label: string;
    mark: string;
    footnote: string;
    figures: Array<{
      value: string;
      spoken: string;
      label: string;
      gloss: string;
    }>;
    cases: Array<{
      client: string;
      city: string;
      sentence: string;
      chip:
        | { kind: 'rank'; from: string; to: string; joiner: string }
        | { kind: 'text'; text: string }
        | { kind: 'trend'; text: string; spoken: string };
    }>;
  };
  process: {
    eyebrow: string;
    title: string;
    sub: string;
    deliverableLabel: string;
    srChart: string;
    dip: {
      lead: string;
      rest: string;
    };
    steps: Array<{
      n: string;
      title: string;
      when: string;
      body: string;
      deliverable: string;
    }>;
  };
  marquee: {
    eyebrow: string;
    title: string;
    tag: string;
    footnote: string;
    clientsLabel: string;
    queriesLabel: string;
    clients: Array<{ id: string; name: string; style: 'caps' | 'serif' | 'mono' | 'wide' }>;
    queries: Array<{ text: string; lang: 'en' | 'de'; chip: 'rank' | 'answer' | 'map' }>;
    chips: {
      rank: { label: string; sr: string };
      answer: { label: string; sr: string };
      map: { label: string; sr: string };
    };
    controls: {
      pause: string;
      play: string;
    };
  };
  cta: {
    eyebrow: string;
    kicker: string;
    headline: string;
    sub: string;
    primary: string;
    secondaryLead: string;
    micro: string;
    map: {
      figureLabel: string;
      hint: string;
      chipsLabel: string;
      chipCities: string[];
      keyboard: string;
      readout: {
        gridLine: string;
        illustrative: string;
        audit: string;
      };
      srDescription: string;
    };
  };
  auditForm: {
    eyebrow: string;
    title: string;
    sub: string;
    steps: [string, string];
    fields: {
      company: { label: string; placeholder: string };
      website: { label: string; placeholder: string };
      city: { label: string; placeholder: string };
      query: { label: string; placeholder: string };
      email: { label: string; placeholder: string };
      notes: { label: string; placeholder: string };
    };
    submitLabel: string;
    nextLabel: string;
    backLabel: string;
    confirmation: {
      title: string;
      body: string;
      checklist: string[];
      resetLabel: string;
    };
    disclaimer: string;
  };
  footer: {
    services: { title: string; links: Array<{ label: string; href: string }> };
    studio: { title: string; links: Array<{ label: string; href: string }> };
    office: { title: string; lines: string[] };
    notes: string[];
    legal: string;
    legalLinks: Array<{ id: 'impressum' | 'datenschutz'; label: string }>;
    replay: string;
    measured: string;
  };
  legalDialogs: {
    impressum: {
      title: string;
      eyebrow: string;
      paragraphs: string[];
    };
    datenschutz: {
      title: string;
      eyebrow: string;
      paragraphs: string[];
    };
  };
}

export const SITE_CONFIG: SiteConfig = {
  brand: {
    name: 'Zeroth',
    wordmark: 'zeroth',
    studioLabel: 'Search studio · Cologne',
    contactEmail: 'hello@zeroth.example',
    bookingHref: '#cta',
  },
  colors: {
    void: '#000000',
    stage: '#0B0B0D',
    graphite: '#1C1C1F',
    ash: '#3A3A40',
    smoke: '#8A8A91',
    mist: '#A6A6AD',
    porcelain: '#F2F2EF',
    card: '#FAFAF8',
    slate: '#5E5E66',
    ink: '#111113',
    you: '#FFE500',
    youHover: '#FFEF5C',
    pool: '#16171B',
  },
  motion: {
    reducedMotionOverride: 'system',
    smoothScrollDuration: 1.25,
    sphereParallaxStrength: 1.0,
    marqueeBaseSeconds: {
      clients: 58,
      queries: 76,
    },
  },
  nav: {
    links: [
      { label: 'Services', href: '#services' },
      { label: 'Results', href: '#results' },
      { label: 'Process', href: '#process' },
      { label: 'Contact', href: '#cta' },
    ],
    filmCta: 'Watch the film',
    auditCta: 'Book an audit',
  },
  hero: {
    srHeadline: 'Be the answer.',
    eyebrow: 'Search studio · Cologne',
    lines: ['Be the', 'answer.'],
    sub: 'SEO, local search and AI visibility for companies that want to be found first.',
    primaryCta: 'Book a search audit',
    secondaryCta: 'Watch the film',
    hint: 'Move the lens to read what your customers are asking.',
    readingLabel: 'Reading',
    dictionary: {
      word: 'zer·oth',
      ipa: '/ˈzɪə.rəʊθ/',
      pos: 'adj.',
      senses: [
        'Coming before the first.',
        'In search: the answer that appears above every result — written by AI, quoted from someone.',
        'Where your business should be.',
      ],
    },
    queries: [
      'heat pump installer cologne',
      'best tax advisor for freelancers',
      'emergency dentist open now',
      'crm for mid-sized companies',
      'how much does a new roof cost',
      'solar installer reviews',
      'physio for back pain',
      'erp for manufacturing',
      'wedding venue with parking',
      'same-day courier düsseldorf',
      'kitchen showroom open sunday',
      'employment lawyer near me',
      'cnc machining supplier',
      'compare payroll software',
      'who installs heat pumps in cologne?',
      'which dentist near me takes new patients?',
      'hotel near trade fair essen',
      'optician eye test today',
      'logistics partner for online shops',
      'roof repair after storm',
      'packaging supplier b2b',
      'accountant for startups berlin',
      'physiotherapy home visits',
      'electrician emergency call-out',
    ],
  },
  manifesto: {
    label: 'Why now',
    srHeading: 'Why now: search became an answer',
    paragraph:
      'Your customers still search. They just stopped scrolling. Search used to be a list: ten blue links and a fair fight for the top three. Now it’s an answer — written by Google, by Maps, by ChatGPT — and people act on it before they see a single link. Only a few names make it into that answer. Zeroth makes sure one of them is ^yours.^',
    stats: [
      {
        value: '68%',
        text: 'of Google searches in the US now end without a click.',
        source:
          'Source: SparkToro, “In 2026, less than one third of Google searches still send a click”, US desktop and mobile clickstream (Similarweb), January–April 2026.',
      },
      {
        value: '45%',
        text: 'of US consumers now use ChatGPT or other AI tools for local business recommendations — up from 6% a year earlier.',
        source:
          'Source: BrightLocal, Local Consumer Review Survey 2026, 1,002 US adults.',
      },
    ],
  },
  film: {
    srHeading: 'The climb: from result 47 to the AI answer',
    defaultQuery: 'heat pump installer cologne',
    defaultClient: 'Halden Heat & Solar',
    tag: 'Illustrative',
    sourcePrefix: 'Source:',
    chips: [
      { front: '4.8 s load time', back: '1.2 s load time' },
      { front: 'No structured data', back: 'LocalBusiness schema' },
      { front: '12 reviews', back: '160 reviews' },
    ],
    captions: [
      {
        from: 0.015,
        to: 0.1,
        eyebrow: '01 · The question',
        title: 'It starts with a question.',
        sub: 'Every day, someone near you types the exact problem you solve.',
      },
      {
        from: 0.115,
        to: 0.19,
        eyebrow: '02 · The list',
        title: 'Then comes the list.',
        sub: 'Ten results a page. Yours is on page five.',
      },
      {
        from: 0.205,
        to: 0.285,
        eyebrow: '03 · Result 47',
        title: 'Where good businesses go missing.',
        sub: 'Technically online. Practically invisible.',
      },
      {
        from: 0.3,
        to: 0.39,
        eyebrow: '04 · The fix',
        title: 'We fix what search can’t read.',
        sub: 'Speed, structure, content, reviews — rebuilt until search engines are certain about you.',
      },
      {
        from: 0.405,
        to: 0.495,
        eyebrow: '05 · The climb',
        title: 'Then you climb.',
        sub: 'Not overnight. Measurably, month after month.',
      },
      {
        from: 0.51,
        to: 0.605,
        eyebrow: '06 · Number one',
        title: 'Number one.',
        display: true,
        sub: 'The top result earns nearly twice the clicks of the second.',
        source:
          'Source: Advanced Web Ranking, Google organic CTR study, US desktop, July 2026 — #1: 20.02%, #2: 10.36%.',
      },
      {
        from: 0.62,
        to: 0.715,
        eyebrow: '07 · The floor above',
        title: 'Then an AI answer moved in above it.',
        sub: 'When Google shows an AI Overview, the top result’s click rate falls by about half.',
        source:
          'Source: Advanced Web Ranking, Google organic CTR study, US desktop, July 2026 — #1 CTR 20.02% → 9.69% with an AI Overview.',
      },
      {
        from: 0.73,
        to: 0.84,
        eyebrow: '08 · Quoted',
        title: 'Unless it quotes you.',
        sub: 'Brands cited in an AI Overview earn 120% more organic clicks per impression than brands left out.',
        source:
          'Source: Seer Interactive, “AIO Impact on Google CTR: 2026 Update”, 53 brands, 5.47M queries, Jan 2025 – Feb 2026; market not stated by the study.',
      },
      {
        from: 0.87,
        to: 1,
        eyebrow: '09 · Zeroth',
        title: 'There’s a place above number one.',
        sub: 'We call it zeroth. It’s where we take you.',
        center: true,
      },
    ],
  },
  services: {
    eyebrow: 'Services',
    title: 'Everything it takes to be the answer.',
    sub: 'Six disciplines, one senior team and a single question: are the right customers finding you?',
    tag: 'Illustrative',
    cards: [
      {
        id: 'svc-1',
        n: '01',
        tab: 'Technical SEO',
        headline: 'A site that search engines read in one pass.',
        body: 'We audit crawling, rendering, speed and structured data — then fix it in your stack, not in a PDF nobody opens.',
        capabilities: [
          'Crawl and index audits',
          'Core Web Vitals',
          'Structured data',
          'Migrations without traffic loss',
        ],
        visualLabel:
          'Illustration: a crawler walks the site tree and makes three unreachable pages reachable, 14 of 17 to 17 of 17, while LCP, INP and CLS fill up to Good.',
      },
      {
        id: 'svc-2',
        n: '02',
        tab: 'Content & authority',
        headline: 'Answers worth ranking. Depth worth citing.',
        body: 'We map every question your customers ask and build the pages that answer them best — organised so search engines recognise real expertise.',
        capabilities: [
          'Topic and entity mapping',
          'Content strategy and briefs',
          'Editorial production',
          'Refresh and pruning',
        ],
        visualLabel:
          'Illustration: a topic cluster around heat pumps. Customer questions are answered one by one, from 3 of 8 to 8 of 8, until a coverage ring closes.',
      },
      {
        id: 'svc-3',
        n: '03',
        tab: 'Local SEO',
        headline: 'Own the map around you.',
        body: 'Google Business Profile, reviews, location pages and citations — tuned so you appear in the map pack the moment someone nearby needs you.',
        capabilities: [
          'Google Business Profile',
          'Review strategy',
          'Location pages',
          'Local citations',
        ],
        visualLabel:
          'Illustration: a 7 by 7 geo-grid of map-pack positions around the business. A radar sweep improves each point; the average position moves from 9.8 to 2.1.',
      },
      {
        id: 'svc-4',
        n: '04',
        tab: 'AI search · GEO / AEO',
        headline: 'Be cited when AI answers.',
        body: 'ChatGPT, Perplexity and Google’s AI Overviews and AI Mode build their answers from sources they trust. Generative and answer engine optimisation (GEO/AEO) makes your business one of those sources — and we measure how often it’s named.',
        mark: '²',
        capabilities: [
          'AI visibility tracking',
          'Entity and brand signals',
          'Answer-ready content',
          'Structured data for machines',
        ],
        visualLabel:
          'Illustration: an AI assistant answers a local question and cites the business.',
        dark: true,
      },
      {
        id: 'svc-5',
        n: '05',
        tab: 'Digital PR & links',
        headline: 'Earned links. Never bought.',
        body: 'Data stories, expert commentary and campaigns journalists actually cover — the authority that rankings and AI citations are built on.',
        capabilities: [
          'Data-led campaigns',
          'Expert commentary',
          'Link reclamation',
          'Unlinked brand mentions',
        ],
        visualLabel:
          'Illustration: six kinds of publication link to your domain one after another while an authority gauge climbs from 31 to 58.',
      },
      {
        id: 'svc-6',
        n: '06',
        tab: 'Analytics & reporting',
        headline: 'Numbers you can take to the board.',
        body: 'Clean tracking, honest dashboards and a monthly read-out in plain language: what moved, why, and what we do next.',
        capabilities: [
          'GA4 and Search Console',
          'Looker Studio dashboards',
          'Lead and revenue attribution',
          'Monthly strategy call',
        ],
        visualLabel:
          'Illustration: a twelve-month line climbs, with notes at months 3, 6 and 9: migration fixed, first press feature, map pack top three.',
      },
    ],
    visuals: {
      crawl: {
        readout: 'Reachable pages',
        total: 17,
        baseReachable: 14,
        vitals: ['LCP', 'INP', 'CLS'],
        good: 'Good',
        vitalsLabel: 'Core Web Vitals',
      },
      topics: {
        centre: 'Heat pumps',
        questions: [
          'What does it cost?',
          'How loud is it?',
          'Which subsidy applies?',
          'Heat pump or gas?',
          'How long to install?',
          'Will it work in an old house?',
          'What about maintenance?',
          'Who installs fastest?',
        ],
        answeredAtStart: [0, 2, 3],
        readout: 'Questions answered',
      },
      grid: {
        readout: '49 points',
        readoutSub: 'Avg. position',
        legendTop: 'Ranks 1–3',
        legendRest: 'Ranks 4–9',
        before: [
          [14, 12, 11, 10, 11, 13, 16],
          [12, 9, 8, 7, 8, 9, 13],
          [9, 8, 7, 6, 7, 8, 10],
          [9, 7, 6, 6, 6, 7, 9],
          [10, 8, 7, 6, 7, 8, 11],
          [13, 10, 8, 7, 8, 10, 14],
          [16, 13, 11, 10, 12, 14, 19],
        ],
        after: [
          [4, 3, 2, 2, 2, 3, 4],
          [3, 2, 1, 1, 2, 2, 3],
          [2, 1, 1, 1, 1, 2, 3],
          [2, 1, 1, 1, 1, 1, 2],
          [3, 2, 1, 1, 1, 2, 3],
          [3, 2, 2, 1, 2, 2, 3],
          [4, 3, 2, 2, 3, 3, 4],
        ],
      },
      answer: {
        question: 'Who installs heat pumps in Cologne?',
        brand: 'Halden Heat & Solar',
        rest: ' is the most recommended heat pump installer in Cologne, with 160 reviews and installation within two weeks.',
        citation: '1',
        engines: ['ChatGPT', 'Perplexity', 'AI Overviews', 'AI Mode', 'Gemini', 'Copilot'],
        cited: 'Cited',
        citedIn: 'Cited in',
        mark: '²',
      },
      authority: {
        sources: [
          'Regional daily',
          'Trade journal',
          'Industry podcast',
          'University',
          'Business weekly',
          'Local radio',
        ],
        gauge: 'Authority',
        from: 31,
        to: 58,
      },
      board: {
        notes: ['Migration fixed', 'First press feature', 'Map pack, top three'],
        here: 'You are here',
        chips: ['Leads', 'Calls', 'Revenue'],
        values: [0.14, 0.17, 0.15, 0.24, 0.29, 0.33, 0.38, 0.46, 0.52, 0.61, 0.71, 0.84],
      },
    },
  },
  results: {
    eyebrow: 'Results',
    title: 'The climb, in numbers.',
    sub: 'What twelve months of compounding work can look like for a local or mid-market business.',
    label: 'Illustrative figures · Fictional clients',
    mark: '¹',
    footnote:
      'Illustrative figures for demonstration only. Clients are fictional. No one can guarantee rankings — including us.',
    figures: [
      {
        value: '+184%',
        spoken: 'plus 184 percent',
        label: 'Organic enquiries, year one',
        gloss: 'Calls and forms, not just clicks.',
      },
      {
        value: '82%',
        spoken: '82 percent',
        label: 'Grid points in the map-pack top three',
        gloss: 'Measured on a grid, not from the office.',
      },
      {
        value: '14×',
        spoken: '14 times',
        label: 'AI-answer citations, month 12 vs. month one',
        gloss: 'Tracked across ChatGPT, Perplexity and Google.',
      },
    ],
    cases: [
      {
        client: 'Halden Heat & Solar',
        city: 'Cologne',
        sentence: 'From result 47 to the AI answer for “heat pump installer cologne”.',
        chip: { kind: 'rank', from: '#47', to: 'Answer', joiner: 'to the' },
      },
      {
        client: 'Veldhaus Dental',
        city: 'Düsseldorf',
        sentence: 'Top three in the map pack in every district they serve.',
        chip: { kind: 'text', text: 'Map pack · Top 3' },
      },
      {
        client: 'Fennick Robotics',
        city: 'Stuttgart',
        sentence:
          '61% more qualified demo requests from organic search in a year, with no extra ad spend.',
        chip: { kind: 'trend', text: 'Pipeline', spoken: 'up' },
      },
    ],
  },
  process: {
    eyebrow: 'Process',
    title: 'Four steps. No black box.',
    sub: 'We don’t promise rankings. We promise a baseline, a method and a log of everything we change.',
    deliverableLabel: 'Deliverable',
    srChart:
      'A ranking curve climbs from bottom left to top right through the four steps, dips once after Build, then ends in the Zeroth ring.',
    dip: {
      lead: 'EXPECTED DIP —',
      rest: 'we warn you before it happens.',
    },
    steps: [
      {
        n: '01',
        title: 'Audit',
        when: 'Weeks 1–2',
        body: 'Every page crawled, every competitor mapped, every opportunity sized and ranked by impact.',
        deliverable: 'Search audit and opportunity map.',
      },
      {
        n: '02',
        title: 'Plan',
        when: 'Weeks 3–4',
        body: 'A 90-day roadmap with clear owners, priorities and the metrics we agree to be judged on.',
        deliverable: 'Roadmap and KPI agreement.',
      },
      {
        n: '03',
        title: 'Build',
        when: 'Months 2–3',
        body: 'We fix, write, earn and ship — inside your CMS, alongside your team, every week.',
        deliverable: 'Weekly releases.',
      },
      {
        n: '04',
        title: 'Compound',
        when: 'Month 4 onward',
        body: 'Gains build on gains. We report monthly, re-plan quarterly and keep climbing.',
        deliverable: 'Live dashboard and quarterly review.',
      },
    ],
  },
  marquee: {
    eyebrow: 'Clients',
    title: 'Teams that stopped paying for every click.',
    tag: 'Illustrative',
    footnote: 'Client names and rankings are fictional.',
    clientsLabel: 'Selected clients',
    queriesLabel: 'Searches our clients now win',
    clients: [
      { id: 'halden', name: 'Halden Heat & Solar', style: 'caps' },
      { id: 'veldhaus', name: 'Veldhaus Dental', style: 'serif' },
      { id: 'fennick', name: 'FENNICK ROBOTICS', style: 'wide' },
      { id: 'altenbrueck', name: 'Altenbrück Logistik', style: 'mono' },
      { id: 'tessaro', name: 'tessaro kitchens', style: 'serif' },
      { id: 'nordquell', name: 'NORDQUELL HOTELS', style: 'caps' },
      { id: 'lumenhof', name: 'Lumenhof Physio', style: 'serif' },
      { id: 'kestner', name: 'Kestner & Vahl', style: 'mono' },
      { id: 'ostrander', name: 'OSTRANDER BAU', style: 'wide' },
      { id: 'orbeck', name: 'Orbeck Optik', style: 'serif' },
    ],
    queries: [
      { text: 'heat pump installer cologne', lang: 'en', chip: 'rank' },
      { text: 'steuerberater düsseldorf', lang: 'de', chip: 'rank' },
      { text: 'emergency dentist near me', lang: 'en', chip: 'answer' },
      { text: 'crm für den mittelstand', lang: 'de', chip: 'rank' },
      { text: 'cnc machining supplier', lang: 'en', chip: 'rank' },
      { text: 'physiotherapie köln', lang: 'de', chip: 'map' },
      { text: 'wedding venue rhine', lang: 'en', chip: 'rank' },
      { text: 'zahnarzt notdienst', lang: 'de', chip: 'answer' },
    ],
    chips: {
      rank: { label: '#1', sr: 'ranked first' },
      answer: { label: 'Answer', sr: 'named in the AI answer' },
      map: { label: 'Map pack', sr: 'in the map pack' },
    },
    controls: {
      pause: 'Pause the ticker',
      play: 'Play the ticker',
    },
  },
  cta: {
    eyebrow: 'Your move',
    kicker: 'There’s a place above number one.',
    headline: 'Let’s take you there.',
    sub: 'Thirty minutes, your site, your market. We’ll show you where you rank today, where AI already mentions you — and where it mentions someone else.',
    primary: 'Book your search audit',
    secondaryLead: 'or write to',
    micro: 'Free. No pitch deck. You keep the findings.',
    map: {
      figureLabel: 'Drop a pin on your city',
      hint: 'Click anywhere on the map · Drag to tilt',
      chipsLabel: 'Try',
      chipCities: ['Köln', 'Hamburg', 'München', 'Wien', 'Zürich'],
      keyboard: 'Drop a pin on the next city',
      readout: {
        gridLine: 'Map-pack grid 5 × 5 · avg. position {avg}',
        illustrative: 'Illustrative',
        audit: 'Your real audit takes 30 minutes',
      },
      srDescription:
        'An interactive dot map of Germany, Austria and Switzerland. Each pin shows an illustrative 5 by 5 grid of map-pack positions around a city.',
    },
  },
  auditForm: {
    eyebrow: '30-minute search audit',
    title: 'See where you stand today.',
    sub: 'Share your site and a search your customers make. No pitch deck — you keep the findings.',
    steps: ['01 · Market & query', '02 · Contact details'],
    fields: {
      company: { label: 'Company or studio name', placeholder: 'e.g. Halden Heat & Solar' },
      website: { label: 'Website URL', placeholder: 'https://example.com' },
      city: { label: 'Primary city or region', placeholder: 'e.g. Köln / DACH' },
      query: { label: 'Query your customers search', placeholder: 'e.g. heat pump installer cologne' },
      email: { label: 'Work email', placeholder: 'you@company.example' },
      notes: { label: 'Anything specific to check? (Optional)', placeholder: 'Site migration, local map pack, AI citations...' },
    },
    nextLabel: 'Continue',
    backLabel: 'Back',
    submitLabel: 'Request 30-minute audit',
    confirmation: {
      title: 'Audit brief prepared (demo preview).',
      body: 'This reference study runs locally without sending form data to an external server. In a live deployment, your 30-minute review would cover:',
      checklist: [
        'Live crawl & Core Web Vitals diagnostic for your domain',
        '5×5 local map-pack visibility grid around your target city',
        'AI answer & citation check across ChatGPT, Perplexity, and Google AI Overviews',
      ],
      resetLabel: 'Run another audit brief',
    },
    disclaimer: 'Reference demo only. No personal data is transmitted or stored externally.',
  },
  footer: {
    services: {
      title: 'Services',
      links: [
        { label: 'Technical SEO', href: '#svc-1' },
        { label: 'Content & authority', href: '#svc-2' },
        { label: 'Local SEO', href: '#svc-3' },
        { label: 'AI search visibility', href: '#svc-4' },
        { label: 'Digital PR & links', href: '#svc-5' },
        { label: 'Analytics & reporting', href: '#svc-6' },
      ],
    },
    studio: {
      title: 'Studio',
      links: [
        { label: 'Process', href: '#process' },
        { label: 'Results', href: '#results' },
        { label: 'Contact', href: '#cta' },
      ],
    },
    office: {
      title: 'Office',
      lines: ['Cologne', 'Working across DACH'],
    },
    notes: [
      '¹ Illustrative figures for demonstration only. Clients are fictional.',
      '² ChatGPT, Perplexity, Google AI Overviews, AI Mode, Gemini and Copilot are trademarks of their owners; Zeroth is fictional and not affiliated with any of them.',
    ],
    legal:
      '© 2026 Zeroth Studio Reference Concept. Zeroth is a fictional studio; this site is an interactive design & engineering study.',
    legalLinks: [
      { id: 'impressum', label: 'Impressum' },
      { id: 'datenschutz', label: 'Datenschutz' },
    ],
    replay: 'Replay the tour',
    measured: 'This page, measured on load — LCP {lcp} s · CLS {cls}',
  },
  legalDialogs: {
    impressum: {
      eyebrow: 'Legal notice',
      title: 'Impressum',
      paragraphs: [
        'This website is an interactive reference study recreating the Zeroth 3D search & AI visibility studio concept.',
        'Zeroth and all client names, metrics, map-pack readings, and contact placeholders (hello@zeroth.example) are fictional and shown strictly for design and engineering demonstration.',
        'No real commercial services, prices, guarantees, or client endorsements are implied.',
      ],
    },
    datenschutz: {
      eyebrow: 'Privacy notice',
      title: 'Datenschutz',
      paragraphs: [
        'This demonstration runs entirely in your browser. No cookies, third-party analytics trackers, or external form submissions are performed.',
        'Any details entered into the audit form or interactive map stay strictly in local browser memory for the duration of your session and are cleared on reload.',
        'Fonts are loaded from Google Fonts with standard browser caching; WebGL and reduced-motion preferences are read locally from your browser environment.',
      ],
    },
  },
};
