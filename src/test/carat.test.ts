import { describe, expect, it } from 'vitest';
import { getCaratOptions } from '@/core/carat';
import type { Product } from '@/core/types';

const RING: Product = {
  id: 1,
  slug: 'veridian-emerald-solitaire-ring',
  sku: 'VRL-RG-001',
  name: 'Veridian Step-Cut Solitaire',
  categorySlug: 'rings',
  categoryName: 'Rings',
  collectionName: 'Muzo Reserve',
  metal: '18k Yellow Gold',
  gemstone: 'Colombian Emerald',
  carat: '2.45 ct',
  priceCents: 1480000,
  comparePriceCents: null,
  stockQty: 4,
  isFeatured: true,
  isNew: true,
  badge: 'Signature',
  description: 'Ring.',
  craftsmanshipNotes: 'Hand-forged.',
  dimensions: '9 x 7 mm',
  certificateId: 'GIA-1',
  imageUrl: '/images/ring-solitaire.jpg',
  createdAt: '2027-01-01',
};

describe('getCaratOptions', () => {
  it('returns three ascending carat tiers for rings', () => {
    const options = getCaratOptions(RING);
    expect(options).toHaveLength(3);
    expect(options[0].priceCents).toBeLessThan(options[1].priceCents);
    expect(options[1].priceCents).toBe(1480000);
    expect(options[2].priceCents).toBeGreaterThan(3000000);
  });

  it('returns a single standard option for non-ring pieces', () => {
    const options = getCaratOptions({ ...RING, categorySlug: 'necklaces' });
    expect(options).toHaveLength(1);
    expect(options[0].priceCents).toBe(1480000);
  });
});
