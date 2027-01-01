import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/core/types';

const SAMPLE_PRODUCT: Product = {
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
  description: 'Octagonal Colombian emerald solitaire ring.',
  craftsmanshipNotes: 'Hand-forged gallery.',
  dimensions: '9.1 x 7.2 mm',
  certificateId: 'GIA-649281034',
  imageUrl: '/images/ring-solitaire.jpg',
  createdAt: '2027-01-01T00:00:00Z',
};

describe('ProductCard', () => {
  it('renders product metadata and triggers quick view and add to bag', () => {
    const onQuickView = vi.fn();
    const onAddToCart = vi.fn();

    render(
      <ProductCard
        product={SAMPLE_PRODUCT}
        onQuickView={onQuickView}
        onAddToCart={onAddToCart}
        isAdding={false}
      />,
    );

    expect(screen.getByText('Veridian Step-Cut Solitaire')).toBeInTheDocument();
    expect(screen.getByText('$14,800')).toBeInTheDocument();
    expect(screen.getByText('4 in vault')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(onQuickView).toHaveBeenCalledWith('veridian-emerald-solitaire-ring');

    fireEvent.click(screen.getByRole('button', { name: 'Add to Bag' }));
    expect(onAddToCart).toHaveBeenCalledWith(SAMPLE_PRODUCT);
  });

  it('disables add to bag when stock is zero', () => {
    render(
      <ProductCard
        product={{ ...SAMPLE_PRODUCT, stockQty: 0 }}
        onQuickView={vi.fn()}
        onAddToCart={vi.fn()}
        isAdding={false}
      />,
    );

    expect(screen.getByText('Vault Reserved')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reserved' })).toBeDisabled();
  });
});
