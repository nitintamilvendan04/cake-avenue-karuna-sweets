/**
 * Central shop configuration for Karuna Cake & Sweets / Cake Avenue (Bus Stand, Vaniyambadi).
 *
 * Calibrated directly against the two uploaded shop photographs
 * (public/assets/references/shop-front-view.jpg & shop-interior-view.jpg)
 * and the original shop logo (public/assets/logo/karuna-logo.jpg).
 */

export const SHOP_BRAND = {
  name: 'Cake Avenue Karuna Sweets',
  secondaryName: 'Bus Stand, Vaniyambadi',
  tagline: 'Cake Avenue Karuna Sweets • Bus Stand, Vaniyambadi',
  // Replace with business WhatsApp number in international format (digits only, e.g. '9198XXXXXXXX')
  whatsappNumber: '',
  currencySymbol: '₹',
  addressPlaceholder: '6, CN Annadurai Rd, Near Bus Stand, Vaniyambadi 635751',
  hoursPlaceholder: 'Daily: 8:30 AM – 10:00 PM (check Wednesday on Google Maps)',
  contact: {
    addressLine1: '6, CN Annadurai Rd',
    addressLine2: 'Near Bus Stand, Vaniyambadi',
    addressLine3: 'Tamil Nadu 635751 (MJH9+6X)',
    phone: '090430 84545',
    phoneHref: '+919043084545',
    email: '', // Add your email if desired
    hours: 'Sun–Sat: 8:30 AM – 10:00 PM*',
    hoursNote: '*Google Maps lists Wednesday as 8:30–10:00 AM — confirm timing before updating.',
    mapsUrl: 'https://share.google/FGBbyjJWHhjWyi3kG',
    mapsEmbedUrl: 'https://www.google.com/maps?q=12.6780115,78.6199332&z=17&output=embed',
    reviewsUrl: 'https://share.google/FGBbyjJWHhjWyi3kG',
  },
  googleReviews: {
    rating: 5.0,
    totalCount: 2,
    items: [
      {
        author: 'Karnesh Kumar',
        meta: '2 reviews • Google Maps',
        rating: 5,
        text: 'The sweets were absolutely delicious, fresh, and full of flavour. Excellent quality, great variety, and beautifully maintained. Definitely worth visiting. Highly recommended.',
      },
      {
        author: 'Prabhu SuriyaPrakash',
        meta: 'Local Guide • 27 reviews • Google Maps',
        rating: 5,
        text: 'Rated 5 out of 5 stars on Google Maps.',
        ratingOnly: true,
      },
    ],
  },
};

export const LOGO_CONFIG = {
  src: './assets/logo/karuna-logo.jpg',
  alt: 'Cake Avenue by Karuna Cake & Sweets — Bus Stand, Vaniyambadi logo',
  // Exact pixel-measured eye centers on the 627x627 karuna-logo.jpg chef mascot:
  // Left eye center: (299, 243) -> (47.7%, 38.8%)
  // Right eye center: (325, 242) -> (51.8%, 38.6%)
  eyes: {
    left: { xPercent: 47.6, yPercent: 38.7 },
    right: { xPercent: 52.0, yPercent: 38.5 },
    widthPercent: 4.5,
    heightPercent: 4.9,
  },
};

/**
 * Spatial blueprint matched to the REAL narrow corridor shop photographs (meters, Y-up):
 *   - Looking IN (-Z):
 *       Left wall (-X = -2.18): full-height red-edged wall display shelves
 *       Left-center (-X = -1.65 to -0.18): long glass sweet counter + acrylic mixture bins + pakoda tray
 *       Right side (X = 0.2 to +2.18): customer walking aisle with dark slate-green diamond-inlay tiles
 *       Back-right: illuminated Haier glass-door chiller fridge
 *       Back-center/left: concrete staircase rising behind the counter
 *   - Looking OUT (+Z):
 *       Front entrance: partially raised corrugated metal roll-up shutter opening to the street
 *       Front-left near shutter: black granite counter extension with lollipop stand & 2L drink bottles
 */
export const SHOP_LAYOUT = {
  width: 4.36,         // X axis: -2.18 (left red shelves) to +2.18 (right cream wall)
  depth: 9.2,          // Z axis: -4.60 (back staircase & chiller) to +4.60 (front metal shutter)
  height: 3.12,        // False ceiling height
  eyeHeight: 1.56,     // Human first-person eye level
  spawnPosition: { x: 0.92, y: 1.56, z: 3.65 },
  spawnYaw: 0.16,      // Angled slightly left to mirror Photo 2 (counter + shelves + Haier chiller)
  spawnPitch: -0.06,
  // Walkable floor aisle (keeps customer right of the long glass counter & clear of chiller/walls)
  walkBounds: {
    minX: 0.08,
    maxX: 1.88,
    minZ: -2.25,
    maxZ: 4.18,
  },
  obstacles: [
    // Haier chiller fridge footprint at back-right
    { minX: 0.56, maxX: 2.15, minZ: -3.85, maxZ: -2.28 },
    // Water bottle crates & carton tucked snugly along right wall
    { minX: 1.66, maxX: 2.15, minZ: -2.15, maxZ: -0.78 },
  ],
};

export const THEME_COLORS = {
  burgundyDeep: 0x380811,
  crimsonWall: 0x7d111d,
  redShelf: 0xa61d2a,
  redShelfDark: 0x6f1018,
  gold: 0xd4a445,
  goldBright: 0xf1cc6f,
  creamWall: 0xf2ece0,
  creamCeiling: 0xf4f0e8,
  steel: 0xcbd2d8,
  darkWood: 0x3b2419,
  granite: 0x191819,
};
