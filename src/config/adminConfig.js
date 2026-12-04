/**
 * Central configuration for the Dellicio Admin Control Panel.
 * Uses a high-entropy unguessable URL path and pre-filled (autofill) login credentials.
 */

export const ADMIN_BASE_PATH = '/kairali-dellicio-ctrl-9x7m4p2v8q1z6w3r';

export const ADMIN_CREDENTIALS = {
  email: 'admin@dellicio.in',
  password: 'Dellicio@Kairali#2026!',
};

export const ADMIN_SESSION_KEY = 'dellicio_admin_auth_session_v1';

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Packed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-gold/25 text-brown border-gold/60',
  Confirmed: 'bg-amber/15 text-amber-dark border-amber/40',
  Packed: 'bg-peach text-brown border-amber/30',
  Dispatched: 'bg-sky-100 text-sky-900 border-sky-200',
  Delivered: 'bg-leaf-light text-leaf border-leaf/30',
  Cancelled: 'bg-red-50 text-chilli border-red-200',
};

/**
 * Locked Modules — intentionally visible in navigation with disabled/locked views.
 */
export const LOCKED_MODULES = [
  {
    id: 'category-management',
    label: 'Category Management',
    shortLabel: 'Category Management',
    icon: 'FolderTree',
    tagline: 'Organise product collections, nested categories, and storefront display order.',
    previewRows: [
      { title: 'Dry Roasted Cashews', meta: '2 SKUs · Visible on Storefront', status: 'Active' },
      { title: 'Flavoured Nut Mixes', meta: '0 SKUs · Draft Category', status: 'Draft' },
      { title: 'Festive Gift Hampers', meta: '0 SKUs · Scheduled', status: 'Locked' },
    ],
  },
  {
    id: 'coupon-code',
    label: 'Coupon Code',
    shortLabel: 'Coupon Code',
    icon: 'TicketPercent',
    tagline: 'Create promotional voucher codes, usage limits, minimum order rules, and expiry windows.',
    previewRows: [
      { title: 'GOLDEN15', meta: '15% OFF · Min order ₹999 · 0/200 used', status: 'Locked' },
      { title: 'WELCOME100', meta: '₹100 OFF · First-time buyers only', status: 'Locked' },
      { title: 'FESTIVE20', meta: '20% OFF · Festive Combo Packs', status: 'Locked' },
    ],
  },
  {
    id: 'hero-banner',
    label: 'Hero Banner Image Updation',
    shortLabel: 'Hero Banner Image Updation',
    icon: 'Image',
    tagline: 'Upload, crop, reorder, and schedule homepage hero banners and promotional visuals.',
    previewRows: [
      { title: 'Homepage Main Hero Slide #1', meta: 'Desktop 1920×840 · Active Banner', status: 'Locked' },
      { title: 'Mobile Hero Banner', meta: 'Mobile 750×900 · Responsive Asset', status: 'Locked' },
      { title: 'Seasonal Offer Banner', meta: 'Scheduled Campaign Creative', status: 'Locked' },
    ],
  },
  {
    id: 'filters',
    label: 'Filters',
    shortLabel: 'Filters',
    icon: 'SlidersHorizontal',
    tagline: 'Configure storefront filter attributes (flavour, pack weight, price range, and sort presets).',
    previewRows: [
      { title: 'Flavour Filter Chips', meta: 'Slightly Salty · Pepper · Custom Tags', status: 'Locked' },
      { title: 'Pack Weight Facets', meta: '100g · 250g · 500g · 1kg', status: 'Locked' },
      { title: 'Price Range Slider', meta: '₹0 – ₹2,500 dynamic bounds', status: 'Locked' },
    ],
  },
  {
    id: 'sales-dashboard',
    label: 'Sales Dashboard',
    shortLabel: 'Sales Dashboard',
    icon: 'BarChart3',
    tagline: 'Track daily revenue trends, conversion funnels, top-selling flavours, and AOV analytics.',
    previewRows: [
      { title: 'Monthly Gross Revenue', meta: '₹ —,——,——— · Trend charts & exports', status: 'Locked' },
      { title: 'Average Order Value (AOV)', meta: 'Per-channel breakdown & repeat rate', status: 'Locked' },
      { title: 'Top Performing SKUs', meta: 'Flavour share & pack-size insights', status: 'Locked' },
    ],
  },
  {
    id: 'delivery-integration',
    label: 'Delivery Integration',
    shortLabel: 'Delivery Integration',
    icon: 'Truck',
    tagline: 'Connect courier partners (Shiprocket, Delhivery, Blue Dart) for live AWB labels & tracking.',
    previewRows: [
      { title: 'Shiprocket API Connector', meta: 'Auto-manifest & pickup scheduling', status: 'Locked' },
      { title: 'Delhivery Express Sync', meta: 'Serviceable pincode check & rates', status: 'Locked' },
      { title: 'Live Customer Tracking SMS', meta: 'Automated WhatsApp & SMS updates', status: 'Locked' },
    ],
  },
  {
    id: 'discount',
    label: 'Discount',
    shortLabel: 'Discount',
    icon: 'BadgePercent',
    tagline: 'Manage storewide offer percentages, tiered bulk pricing, and BOGO flash sales.',
    previewRows: [
      { title: 'Storewide MRP Discount', meta: 'Fixed at 10% OFF (locked on current plan)', status: 'Locked' },
      { title: 'Combo / Bundle Tier Pricing', meta: 'Buy 2+ packs automatic savings', status: 'Locked' },
      { title: 'Scheduled Flash Sales', meta: 'Start/end timer promotions', status: 'Locked' },
    ],
  },
  {
    id: 'user-login-dashboard',
    label: 'User Login Dashboard',
    shortLabel: 'User Login Dashboard',
    icon: 'Users',
    tagline: 'Manage customer accounts, login sessions, saved addresses, and personal order history.',
    previewRows: [
      { title: 'Customer Accounts Directory', meta: 'OTP / Email login & profile management', status: 'Locked' },
      { title: 'Saved Address Book', meta: 'Returning customer quick checkout', status: 'Locked' },
      { title: 'Customer Order History Portal', meta: 'Self-service reorder & invoices', status: 'Locked' },
    ],
  },
];
