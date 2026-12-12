import React, { useState } from 'react';
import { Calendar, CheckCircle2, ChevronDown, Globe, MapPin } from 'lucide-react';
import { Container } from '../components/Container';
import { BioProfile } from '../types';
import {
  EXPERIENCE_TIMELINE,
  GROUPED_SKILLS,
  PORTFOLIO_OWNER,
} from '../data/portfolioConfig';

interface CapabilitiesExperienceSectionProps {
  profile: BioProfile;
  isHighlighted?: boolean;
  onSectionClick?: (key: string) => void;
}

type CapabilityTab = 'skills' | 'experience' | 'competencies';

function getProficiencyCount(level: 'Expert' | 'Proficient' | 'Working Knowledge'): number {
  if (level === 'Expert') return 3;
  if (level === 'Proficient') return 2;
  return 1;
}

export const CapabilitiesExperienceSection: React.FC<CapabilitiesExperienceSectionProps> = ({
  profile,
  isHighlighted = false,
  onSectionClick,
}) => {
  const [activeTab, setActiveTab] = useState<CapabilityTab>('skills');
  const [openSkillGroupIndex, setOpenSkillGroupIndex] = useState<number>(0);

  const tabs: Array<{ id: CapabilityTab; label: string }> = [
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'competencies', label: 'Core Competencies' },
  ];

  return (
    <section
      id="interests"
      data-explain="interests"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a, button, input, textarea')) {
          onSectionClick?.('interests');
        }
      }}
      className={`reveal-section section-band w-full bg-[var(--bg)] border-b border-[var(--line)] cursor-pointer transition-colors ${
        isHighlighted ? 'ring-1 ring-inset ring-[var(--gold)]' : ''
      }`}
    >
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <div className="flex justify-center">
            <span className="eyebrow">Capabilities &amp; track record</span>
          </div>
          <h2 className="font-heading font-semibold text-[var(--ink)]">
            Skills, Experience &amp; Core Focus
          </h2>
          <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch] mx-auto">
            Practical IT troubleshooting, Microsoft 365 workflows, multi-platform web operations, and documented remote delivery since 2018.
          </p>
        </div>

        {/* Sticky Tab Bar on Mobile (48px tall) */}
        <div className="sticky top-16 lg:static z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 lg:py-0 mb-8 bg-[var(--bg)]/95 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none border-y border-[var(--line)] lg:border-y-0 flex justify-center no-speak">
          <div
            role="tablist"
            aria-label="Capabilities and experience categories"
            className="inline-flex w-full sm:w-auto items-center gap-1 p-1 rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] overflow-x-auto no-scrollbar"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 sm:flex-initial min-h-[48px] px-4 sm:px-6 rounded-[10px] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: SKILLS */}
        {activeTab === 'skills' && (
          <div role="tabpanel" aria-label="Skills">
            {/* Mobile Accordion (< 1024px) */}
            <div className="lg:hidden space-y-3">
              {GROUPED_SKILLS.map((group, idx) => {
                const isOpen = openSkillGroupIndex === idx;
                return (
                  <div
                    key={group.category}
                    className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenSkillGroupIndex(isOpen ? -1 : idx);
                      }}
                      className="w-full min-h-[56px] px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="font-heading font-semibold text-lg text-[var(--ink)] min-w-0">
                        {group.category}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[var(--gold-text)]' : 'text-[var(--ink-2)]'
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <ul className="px-5 pb-5 pt-2 border-t border-[var(--line)] divide-y divide-[var(--line)]">
                        {group.items.map((item) => {
                          const dots = getProficiencyCount(item.level);
                          return (
                            <li
                              key={item.name}
                              className="py-3 first:pt-2 last:pb-0 flex items-center justify-between gap-4 min-w-0"
                            >
                              <span className="text-base text-[var(--ink)] font-medium min-w-0">
                                {item.name}
                              </span>
                              <span className="inline-flex items-center gap-1.5 shrink-0">
                                <span className="sr-only">{item.level}</span>
                                {[1, 2, 3].map((step) => (
                                  <span
                                    key={step}
                                    aria-hidden="true"
                                    className={`w-2.5 h-2.5 rounded-full ${
                                      step <= dots
                                        ? 'bg-[var(--gold)]'
                                        : 'bg-[var(--surface-2)] border border-[var(--line)]'
                                    }`}
                                  />
                                ))}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop 2-Column Layout (>= 1024px) */}
            <div className="hidden lg:grid lg:grid-cols-2 gap-6 items-stretch">
              {GROUPED_SKILLS.map((group) => (
                <div
                  key={group.category}
                  className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col gap-4 min-w-0"
                >
                  <h3 className="font-heading font-semibold text-[var(--ink)] pb-3 border-b border-[var(--line)]">
                    {group.category}
                  </h3>
                  <ul className="divide-y divide-[var(--line)]">
                    {group.items.map((item) => {
                      const dots = getProficiencyCount(item.level);
                      return (
                        <li
                          key={item.name}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 min-w-0"
                        >
                          <span className="text-base text-[var(--ink)] font-medium min-w-0">
                            {item.name}
                          </span>
                          <span
                            className="inline-flex items-center gap-1.5 shrink-0"
                            title={item.level}
                          >
                            <span className="sr-only">{item.level}</span>
                            {[1, 2, 3].map((step) => (
                              <span
                                key={step}
                                aria-hidden="true"
                                className={`w-2.5 h-2.5 rounded-full ${
                                  step <= dots
                                    ? 'bg-[var(--gold)]'
                                    : 'bg-[var(--surface-2)] border border-[var(--line)]'
                                }`}
                              />
                            ))}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: EXPERIENCE */}
        {activeTab === 'experience' && (
          <div role="tabpanel" aria-label="Experience" className="space-y-8">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[var(--ink-2)]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[var(--gold-text)] shrink-0" />
                <span>{PORTFOLIO_OWNER.location}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--gold-text)] shrink-0" />
                <span>{PORTFOLIO_OWNER.timezone}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Globe className="w-4 h-4 text-[var(--gold-text)] shrink-0" />
                <span>{PORTFOLIO_OWNER.languagesSummary}</span>
              </span>
            </div>

            <div className="relative max-w-[920px] mx-auto">
              {/* 2px Vertical Rail on Left */}
              <div
                aria-hidden="true"
                className="absolute left-[6px] top-3 bottom-3 w-[2px] bg-[var(--line)]"
              />

              <div className="space-y-8">
                {EXPERIENCE_TIMELINE.map((item) => (
                  <article
                    key={item.period}
                    className="relative pl-8 sm:pl-10 flex flex-col md:flex-row md:items-start gap-3 md:gap-6 min-w-0"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--surface)] border-2 border-[var(--gold)]"
                    />

                    {/* Fixed 160px Date Column on Desktop; Above Card on Mobile */}
                    <div className="md:w-[160px] shrink-0 pt-0.5 space-y-1">
                      <span className="font-mono text-sm font-semibold text-[var(--gold-text)] whitespace-nowrap block">
                        {item.period}
                      </span>
                      <span className="text-xs text-[var(--ink-2)] leading-snug block">
                        {item.organization}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] space-y-4">
                      <h3 className="font-heading font-semibold text-[var(--ink)]">
                        {item.role}
                      </h3>
                      <p className="text-base text-[var(--ink-2)] leading-[1.65] max-w-[65ch]">
                        {item.summary}
                      </p>
                      <ul className="pt-4 border-t border-[var(--line)] space-y-2.5 text-sm text-[var(--ink-2)]">
                        {item.highlights.map((hl) => (
                          <li key={hl} className="flex items-start gap-2.5 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-[var(--gold-text)] shrink-0 mt-0.5" />
                            <span className="min-w-0 text-[var(--ink)]">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CORE COMPETENCIES */}
        {activeTab === 'competencies' && (
          <div role="tabpanel" aria-label="Core Competencies" className="space-y-8">
            {Array.isArray(profile.interests) && profile.interests.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="px-3.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-sm font-medium text-[var(--ink)]"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {(profile.skillsList || []).map((group) => (
                <div
                  key={group.category}
                  className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-card)] flex flex-col gap-4 min-w-0"
                >
                  <h3 className="font-heading font-semibold text-[var(--ink)] pb-3 border-b border-[var(--line)]">
                    {group.category}
                  </h3>
                  <ul className="space-y-3 text-base text-[var(--ink-2)]">
                    {(group.skills || []).map((skill) => (
                      <li key={skill} className="flex items-start gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rounded-full bg-[var(--gold)] shrink-0 mt-2"
                        />
                        <span className="text-[var(--ink)] font-medium min-w-0">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
};
