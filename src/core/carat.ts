import type { Product } from '@/core/types';

export interface CaratOption {
  label: string;
  multiplier: number;
  priceCents: number;
  note: string;
}

export function getCaratOptions(product: Product): CaratOption[] {
  const baseMatch = product.carat.match(/(\d+(?:\.\d+)?)/);
  const baseCarat = baseMatch ? Number.parseFloat(baseMatch[1]) : 2.0;

  if (product.categorySlug !== 'rings') {
    return [
      {
        label: product.carat,
        multiplier: 1,
        priceCents: product.priceCents,
        note: 'Vault standard',
      },
    ];
  }

  const tiers = [
    {
      label: `${(baseCarat * 0.75).toFixed(2)} ct`,
      multiplier: 0.78,
      note: 'Classic proportion',
    },
    {
      label: `${baseCarat.toFixed(2)} ct`,
      multiplier: 1,
      note: 'Signature reserve',
    },
    {
      label: `${(baseCarat * 1.72).toFixed(2)} ct`,
      multiplier: 2.25,
      note: 'Collector heirloom',
    },
  ];

  return tiers.map((tier) => ({
    ...tier,
    priceCents:
      tier.multiplier === 1
        ? product.priceCents
        : Math.round((product.priceCents * tier.multiplier) / 10000) * 10000,
  }));
}
