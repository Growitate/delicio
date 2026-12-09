/**
 * Dellicio Product Catalogue — SINGLE SOURCE OF TRUTH for prices, pack sizes, and copy.
 *
 * HOW TO UPDATE PRICES:
 * Edit the `mrp` numbers inside each product's `packs` array below.
 * The 10% offer price (`offerPrice`) and savings are computed automatically everywhere!
 *
 * NOTE: Current MRP figures are clearly marked placeholders for Kairali Delights to update
 * before launch. Replace placeholder images in `src/assets/` with final product photography
 * keeping the same filenames.
 */

import slightlySaltyPack from '../../images/salty.webp';
import pepperPack from '../../images/pepper.webp';
import saltyCloseup from '../assets/dellicio-cashews-salty-closeup.webp';
import pepperCloseup from '../assets/dellicio-cashews-pepper-closeup.webp';
import enjoyTea from '../assets/dellicio-enjoy-tea-time.webp';
import enjoyOnTheGo from '../assets/dellicio-enjoy-on-the-go.webp';
import enjoyGifting from '../assets/dellicio-enjoy-gifting.webp';

export const DISCOUNT_PERCENT = 10;

export const PRESET_IMAGES = [
  { key: 'preset:slightly-salty-pack', label: 'Slightly Salty Pack', src: slightlySaltyPack },
  { key: 'preset:pepper-pack', label: 'Pepper Flavoured Pack', src: pepperPack },
  { key: 'preset:salty-closeup', label: 'Golden Cashews Bowl', src: saltyCloseup },
  { key: 'preset:pepper-closeup', label: 'Pepper Cashews Bowl', src: pepperCloseup },
  { key: 'preset:enjoy-tea', label: 'Tea Time Serving', src: enjoyTea },
  { key: 'preset:enjoy-on-the-go', label: 'On the Go Jar', src: enjoyOnTheGo },
  { key: 'preset:enjoy-gifting', label: 'Gift Box Serving', src: enjoyGifting },
];

const PRESET_IMAGE_MAP = Object.fromEntries(PRESET_IMAGES.map((p) => [p.key, p.src]));

export const PRODUCT_THEMES = {
  gold: {
    label: 'Golden Cream',
    cardBg: 'bg-gradient-to-b from-[#FFF5DA] via-[#FFF9EE] to-white',
    blobColor: '#F2B632',
    blobAccent: '#FCE8CF',
    pillBg: 'bg-[#FCE8CF]',
    pillText: 'text-[#4A2A14]',
    borderAccent: 'border-[#F2B632]/40',
    badgeBg: 'bg-[#4A2A14]',
    badgeText: 'text-[#FFF9EE]',
  },
  pepper: {
    label: 'Charcoal Pepper',
    cardBg: 'bg-gradient-to-b from-[#F4EFEA] via-[#FAF7F3] to-white',
    blobColor: '#2B2B2B',
    blobAccent: '#C0392B',
    pillBg: 'bg-[#2B2B2B]',
    pillText: 'text-white',
    borderAccent: 'border-[#2B2B2B]/20',
    badgeBg: 'bg-[#C0392B]',
    badgeText: 'text-white',
  },
  amber: {
    label: 'Warm Amber',
    cardBg: 'bg-gradient-to-b from-[#FFF1DF] via-[#FFF9EE] to-white',
    blobColor: '#E8871E',
    blobAccent: '#F2B632',
    pillBg: 'bg-[#E8871E]',
    pillText: 'text-white',
    borderAccent: 'border-[#E8871E]/35',
    badgeBg: 'bg-[#B55B06]',
    badgeText: 'text-white',
  },
};

export function resolveProductImage(src) {
  if (!src || typeof src !== 'string') return slightlySaltyPack;
  if (PRESET_IMAGE_MAP[src]) return PRESET_IMAGE_MAP[src];
  return src;
}

export function isProductInStock(product) {
  if (!product) return false;
  if (product.inStock === false) return false;
  if (typeof product.stockQty === 'number' && product.stockQty <= 0) return false;
  return true;
}

export function normalizeClientProduct(raw) {
  const themeKey =
    raw.themeKey && PRODUCT_THEMES[raw.themeKey]
      ? raw.themeKey
      : raw.flavour === 'Pepper'
        ? 'pepper'
        : 'gold';

  const packs = (Array.isArray(raw.packs) && raw.packs.length > 0
    ? raw.packs
    : [{ id: `${raw.slug || raw.id}-standard`, weight: '', mrp: 480, isDefault: true }]
  ).map((pack, idx) => {
    const mrp = Math.max(1, Math.round(Number(pack.mrp) || 480));
    const offerPrice = calculateOfferPrice(mrp, DISCOUNT_PERCENT);
    return {
      ...pack,
      id: pack.id || `${raw.slug || raw.id}-pack-${idx + 1}`,
      weight: pack.weight || '',
      mrp,
      isDefault: idx === 0 ? true : Boolean(pack.isDefault),
      discountPercent: DISCOUNT_PERCENT,
      offerPrice,
      savings: mrp - offerPrice,
    };
  });

  const images = (Array.isArray(raw.images) && raw.images.length > 0
    ? raw.images
    : [{ src: 'preset:slightly-salty-pack', alt: raw.name || 'Dellicio Cashews', label: 'Front Pack' }]
  ).map((img, idx) => ({
    ...img,
    rawSrc: img.rawSrc || img.src,
    src: resolveProductImage(img.rawSrc || img.src),
    alt: img.alt || raw.name || 'Dellicio Cashews',
    label: img.label || (idx === 0 ? 'Front Pack' : `View ${idx + 1}`),
    width: img.width || 400,
    height: img.height || 560,
  }));

  const stockQty =
    typeof raw.stockQty === 'number' && !Number.isNaN(raw.stockQty)
      ? Math.max(0, raw.stockQty)
      : 25;
  const inStock = typeof raw.inStock === 'boolean' ? raw.inStock : stockQty > 0;

  return {
    ...raw,
    themeKey,
    theme: raw.theme || PRODUCT_THEMES[themeKey],
    grade: raw.grade || 'W240 Jumbo Whole',
    flavour: raw.flavour || raw.shortName || 'Classic',
    shortName: raw.shortName || raw.name || 'Dellicio',
    tagline: raw.tagline || raw.description || '',
    description: raw.description || raw.tagline || '',
    ingredients:
      Array.isArray(raw.ingredients) && raw.ingredients.length > 0
        ? raw.ingredients
        : ['Handpicked W240 Cashew Nuts'],
    allergenNote:
      raw.allergenNote ||
      'Contains tree nuts (cashew). Packed in a clean food-grade facility.',
    images,
    packs,
    inStock,
    stockQty,
  };
}

export function calculateOfferPrice(mrp, discountPercent = DISCOUNT_PERCENT) {
  return Math.round(mrp * (1 - discountPercent / 100));
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const RAW_PRODUCTS = [
  {
    id: 'dellicio-slightly-salty',
    slug: 'slightly-salty',
    name: 'Dellicio Roasted Cashews (Slightly Salty)',
    shortName: 'Slightly Salty',
    flavour: 'Slightly Salty',
    flavourTag: 'Classic Golden Crunch',
    grade: 'W240 Jumbo Whole',
    theme: {
      // Slightly Salty subtle gold & cream tint
      cardBg: 'bg-gradient-to-b from-[#FFF5DA] via-[#FFF9EE] to-white',
      blobColor: '#F2B632',
      blobAccent: '#FCE8CF',
      pillBg: 'bg-[#FCE8CF]',
      pillText: 'text-[#4A2A14]',
      borderAccent: 'border-[#F2B632]/40',
      badgeBg: 'bg-[#4A2A14]',
      badgeText: 'text-[#FFF9EE]',
    },
    tagline: 'Lightly seasoned with iodized salt to let the naturally sweet, nutty crunch shine.',
    description:
      'Handpicked jumbo W240 cashews, dry roasted with zero added oil and lightly seasoned with fine salt for a crisp, wholesome everyday crunch.',
    highlights: [
      'Handpicked whole W240 jumbo grade cashew kernels',
      'Dry roasted with zero added oil and zero artificial preservatives',
      'Balanced, mild saltiness—ideal for all ages and everyday snacking',
      'Accurately weighed & sealed fresh in resealable pouches',
    ],
    ingredients: [
      'Handpicked W240 Cashew Nuts',
      'Edible Salt (lightly seasoned)',
    ],
    allergenNote: 'Contains tree nuts (cashew). Packed in a clean food-grade facility.',
    storageTips: [
      'Store in a cool, dry place away from direct sunlight and moisture.',
      'Reseal the pouch tightly after each serving to keep the golden crunch intact.',
      'Transfer to an airtight glass or steel jar if opened for extended enjoyment.',
    ],
    // Placeholder approximate nutritional table — Kairali Delights to update with lab report values
    nutritionNote: 'Approximate values per 100g (placeholder — update with final lab-tested pack values).',
    nutrition: [
      { nutrient: 'Energy', value: '~574 kcal' },
      { nutrient: 'Protein', value: '~18 g' },
      { nutrient: 'Total Carbohydrates', value: '~30 g' },
      { nutrient: 'Dietary Fibre', value: '~3.3 g' },
      { nutrient: 'Total Fat (natural cashew fat)', value: '~46 g' },
      { nutrient: 'Added Cooking Oil', value: '0 g' },
      { nutrient: 'Artificial Preservatives', value: '0 g' },
    ],
    images: [
      {
        src: slightlySaltyPack,
        alt: 'Dellicio Slightly Salty Dry Roasted W240 Cashews stand-up pack',
        label: 'Front Pack',
        width: 400,
        height: 596,
      },
      {
        src: saltyCloseup,
        alt: 'Close-up of Dellicio Slightly Salty golden dry roasted W240 cashews in a ceramic bowl',
        label: 'Golden Crunch',
        width: 1200,
        height: 900,
      },
      {
        src: enjoyTea,
        alt: 'Dellicio dry roasted cashews served alongside evening masala tea',
        label: 'Tea Time',
        width: 1200,
        height: 900,
      },
    ],
    // PLACEHOLDER PRICE — update MRP here; 10% offer price is calculated automatically
    packs: [
      { id: 'ss-standard', weight: '', mrp: 480, isDefault: true, placeholderPrice: true },
    ],
    featuredRank: 1,
  },
  {
    id: 'dellicio-pepper-flavoured',
    slug: 'pepper-flavoured',
    name: 'Dellicio Roasted Cashews (Pepper Flavoured)',
    shortName: 'Pepper Flavoured',
    flavour: 'Pepper',
    flavourTag: 'Bold Cracked Pepper',
    grade: 'W240 Jumbo Whole',
    theme: {
      // Pepper charcoal (#2B2B2B) with chilli red (#C0392B) highlight touches
      cardBg: 'bg-gradient-to-b from-[#F4EFEA] via-[#FAF7F3] to-white',
      blobColor: '#2B2B2B',
      blobAccent: '#C0392B',
      pillBg: 'bg-[#2B2B2B]',
      pillText: 'text-white',
      borderAccent: 'border-[#2B2B2B]/20',
      badgeBg: 'bg-[#C0392B]',
      badgeText: 'text-white',
    },
    tagline: 'Warm, aromatic cracked black pepper paired with crisp, oil-free jumbo cashews.',
    description:
      'Handpicked jumbo W240 cashews, dry roasted with zero added oil and tossed in aromatic cracked black pepper with a hint of salt.',
    highlights: [
      'Handpicked whole W240 jumbo grade cashew kernels',
      'Dry roasted with zero added oil and zero artificial preservatives',
      'Coated with aromatic cracked black pepper for a crisp savoury finish',
      'Accurately weighed & sealed fresh in resealable pouches',
    ],
    ingredients: [
      'Handpicked W240 Cashew Nuts',
      'Cracked Black Pepper',
      'Edible Salt',
    ],
    allergenNote: 'Contains tree nuts (cashew). Packed in a clean food-grade facility.',
    storageTips: [
      'Store in a cool, dry place away from direct sunlight and moisture.',
      'Reseal the pouch tightly after opening to preserve pepper aroma and crunch.',
      'Best enjoyed crisp straight from the pouch or served in a dry snack bowl.',
    ],
    nutritionNote: 'Approximate values per 100g (placeholder — update with final lab-tested pack values).',
    nutrition: [
      { nutrient: 'Energy', value: '~570 kcal' },
      { nutrient: 'Protein', value: '~18 g' },
      { nutrient: 'Total Carbohydrates', value: '~31 g' },
      { nutrient: 'Dietary Fibre', value: '~3.6 g' },
      { nutrient: 'Total Fat (natural cashew fat)', value: '~45 g' },
      { nutrient: 'Added Cooking Oil', value: '0 g' },
      { nutrient: 'Artificial Preservatives', value: '0 g' },
    ],
    images: [
      {
        src: pepperPack,
        alt: 'Dellicio Pepper Flavoured Dry Roasted W240 Cashews stand-up pack',
        label: 'Front Pack',
        width: 397,
        height: 589,
      },
      {
        src: pepperCloseup,
        alt: 'Close-up of Dellicio Pepper Flavoured dry roasted W240 cashews dusted with cracked black pepper',
        label: 'Pepper Crunch',
        width: 1200,
        height: 900,
      },
      {
        src: enjoyOnTheGo,
        alt: 'Dellicio dry roasted cashews ready for workday or travel snacking',
        label: 'On the Go',
        width: 1200,
        height: 900,
      },
    ],
    // PLACEHOLDER PRICE — update MRP here; 10% offer price is calculated automatically
    packs: [
      { id: 'pf-standard', weight: '', mrp: 500, isDefault: true, placeholderPrice: true },
    ],
    featuredRank: 2,
  },
];

// Enrich each pack automatically with 10% offer price, stock defaults, and rupee savings
export const PRODUCTS = RAW_PRODUCTS.map((product, idx) =>
  normalizeClientProduct({
    ...product,
    themeKey: idx === 1 ? 'pepper' : 'gold',
    inStock: true,
    stockQty: idx === 0 ? 45 : 38,
  })
);

export const FLAVOUR_FILTERS = ['All', 'Slightly Salty', 'Pepper'];

export function getDefaultPack(product) {
  return product.packs.find((p) => p.isDefault) || product.packs[0];
}

export function getProductBySlug(slug) {
  return PRODUCTS.find((p) => p.slug === slug) || null;
}
