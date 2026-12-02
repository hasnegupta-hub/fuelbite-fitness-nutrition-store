import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer, SearchOverlay } from './components/Overlays';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { BuildStackPage } from './pages/BuildStackPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';

const AppShell: React.FC = () => {
  const { view } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />

      <div className="flex-1">
        {view === 'home' && <HomePage />}
        {view === 'shop' && <ShopPage />}
        {view === 'product' && <ProductDetailsPage />}
        {view === 'stack' && <BuildStackPage />}
        {view === 'checkout' && <CheckoutPage />}
        {view === 'about' && <AboutPage />}
        {view === 'account' && <AccountPage />}
      </div>

      {view !== 'checkout' && <Footer />}

      <SearchOverlay />
      <CartDrawer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
