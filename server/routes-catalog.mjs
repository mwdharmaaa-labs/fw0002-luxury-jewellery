import { sendError, sendJson } from './http-utils.mjs';

function mapProduct(row) {
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    collectionName: row.collection_name,
    metal: row.metal,
    gemstone: row.gemstone,
    carat: row.carat,
    priceCents: row.price_cents,
    comparePriceCents: row.compare_price_cents,
    stockQty: row.stock_qty,
    isFeatured: Boolean(row.is_featured),
    isNew: Boolean(row.is_new),
    badge: row.badge,
    description: row.description,
    craftsmanshipNotes: row.craftsmanship_notes,
    dimensions: row.dimensions,
    certificateId: row.certificate_id,
    imageUrl: row.image_url,
    createdAt: row.created_at,
  };
}

const SORT_MAP = {
  featured: 'p.is_featured DESC, p.id ASC',
  price_asc: 'p.price_cents ASC',
  price_desc: 'p.price_cents DESC',
  newest: 'p.is_new DESC, p.id DESC',
};

export function handleCatalogRoutes(req, res, url, db) {
  const { pathname, searchParams } = url;

  if (req.method === 'GET' && pathname === '/api/categories') {
    const rows = db
      .prepare(
        `SELECT c.id, c.slug, c.name, c.tagline, c.image_url, c.sort_order,
                COUNT(p.id) AS product_count
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id
         GROUP BY c.id
         ORDER BY c.sort_order ASC`,
      )
      .all();

    sendJson(res, 200, {
      categories: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        tagline: row.tagline,
        imageUrl: row.image_url,
        productCount: row.product_count,
      })),
    });
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/products') {
    const conditions = [];
    const params = [];

    const category = searchParams.get('category');
    if (category && category !== 'all') {
      conditions.push('c.slug = ?');
      params.push(category);
    }

    const metal = searchParams.get('metal');
    if (metal && metal !== 'all') {
      conditions.push('p.metal = ?');
      params.push(metal);
    }

    const gemstone = searchParams.get('gemstone');
    if (gemstone && gemstone !== 'all') {
      conditions.push('p.gemstone = ?');
      params.push(gemstone);
    }

    if (searchParams.get('featured') === 'true') {
      conditions.push('p.is_featured = 1');
    }

    const search = (searchParams.get('search') || '').trim();
    if (search) {
      const like = `%${search}%`;
      conditions.push('(p.name LIKE ? OR p.description LIKE ? OR p.collection_name LIKE ? OR p.gemstone LIKE ? OR p.sku LIKE ?)');
      params.push(like, like, like, like, like);
    }

    const sortKey = searchParams.get('sort') || 'featured';
    const orderBy = SORT_MAP[sortKey] || SORT_MAP.featured;
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const rows = db
      .prepare(
        `SELECT p.*, c.slug AS category_slug, c.name AS category_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         ${whereClause}
         ORDER BY ${orderBy}`,
      )
      .all(...params);

    const metals = db.prepare('SELECT DISTINCT metal FROM products ORDER BY metal ASC').all().map((r) => r.metal);
    const gemstones = db.prepare('SELECT DISTINCT gemstone FROM products ORDER BY gemstone ASC').all().map((r) => r.gemstone);

    sendJson(res, 200, {
      products: rows.map(mapProduct),
      facets: { metals, gemstones },
      total: rows.length,
    });
    return true;
  }

  const productMatch = pathname.match(/^\/api\/products\/([a-z0-9-]+)$/);
  if (req.method === 'GET' && productMatch) {
    const slug = productMatch[1];
    const row = db
      .prepare(
        `SELECT p.*, c.slug AS category_slug, c.name AS category_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         WHERE p.slug = ?`,
      )
      .get(slug);

    if (!row) {
      sendError(res, 404, 'Product not found', 'PRODUCT_NOT_FOUND');
      return true;
    }

    const relatedRows = db
      .prepare(
        `SELECT p.*, c.slug AS category_slug, c.name AS category_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         WHERE p.id != ? AND (p.category_id = ? OR p.collection_name = ?)
         ORDER BY p.is_featured DESC, p.id ASC
         LIMIT 3`,
      )
      .all(row.id, row.category_id, row.collection_name);

    sendJson(res, 200, {
      product: mapProduct(row),
      related: relatedRows.map(mapProduct),
    });
    return true;
  }

  return false;
}
