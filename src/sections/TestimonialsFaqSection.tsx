import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Container } from '../components/Container';
import { GENERAL_FAQS, TESTIMONIALS_LIST } from '../data/portfolioConfig';

export const TestimonialsFaqSection: React.FC = () => {
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [cardsPerView, setCardsPerView] = useState<number>(3);

  const totalTestimonials = TESTIMONIALS_LIST.length;

  useEffect(() => {
    const syncViewportCount = () => {
      const w = window.innerWidth;
      if (w >= 1024) {
        setCardsPerView(Math.min(3, totalTestimonials));
      } else if (w >= 768) {
        setCardsPerView(Math.min(2, totalTestimonials));
      } else {
        setCardsPerView(1);
      }
    };
    syncViewportCount();
    window.addEventListener('resize', syncViewportCount, { passive: true });
    return () => window.removeEventListener('resize', syncViewportCount);
  }, [totalTestimonials]);

  const handlePrev = () => {
    setActiveTestimonialIndex((prev) => (prev - 1 + totalTestimonials) % totalTestimonials);
  };

  const handleNext = () => {
    setActiveTestimonialIndex((prev) => (prev + 1) % totalTestimonials);
  };

  const visibleTestimonials = Array.from({ length: cardsPerView }, (_, offset) => {
    const index = (activeTestimonialIndex + offset) % totalTestimonials;
    return TESTIMONIALS_LIST[index];
  }).filter(Boolean);

  return (
    <>
      {/* 1. Verified Client Testimonials Carousel (3 desktop, 2 tablet, 1 mobile, equal height) */}
      <section
        id="testimonials"
        aria-label="Verified Client Testimonials"
        className="w-full py-16 sm:py-24 lg:py-32 bg-[var(--bg-elevated)] border-b border-[var(--border)] scroll-mt-16 lg:scroll-mt-[72px]"
      >
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] block">
              Client Feedback
            </span>
            <h2 className="font-heading font-bold text-[var(--text)] tracking-tight">
              Verified Client Testimonials
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
            {visibleTestimonials.map((item) => (
              <article
                key={`${item.id}-${activeTestimonialIndex}`}
                className="p-5 sm:p-6 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] flex flex-col gap-4 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--gold)]">
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                    <Quote className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.engagement}</span>
                  </span>
                  <span className="tabular-nums font-semibold shrink-0">{item.rating}</span>
                </div>

                <blockquote className="text-base text-[var(--text)] leading-[1.65] flex-1">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] min-w-0">
                  <p className="text-sm font-semibold text-[var(--text)] truncate">
                    {item.author}
                  </p>
                  <p className="text-xs font-mono text-[var(--text-muted)] truncate mt-0.5">
                    {item.role}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Centered Dots & Arrow Controls (24px gap above) */}
          <div className="mt-6 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Select testimonial">
              {TESTIMONIALS_LIST.map((item, idx) => {
                const isActive = idx === activeTestimonialIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show testimonial ${idx + 1}`}
                    onClick={() => setActiveTestimonialIndex(idx)}
                    className="min-w-[32px] min-h-[44px] flex items-center justify-center cursor-pointer"
                  >
                    <span
                      className={`block rounded-full transition-all duration-200 ${
                        isActive
                          ? 'w-6 h-2.5 bg-[var(--gold)]'
                          : 'w-2.5 h-2.5 bg-[var(--border-strong)] hover:bg-[var(--gold)]/70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </Container>
      </section>

      {/* 2. Accessible FAQ Accordion (Single Column, Centered max-w-800px, 64px min rows) */}
      <section
        id="testimonials-faq"
        aria-label="Frequently Asked Questions"
        className="w-full py-16 sm:py-24 lg:py-32 bg-[var(--bg)] border-b border-[var(--border)] scroll-mt-16 lg:scroll-mt-[72px]"
      >
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <span className="text-xs font-mono text-[var(--gold)] font-semibold uppercase tracking-[0.08em] block">
              Common Questions
            </span>
            <h2 className="font-heading font-bold text-[var(--text)] tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="max-w-[800px] mx-auto rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] divide-y divide-[var(--border)] overflow-hidden">
            {GENERAL_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full min-h-[64px] px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--panel-raised)]/60 cursor-pointer transition-colors"
                  >
                    <span className="text-base font-heading font-semibold text-[var(--text)] min-w-0">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--gold)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 sm:px-6 pb-5 text-base text-[var(--text-secondary)] leading-[1.65] max-w-prose">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
};
