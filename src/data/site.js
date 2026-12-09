/**
 * Central brand, contact, copy, and storefront configuration for Dellicio.
 * Update contact numbers, email, offer details, or section copy here in one place.
 */

import saltyCloseup from '../assets/dellicio-cashews-salty-closeup.webp';
import pepperCloseup from '../assets/dellicio-cashews-pepper-closeup.webp';
import enjoyTea from '../assets/dellicio-enjoy-tea-time.webp';
import enjoyOnTheGo from '../assets/dellicio-enjoy-on-the-go.webp';
import enjoyGifting from '../assets/dellicio-enjoy-gifting.webp';
import saltyPack from '../../images/salty.webp';
import pepperPack from '../../images/pepper.webp';

export const SITE = {
  brandName: 'Dellicio',
  parentCompany: 'Kairali Delights',
  tagline: 'Dellicio, the golden crunch',
  currency: 'INR',
  currencySymbol: '₹',
  discountPercent: 10, // Applied automatically to MRP across the site
  announcement: '10% off on MRP  |  Dry roasted. Zero oil. Zero preservatives.',
  hero: {
    eyebrow: 'Premium Dry Roasted Cashews',
    subheadline:
      'We produce premium dry roasted cashews of different flavours with the brand name Dellicio.',
    chips: ['Zero Oil', 'Zero Preservatives', 'W240 Jumbo'],
  },
  contact: {
    email: 'kairalidelightscare@gmail.com',
    phone: '8075147894',
    phoneDisplay: '+91 80751 47894',
    phoneIntl: '918075147894',
    whatsappPrimary: '8075147894',
    whatsappPrimaryDisplay: '+91 80751 47894',
    whatsappPrimaryIntl: '918075147894',
    instagramHandle: 'dellicio.in',
    instagramUrl: 'https://instagram.com/dellicio.in',
    region: 'India',
  },
  navLinks: [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  legalLinks: [
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms & Conditions', to: '/terms' },
    { label: 'Disclaimer', to: '/disclaimer' },
    { label: 'Refund Policy', to: '/refund' },
  ],
  trustBadges: [
    {
      id: 'dry-roasted',
      label: 'Dry Roasted',
      short: 'Dry Roasted',
      description: 'Slow-roasted with dry heat for a clean, crisp crunch.',
      icon: 'Flame',
    },
    {
      id: 'no-oil',
      label: 'No Added Oil',
      short: 'No Added Oil',
      description: 'Zero oil used at any step—pure, light, guilt-free snacking.',
      icon: 'DropletOff',
    },
    {
      id: 'no-preservatives',
      label: 'No Preservatives',
      short: 'No Preservatives',
      description: 'Free from artificial preservatives, colours, or flavours.',
      icon: 'ShieldCheck',
    },
    {
      id: 'w240',
      label: 'Handpicked W240 Grade',
      short: 'Handpicked W240',
      description: 'Whole, plump jumbo cashew kernels selected for size and crunch.',
      icon: 'Award',
    },
  ],
  whyDellicio: {
    heading: 'Why Dellicio?',
    body: 'Dellicio stands apart with its promise of the golden crunch, dry roasted with zero added oils or artificial preservatives, using hand-picked jumbo W240 grade cashews and accurately weighed ingredients for premium quality. Every batch is packed in nitrogen-flushed pouches to preserve its natural flavour and crispness.',
    cards: [
      {
        id: 'oil-free',
        title: 'Healthy & Oil Free',
        description:
          'Dry roasted without a single drop of added oil so every handful feels crisp, light, and wholesome.',
        icon: 'Sparkles',
      },
      {
        id: 'jumbo-w240',
        title: 'Handpicked Jumbo W240',
        description:
          'Only whole, large W240 grade kernels make it into our pouches—valued for their creamy bite and consistent size.',
        icon: 'Award',
      },
      {
        id: 'accurate-weight',
        title: 'Accurately Weighed Packs',
        description:
          'Honest, precisely weighed packs with calibrated seasoning so you receive dependable quality every time.',
        icon: 'Scale',
      },
      {
        id: 'authentic-taste',
        title: 'Authentic Taste',
        description:
          'Balanced seasoning that lets the naturally sweet, nutty flavour of golden dry-roasted cashews shine through.',
        icon: 'HeartHandshake',
      },
    ],
  },
  problemSolution: {
    eyebrow: 'Built Around What Matters',
    heading: 'No more unreliable quality, confusing pricing or slow delivery.',
    items: [
      {
        id: 'reliable-quality',
        problem: 'Tired of broken, oily nuts?',
        title: 'Reliable Quality',
        description:
          'Every Dellicio pack contains handpicked whole W240 jumbo kernels—dry roasted with zero oil and sealed fresh.',
        icon: 'CheckCircle2',
      },
      {
        id: 'clear-pricing',
        problem: 'Frustrated by hidden costs?',
        title: 'Clear Pricing',
        description:
          'MRP and your flat 10% offer price are clearly displayed on every pack size, with exact cart totals before you order.',
        icon: 'Tag',
      },
      {
        id: 'fast-dispatch',
        problem: 'Waiting endlessly for snacks?',
        title: 'Fast Dispatch',
        description:
          'Direct ordering via WhatsApp connects you straight to the Kairali Delights team for quick confirmation and swift dispatch.',
        icon: 'Truck',
      },
    ],
  },
  story: {
    teaserHeading: 'Great taste and good health belong in the same handful.',
    aboutHeroHeading: 'Great taste and good health, together.',
    fullCopy:
      "Dellicio was born from the simple belief that great taste and good health should go hand in hand. In today's fast paced life, many of the snacks we reach for to beat sudden hunger or pair with evening tea are loaded with unhealthy oils and artificial preservatives. We felt one shouldn't have to worry about their health just to enjoy a delicious snack. That thought sparked the idea behind Dellicio Dry Roasted Cashew Nuts.",
    teaserCopy:
      "Dellicio was born from the simple belief that great taste and good health should go hand in hand. Tired of everyday snacks loaded with unhealthy oils and artificial preservatives, Kairali Delights created Dellicio—pure, dry roasted W240 cashews you can enjoy guilt-free.",
    teaserPoints: [
      'Crafted by Kairali Delights for everyday wholesome snacking',
      'Handpicked W240 jumbo whole cashews, never oil-fried',
      'Zero artificial preservatives—just honest ingredients',
    ],
    mission:
      'To make everyday snacking truly wholesome by crafting pure, oil free, dry roasted cashews with zero preservatives, delivering authentic taste without compromising on health.',
    vision: 'To become the most trusted name in everyday healthy snacking.',
    image: saltyCloseup,
    imageAlt: 'Handpicked jumbo W240 golden dry roasted cashews in a handcrafted ceramic bowl',
  },
  processSteps: [
    {
      step: '01',
      title: 'Handpicked W240 Jumbo Cashews',
      description:
        'We start by selecting whole, plump W240 grade cashew kernels—prized for their uniform jumbo size and naturally creamy sweetness.',
      icon: 'SearchCheck',
    },
    {
      step: '02',
      title: 'Dry Roasted (No Oil)',
      description:
        'Kernels are slowly dry roasted with controlled heat—zero oil added—bringing out their golden hue and signature crunch.',
      icon: 'Flame',
    },
    {
      step: '03',
      title: 'Flavoured with Care',
      description:
        'Each batch is tumbled with measured iodized salt or freshly cracked black pepper for clean, authentic flavour without artificial additives.',
      icon: 'Sparkles',
    },
    {
      step: '04',
      title: 'Accurately Weighed',
      description:
        'Every pack is precisely weighed to ensure consistent seasoning balance and full value in every pouch.',
      icon: 'Scale',
    },
    {
      step: '05',
      title: 'Sealed Fresh',
      description:
        'Packed promptly in resealable pouches designed to lock in aroma, crispness, and the golden crunch until your very last bite.',
      icon: 'PackageCheck',
    },
  ],
  truthfulStats: [
    {
      id: 'grade',
      prefix: 'W',
      value: 240,
      suffix: '',
      label: 'Jumbo Cashew Grade',
      detail: 'Whole handpicked kernels',
    },
    {
      id: 'oil',
      prefix: '',
      value: 0,
      suffix: '%',
      label: 'Added Oil',
      detail: 'Pure dry-roasting process',
    },
    {
      id: 'preservatives',
      prefix: '',
      value: 0,
      suffix: '',
      label: 'Artificial Preservatives',
      detail: 'Clean, honest ingredients',
    },
    {
      id: 'dry-roasted',
      prefix: '',
      value: 100,
      suffix: '%',
      label: 'Dry Roasted Crunch',
      detail: '10% off on MRP everyday',
    },
  ],
  values: [
    {
      title: 'Honest Ingredients',
      description: 'Only jumbo cashews and real seasoning—no hidden oils, fillers, or synthetic preservatives.',
      icon: 'Leaf',
    },
    {
      title: 'Consistent Precision',
      description: 'Accurately weighed ingredients and packs so every pouch tastes as great as the first.',
      icon: 'Scale',
    },
    {
      title: 'Wholesome Everyday Joy',
      description: 'Made for tea-time tables, work desks, family bowls, and thoughtful everyday sharing.',
      icon: 'Sun',
    },
  ],
  howToEnjoy: [
    {
      id: 'evening-tea',
      title: 'With Evening Tea',
      subtitle: 'Your 5 PM chai companion',
      description:
        'Trade oily namkeens for a warm cup of chai paired with a crisp handful of golden dry-roasted cashews.',
      image: enjoyTea,
      imageAlt: 'Steaming cup of evening tea beside a wooden bowl of golden dry roasted cashews',
      width: 1200,
      height: 900,
    },
    {
      id: 'on-the-go',
      title: 'On the Go',
      subtitle: 'Workdays, drives & sudden hunger',
      description:
        'Keep a resealable pouch at your desk or in your travel bag for clean, mess-free energy without greasy fingers.',
      image: enjoyOnTheGo,
      imageAlt: 'Golden dry roasted cashews in a jar next to a notebook for on-the-go snacking',
      width: 1200,
      height: 900,
    },
    {
      id: 'gift-a-box',
      title: 'Gift a Box',
      subtitle: 'Thoughtful & wholesome sharing',
      description:
        'Pick a duo of Slightly Salty and Pepper Flavoured packs—a tasteful, health-conscious treat for family visits and celebrations.',
      image: enjoyGifting,
      imageAlt: 'Artisan gift box with warm ribbon alongside a bowl of golden dry roasted cashews',
      width: 1200,
      height: 900,
    },
  ],
  instagramGallery: [
    {
      id: 'ig-1',
      image: saltyPack,
      alt: 'Dellicio Slightly Salty dry roasted cashews stand-up pack',
      caption: 'Golden crunch, zero added oil. #Dellicio',
      width: 400,
      height: 596,
    },
    {
      id: 'ig-2',
      image: enjoyTea,
      alt: 'Evening tea served with Dellicio dry roasted cashews',
      caption: 'Chai time upgraded with W240 jumbo cashews.',
      width: 1200,
      height: 900,
    },
    {
      id: 'ig-3',
      image: pepperPack,
      alt: 'Dellicio Pepper Flavoured dry roasted cashews stand-up pack',
      caption: 'Bold cracked pepper meets dry-roasted crunch.',
      width: 397,
      height: 589,
    },
    {
      id: 'ig-4',
      image: pepperCloseup,
      alt: 'Close-up of cracked pepper dry roasted jumbo cashews in a dark ceramic bowl',
      caption: 'Handpicked W240 kernels, freshly peppered.',
      width: 1200,
      height: 900,
    },
  ],
};

/**
 * Helper to create a WhatsApp deep link for Dellicio primary number (8075147894).
 */
export function buildWhatsAppLink(message, phoneIntl = SITE.contact.whatsappPrimaryIntl) {
  return `https://wa.me/${phoneIntl}?text=${encodeURIComponent(message)}`;
}
