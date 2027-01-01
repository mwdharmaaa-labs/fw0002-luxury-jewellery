const CATEGORIES = [
  {
    slug: 'rings',
    name: 'Rings',
    tagline: 'Architectural solitaires and emerald-cut heirlooms.',
    imageUrl: '/images/ring-solitaire.jpg',
    sortOrder: 1,
  },
  {
    slug: 'necklaces',
    name: 'Necklaces',
    tagline: 'Articulated gold collars and suspended emerald pendants.',
    imageUrl: '/images/necklace-pendant.jpg',
    sortOrder: 2,
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    tagline: 'Sculptural hinged cuffs and gem-set tennis lines.',
    imageUrl: '/images/bracelet-cuff.jpg',
    sortOrder: 3,
  },
  {
    slug: 'earrings',
    name: 'Earrings',
    tagline: 'Matched Colombian emerald drops and pavé diamond studs.',
    imageUrl: '/images/earrings-drop.jpg',
    sortOrder: 4,
  },
];

const PRODUCTS = [
  {
    slug: 'veridian-emerald-solitaire-ring',
    sku: 'VRL-RG-001',
    name: 'Veridian Step-Cut Solitaire',
    categorySlug: 'rings',
    collectionName: 'Muzo Reserve',
    metal: '18k Yellow Gold',
    gemstone: 'Colombian Emerald',
    carat: '2.45 ct',
    priceCents: 1480000,
    comparePriceCents: null,
    stockQty: 4,
    isFeatured: 1,
    isNew: 1,
    badge: 'Signature',
    description:
      'An octagonal step-cut Colombian emerald anchored in brushed 18k yellow gold, flanked by two tapered baguette diamonds for crisp architectural symmetry.',
    craftsmanshipNotes:
      'Hand-forged gallery allowing warm daylight to enter the pavilion from every angle. Each claw is burnished under 40x magnification in our Geneva workshop.',
    dimensions: 'Emerald 9.1 x 7.2 mm, Band width 2.1 mm',
    certificateId: 'GIA-649281034',
    imageUrl: '/images/ring-solitaire.jpg',
  },
  {
    slug: 'arbor-fluted-signet-ring',
    sku: 'VRL-RG-002',
    name: 'Arbor Fluted Signet',
    categorySlug: 'rings',
    collectionName: 'Palais',
    metal: '18k Yellow Gold',
    gemstone: 'Emerald',
    carat: '1.15 ct',
    priceCents: 690000,
    comparePriceCents: 740000,
    stockQty: 7,
    isFeatured: 1,
    isNew: 0,
    badge: 'Limited',
    description:
      'A weighty dome signet sculpted with hand-carved fluted shoulders and a flush-bezelled rectangular emerald sitting low against the finger.',
    craftsmanshipNotes:
      'Lost-wax cast in recycled 18k yellow gold, satin-brushed across the outer ridges and mirror-polished along the comfort-fit inner court.',
    dimensions: 'Face 11.4 x 9.8 mm, Gold weight 12.6 g',
    certificateId: 'SSEF-88412055',
    imageUrl: '/images/ring-signet.jpg',
  },
  {
    slug: 'solstice-pear-emerald-pendant',
    sku: 'VRL-NK-003',
    name: 'Solstice Pear Pendant',
    categorySlug: 'necklaces',
    collectionName: 'Muzo Reserve',
    metal: '18k Yellow Gold',
    gemstone: 'Colombian Emerald',
    carat: '1.80 ct',
    priceCents: 985000,
    comparePriceCents: null,
    stockQty: 5,
    isFeatured: 1,
    isNew: 1,
    badge: 'New Release',
    description:
      'A vivid pear-shaped emerald suspended from a fine diamond-cut cable chain, bordered by a restrained halo of F-VVS micro-pavé diamonds.',
    craftsmanshipNotes:
      'Articulated hidden bail keeps the pendant balanced effortlessly along the collarbone with an adjustable three-stop clasp.',
    dimensions: 'Drop 18.5 mm, Chain 42 / 45 / 48 cm',
    certificateId: 'GIA-772104819',
    imageUrl: '/images/necklace-pendant.jpg',
  },
  {
    slug: 'aureole-cabochon-collar',
    sku: 'VRL-NK-004',
    name: 'Aureole Cabochon Collar',
    categorySlug: 'necklaces',
    collectionName: 'High Jewellery',
    metal: '18k Yellow Gold',
    gemstone: 'Emerald',
    carat: '6.40 ct',
    priceCents: 2850000,
    comparePriceCents: null,
    stockQty: 2,
    isFeatured: 1,
    isNew: 0,
    badge: 'High Jewellery',
    description:
      'An articulated liquid-gold collar punctuated by seven calibrated oval emerald cabochons set seamlessly inside knife-edge bezels.',
    craftsmanshipNotes:
      'Over 90 individually hinged gold links hand-soldered and tension-tested to drape smoothly without kinking or rotation.',
    dimensions: 'Collar length 40.5 cm, Width 8.4 mm',
    certificateId: 'SSEF-99104322',
    imageUrl: '/images/necklace-collar.jpg',
  },
  {
    slug: 'meridian-marquise-cuff',
    sku: 'VRL-BR-005',
    name: 'Meridian Marquise Cuff',
    categorySlug: 'bracelets',
    collectionName: 'Palais',
    metal: '18k Yellow Gold',
    gemstone: 'Emerald',
    carat: '2.10 ct',
    priceCents: 1240000,
    comparePriceCents: null,
    stockQty: 6,
    isFeatured: 1,
    isNew: 1,
    badge: 'Signature',
    description:
      'An open sculptural cuff forged from oval-profile 18k yellow gold, capped with twin marquise-cut deep green emeralds aligned in opposing tension.',
    craftsmanshipNotes:
      'Engineered internal spring hinge delivers a whisper-quiet click closure while preserving uninterrupted external lines.',
    dimensions: 'Inner circumference 16.5 cm, Profile 5.2 mm',
    certificateId: 'GIA-550192837',
    imageUrl: '/images/bracelet-cuff.jpg',
  },
  {
    slug: 'vermeil-line-tennis-bracelet',
    sku: 'VRL-BR-006',
    name: 'Jardin Alternating Tennis Bracelet',
    categorySlug: 'bracelets',
    collectionName: 'Muzo Reserve',
    metal: '18k Yellow Gold',
    gemstone: 'Diamond & Emerald',
    carat: '4.95 ct',
    priceCents: 1790000,
    comparePriceCents: 1920000,
    stockQty: 3,
    isFeatured: 0,
    isNew: 0,
    badge: 'Archive',
    description:
      'Alternating oval emeralds and round brilliant diamonds unified in low-profile warm gold bezels for fluid daily wear.',
    craftsmanshipNotes:
      'Double-safety box clasp concealed inside a matching bezel link ensures secure fit across every wrist movement.',
    dimensions: 'Length 17.0 cm, Stone width 3.8 mm',
    certificateId: 'GIA-338194022',
    imageUrl: '/images/bracelet-tennis.jpg',
  },
  {
    slug: 'verdure-octagonal-drops',
    sku: 'VRL-ER-007',
    name: 'Verdure Octagonal Drops',
    categorySlug: 'earrings',
    collectionName: 'High Jewellery',
    metal: '18k Yellow Gold',
    gemstone: 'Colombian Emerald',
    carat: '3.20 ct',
    priceCents: 1360000,
    comparePriceCents: null,
    stockQty: 4,
    isFeatured: 1,
    isNew: 1,
    badge: 'Signature',
    description:
      'A matched pair of step-cut Colombian emeralds suspended beneath crisp bezel-set diamond studs, engineered for balanced weight and motion.',
    craftsmanshipNotes:
      'Gemmologists screened over 40 stones to pair exact saturation, tone, and internal garden character across both drops.',
    dimensions: 'Total drop 24.0 mm, Stud diameter 4.1 mm',
    certificateId: 'SSEF-71209844',
    imageUrl: '/images/earrings-drop.jpg',
  },
];

export function seedDatabase(db) {
  const existingCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  if (existingCount > 0) return;

  const insertCategory = db.prepare(`
    INSERT INTO categories (slug, name, tagline, image_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const categoryIds = new Map();
  for (const cat of CATEGORIES) {
    const res = insertCategory.run(cat.slug, cat.name, cat.tagline, cat.imageUrl, cat.sortOrder);
    categoryIds.set(cat.slug, Number(res.lastInsertRowid));
  }

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, sku, name, category_id, collection_name, metal, gemstone, carat,
      price_cents, compare_price_cents, stock_qty, is_featured, is_new, badge,
      description, craftsmanship_notes, dimensions, certificate_id, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of PRODUCTS) {
    insertProduct.run(
      p.slug,
      p.sku,
      p.name,
      categoryIds.get(p.categorySlug),
      p.collectionName,
      p.metal,
      p.gemstone,
      p.carat,
      p.priceCents,
      p.comparePriceCents,
      p.stockQty,
      p.isFeatured,
      p.isNew,
      p.badge,
      p.description,
      p.craftsmanshipNotes,
      p.dimensions,
      p.certificateId,
      p.imageUrl,
    );
  }
}
