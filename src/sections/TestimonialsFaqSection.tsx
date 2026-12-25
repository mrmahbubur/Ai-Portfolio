import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Container } from '../components/Container';
import { GENERAL_FAQS, TESTIMONIALS_LIST } from '../data/portfolioConfig';

export const TestimonialsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const total = TESTIMONIALS_LIST.length;

  const scrollToSlide = (targetIdx: number) => {
    const safeIdx = ((targetIdx % total) + total) % total;
    setActiveIndex(safeIdx);
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[safeIdx] as HTMLElement | undefined;
    if (child) {
      track.scrollTo({
        left: child.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const scrollLeft = track.scrollLeft;
    let closestIdx = 0;
    let minDiff = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const diff = Math.abs((child as HTMLElement).offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  return (
    <section
      id="testimonials"
      aria-label="Work Standards and Service Commitments"
      className="reveal-section section-band w-full bg-[var(--surface-2)] border-b border-[var(--line)]"
    >
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <div className="flex justify-center">
            <span className="eyebrow">How work is delivered</span>
          </div>
          <h2 className="font-heading font-semibold text-[var(--ink)]">
            Work Standards &amp; Commitments
          </h2>
        </div>

        {/* CSS Scroll-Snap Carousel: 1 card mobile, 2 tablet, 3 desktop */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex items-stretch gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
        >
          {TESTIMONIALS_LIST.map((item) => (
            <article
              key={item.id}
              className="snap-start shrink-0 w-full md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col gap-4 min-w-0"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--gold-text)]">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Quote className="w-4 h-4 shrink-0" />
                  <span className="min-w-0">{item.engagement}</span>
                </span>
                <span className="font-mono font-semibold tabular-nums shrink-0">{item.rating}</span>
              </div>

              <blockquote className="text-base text-[var(--ink)] leading-[1.65] flex-1">
                &ldquo;{item.quote}&rdquo;
              </blockquote>

              <div className="mt-auto pt-4 border-t border-[var(--line)] min-w-0">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  {item.author}
                </p>
                <p className="text-xs text-[var(--ink-2)] mt-0.5">
                  {item.role}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Centered Controls with 24px margin above */}
        <div className="mt-6 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="Previous standard"
            className="min-w-[44px] min-h-[44px] rounded-[12px] bg-[var(--surface)] hover:bg-[var(--bg)] border border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--gold-text)] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Work standard slides">
            {TESTIMONIALS_LIST.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View standard ${idx + 1}`}
                  onClick={() => scrollToSlide(idx)}
                  className="min-w-[32px] min-h-[44px] flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-6 h-2.5 bg-[var(--gold)]'
                        : 'w-2.5 h-2.5 bg-[var(--line)] hover:bg-[var(--gold)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="Next standard"
            className="min-w-[44px] min-h-[44px] rounded-[12px] bg-[var(--surface)] hover:bg-[var(--bg)] border border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--gold-text)] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </Container>
    </section>
  );
};

export const FaqSection: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <section
      id="testimonials-faq"
      aria-label="Frequently Asked Questions"
      className="reveal-section section-band w-full bg-[var(--surface-2)] border-b border-[var(--line)]"
    >
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <div className="flex justify-center">
            <span className="eyebrow">Common questions</span>
          </div>
          <h2 className="font-heading font-semibold text-[var(--ink)]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="max-w-[800px] mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] divide-y divide-[var(--line)] overflow-hidden">
          {GENERAL_FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full min-h-[64px] sm:h-16 px-5 sm:px-6 py-3 sm:py-0 text-left flex items-center justify-between gap-4 hover:bg-[var(--surface-2)]/60 cursor-pointer transition-colors"
                >
                  <span className="text-base font-heading font-semibold text-[var(--ink)] min-w-0 leading-snug">
                    {faq.question}
                  </span>
                  <ChevronRight
                    className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-90 text-[var(--gold-text)]' : 'text-[var(--ink-2)]'
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 sm:px-6 pb-5 pt-1 text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch]">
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
  );
};

export const TestimonialsFaqSection: React.FC = () => (
  <>
    <TestimonialsSection />
    <FaqSection />
  </>
);
