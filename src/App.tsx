import { useCallback, useEffect, useState } from 'react';
import { AppointmentSection } from '@/components/AppointmentSection';
import { AtelierSection } from '@/components/AtelierSection';
import { CartDrawer } from '@/components/CartDrawer';
import { CatalogSection } from '@/components/CatalogSection';
import { CategoryStrip } from '@/components/CategoryStrip';
import { CheckoutModal } from '@/components/CheckoutModal';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { ProductDetailModal } from '@/components/ProductDetailModal';
import {
  addToCart,
  fetchCart,
  fetchCategories,
  fetchProductDetail,
  fetchProducts,
  removeCartItem,
  updateCartQuantity,
} from '@/core/api';
import type {
  CartSnapshot,
  CatalogFilters,
  Category,
  Product,
  ProductFacets,
} from '@/core/types';

const INITIAL_FILTERS: CatalogFilters = {
  category: 'all',
  metal: 'all',
  gemstone: 'all',
  search: '',
  sort: 'featured',
};

export function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [facets, setFacets] = useState<ProductFacets>({ metals: [], gemstones: [] });
  const [filters, setFilters] = useState<CatalogFilters>(INITIAL_FILTERS);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [busyItemId, setBusyItemId] = useState<number | null>(null);

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const refreshProducts = useCallback(async (activeFilters: CatalogFilters) => {
    setLoadingProducts(true);
    setCatalogError(null);
    try {
      const data = await fetchProducts(activeFilters);
      setProducts(data.products);
      setFacets(data.facets);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to load collection.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res.categories))
      .catch(() => setCatalogError('Unable to load categories.'));
    fetchCart()
      .then((snapshot) => setCart(snapshot))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshProducts(filters);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [filters, refreshProducts]);

  const handleNavigate = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickView = async (slug: string) => {
    setLoadingDetail(true);
    try {
      const data = await fetchProductDetail(slug);
      setDetailProduct(data.product);
      setRelatedProducts(data.related);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load piece details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleAddToCart = async (product: Product, ringSize = 'Standard') => {
    setAddingProductId(product.id);
    try {
      const updated = await addToCart(product.id, 1, ringSize);
      setCart(updated);
      setDetailProduct(null);
      setCartOpen(true);
      showToast(`Added ${product.name} to your bag.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add item.');
    } finally {
      setAddingProductId(null);
    }
  };

  const handleUpdateQty = async (itemId: number, quantity: number) => {
    setBusyItemId(itemId);
    try {
      const updated = await updateCartQuantity(itemId, quantity);
      setCart(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update quantity.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    setBusyItemId(itemId);
    try {
      const updated = await removeCartItem(itemId);
      setCart(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to remove item.');
    } finally {
      setBusyItemId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#111915]">
      <Header
        bagCount={cart?.itemCount ?? 0}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={handleNavigate}
      />

      <main>
        <HeroSection
          onExplore={() => handleNavigate('collections')}
          onBookViewing={() => handleNavigate('appointments')}
        />

        <CategoryStrip
          categories={categories}
          activeCategory={filters.category}
          onSelectCategory={(slug) => {
            setFilters((prev) => ({ ...prev, category: slug }));
            handleNavigate('collections');
          }}
        />

        <CatalogSection
          categories={categories}
          products={products}
          facets={facets}
          filters={filters}
          loading={loadingProducts}
          error={catalogError}
          addingProductId={addingProductId}
          onChangeFilters={(next) => setFilters((prev) => ({ ...prev, ...next }))}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
          onQuickView={handleQuickView}
          onAddToCart={(product) => handleAddToCart(product)}
        />

        <AtelierSection />
        <AppointmentSection />
      </main>

      <Footer />

      <ProductDetailModal
        product={detailProduct}
        related={relatedProducts}
        loading={loadingDetail}
        onClose={() => setDetailProduct(null)}
        onSelectRelated={handleQuickView}
        onAddToCart={handleAddToCart}
        isAdding={detailProduct ? addingProductId === detailProduct.id : false}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        busyItemId={busyItemId}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        cart={cart}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={() => {
          void fetchCart().then(setCart);
          void refreshProducts(filters);
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-[#C6A15B]/50 bg-[#081C15] px-5 py-3 text-xs tracking-[0.14em] uppercase text-[#DFC285] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
