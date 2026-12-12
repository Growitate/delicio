import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DISCOUNT_PERCENT = 5;
const DEFAULT_PACK_WEIGHT_GRAMS = 200;
const SHIPPING_THRESHOLD_GRAMS = 1000; // 1 kg
const SHIPPING_MRP_PERCENT = 5;
const MAX_ORDER_WEIGHT_GRAMS = 2000; // 2 kg maximum per single order

function parseWeightToGrams(weightInput) {
  const str = String(weightInput || '').trim();
  const match = /(\d+(?:\.\d+)?)\s*(kg|kgs|kilogram|kilograms|g|gm|gms|gram|grams)?/i.exec(str);
  if (!match) return DEFAULT_PACK_WEIGHT_GRAMS;
  const num = parseFloat(match[1]);
  if (!Number.isFinite(num) || num <= 0) return DEFAULT_PACK_WEIGHT_GRAMS;
  const unit = (match[2] || 'g').toLowerCase();
  const grams = unit.startsWith('k') ? Math.round(num * 1000) : Math.round(num);
  return grams > 0 ? grams : DEFAULT_PACK_WEIGHT_GRAMS;
}

function computeOrderSummary(cleanItems) {
  const mrpSubtotal = cleanItems.reduce((s, i) => s + i.mrp * i.quantity, 0);
  const itemsOfferSubtotal = cleanItems.reduce((s, i) => s + i.lineTotal, 0);
  const discountTotal = Math.max(0, mrpSubtotal - itemsOfferSubtotal);
  const totalWeightGrams = cleanItems.reduce(
    (s, i) => s + parseWeightToGrams(i.weight) * i.quantity,
    0
  );
  const shippingCharge =
    totalWeightGrams > SHIPPING_THRESHOLD_GRAMS
      ? Math.round((mrpSubtotal * SHIPPING_MRP_PERCENT) / 100)
      : 0;
  const total = itemsOfferSubtotal + shippingCharge;
  return {
    mrpSubtotal,
    itemsOfferSubtotal,
    discountTotal,
    totalWeightGrams,
    shippingCharge,
    total,
  };
}
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const GATEWAY_SIGNING_SECRET =
  process.env.PAYMENT_GATEWAY_SECRET ||
  process.env.RAZORPAY_KEY_SECRET ||
  'dellicio-kairali-gateway-hmac-secret-2026';

function signGatewayPayload(orderId, amountPaise) {
  return crypto
    .createHmac('sha256', GATEWAY_SIGNING_SECRET)
    .update(`${orderId}|${amountPaise}`)
    .digest('hex');
}

function sanitizeOrderItems(items) {
  return (Array.isArray(items) ? items : []).map((item) => {
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    const mrp = Math.max(0, Math.round(Number(item.mrp) || 0));
    const offerPrice = Math.max(
      0,
      Math.round(Number(item.offerPrice ?? calculateOfferPrice(mrp)) || 0)
    );
    return {
      productId: String(item.productId || ''),
      name: String(item.name || 'Dellicio Product'),
      shortName: String(item.shortName || item.name || 'Dellicio Product'),
      flavour: String(item.flavour || ''),
      weight: String(item.weight || ''),
      quantity: qty,
      mrp,
      offerPrice,
      lineTotal: offerPrice * qty,
      image: String(item.image || ''),
    };
  });
}
const GATEWAY_HMAC_FALLBACK = 'dellicio-kairali-gateway-hmac-2026';

function loadEnvConfig(rootDir) {
  const fileVars = {};
  const envPath = path.resolve(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    try {
      const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed
          .slice(eqIdx + 1)
          .trim()
          .replace(/^['"]|['"]$/g, '');
        if (key) {
          fileVars[key] = val;
        }
      }
    } catch {
      // Ignore malformed .env
    }
  }
  const pick = (key) =>
    String(fileVars[key] !== undefined ? fileVars[key] : process.env[key] || '').trim();

  return {
    razorpayKeyId: pick('RAZORPAY_KEY_ID') || pick('VITE_RAZORPAY_KEY_ID'),
    razorpayKeySecret: pick('RAZORPAY_KEY_SECRET'),
    razorpayWebhookSecret: pick('RAZORPAY_WEBHOOK_SECRET'),
    paymentMode: (pick('PAYMENT_MODE') || 'razorpay').toLowerCase(),
  };
}

function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a.trim(), 'utf8');
  const bufB = Buffer.from(b.trim(), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function formatRazorpayPaymentMethod(entity) {
  if (!entity || typeof entity !== 'object') return 'Razorpay Online';
  const method = String(entity.method || '').toLowerCase();
  if (method === 'upi') {
    return entity.vpa ? `UPI (${entity.vpa})` : 'UPI';
  }
  if (method === 'card') {
    const network = entity.card?.network || '';
    const last4 = entity.card?.last4 ? `•••• ${entity.card.last4}` : '';
    const detail = [network, last4].filter(Boolean).join(' ');
    return detail ? `Card (${detail})` : 'Card';
  }
  if (method === 'netbanking') {
    return entity.bank ? `Netbanking (${entity.bank})` : 'Netbanking';
  }
  if (method === 'wallet') {
    return entity.wallet ? `Wallet (${entity.wallet})` : 'Wallet';
  }
  return method ? `Razorpay (${method.toUpperCase()})` : 'Razorpay Online';
}

async function fetchRazorpayPaymentDetails(paymentId, keyId, keySecret) {
  if (!paymentId || !keyId || !keySecret) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        method: 'GET',
        headers: { Authorization: `Basic ${auth}` },
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function resolveAuthoritativeOrderItems(rawItems, storeProducts) {
  const list = Array.isArray(rawItems) ? rawItems : [];
  if (list.length === 0) {
    throw new Error('Your cart is empty.');
  }

  // Aggregate requested quantities per product to check stock accurately
  const requestedByProduct = new Map();
  for (const item of list) {
    const pid = String(item?.productId || '').trim();
    const qty = Math.max(1, Math.round(Number(item?.quantity) || 1));
    if (pid) {
      requestedByProduct.set(pid, (requestedByProduct.get(pid) || 0) + qty);
    }
  }

  return list.map((item) => {
    const qty = Math.max(1, Math.round(Number(item?.quantity) || 1));
    const pid = String(item?.productId || '').trim();
    const packId = String(item?.packId || '').trim();

    const matchedProduct =
      storeProducts.find((p) => p.id === pid) ||
      storeProducts.find((p) => p.slug && p.slug === item?.slug) ||
      storeProducts.find((p) => p.name === item?.name);

    if (!matchedProduct) {
      throw new Error(`Product "${item?.name || pid || 'Unknown'}" is no longer available.`);
    }

    const totalRequested = requestedByProduct.get(matchedProduct.id) || qty;
    if (
      matchedProduct.inStock === false ||
      (typeof matchedProduct.stockQty === 'number' && matchedProduct.stockQty <= 0)
    ) {
      throw new Error(`${matchedProduct.name} is currently out of stock.`);
    }
    if (
      typeof matchedProduct.stockQty === 'number' &&
      totalRequested > matchedProduct.stockQty
    ) {
      throw new Error(
        `Only ${matchedProduct.stockQty} pack${matchedProduct.stockQty === 1 ? '' : 's'} of ${matchedProduct.shortName || matchedProduct.name} available in stock.`
      );
    }

    const packs = Array.isArray(matchedProduct.packs) ? matchedProduct.packs : [];
    const matchedPack =
      (packId && packs.find((pk) => pk.id === packId)) ||
      (item?.weight && packs.find((pk) => pk.weight === item.weight)) ||
      packs.find((pk) => pk.isDefault) ||
      packs[0];

    const authoritativeMrp = Math.max(1, Math.round(Number(matchedPack?.mrp || 480)));
    const authoritativeOfferPrice = Math.max(
      1,
      calculateOfferPrice(authoritativeMrp, DISCOUNT_PERCENT)
    );

    return {
      productId: matchedProduct.id,
      packId: matchedPack?.id || '',
      name: matchedProduct.name,
      shortName: matchedProduct.shortName || matchedProduct.name,
      flavour: matchedProduct.flavour || '',
      weight: matchedPack?.weight ?? String(item?.weight || ''),
      quantity: qty,
      mrp: authoritativeMrp,
      offerPrice: authoritativeOfferPrice,
      lineTotal: authoritativeOfferPrice * qty,
      image: matchedProduct.images?.[0]?.src || String(item?.image || ''),
    };
  });
}

function prunePendingPayments(pendingMap = {}) {
  const cutoff = Date.now() - 48 * 60 * 60 * 1000; // 48 hours
  const cleaned = {};
  for (const [key, draft] of Object.entries(pendingMap || {})) {
    const ts = Date.parse(draft?.createdAt || '');
    if (!Number.isNaN(ts) && ts >= cutoff) {
      cleaned[key] = draft;
    }
  }
  return cleaned;
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_UPLOAD_BYTES * 1.4) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function normalizeOrderItems(items) {
  return (Array.isArray(items) ? items : []).map((item) => {
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    const mrp = Math.max(0, Math.round(Number(item.mrp) || 0));
    const offerPrice = Math.max(
      0,
      Math.round(Number(item.offerPrice ?? calculateOfferPrice(mrp)) || 0)
    );
    return {
      productId: String(item.productId || ''),
      name: String(item.name || 'Dellicio Product'),
      shortName: String(item.shortName || item.name || 'Dellicio Product'),
      flavour: String(item.flavour || ''),
      weight: String(item.weight || ''),
      quantity: qty,
      mrp,
      offerPrice,
      lineTotal: offerPrice * qty,
      image: String(item.image || ''),
    };
  });
}

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const EXT_TO_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

const THEME_PRESETS = {
  gold: {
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

function calculateOfferPrice(mrp, discountPercent = DISCOUNT_PERCENT) {
  return Math.round(Number(mrp || 0) * (1 - discountPercent / 100));
}

function getDefaultProducts() {
  return [
    {
      id: 'dellicio-slightly-salty',
      slug: 'slightly-salty',
      name: 'Dellicio Roasted Cashews (Slightly Salty)',
      shortName: 'Slightly Salty',
      flavour: 'Slightly Salty',
      flavourTag: 'Classic Golden Crunch',
      grade: 'W240 Jumbo Whole',
      themeKey: 'gold',
      theme: THEME_PRESETS.gold,
      tagline:
        'Lightly seasoned with iodized salt to let the naturally sweet, nutty crunch shine.',
      description:
        'Handpicked jumbo W240 cashews, dry roasted with zero added oil and lightly seasoned with fine salt for a crisp, wholesome everyday crunch.',
      highlights: [
        'Handpicked whole W240 jumbo grade cashew kernels',
        'Dry roasted with zero added oil and zero artificial preservatives',
        'Balanced, mild saltiness—ideal for all ages and everyday snacking',
        'Accurately weighed & sealed fresh in resealable pouches',
      ],
      ingredients: ['Handpicked W240 Cashew Nuts', 'Edible Salt (lightly seasoned)'],
      allergenNote: 'Contains tree nuts (cashew). Packed in a clean food-grade facility.',
      storageTips: [
        'Store in a cool, dry place away from direct sunlight and moisture.',
        'Reseal the pouch tightly after each serving to keep the golden crunch intact.',
        'Transfer to an airtight glass or steel jar if opened for extended enjoyment.',
      ],
      nutritionNote:
        'Approximate values per 100g (placeholder — update with final lab-tested pack values).',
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
          src: 'preset:slightly-salty-pack',
          alt: 'Dellicio Slightly Salty Dry Roasted W240 Cashews stand-up pack',
          label: 'Front Pack',
          width: 400,
          height: 596,
        },
        {
          src: 'preset:salty-closeup',
          alt: 'Close-up of Dellicio Slightly Salty golden dry roasted W240 cashews in a ceramic bowl',
          label: 'Golden Crunch',
          width: 1200,
          height: 900,
        },
        {
          src: 'preset:enjoy-tea',
          alt: 'Dellicio dry roasted cashews served alongside evening masala tea',
          label: 'Tea Time',
          width: 1200,
          height: 900,
        },
      ],
      packs: [
        {
          id: 'ss-standard',
          weight: '',
          mrp: 480,
          isDefault: true,
          placeholderPrice: true,
          discountPercent: DISCOUNT_PERCENT,
          offerPrice: calculateOfferPrice(480),
          savings: 480 - calculateOfferPrice(480),
        },
      ],
      inStock: true,
      stockQty: 45,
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
      themeKey: 'pepper',
      theme: THEME_PRESETS.pepper,
      tagline:
        'Warm, aromatic cracked black pepper paired with crisp, oil-free jumbo cashews.',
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
      nutritionNote:
        'Approximate values per 100g (placeholder — update with final lab-tested pack values).',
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
          src: 'preset:pepper-pack',
          alt: 'Dellicio Pepper Flavoured Dry Roasted W240 Cashews stand-up pack',
          label: 'Front Pack',
          width: 397,
          height: 589,
        },
        {
          src: 'preset:pepper-closeup',
          alt: 'Close-up of Dellicio Pepper Flavoured dry roasted W240 cashews dusted with cracked black pepper',
          label: 'Pepper Crunch',
          width: 1200,
          height: 900,
        },
        {
          src: 'preset:enjoy-on-the-go',
          alt: 'Dellicio dry roasted cashews ready for workday or travel snacking',
          label: 'On the Go',
          width: 1200,
          height: 900,
        },
      ],
      packs: [
        {
          id: 'pf-standard',
          weight: '',
          mrp: 500,
          isDefault: true,
          placeholderPrice: true,
          discountPercent: DISCOUNT_PERCENT,
          offerPrice: calculateOfferPrice(500),
          savings: 500 - calculateOfferPrice(500),
        },
      ],
      inStock: true,
      stockQty: 38,
      featuredRank: 2,
    },
  ];
}

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeProductInput(input, existing = null) {
  const name = String(input.name ?? existing?.name ?? '').trim();
  const shortName = String(input.shortName ?? existing?.shortName ?? name).trim() || name;
  const flavour = String(input.flavour ?? existing?.flavour ?? shortName).trim() || 'Classic';
  const rawSlug = slugify(input.slug || existing?.slug || shortName || name) || `product-${Date.now()}`;
  const id = String(existing?.id || input.id || `dellicio-${rawSlug}`);
  const themeKey =
    input.themeKey && THEME_PRESETS[input.themeKey]
      ? input.themeKey
      : existing?.themeKey && THEME_PRESETS[existing.themeKey]
        ? existing.themeKey
        : flavour.toLowerCase().includes('pepper')
          ? 'pepper'
          : 'gold';

  const rawPacks =
    Array.isArray(input.packs) && input.packs.length > 0
      ? input.packs
      : existing?.packs && existing.packs.length > 0
        ? existing.packs
        : [{ id: `${rawSlug}-standard`, weight: String(input.weight || ''), mrp: Number(input.mrp || 480), isDefault: true }];

  const packs = rawPacks.map((pack, idx) => {
    const mrp = Math.max(1, Math.round(Number(pack.mrp ?? input.mrp ?? 480) || 480));
    const offerPrice = calculateOfferPrice(mrp, DISCOUNT_PERCENT);
    return {
      id: String(pack.id || `${rawSlug}-pack-${idx + 1}`),
      weight: String(pack.weight ?? ''),
      mrp,
      isDefault: idx === 0 ? true : Boolean(pack.isDefault),
      discountPercent: DISCOUNT_PERCENT,
      offerPrice,
      savings: mrp - offerPrice,
    };
  });

  let images = [];
  if (Array.isArray(input.images) && input.images.length > 0) {
    images = input.images
      .filter((img) => img && typeof img.src === 'string' && img.src.trim())
      .map((img, idx) => ({
        src: img.src.trim(),
        alt: String(img.alt || `${name} photo ${idx + 1}`),
        label: String(img.label || (idx === 0 ? 'Front Pack' : `View ${idx + 1}`)),
        width: Number(img.width) || 400,
        height: Number(img.height) || 560,
      }));
  } else if (typeof input.image === 'string' && input.image.trim()) {
    images = [
      {
        src: input.image.trim(),
        alt: `${name} pack`,
        label: 'Front Pack',
        width: 400,
        height: 560,
      },
    ];
  } else if (existing?.images?.length) {
    images = existing.images;
  } else {
    images = [
      {
        src: 'preset:slightly-salty-pack',
        alt: `${name} pack`,
        label: 'Front Pack',
        width: 400,
        height: 596,
      },
    ];
  }

  const ingredients = Array.isArray(input.ingredients)
    ? input.ingredients.map((s) => String(s).trim()).filter(Boolean)
    : existing?.ingredients || ['Handpicked W240 Cashew Nuts'];

  const stockQty =
    input.stockQty !== undefined && input.stockQty !== ''
      ? Math.max(0, Math.round(Number(input.stockQty) || 0))
      : typeof existing?.stockQty === 'number'
        ? existing.stockQty
        : 25;

  const inStock =
    typeof input.inStock === 'boolean'
      ? input.inStock
      : typeof existing?.inStock === 'boolean'
        ? existing.inStock
        : stockQty > 0;

  return {
    id,
    slug: rawSlug,
    name,
    shortName,
    flavour,
    flavourTag: String(input.flavourTag ?? existing?.flavourTag ?? `${flavour} Dry Roast`).trim(),
    grade: String(input.grade ?? existing?.grade ?? 'W240 Jumbo Whole').trim(),
    themeKey,
    theme: THEME_PRESETS[themeKey],
    tagline: String(input.tagline ?? existing?.tagline ?? '').trim(),
    description: String(input.description ?? existing?.description ?? '').trim(),
    highlights:
      Array.isArray(input.highlights) && input.highlights.length > 0
        ? input.highlights.map((s) => String(s).trim()).filter(Boolean)
        : existing?.highlights || [
            'Handpicked whole W240 jumbo grade cashew kernels',
            'Dry roasted with zero added oil and zero artificial preservatives',
          ],
    ingredients: ingredients.length > 0 ? ingredients : ['Handpicked W240 Cashew Nuts'],
    allergenNote: String(
      input.allergenNote ??
        existing?.allergenNote ??
        'Contains tree nuts (cashew). Packed in a clean food-grade facility.'
    ),
    storageTips: existing?.storageTips || [
      'Store in a cool, dry place away from direct sunlight and moisture.',
      'Reseal the pouch tightly after each serving.',
    ],
    nutritionNote:
      existing?.nutritionNote ||
      'Approximate values per 100g.',
    nutrition: existing?.nutrition || [
      { nutrient: 'Added Cooking Oil', value: '0 g' },
      { nutrient: 'Artificial Preservatives', value: '0 g' },
    ],
    images,
    packs,
    inStock,
    stockQty,
    featuredRank: Number(input.featuredRank ?? existing?.featuredRank ?? 99),
    updatedAt: new Date().toISOString(),
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_UPLOAD_BYTES * 1.4) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(body);
}

export function createStoreApiMiddleware(rootDir) {
  const dataDir = path.resolve(rootDir, 'data');
  const storeFile = path.join(dataDir, 'store.json');
  const uploadsDir = path.resolve(rootDir, 'public', 'uploads');

  function ensureDirs() {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  }

  function writeStore(state) {
    ensureDirs();
    const payload = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    const tmp = `${storeFile}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmp, storeFile);
    return payload;
  }

  function readStore() {
    ensureDirs();
    if (!fs.existsSync(storeFile)) {
      return writeStore({
        products: getDefaultProducts(),
        orders: [],
        orderSequence: 1000,
        pendingPayments: {},
      });
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
      const rawProducts = Array.isArray(parsed.products)
        ? parsed.products
        : getDefaultProducts();
      const products = rawProducts.map((prod) => ({
        ...prod,
        packs: Array.isArray(prod.packs)
          ? prod.packs.map((pk) => {
              const mrp = Math.max(1, Math.round(Number(pk.mrp) || 480));
              const offerPrice = calculateOfferPrice(mrp, DISCOUNT_PERCENT);
              return {
                ...pk,
                mrp,
                discountPercent: DISCOUNT_PERCENT,
                offerPrice,
                savings: mrp - offerPrice,
              };
            })
          : prod.packs,
      }));
      const orders = Array.isArray(parsed.orders) ? parsed.orders : [];
      const orderSequence =
        typeof parsed.orderSequence === 'number' ? parsed.orderSequence : 1000;
      const pendingPayments =
        parsed.pendingPayments && typeof parsed.pendingPayments === 'object'
          ? parsed.pendingPayments
          : {};
      return {
        products,
        orders,
        orderSequence,
        pendingPayments,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    } catch {
      return writeStore({
        products: getDefaultProducts(),
        orders: [],
        orderSequence: 1000,
        pendingPayments: {},
      });
    }
  }

  function finalizePaidOrder(
    store,
    {
      gatewayOrderId,
      transactionId,
      provider,
      methodLabel,
      draft,
      fallbackCustomer,
      fallbackItems,
    }
  ) {
    // Strict idempotency: never create duplicate DEL-100X orders or double-deduct stock
    const existingOrder = store.orders.find(
      (o) =>
        (gatewayOrderId && o.payment?.gatewayOrderId === gatewayOrderId) ||
        (transactionId && o.payment?.transactionId === transactionId)
    );
    if (existingOrder) {
      if (gatewayOrderId && store.pendingPayments?.[gatewayOrderId]) {
        delete store.pendingPayments[gatewayOrderId];
        const saved = writeStore(store);
        return { order: existingOrder, saved, alreadyProcessed: true };
      }
      return { order: existingOrder, saved: store, alreadyProcessed: true };
    }

    const cleanItems = Array.isArray(draft?.items) && draft.items.length > 0
      ? draft.items
      : resolveAuthoritativeOrderItems(fallbackItems, store.products);

    const { mrpSubtotal, discountTotal, totalWeightGrams, shippingCharge, total } =
      computeOrderSummary(cleanItems);

    const customerSource = draft?.customer || fallbackCustomer || {};
    const customer = {
      name: String(customerSource.name || '').trim() || 'Online Customer',
      phone: String(customerSource.phone || '').trim(),
      address: String(customerSource.address || '').trim(),
      pincode: String(customerSource.pincode || '').trim(),
    };

    const nextSeq = (store.orderSequence || 1000) + 1;
    store.orderSequence = nextSeq;

    for (const item of cleanItems) {
      if (!item.productId) continue;
      const pIdx = store.products.findIndex((p) => p.id === item.productId);
      if (pIdx !== -1 && typeof store.products[pIdx].stockQty === 'number') {
        const nextQty = Math.max(0, store.products[pIdx].stockQty - item.quantity);
        store.products[pIdx] = {
          ...store.products[pIdx],
          stockQty: nextQty,
          inStock: nextQty > 0,
        };
      }
    }

    const paidAt = new Date().toISOString();
    const order = {
      id: `DEL-${nextSeq}`,
      createdAt: paidAt,
      status: 'Confirmed',
      source: `${provider} (${methodLabel})`,
      payment: {
        status: 'Paid',
        method: methodLabel,
        provider,
        transactionId,
        gatewayOrderId,
        paidAt,
      },
      customer,
      items: cleanItems,
      mrpSubtotal,
      discountTotal,
      shippingCharge,
      totalWeightGrams,
      total,
      notes: `Paid online via ${provider} — ${methodLabel} (Payment ID: ${transactionId})`,
    };

    store.orders.unshift(order);
    if (gatewayOrderId && store.pendingPayments) {
      delete store.pendingPayments[gatewayOrderId];
    }
    store.pendingPayments = prunePendingPayments(store.pendingPayments);
    const saved = writeStore(store);
    return { order, saved, alreadyProcessed: false };
  }

  return async function storeApiMiddleware(req, res, next) {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = reqUrl.pathname;

    // Serve uploaded images directly in both dev and preview modes
    if (pathname.startsWith('/uploads/') && (req.method === 'GET' || req.method === 'HEAD')) {
      const filename = path.basename(decodeURIComponent(pathname.slice('/uploads/'.length)));
      if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
        res.statusCode = 400;
        res.end('Invalid filename');
        return;
      }
      const filePath = path.join(uploadsDir, filename);
      if (fs.existsSync(filePath)) {
        const ext = path.extname(filename).replace(/^\./, '').toLowerCase();
        const stat = fs.statSync(filePath);
        res.statusCode = 200;
        res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
        res.setHeader('Content-Length', String(stat.size));
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        if (req.method === 'HEAD') {
          res.end();
        } else {
          fs.createReadStream(filePath).pipe(res);
        }
        return;
      }
    }

    if (!pathname.startsWith('/api/')) {
      next();
      return;
    }

    try {
      // GET /api/store
      if (pathname === '/api/store' && req.method === 'GET') {
        const store = readStore();
        sendJson(res, 200, {
          products: store.products,
          orders: store.orders,
          updatedAt: store.updatedAt,
        });
        return;
      }

      // POST /api/upload
      if (pathname === '/api/upload' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const { dataUrl, prefix = 'product' } = body || {};
        if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
          sendJson(res, 400, { success: false, error: 'Valid image data is required.' });
          return;
        }
        const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(dataUrl);
        if (!match) {
          sendJson(res, 400, { success: false, error: 'Invalid base64 image payload.' });
          return;
        }
        const mime = match[1].toLowerCase();
        const ext = MIME_TO_EXT[mime];
        if (!ext) {
          sendJson(res, 400, { success: false, error: 'Unsupported image format.' });
          return;
        }
        const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
        if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
          sendJson(res, 400, { success: false, error: 'Image must be between 1B and 10MB.' });
          return;
        }
        ensureDirs();
        const safePrefix = slugify(prefix).slice(0, 32) || 'product';
        const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 12);
        const filename = `${safePrefix}-${hash}.${ext}`;
        const fullPath = path.join(uploadsDir, filename);
        if (!fs.existsSync(fullPath)) {
          fs.writeFileSync(fullPath, buffer);
        }
        sendJson(res, 200, { success: true, url: `/uploads/${filename}` });
        return;
      }

      // POST /api/products
      if (pathname === '/api/products' && req.method === 'POST') {
        const body = await readJsonBody(req);
        if (!body?.name || !String(body.name).trim()) {
          sendJson(res, 400, { success: false, error: 'Product name is required.' });
          return;
        }
        const store = readStore();
        const normalized = normalizeProductInput(body);
        // Ensure unique slug & id
        let uniqueSlug = normalized.slug;
        let suffix = 2;
        while (store.products.some((p) => p.slug === uniqueSlug)) {
          uniqueSlug = `${normalized.slug}-${suffix++}`;
        }
        normalized.slug = uniqueSlug;
        normalized.id = store.products.some((p) => p.id === normalized.id)
          ? `dellicio-${uniqueSlug}-${Date.now().toString(36)}`
          : normalized.id;
        normalized.featuredRank = store.products.length + 1;

        store.products.push(normalized);
        const saved = writeStore(store);
        sendJson(res, 201, { success: true, product: normalized, products: saved.products });
        return;
      }

      // PUT or DELETE /api/products/:id
      if (pathname.startsWith('/api/products/')) {
        const productId = decodeURIComponent(pathname.slice('/api/products/'.length));
        const store = readStore();
        const index = store.products.findIndex((p) => p.id === productId);

        if (index === -1) {
          sendJson(res, 404, { success: false, error: 'Product not found.' });
          return;
        }

        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const existing = store.products[index];
          const updated = normalizeProductInput(body, existing);
          // Prevent slug collision with other products
          if (
            updated.slug !== existing.slug &&
            store.products.some((p, i) => i !== index && p.slug === updated.slug)
          ) {
            updated.slug = `${updated.slug}-${Date.now().toString(36).slice(-4)}`;
          }
          store.products[index] = updated;
          const saved = writeStore(store);
          sendJson(res, 200, { success: true, product: updated, products: saved.products });
          return;
        }

        if (req.method === 'DELETE') {
          store.products.splice(index, 1);
          const saved = writeStore(store);
          sendJson(res, 200, { success: true, products: saved.products });
          return;
        }
      }

      // GET /api/orders
      if (pathname === '/api/orders' && req.method === 'GET') {
        const store = readStore();
        sendJson(res, 200, { orders: store.orders });
        return;
      }

      // POST /api/orders
      if (pathname === '/api/orders' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const items = Array.isArray(body?.items) ? body.items : [];
        if (items.length === 0) {
          sendJson(res, 400, { success: false, error: 'Order must include at least one item.' });
          return;
        }
        const store = readStore();
        const cleanItems = normalizeOrderItems(items);

        const { mrpSubtotal, discountTotal, totalWeightGrams, shippingCharge, total } =
          computeOrderSummary(cleanItems);

        const isAdminManualOrder = String(body.source || '')
          .toLowerCase()
          .includes('manual');
        if (!isAdminManualOrder && totalWeightGrams > MAX_ORDER_WEIGHT_GRAMS) {
          sendJson(res, 400, {
            success: false,
            error:
              'Maximum order quantity is 2 kg per single order. Please reduce pack quantity or contact us for bulk orders.',
          });
          return;
        }

        const nextSeq = (store.orderSequence || 1000) + 1;
        store.orderSequence = nextSeq;

        const order = {
          id: `DEL-${nextSeq}`,
          createdAt: new Date().toISOString(),
          status: String(body.status || 'Pending'),
          source: String(body.source || 'WhatsApp Order'),
          payment: body.payment
            ? {
                status: String(body.payment.status || 'Pending'),
                method: String(body.payment.method || ''),
                provider: String(body.payment.provider || ''),
                transactionId: String(body.payment.transactionId || ''),
                gatewayOrderId: String(body.payment.gatewayOrderId || ''),
                paidAt: body.payment.paidAt || null,
              }
            : {
                status: 'Pay on Confirmation',
                method: 'WhatsApp / Direct',
                provider: '',
                transactionId: '',
                gatewayOrderId: '',
                paidAt: null,
              },
          customer: {
            name: String(body.customer?.name || '').trim() || 'Guest Customer',
            phone: String(body.customer?.phone || '').trim(),
            address: String(body.customer?.address || '').trim(),
            pincode: String(body.customer?.pincode || '').trim(),
          },
          items: cleanItems,
          mrpSubtotal,
          discountTotal,
          shippingCharge,
          totalWeightGrams,
          total,
          notes: String(body.notes || '').trim(),
        };

        store.orders.unshift(order);
        const saved = writeStore(store);
        sendJson(res, 201, { success: true, order, orders: saved.orders });
        return;
      }

      // GET /api/payments/config (safe public gateway status — never exposes secrets)
      if (pathname === '/api/payments/config' && req.method === 'GET') {
        const { razorpayKeyId, razorpayKeySecret, razorpayWebhookSecret, paymentMode } =
          loadEnvConfig(rootDir);
        const razorpayReady = Boolean(razorpayKeyId && razorpayKeySecret);
        sendJson(res, 200, {
          success: true,
          razorpayConfigured: razorpayReady,
          webhookConfigured: Boolean(razorpayWebhookSecret),
          keyPrefix: razorpayReady ? `${razorpayKeyId.slice(0, 12)}...` : null,
          isLiveKey: razorpayReady ? razorpayKeyId.startsWith('rzp_live_') : false,
          activeMode: razorpayReady ? 'razorpay' : paymentMode === 'razorpay' ? 'razorpay_missing_keys' : 'gateway',
        });
        return;
      }

      // POST /api/payments/create-order
      if (pathname === '/api/payments/create-order' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const rawItems = Array.isArray(body?.items) ? body.items : [];
        if (rawItems.length === 0) {
          sendJson(res, 400, { success: false, error: 'Your cart is empty.' });
          return;
        }

        const customerName = String(body?.customer?.name || '').trim();
        const customerPhone = String(body?.customer?.phone || '').trim();
        const customerPincode = String(body?.customer?.pincode || '').trim();
        const customerAddress = String(body?.customer?.address || '').trim();

        if (!customerName) {
          sendJson(res, 400, { success: false, error: 'Please enter your full name for shipping.' });
          return;
        }
        if (!/^[0-9+\-\s]{10,15}$/.test(customerPhone)) {
          sendJson(res, 400, {
            success: false,
            error: 'Please enter a valid 10-digit phone number.',
          });
          return;
        }
        if (!/^\d{6}$/.test(customerPincode)) {
          sendJson(res, 400, {
            success: false,
            error: 'Please enter a valid 6-digit delivery pincode.',
          });
          return;
        }
        if (customerAddress.length < 5) {
          sendJson(res, 400, {
            success: false,
            error: 'Please enter your complete delivery address.',
          });
          return;
        }

        const store = readStore();
        let cleanItems;
        try {
          cleanItems = resolveAuthoritativeOrderItems(rawItems, store.products);
        } catch (stockOrPriceErr) {
          sendJson(res, 400, {
            success: false,
            error: stockOrPriceErr?.message || 'Unable to validate cart items.',
          });
          return;
        }

        const { mrpSubtotal, discountTotal, totalWeightGrams, shippingCharge, total } =
          computeOrderSummary(cleanItems);

        if (totalWeightGrams > MAX_ORDER_WEIGHT_GRAMS) {
          sendJson(res, 400, {
            success: false,
            error:
              'Maximum order quantity is 2 kg per single order. Please reduce pack quantity or contact us for bulk orders.',
          });
          return;
        }

        const amountPaise = Math.max(100, total * 100);

        const customerSnapshot = {
          name: customerName,
          phone: customerPhone,
          pincode: customerPincode,
          address: customerAddress,
        };

        const { razorpayKeyId, razorpayKeySecret, paymentMode } = loadEnvConfig(rootDir);

        if (paymentMode === 'razorpay' && (!razorpayKeyId || !razorpayKeySecret)) {
          sendJson(res, 503, {
            success: false,
            error:
              'Razorpay keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to /var/www/delicio/.env.',
          });
          return;
        }

        // Live / Test Razorpay Orders API when credentials are present in .env
        if (razorpayKeyId && razorpayKeySecret) {
          const auth = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
          const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
            method: 'POST',
            headers: {
              Authorization: `Basic ${auth}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amount: amountPaise,
              currency: 'INR',
              receipt: `dellicio_${Date.now()}`,
              notes: {
                brand: 'Dellicio by Kairali Delights',
                customer_name: customerName.slice(0, 80),
                customer_phone: customerPhone.slice(0, 20),
                pincode: customerPincode,
              },
            }),
          });
          const rzpData = await rzpRes.json();
          if (!rzpRes.ok || !rzpData?.id) {
            sendJson(res, 502, {
              success: false,
              error: rzpData?.error?.description || 'Unable to initialize Razorpay order.',
            });
            return;
          }

          store.pendingPayments = prunePendingPayments(store.pendingPayments);
          store.pendingPayments[rzpData.id] = {
            gatewayOrderId: rzpData.id,
            mode: 'razorpay',
            createdAt: new Date().toISOString(),
            customer: customerSnapshot,
            items: cleanItems,
            mrpSubtotal,
            discountTotal,
            shippingCharge,
            totalWeightGrams,
            total,
            amountPaise: rzpData.amount || amountPaise,
          };
          writeStore(store);

          sendJson(res, 200, {
            success: true,
            mode: 'razorpay',
            keyId: razorpayKeyId,
            gatewayOrderId: rzpData.id,
            amount: rzpData.amount || amountPaise,
            currency: rzpData.currency || 'INR',
            total,
            mrpSubtotal,
            discountTotal,
            shippingCharge,
            totalWeightGrams,
            merchantName: 'Dellicio by Kairali Delights',
          });
          return;
        }

        // Built-in Dellicio Secure Payment Gateway session (HMAC-signed) when keys are not yet populated
        const gatewayOrderId = `ord_${crypto.randomBytes(7).toString('hex')}`;
        const signatureToken = crypto
          .createHmac('sha256', GATEWAY_HMAC_FALLBACK)
          .update(`${gatewayOrderId}|${amountPaise}|INR`)
          .digest('hex');

        store.pendingPayments = prunePendingPayments(store.pendingPayments);
        store.pendingPayments[gatewayOrderId] = {
          gatewayOrderId,
          mode: 'gateway',
          createdAt: new Date().toISOString(),
          customer: customerSnapshot,
          items: cleanItems,
          mrpSubtotal,
          discountTotal,
          shippingCharge,
          totalWeightGrams,
          total,
          amountPaise,
        };
        writeStore(store);

        sendJson(res, 200, {
          success: true,
          mode: 'gateway',
          gatewayOrderId,
          signatureToken,
          amount: amountPaise,
          currency: 'INR',
          total,
          mrpSubtotal,
          discountTotal,
          shippingCharge,
          totalWeightGrams,
          merchantName: 'Dellicio by Kairali Delights',
        });
        return;
      }

      // POST /api/payments/verify
      if (pathname === '/api/payments/verify' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const mode = String(body?.mode || 'gateway');
        const store = readStore();

        let verifiedTransactionId = '';
        let verifiedGatewayOrderId = '';
        let providerLabel = 'Razorpay';
        let methodLabel = String(body?.paymentMethod || 'UPI').trim();

        if (mode === 'razorpay') {
          const { razorpayKeyId, razorpayKeySecret } = loadEnvConfig(rootDir);
          const rzpOrderId = String(body?.razorpay_order_id || '').trim();
          const rzpPaymentId = String(body?.razorpay_payment_id || '').trim();
          const rzpSignature = String(body?.razorpay_signature || '').trim();

          if (!razorpayKeySecret || !rzpOrderId || !rzpPaymentId || !rzpSignature) {
            sendJson(res, 400, {
              success: false,
              error: 'Missing Razorpay verification parameters.',
            });
            return;
          }

          const expectedSignature = crypto
            .createHmac('sha256', razorpayKeySecret)
            .update(`${rzpOrderId}|${rzpPaymentId}`)
            .digest('hex');

          if (!timingSafeHexEqual(expectedSignature, rzpSignature)) {
            sendJson(res, 400, {
              success: false,
              error: 'Razorpay payment signature verification failed.',
            });
            return;
          }

          const rzpPaymentEntity = await fetchRazorpayPaymentDetails(
            rzpPaymentId,
            razorpayKeyId,
            razorpayKeySecret
          );
          if (rzpPaymentEntity) {
            methodLabel = formatRazorpayPaymentMethod(rzpPaymentEntity);
          } else if (!body?.paymentMethod) {
            methodLabel = 'Razorpay Online';
          }

          verifiedGatewayOrderId = rzpOrderId;
          verifiedTransactionId = rzpPaymentId;
          providerLabel = 'Razorpay';
        } else {
          const gatewayOrderId = String(body?.gatewayOrderId || '').trim();
          const signatureToken = String(body?.signatureToken || '').trim();
          const draft = store.pendingPayments?.[gatewayOrderId];
          const expectedAmountPaise = draft?.amountPaise;

          if (!gatewayOrderId || !expectedAmountPaise) {
            sendJson(res, 400, {
              success: false,
              error: 'Payment session expired or not found. Please start checkout again.',
            });
            return;
          }

          const expectedToken = crypto
            .createHmac('sha256', GATEWAY_HMAC_FALLBACK)
            .update(`${gatewayOrderId}|${expectedAmountPaise}|INR`)
            .digest('hex');

          if (!timingSafeHexEqual(expectedToken, signatureToken)) {
            sendJson(res, 400, {
              success: false,
              error: 'Invalid payment session signature.',
            });
            return;
          }

          verifiedGatewayOrderId = gatewayOrderId;
          verifiedTransactionId = `pay_${crypto.randomBytes(7).toString('hex').toUpperCase()}`;
          providerLabel = 'Secure Gateway';
        }

        const draft = store.pendingPayments?.[verifiedGatewayOrderId];
        const { order, saved } = finalizePaidOrder(store, {
          gatewayOrderId: verifiedGatewayOrderId,
          transactionId: verifiedTransactionId,
          provider: providerLabel,
          methodLabel,
          draft,
          fallbackCustomer: body?.customer,
          fallbackItems: body?.items,
        });

        sendJson(res, 201, {
          success: true,
          order,
          orders: saved.orders,
          products: saved.products,
        });
        return;
      }

      // POST /api/payments/webhook (Razorpay asynchronous event reconciliation)
      if (pathname === '/api/payments/webhook' && req.method === 'POST') {
        const { razorpayWebhookSecret } = loadEnvConfig(rootDir);
        if (!razorpayWebhookSecret) {
          sendJson(res, 503, {
            success: false,
            error: 'RAZORPAY_WEBHOOK_SECRET is not configured on the server.',
          });
          return;
        }

        const rawBuffer = await readRawBody(req);
        const receivedSig = String(req.headers['x-razorpay-signature'] || '').trim();
        const expectedSig = crypto
          .createHmac('sha256', razorpayWebhookSecret)
          .update(rawBuffer)
          .digest('hex');

        if (!receivedSig || !timingSafeHexEqual(expectedSig, receivedSig)) {
          sendJson(res, 400, { success: false, error: 'Invalid Razorpay webhook signature.' });
          return;
        }

        let eventPayload;
        try {
          eventPayload = JSON.parse(rawBuffer.toString('utf8'));
        } catch {
          sendJson(res, 400, { success: false, error: 'Invalid webhook JSON.' });
          return;
        }

        const eventName = String(eventPayload?.event || '');
        const paymentEntity = eventPayload?.payload?.payment?.entity;
        const orderEntity = eventPayload?.payload?.order?.entity;
        const rzpOrderId = String(paymentEntity?.order_id || orderEntity?.id || '').trim();
        const rzpPaymentId = String(paymentEntity?.id || '').trim();

        const store = readStore();

        if ((eventName === 'payment.captured' || eventName === 'order.paid') && rzpOrderId) {
          const draft = store.pendingPayments?.[rzpOrderId];
          // Check if already recorded or if we have the pending checkout draft
          const existing = store.orders.find(
            (o) =>
              o.payment?.gatewayOrderId === rzpOrderId ||
              (rzpPaymentId && o.payment?.transactionId === rzpPaymentId)
          );
          if (existing) {
            sendJson(res, 200, { received: true, orderId: existing.id, idempotent: true });
            return;
          }
          if (!draft) {
            sendJson(res, 200, { received: true, note: 'No matching storefront draft found.' });
            return;
          }

          const methodLabel = formatRazorpayPaymentMethod(paymentEntity);
          const { order } = finalizePaidOrder(store, {
            gatewayOrderId: rzpOrderId,
            transactionId: rzpPaymentId || `pay_wh_${Date.now()}`,
            provider: 'Razorpay',
            methodLabel,
            draft,
          });
          sendJson(res, 200, { received: true, orderId: order.id });
          return;
        }

        if (eventName === 'payment.failed' && rzpOrderId && store.pendingPayments?.[rzpOrderId]) {
          store.pendingPayments[rzpOrderId].lastFailure = {
            code: paymentEntity?.error_code || '',
            description: paymentEntity?.error_description || 'Payment failed',
            failedAt: new Date().toISOString(),
          };
          writeStore(store);
        }

        sendJson(res, 200, { received: true });
        return;
      }

      // PUT or DELETE /api/orders/:id
      if (pathname.startsWith('/api/orders/')) {
        const orderId = decodeURIComponent(pathname.slice('/api/orders/'.length));
        const store = readStore();
        const index = store.orders.findIndex((o) => o.id === orderId);
        if (index === -1) {
          sendJson(res, 404, { success: false, error: 'Order not found.' });
          return;
        }

        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const current = store.orders[index];
          const updated = {
            ...current,
            status: body.status !== undefined ? String(body.status) : current.status,
            notes: body.notes !== undefined ? String(body.notes) : current.notes,
            customer: body.customer
              ? { ...current.customer, ...body.customer }
              : current.customer,
            updatedAt: new Date().toISOString(),
          };
          store.orders[index] = updated;
          const saved = writeStore(store);
          sendJson(res, 200, { success: true, order: updated, orders: saved.orders });
          return;
        }

        if (req.method === 'DELETE') {
          store.orders.splice(index, 1);
          const saved = writeStore(store);
          sendJson(res, 200, { success: true, orders: saved.orders });
          return;
        }
      }

      sendJson(res, 404, { success: false, error: 'API endpoint not found.' });
    } catch (err) {
      console.error('Dellicio store API error:', err);
      sendJson(res, 500, { success: false, error: err?.message || 'Internal server error' });
    }
  };
}

export function dellicioStorePlugin() {
  return {
    name: 'dellicio-store-api',
    configureServer(server) {
      const middleware = createStoreApiMiddleware(server.config.root);
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      const middleware = createStoreApiMiddleware(server.config.root);
      server.middlewares.use(middleware);
    },
  };
}
