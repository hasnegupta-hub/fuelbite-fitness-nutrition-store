import React from 'react';
import { Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigate } = useStore();

  return (
    <footer id="footer" className="bg-surface text-on-surface pt-16 pb-10 border-t border-outline-variant">
      <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-12">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 flex flex-col gap-4">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2 w-fit cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
                <Zap className="w-5 h-5 fill-current" aria-hidden="true" />
              </span>
              <span className="font-display text-[28px] font-extrabold uppercase tracking-tight">
                FUELBITE
              </span>
            </button>
            <p className="font-body text-[12px] leading-[18px] text-on-surface-variant max-w-xs">
              Real nutrition. Bold flavours. Made for your grind across India.
            </p>
            <p className="font-mono text-[11px] font-semibold text-on-surface-variant">
              hello@fuelbite.in • +91 80 4123 9800
            </p>
          </div>

          {/* Shop */}
          <div className="flex flex-col gap-3 items-start">
            <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-primary">
              Shop
            </h3>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'all' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              All Products
            </button>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'Protein Snacks' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Protein Snacks
            </button>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'Protein Supplements' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Supplements
            </button>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'Performance Nutrition' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Performance Nutrition
            </button>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'Healthy Essentials' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Healthy Essentials
            </button>
          </div>

          {/* Company */}
          <div className="flex flex-col gap-3 items-start">
            <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-primary">
              Company
            </h3>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Brand Story
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => navigate('stack')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Bundle Builder
            </button>
          </div>

          {/* Customer Support */}
          <div className="flex flex-col gap-3 items-start">
            <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-primary">
              Customer Support
            </h3>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Nutrition Lab
            </button>
            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'orders' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Shipping &amp; Orders
            </button>
            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'addresses' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Saved Addresses
            </button>
            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'orders' })}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Track Order
            </button>
          </div>

          {/* Legal */}
          <div className="flex flex-col gap-3 items-start">
            <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-primary">
              Legal
            </h3>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Terms and Conditions
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Lab Test Reports
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-[12px] text-on-surface-variant">
            © 2026 FUELBITE Nutrition Pvt. Ltd. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold text-on-surface-variant">
            <span>UPI</span>
            <span aria-hidden="true">·</span>
            <span>RUPAY</span>
            <span aria-hidden="true">·</span>
            <span>VISA</span>
            <span aria-hidden="true">·</span>
            <span>MASTERCARD</span>
            <span aria-hidden="true">·</span>
            <span>COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
