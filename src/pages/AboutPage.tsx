import React from 'react';
import { IMAGES } from '../data/products';
import { SmartImage } from '../components/SmartImage';

export const AboutPage: React.FC = () => {
  return (
    <main id="top" className="min-h-screen">
      {/* Editorial Hero */}
      <section className="bg-surface py-14 md:py-20 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider">
              OUR MANIFESTO • BENGALURU, INDIA
            </span>
            <h1 className="font-display text-[36px] leading-[38px] md:text-[72px] md:leading-[72px] font-black uppercase text-on-surface text-balance">
              GOOD NUTRITION. BOLD ENERGY. <span className="text-primary">ZERO BORING.</span>
            </h1>
            <p className="font-body text-[16px] leading-[24px] text-on-surface-variant max-w-prose text-pretty">
              We started FUELBITE because Indian fitness culture outgrew chalky, clinical
              supplement tubs and sugar-loaded snack bars. You deserve clean macros that actually
              taste like something you look forward to.
            </p>
          </div>
          <div className="lg:col-span-6 rounded-md overflow-hidden border border-outline-variant">
            <SmartImage
              src={IMAGES.brandStory}
              alt="Young Indian athletes training together"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Brand Mission & Values (Warm White Contrast Section) */}
      <section className="bg-light-surface text-on-light-surface py-16 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-10">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider mb-2">
              WHAT WE STAND FOR
            </p>
            <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase">
              MISSION &amp; PHILOSOPHY
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            <article className="bg-surface text-on-surface p-6 rounded-md border border-outline-variant flex flex-col gap-3">
              <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                01. FLAVOUR
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase">Craving-Worthy</h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                If it tastes like cardboard, you won&apos;t stick to it. Every formula starts with
                taste.
              </p>
            </article>

            <article className="bg-surface text-on-surface p-6 rounded-md border border-outline-variant flex flex-col gap-3">
              <span className="font-mono text-[11px] font-semibold text-secondary uppercase">
                02. HONESTY
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase">Full Transparency</h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Zero amino spiking, zero hidden sugars, and public lab-test reports on every batch.
              </p>
            </article>

            <article className="bg-surface text-on-surface p-6 rounded-md border border-outline-variant flex flex-col gap-3">
              <span className="font-mono text-[11px] font-semibold text-tertiary uppercase">
                03. CULTURE
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase">Built for India</h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Formulated for Indian palates, humid climates, and everyday campus or work
                schedules.
              </p>
            </article>

            <article className="bg-surface text-on-surface p-6 rounded-md border border-outline-variant flex flex-col gap-3">
              <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                04. ACCESS
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase">Fair ₹ Pricing</h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Direct-to-consumer pricing without middleman markups, so daily protein stays
                accessible.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Contact & HQ */}
      <section id="contact" className="bg-surface py-16">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <span className="font-mono text-[11px] font-semibold text-secondary uppercase tracking-wider">
              CONNECT WITH US
            </span>
            <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface">
              DROP BY OR SAY HELLO.
            </h2>
            <p className="font-body text-[16px] text-on-surface-variant">
              Got a question about macros, bulk campus orders, or collaborations? Our Bengaluru team
              replies within 4 hours.
            </p>
            <div className="flex flex-col gap-2 pt-2 font-mono text-[14px] text-on-surface">
              <p>
                Email: <span className="text-primary">hello@fuelbite.in</span>
              </p>
              <p>
                Phone: <span className="text-primary">+91 80 4123 9800</span>
              </p>
              <p>HQ: Indiranagar 100ft Road, Bengaluru 560038</p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-md overflow-hidden border border-outline-variant">
            <SmartImage
              src={IMAGES.heroLineup}
              alt="FUELBITE product lineup"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>
        </div>
      </section>
    </main>
  );
};
