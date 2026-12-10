import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Quote } from 'lucide-react';
import { GENERAL_FAQS, TESTIMONIALS_LIST } from '../data/portfolioConfig';

export const TestimonialsFaqSection: React.FC = () => {
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const totalTestimonials = TESTIMONIALS_LIST.length;
  const activeTestimonial = TESTIMONIALS_LIST[activeTestimonialIndex] || TESTIMONIALS_LIST[0];

  const handlePrev = () => {
    setActiveTestimonialIndex((prev) => (prev - 1 + totalTestimonials) % totalTestimonials);
  };

  const handleNext = () => {
    setActiveTestimonialIndex((prev) => (prev + 1) % totalTestimonials);
  };

  return (
    <section
      id="testimonials-faq"
      className="w-full py-14 sm:py-16 bg-[var(--bg)] border-b border-[var(--border)]"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Interactive Testimonials Carousel */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Client Feedback
              </span>
              <h2 className="text-2xl font-heading font-bold text-[var(--text)] tracking-tight">
                Verified Client Testimonials
              </h2>
            </div>

            {activeTestimonial && (
              <div className="p-6 sm:p-7 rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--gold)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Quote className="w-4 h-4 shrink-0" />
                    <span>{activeTestimonial.engagement}</span>
                  </span>
                  <span className="tabular-nums font-semibold">{activeTestimonial.rating}</span>
                </div>

                <blockquote className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
                  &ldquo;{activeTestimonial.quote}&rdquo;
                </blockquote>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text)]">
                      {activeTestimonial.author}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      {activeTestimonial.role}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous testimonial"
                      className="p-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-2 text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                      {activeTestimonialIndex + 1}/{totalTestimonials}
                    </span>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next testimonial"
                      className="p-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Accessible FAQ Accordion */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-[11px] font-mono text-[var(--gold)] font-semibold uppercase tracking-wider block mb-1.5">
                Common Questions
              </span>
              <h2 className="text-2xl font-heading font-bold text-[var(--text)] tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-card)] divide-y divide-[var(--border)] overflow-hidden">
              {GENERAL_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--panel-raised)]/60 cursor-pointer transition-colors"
                    >
                      <span className="text-sm font-heading font-semibold text-[var(--text)]">
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[var(--gold)] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
