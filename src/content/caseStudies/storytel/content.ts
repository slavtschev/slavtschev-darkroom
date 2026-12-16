/**
 * The Storytel case study's sets: what the interactive sections draw and step
 * through. The prose of the page is in index.mdx; what is here comes in sets
 * — twelve languages, six placements, four campaigns, seven parts of a frame,
 * three questions — so each set is written once and the components only lay
 * it out. As approved in design/HANDOFF.md (December 2026).
 *
 * Every picture on this page is drawn, not photographed: placeholder creative
 * in the case's own colours, until Storytel approves real work (§8). The
 * drawings keep those colours in both themes, so they arrive here, as content,
 * and reach the CSS only as custom properties (CLAUDE.md §3.1).
 */

/** The drawings' own colours: the brand's orange, its ink, and a paper ground. */
export const palette = {
  orange: '#FF5C28',
  ink: '#14110F',
  paper: '#F6F1EA',
} as const;

/** The palette as the custom properties a drawing reads. */
export const paletteVars = {
  '--local-orange': palette.orange,
  '--local-ink': palette.ink,
  '--local-paper': palette.paper,
};

/** The placeholder campaign's word, "story", in twelve languages: the hero track and the Localise tiles. */
export const languages = [
  { code: 'EN', name: 'English', word: 'Story', lang: 'en' },
  { code: 'SV', name: 'Swedish', word: 'Berättelse', lang: 'sv' },
  { code: 'FI', name: 'Finnish', word: 'Tarina', lang: 'fi' },
  { code: 'DA', name: 'Danish', word: 'Fortælling', lang: 'da' },
  { code: 'NO', name: 'Norwegian', word: 'Fortelling', lang: 'no' },
  { code: 'IS', name: 'Icelandic', word: 'Saga', lang: 'is' },
  { code: 'NL', name: 'Dutch', word: 'Verhaal', lang: 'nl' },
  { code: 'PL', name: 'Polish', word: 'Opowieść', lang: 'pl' },
  { code: 'TR', name: 'Turkish', word: 'Hikâye', lang: 'tr' },
  { code: 'BG', name: 'Bulgarian', word: 'История', lang: 'bg' },
  { code: 'DE', name: 'German', word: 'Geschichte', lang: 'de' },
  { code: 'EL', name: 'Greek', word: 'Ιστορία', lang: 'el' },
] as const;

/**
 * The six placements of one campaign in one market, in two rows. `r` is width
 * over height. A poster's word is sized by one fit rule: smaller as it gets
 * longer, never larger than `cap`, within `room` — both in percent of the
 * poster's width. `track` is the block's shape in the hero track.
 */
export const placements = [
  { id: 'bb', name: 'OOH', ratio: '2:1', r: 2, cap: 14, room: 54, track: 1.2 },
  { id: 'd1', name: 'DOOH', ratio: '9:16', r: 0.5625, cap: 21, room: 84, track: 0.34 },
  { id: 'd2', name: 'DOOH', ratio: '9:16', r: 0.5625, cap: 21, room: 84, track: 0.34 },
  { id: 'sh', name: 'OOH', ratio: '2:3', r: 0.6667, cap: 19, room: 84, track: 0.4 },
  { id: 'so', name: 'Digital', ratio: '4:5', r: 0.8, cap: 17, room: 84, track: 0.48 },
  { id: 'tv', name: 'TVC', ratio: '16:9', r: 1.7778, cap: 12.5, room: 56, track: 1.07 },
] as const;

export type Placement = (typeof placements)[number];
export type PlacementId = Placement['id'];

/** The sheet's two rows. */
export const sheetRows: readonly (readonly PlacementId[])[] = [
  ['bb', 'd1', 'd2'],
  ['sh', 'so', 'tv'],
];

/** A word's size on a poster, in percent of its width: the fit rule of §6.3. */
export function fit(cap: number, room: number, word: string): number {
  const length = Array.from(word).length;
  return Math.round(Math.min(cap, room / (0.58 * length)) * 100) / 100;
}

/** The hero track: after the creative, 36 versions of it, one per market and format. */
export const versions = Array.from({ length: 36 }, (_, i) => {
  const language = languages[i % languages.length]!;
  const placement = placements[(i + Math.floor(i / 12)) % placements.length]!;
  return {
    code: language.code,
    format: `${placement.name} ${placement.ratio}`,
    shape: placement.track,
  };
});

/** The job's three parts, as the tabs name them. */
export const jobs = [
  { id: 'adapt', title: 'Adapt', sub: 'Formats' },
  { id: 'localise', title: 'Localise', sub: 'Markets' },
  { id: 'repeat', title: 'Repeat', sub: 'Process' },
] as const;

/** Adapt: the five formats the master goes to, in the two rows a narrow page wraps them into. */
export const adaptRows = [
  [
    { ratio: '1:1', place: 'Feed', r: 1, look: 'sq', word: 21 },
    { ratio: '4:5', place: 'Feed', r: 0.8, look: 'p45', word: 23 },
    { ratio: '9:16', place: 'Stories', r: 0.5625, look: 'v916', word: 27 },
  ],
  [
    { ratio: '16:9', place: 'Video', r: 1.7778, look: 'h169', word: 14 },
    { ratio: '1.91:1', place: 'Link ads', r: 1.9091, look: 'w191', word: 14 },
  ],
] as const;

/**
 * Repeat: four campaigns of ten steps. `improved` are the steps already made
 * better, `bottleneck` the one found in that campaign (zero-based). An
 * illustration, not data.
 */
export const ladder = [
  { name: 'Campaign 1', improved: [] as number[], bottleneck: 3 },
  { name: 'Campaign 2', improved: [3], bottleneck: 7 },
  { name: 'Campaign 3', improved: [3, 7], bottleneck: 1 },
  { name: 'Campaign 4', improved: [3, 7, 1], bottleneck: 5 },
] as const;

/**
 * The lens frame's seven parts that hide a question, in percent of the frame,
 * as drawn. The order is the buttons' order. From Dimitar's notes on designing
 * motion templates for automation.
 */
export const parts = [
  {
    id: 'title',
    name: 'Headline',
    question: 'What happens when the text gets longer?',
    x: 36,
    y: 24,
    w: 58,
    h: 27,
  },
  {
    id: 'sub',
    name: 'Subline',
    question: 'How should the template behave with different content?',
    x: 36,
    y: 54,
    w: 52,
    h: 8,
  },
  {
    id: 'cover',
    name: 'Cover',
    question: 'How should the assets be swapped?',
    x: 7,
    y: 22,
    w: 22,
    h: 58,
  },
  {
    id: 'cta',
    name: 'Button',
    question: 'Which properties should be exposed?',
    x: 36,
    y: 66,
    w: 17,
    h: 9,
  },
  {
    id: 'motion',
    name: 'Motion',
    question: 'Which parts of the animation need to be variable?',
    x: 7,
    y: 85,
    w: 73,
    h: 10,
  },
  {
    id: 'market',
    name: 'Market',
    question: 'How should the system behave across markets?',
    x: 4,
    y: 7,
    w: 15,
    h: 8,
  },
  {
    id: 'format',
    name: 'Format',
    question: 'Which operations can be automated?',
    x: 84,
    y: 85,
    w: 10,
    h: 9,
  },
] as const;

/** The system layer's eight outlines: the seven parts, and the logo, which asks nothing. */
export const layers = [
  { id: 'market', name: 'Market', field: 'market', box: [4, 7, 15, 8] },
  { id: 'logo', name: 'Brand', field: 'logo', box: [82, 7, 14, 8] },
  { id: 'cover', name: 'Image', field: 'cover', box: [7, 22, 22, 58] },
  { id: 'title', name: 'Text', field: 'title', box: [36, 24, 58, 27] },
  { id: 'sub', name: 'Text', field: 'subline', box: [36, 54, 52, 8] },
  { id: 'cta', name: 'Button', field: 'cta', box: [36, 66, 17, 9] },
  { id: 'motion', name: 'Motion', field: 'keyframes', box: [7, 87, 73, 6] },
  { id: 'format', name: 'Format', field: 'format', box: [84, 85, 10, 9] },
] as const;

/** The honest bit: three questions, and the answer each starts on. */
export const questions = [
  {
    id: 'freq',
    question: 'How often does it happen?',
    options: [
      { value: 'once', label: 'Once' },
      { value: 'often', label: 'Again and again' },
    ],
    start: 'often',
  },
  {
    id: 'same',
    question: 'Are the steps the same every time?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
    start: 'yes',
  },
  {
    id: 'creative',
    question: 'Does it need a creative decision?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
    start: 'no',
  },
] as const;

/** The four verdicts, in the order the rules are read (§6.7). */
export const verdicts = [
  {
    id: 'human',
    title: 'Keep it human.',
    line: 'The creative decision stays with a person. I automate the work around it.',
  },
  {
    id: 'once',
    title: 'Do it by hand.',
    line: 'It happens once, so a script would cost more time than it saves.',
    punch: 'I’ll probably automate it anyway.',
  },
  {
    id: 'pattern',
    title: 'Find the pattern first.',
    line: 'When the steps change every time, I do the work by hand until the pattern shows.',
  },
  {
    id: 'auto',
    title: 'Automate it.',
    line: 'Repetitive, predictable work belongs to a system: a script, a template or a plugin.',
  },
] as const;

/** Which verdict a set of answers gets: creative decisions stay human, one-offs by hand, changing steps wait for their pattern. */
export function verdictFor(answers: Record<string, string>): (typeof verdicts)[number]['id'] {
  if (answers.creative === 'yes') return 'human';
  if (answers.freq === 'once') return 'once';
  if (answers.same === 'no') return 'pattern';
  return 'auto';
}

/** The job's three panels: what each part of the job was, in Dimitar's words (§5.3). */
export const jobPanels = {
  adapt: {
    heading: 'One master, many formats.',
    text: 'I took the master and adapted it to each format and placement, most often digital video ads in five aspect ratios.',
    list: [
      ['Stays', 'The idea, the look, the message'],
      ['Changes', 'Layout, safe zones, text size, file specs'],
      ['Also', 'DOOH, TVCs and other formats'],
    ],
    figure:
      'One master creative from the creative team, adapted to five formats: 1:1, 4:5, 9:16, 16:9 and 1.91:1.',
    note: 'Placeholder creative, drawn for this page. The real creative is directed by Storytel’s creative team.',
  },
  localise: {
    heading: 'One message, many markets.',
    text: 'The same creative in each market’s language. A campaign went to 10+ markets, sometimes 20+. Text gets longer or shorter, characters change, and the layout still has to hold.',
    list: [
      ['Stays', 'The layout and the look'],
      ['Changes', 'The words, their length, the characters'],
      ['Prep', 'Assets organised and prepared for localisation'],
    ],
    figure: 'The same master creative in 12 languages, with the layout unchanged.',
    note: 'Placeholder creative, drawn for this page. The real creative is directed by Storytel’s creative team.',
  },
  repeat: {
    heading: 'Each campaign, a better process.',
    text: 'After each campaign I reviewed how it went, found the bottlenecks and the chances to improve, and took what I learned into the next one. Every campaign gave me a new insight and a new idea of what to automate.',
    list: [
      ['Review', 'How the campaign went, step by step'],
      ['Spot', 'Bottlenecks and chances to improve'],
      ['Apply', 'The learnings, in the next campaign'],
    ],
    figure:
      'Four campaigns in a row, each a set of ten steps. In each campaign one step is a bottleneck. The next campaign has it improved, so more steps are improved every time.',
    key: ['A step', 'A bottleneck I found', 'A step I improved'],
    lead: 'The ideas grew into an extension.',
    leadText:
      'At first much of the work was manual. Over time I started automating the tasks that kept coming back, with scripts and plugins. Together they became a custom After Effects extension, built to solve problems in my own daily work. Nobody asked me to build it.',
    note: 'An illustration, not data. The real process stays with Storytel.',
  },
} as const;
