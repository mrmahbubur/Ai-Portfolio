import React from 'react';
import { Briefcase, Clock, Check, ArrowRight, FileText, Mail, Globe } from 'lucide-react';
import { Container } from '../components/Container';
import { EXECUTIVE_SERVICES } from '../data/portfolioConfig';

interface ServicesSectionProps {
  onSectionClick?: (key: string) => void;
}

const SERVICE_ICONS = [Briefcase, FileText, Mail, Globe];

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onSectionClick }) => {
  return (
    <section
      id="services-capabilities"
      data-explain="services"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a, button')) {
          onSectionClick?.('services');
        }
      }}
      className="reveal-section section-band w-full bg-[var(--bg)] border-b border-[var(--line)]"
    >
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <div className="flex justify-center">
            <span className="eyebrow">Executive services · remote delivery</span>
          </div>
          <h2 className="font-heading font-semibold text-[var(--ink)]">
            How I Help Teams &amp; Founders
          </h2>
          <div>
            <a
              href="/services"
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[var(--gold-text)] hover:underline whitespace-nowrap min-h-[44px] px-2"
            >
              <span>Inspect full service specifications</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>

        {/* 1 col mobile, 2 cols tablet (640-1199), 4 cols desktop (>=1280px) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {EXECUTIVE_SERVICES.map((svc, idx) => {
            const IconComp = SERVICE_ICONS[idx % SERVICE_ICONS.length];
            return (
              <article
                key={svc.id}
                className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] shadow-[var(--shadow-card)] flex flex-col gap-4 transition-all duration-150 hover:-translate-y-0.5 min-w-0"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-[var(--gold-text)] flex items-center justify-center shrink-0">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-medium text-[var(--ink-2)] shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[var(--gold-text)] shrink-0" />
                    <span>{svc.turnaround}</span>
                  </span>
                </div>

                <div className="space-y-2.5 min-w-0">
                  <h3 className="font-heading font-semibold text-[var(--ink)] leading-[1.3]">
                    {svc.title}
                  </h3>
                  <p className="text-base text-[var(--ink-2)] leading-[1.65]">
                    {svc.summary}
                  </p>
                </div>

                <ul className="space-y-2 text-sm text-[var(--ink-2)]">
                  {svc.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-2 min-w-0">
                      <Check className="w-4 h-4 text-[var(--gold-text)] shrink-0 mt-0.5" />
                      <span className="min-w-0 text-[var(--ink)]">{del}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 border-t border-[var(--line)]">
                  <a
                    href="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-text)] hover:underline whitespace-nowrap min-h-[44px]"
                  >
                    <span>Learn more</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export const ServicesAndSkillsSection = ServicesSection;
