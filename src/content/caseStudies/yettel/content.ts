/**
 * The Yettel case study's lists: what the interactive sections step through,
 * and every picture with its alt text.
 *
 * The prose of the page is in index.mdx. What is here is the content that
 * comes in sets — six subjects, four steps, nine formats, two phones, four
 * kinds of TV creative — so each set is written once and the components only
 * lay it out. The facts are as approved in design/HANDOFF.md (December 2026).
 *
 * The ads' alt texts are their own Bulgarian lines, so every picture carries
 * `lang` and the page reads them in the right voice.
 */
import type { ImageMetadata } from 'astro';

import iPost from './media/trade-iphone-13-5g-post-1200x1200.webp';
import iClick from './media/trade-iphone-13-5g-click-to-website-1200x628.webp';
import iBumper from './media/trade-iphone-13-5g-bumper-640x360.webp';
import iHalf from './media/trade-iphone-13-5g-half-page-300x600.webp';
import iSky from './media/trade-iphone-13-5g-wide-skyscraper-160x600.webp';
import iRect from './media/trade-iphone-13-5g-medium-rectangle-300x250.webp';
import iLarge from './media/trade-iphone-13-5g-large-mobile-banner-320x100.webp';
import iMobile from './media/trade-iphone-13-5g-mobile-leaderboard-320x50.webp';
import iLeader from './media/trade-iphone-13-5g-leaderboard-728x90.webp';
import rPost from './media/trade-realme-gt-neo-3-5g-post-1200x1200.webp';
import rClick from './media/trade-realme-gt-neo-3-5g-click-to-website-1200x628.webp';
import rBumper from './media/trade-realme-gt-neo-3-5g-bumper-640x360.webp';
import rHalf from './media/trade-realme-gt-neo-3-5g-half-page-300x600.webp';
import rSky from './media/trade-realme-gt-neo-3-5g-wide-skyscraper-160x600.webp';
import rRect from './media/trade-realme-gt-neo-3-5g-medium-rectangle-300x250.webp';
import rLarge from './media/trade-realme-gt-neo-3-5g-large-mobile-banner-320x100.webp';
import rMobile from './media/trade-realme-gt-neo-3-5g-mobile-leaderboard-320x50.webp';
import rLeader from './media/trade-realme-gt-neo-3-5g-leaderboard-728x90.webp';
import keyVisual from './media/campaign-key-visual.webp';
import awareness from './media/campaign-awareness.webp';
import retargeting from './media/campaign-retargeting.webp';
import incentive from './media/campaign-incentive.webp';
import designSystem from './media/process-design-system.webp';
import digitalDesign from './media/process-digital-design-file.webp';
import tooHot from './media/tv-use-too-hot-to-play.webp';
import unSummery from './media/tv-use-un-summery.webp';
import seaside from './media/tv-use-seaside.webp';
import recipes from './media/tv-use-recipes.webp';
import match from './media/tv-use-match.webp';
import fridayNight from './media/tv-use-friday-night.webp';
import catchingUp from './media/tv-use-catching-up.webp';
import travelling from './media/tv-use-travelling.webp';
import priceBoth from './media/tv-price-tv-and-internet.webp';
import priceTv from './media/tv-price-tv-only.webp';
import hbo1 from './media/tv-content-hbo-max-1.webp';
import hbo2 from './media/tv-content-hbo-max-2.webp';
import hbo3 from './media/tv-content-hbo-max-3.webp';
import hbo4 from './media/tv-content-hbo-max-4.webp';
import league from './media/tv-content-champions-league.webp';
import re1200 from './media/tv-reengage-1200x1200.webp';
import re300x600 from './media/tv-reengage-300x600.webp';
import re300x250 from './media/tv-reengage-300x250.webp';
import re970 from './media/tv-reengage-970x250.webp';
import re320 from './media/tv-reengage-320x100.webp';

export type Picture = {
  src: ImageMetadata;
  alt: string;
  /** The language the alt text is in, when it is not the page's. */
  lang?: 'bg';
};

/* ---------------------------------------------------------------- hero -- */

/** The six subjects on the board, in reading order. */
export const subjects = [
  {
    name: 'Design',
    line: 'I started with simple HTML banners. Step by step I moved into motion design, email campaigns, design systems and creative concepts for performance marketing.',
  },
  {
    name: 'Advertising',
    line: 'I saw how things work behind the scenes at one of Bulgaria’s largest advertisers, and how major creative agencies operate, guts & brains DDB among them.',
  },
  {
    name: 'Digital marketing',
    line: 'I learned how digital marketing works at scale: how each channel adds to a campaign, and how a large company talks to millions of customers.',
  },
  {
    name: 'E-commerce',
    line: 'From the e-store’s first build to the growing complexity of the digital architecture behind it, I watched the business and its digital ecosystem evolve.',
  },
  {
    name: 'Design processes',
    line: 'From hand-coded HTML banners to design systems, structured workflows and strict digital brand guidelines, I experienced how design production evolves as a company grows.',
  },
  {
    name: 'A little bit of everything',
    line: 'Yettel is a large company with a wide range of services. In five and a half years I took part in, and learned from, many different projects and disciplines. This is where I built the foundations of my professional career.',
  },
] as const;

/* ------------------------------------------------------------- formats -- */

/** The nine ad formats of one template, in the order the stage plays them. */
export const formats = [
  { w: 1200, h: 1200, platform: 'Facebook', name: 'Post' },
  { w: 1200, h: 628, platform: 'Facebook', name: 'Click to website' },
  { w: 640, h: 360, platform: 'Google Display Network', name: 'Bumper' },
  { w: 300, h: 600, platform: 'Google Display Network', name: 'Half page' },
  { w: 160, h: 600, platform: 'Google Display Network', name: 'Wide skyscraper' },
  { w: 300, h: 250, platform: 'Google Display Network', name: 'Medium rectangle' },
  { w: 320, h: 100, platform: 'Google Display Network', name: 'Large mobile banner' },
  { w: 320, h: 50, platform: 'Google Display Network', name: 'Mobile leaderboard' },
  { w: 728, h: 90, platform: 'Google Display Network', name: 'Leaderboard' },
] as const;

export type Format = (typeof formats)[number];

/** What an ad of a format can hold. */
export const slots = ['Headline', 'Product', 'Name', 'Price', 'Plan', 'Button', 'Logo'] as const;
export type Slot = (typeof slots)[number];

const ALL = slots;
const NARROW: readonly Slot[] = ['Headline', 'Product', 'Name', 'Button', 'Logo'];

/** Two phone campaigns on the one template: each format's ad, and what it kept. */
export const phones = [
  {
    name: 'iPhone 13 5G',
    /** The ad's own offer, as it is printed on it. */
    offer: '60,99 лв./мес. · Тотал Макс 59,99',
    ads: [iPost, iClick, iBumper, iHalf, iSky, iRect, iLarge, iMobile, iLeader],
    /** Read from the final ads, one list per format. */
    keeps: [
      ['Headline', 'Product', 'Name', 'Price', 'Plan', 'Button'],
      ['Headline', 'Product', 'Name', 'Price', 'Plan'],
      ['Headline', 'Product', 'Name', 'Price', 'Plan'],
      ALL,
      ALL,
      ALL,
      ALL,
      NARROW,
      NARROW,
    ],
  },
  {
    name: 'Realme GT Neo 3 5G',
    offer: '-200 лв. отстъпка · Total Unlimited 59,99',
    ads: [rPost, rClick, rBumper, rHalf, rSky, rRect, rLarge, rMobile, rLeader],
    keeps: [
      ['Headline', 'Product', 'Name', 'Price', 'Plan'],
      ['Headline', 'Product', 'Name'],
      ['Headline', 'Product', 'Name'],
      ALL,
      ALL,
      ALL,
      ALL,
      NARROW,
      ALL,
    ],
  },
] as const satisfies readonly {
  name: string;
  offer: string;
  ads: readonly ImageMetadata[];
  keeps: readonly (readonly Slot[])[];
}[];

/* ----------------------------------------------------------------- job -- */

/** The four steps of the job, from one ad to the process behind it. */
export const steps = [
  {
    title: 'Asset',
    sub: 'One ad, made for one team.',
    meta: 'Facebook · 1200×1200',
    caption: 'One ad, one team: iPhone 13 5G on Facebook, 1200×1200.',
  },
  {
    title: 'Template',
    sub: 'One design that adapts to every size.',
    meta: 'Meta · Google Display Network · 9 formats',
    caption: 'One template, nine formats, drawn at true relative size.',
  },
  {
    title: 'Campaign',
    sub: 'Ads across the whole customer journey.',
    meta: 'Advent campaign · December 2022',
    caption: 'A key visual, then awareness, retargeting and an incentive.',
  },
  {
    title: 'Process',
    sub: 'The design system and workspaces behind them.',
    meta: 'Figma',
    caption: 'The team’s design system in Figma, and the workspaces I adapted around it.',
  },
] as const;

/** The one ad of the first step. */
export const asset: Picture = {
  src: iPost,
  alt: 'iPhone 13 5G ad: Новата ти суперсила',
  lang: 'bg',
};

/** The campaign's four ads, in the order of the customer journey. */
export const campaign = [
  { src: keyVisual, label: 'Key visual', alt: 'Key visual ad' },
  { src: awareness, label: 'Awareness', alt: 'Awareness ad' },
  { src: retargeting, label: 'Retargeting', alt: 'Retargeting ad' },
  { src: incentive, label: 'Incentive', alt: 'Incentive ad' },
] as const;

/** The two Figma views of the last step, and of Design production. */
export const process = [
  {
    src: designSystem,
    label: 'Design system',
    alt: 'Figma: Design system',
    figure: 'Figma: the Yettel design system, with colors, type and buttons',
  },
  {
    src: digitalDesign,
    label: 'Workspace',
    alt: 'Figma: Workspace',
    figure: 'Figma: the Yettel Digital Design file, with the Yettel Digital Creative cover',
  },
] as const;

/* ------------------------------------------------------------------ tv -- */

const tvAd = (line: string): string => `Yettel TV ad: ${line}`;

export const tv = {
  tabs: [
    {
      top: 'Meta · 8 creatives',
      title: 'Use cases',
      body: 'Creatives showing the different ways people use the product.',
    },
    {
      top: 'YouTube · 2 creatives',
      title: 'Price',
      body: 'The promotional price: 1 лв. a month for the first 6 months.',
    },
    {
      top: 'YouTube · 5 creatives',
      title: 'Content',
      body: 'Spotlights for cinema fans and followers of the latest shows.',
    },
    {
      top: 'YouTube · 5 sizes',
      title: 'Re-engagement',
      body: 'Simple text creatives for people who explored the service but haven’t bought yet.',
    },
  ],
  uses: [
    {
      src: tooHot,
      title: 'Too hot to play',
      caption: 'When it’s too hot outside to play.',
      alt: tvAd('Когато навън е твърде горещо за игра'),
    },
    {
      src: unSummery,
      title: 'Un-summery',
      caption: 'There are un-summery moments, but there’s also something to watch.',
      alt: tvAd('Има неЛЕТНИ моменти, но има и какво да гледаш'),
    },
    {
      src: seaside,
      title: 'Seaside',
      caption: 'One season of your favourite series and you’re at the seaside.',
      alt: tvAd('Един сезон от любимия сериал и си на морето'),
    },
    {
      src: recipes,
      title: 'Recipes',
      caption: 'Can’t remember the recipes? Rewind the show.',
      alt: tvAd('Не помниш рецептите? Върни си шоуто'),
    },
    {
      src: match,
      title: 'Match',
      caption: 'Watching the match? You need your friends and Yettel TV.',
      alt: tvAd('Ще гледаш ли мача?'),
    },
    {
      src: fridayNight,
      title: 'Friday night',
      caption: 'Friday night on the couch. It might not be boring after all.',
      alt: tvAd('Петък вечер от дивана. Може и да не е скучна.'),
    },
    {
      src: catchingUp,
      title: 'Catching up',
      caption: 'Shows to catch up on? With Yettel TV you can go back up to a week.',
      alt: tvAd('Имаш да наваксваш с предаванията?'),
    },
    {
      src: travelling,
      title: 'Travelling',
      caption: 'Keep up with what’s happening while you travel.',
      alt: tvAd('Бъди в крак със случващото се, докато пътуваш'),
    },
  ],
  price: {
    ads: [
      { src: priceBoth, alt: tvAd('Телевизия и интернет за 1 лв./месец за първите 6 месеца') },
      { src: priceTv, alt: tvAd('Телевизия за 1 лв./месец за първите 6 месеца') },
    ],
    note: '“TV and internet for 1 lev a month for the first 6 months.” · “TV for 1 lev a month for the first 6 months.”',
  },
  content: {
    ads: [
      { src: hbo1, alt: tvAd('Не търси филма, той те намери. Гледай HBO Max с Yettel TV') },
      { src: hbo2, alt: tvAd('Не търси филма, той те намери. Гледай HBO Max с Yettel TV') },
      { src: hbo3, alt: tvAd('Не търси филма, той те намери. Гледай HBO Max с Yettel TV') },
      { src: hbo4, alt: tvAd('Не търси филма, той те намери. Гледай HBO Max с Yettel TV') },
      { src: league, alt: tvAd('Запази вторник вечер за „Шампионска лига“. Гледай с Yettel TV') },
    ],
    note: '“Don’t look for the film, it found you. Watch HBO Max with Yettel TV.” · “Save Tuesday night for the Champions League. Watch with Yettel TV.”',
  },
  reengage: {
    /** Each at the width the design sets it, so the sizes compare as sizes. */
    ads: [
      { src: re1200, alt: 'Re-engagement ad, 1200×1200: Видя ли? Имаме телевизия.', width: 300 },
      { src: re300x600, alt: 'Re-engagement ad, 300×600', width: 150 },
      { src: re300x250, alt: 'Re-engagement ad, 300×250', width: 150 },
      { src: re970, alt: 'Re-engagement ad, 970×250', width: 485 },
      { src: re320, alt: 'Re-engagement ad, 320×100', width: 160 },
    ],
    note: '“Did you see? We have TV. In a package with internet. And without internet. For 1 lev a month for the first 6 months.”',
  },
} as const;
