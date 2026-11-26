import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Loader2,
  MapPin,
  X,
} from 'lucide-react';
import {
  BUDGET_TIERS,
  INQUIRY_SCOPES,
  SOCIAL_LINKS,
  STUDIO_LOCATIONS,
} from '../data/projects';
import type { InquiryFormData, InquiryValidationErrors } from '../types';
import { validateInquiryForm } from '../utils/portfolioLogic';
import { soundEngine } from '../utils/soundEngine';

function formatLocalTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return '12:00:00';
  }
}

export function ContactView() {
  const [activeStudioId, setActiveStudioId] = useState<'la' | 'ams'>('la');
  const [localTime, setLocalTime] = useState(() =>
    formatLocalTime('America/Los_Angeles'),
  );
  const [copied, setCopied] = useState(false);
  const [activeSocial, setActiveSocial] = useState<
    (typeof SOCIAL_LINKS)[number] | null
  >(null);

  const [formData, setFormData] = useState<InquiryFormData>({
    name: '',
    email: '',
    company: '',
    scopes: [],
    budget: '$50K–$100K',
    brief: '',
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    refId: string;
    name: string;
    email: string;
    budget: string;
    scopes: string[];
  } | null>(null);

  const activeStudio =
    STUDIO_LOCATIONS.find((s) => s.id === activeStudioId) ?? STUDIO_LOCATIONS[0];

  useEffect(() => {
    setLocalTime(formatLocalTime(activeStudio.timezone));
    const timer = window.setInterval(() => {
      setLocalTime(formatLocalTime(activeStudio.timezone));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeStudio.timezone]);

  const handleCopyEmail = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText('hello@activetheory.net');
    } catch {
      // Fallback copy for restricted clipboard permissions
      const input = document.createElement('input');
      input.value = 'hello@activetheory.net';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const toggleScope = (scope: string) => {
    soundEngine.playClick();
    setFormData((prev) => {
      const exists = prev.scopes.includes(scope);
      const nextScopes = exists
        ? prev.scopes.filter((s) => s !== scope)
        : [...prev.scopes, scope];
      return { ...prev, scopes: nextScopes };
    });
    setErrors((prev) => ({ ...prev, scopes: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryForm(formData);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      soundEngine.playHover();
      return;
    }

    soundEngine.playTransition();
    setSubmitting(true);

    window.setTimeout(() => {
      const refNum = Math.floor(100000 + Math.random() * 899999);
      setReceipt({
        refId: `AT-2026-${refNum}`,
        name: formData.name.trim(),
        email: formData.email.trim(),
        budget: formData.budget,
        scopes: [...formData.scopes],
      });
      setSubmitting(false);
    }, 650);
  };

  const handleResetForm = () => {
    soundEngine.playClick();
    setReceipt(null);
    setErrors({});
    setFormData({
      name: '',
      email: '',
      company: '',
      scopes: [],
      budget: '$50K–$100K',
      brief: '',
    });
  };

  return (
    <main className="relative z-10 min-h-screen pt-24 pb-36 px-5 sm:px-8 flex flex-col justify-between">
      <div className="max-w-[1320px] w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: Studio Info & Locations */}
          <section className="lg:col-span-5 space-y-8">
            <div>
              <span className="font-mono-tech text-[11px] text-[#2DD4BF] block mb-3">
                New Business &amp; Collaborations
              </span>
              <h1
                className="font-display font-semibold text-[#F5F5F7] leading-[0.95] tracking-[-0.035em]"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.4rem)' }}
              >
                LET’S BUILD THE IMPOSSIBLE.
              </h1>
              <p className="mt-5 text-[15px] sm:text-[16px] text-[#A1A6B3] leading-relaxed max-w-md">
                Partner directly with our in-house creative directors, GLSL
                engineers, and spatial designers in Venice or Amsterdam.
              </p>
            </div>

            {/* Direct Copyable Email Button */}
            <div className="space-y-2.5">
              <span className="font-mono-tech text-[10px] text-[#6B7280] block">
                DIRECT STUDIO LINE
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="COPY"
                className="at-glass group w-full sm:w-auto inline-flex items-center justify-between gap-4 px-5 py-3.5 rounded-full hover:border-[#A970FF]/65 transition-all"
              >
                <span className="font-display text-lg sm:text-xl font-medium text-[#F5F5F7]">
                  hello@activetheory.net
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-[#2DD4BF]">
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>COPIED TO CLIPBOARD</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>COPY</span>
                    </>
                  )}
                </span>
              </button>
            </div>

            {/* Interactive Studio Tabs: LOS ANGELES (HQ) & AMSTERDAM */}
            <div className="at-glass rounded-2xl p-6 space-y-5">
              <div
                role="tablist"
                aria-label="Active Theory studio locations"
                className="flex items-center gap-2 p-1 rounded-full bg-white/[0.04] border border-white/10"
              >
                {STUDIO_LOCATIONS.map((studio) => {
                  const selected = studio.id === activeStudioId;
                  return (
                    <button
                      key={studio.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveStudioId(studio.id);
                      }}
                      className={`flex-1 h-9 px-3 rounded-full font-mono-tech text-[11px] transition-all whitespace-nowrap ${
                        selected
                          ? 'bg-[#A970FF] text-[#0B0B0B] font-semibold'
                          : 'text-[#A1A6B3] hover:text-[#F5F5F7]'
                      }`}
                    >
                      {studio.label}
                    </button>
                  );
                })}
              </div>

              <div role="tabpanel" className="space-y-4">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2 text-[#2DD4BF]">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-mono-tech text-[11px]">
                      LOCAL STUDIO TIME
                    </span>
                  </div>
                  <span
                    data-testid="studio-clock"
                    className="font-mono text-lg font-medium text-[#F5F5F7] tabular-nums"
                  >
                    {localTime}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-start gap-2.5 text-sm text-[#F5F5F7]">
                    <MapPin
                      className="w-4 h-4 text-[#A970FF] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium">{activeStudio.address}</p>
                      {activeStudio.phone && (
                        <p className="text-[#A1A6B3] font-mono text-xs mt-1 tabular-nums">
                          {activeStudio.phone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[#6B7280]">
                  <span className="tabular-nums">{activeStudio.coordinates}</span>
                  <span className="text-[#A1A6B3]">{activeStudio.statusNote}</span>
                </div>
              </div>
            </div>

            {/* Social Links with Clean Preview State */}
            <div>
              <span className="font-mono-tech text-[10px] text-[#6B7280] block mb-3">
                NETWORK CHANNELS
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {SOCIAL_LINKS.map((social) => (
                  <button
                    key={social.name}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveSocial(social);
                    }}
                    className="at-glass px-4 py-3 rounded-xl flex items-center justify-between text-left hover:border-[#A970FF]/55 transition-colors group"
                  >
                    <span className="font-mono-tech text-[11px] text-[#F5F5F7]">
                      {social.name}
                    </span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[#A1A6B3] group-hover:text-[#A970FF] transition-colors"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Interactive Project Inquiry Form */}
          <section className="lg:col-span-7">
            <div className="at-glass rounded-2xl p-6 sm:p-8 md:p-10">
              {receipt ? (
                <div
                  data-testid="inquiry-receipt"
                  className="py-6 space-y-6 animate-wipe-in"
                >
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2DD4BF]/15 border border-[#2DD4BF]/40 font-mono-tech text-[11px] text-[#2DD4BF]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>TRANSMISSION RECEIVED</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F5F7]">
                    Thank you, {receipt.name}.
                  </h2>
                  <p className="text-[15px] text-[#A1A6B3] leading-relaxed max-w-lg">
                    Your project brief has been logged with our executive
                    production desk. Expect a direct reply at{' '}
                    <span className="text-[#F5F5F7]">{receipt.email}</span>{' '}
                    within 24 business hours.
                  </p>

                  <div className="rounded-xl bg-[#07090F] border border-white/10 p-5 space-y-3 font-mono text-xs">
                    <div className="flex justify-between gap-4 border-b border-white/10 pb-2.5">
                      <span className="text-[#6B7280]">REFERENCE ID</span>
                      <span className="text-[#E5C17B] tabular-nums">
                        {receipt.refId}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-white/10 pb-2.5">
                      <span className="text-[#6B7280]">BUDGET TIER</span>
                      <span className="text-[#F5F5F7]">{receipt.budget}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#6B7280]">SELECTED SCOPE</span>
                      <span className="text-[#2DD4BF] text-right">
                        {receipt.scopes.join(', ')}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="h-11 px-6 rounded-full border border-white/18 hover:border-[#A970FF]/65 font-mono-tech text-xs text-[#F5F5F7] transition-colors"
                  >
                    Submit Another Brief
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F5F7]">
                      Start a Project
                    </h2>
                    <p className="mt-1.5 text-sm text-[#A1A6B3]">
                      Share your timeline, ambitions, and interactive scope.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block font-mono-tech text-[11px] text-[#A1A6B3] mb-2"
                      >
                        Name *
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => {
                          setFormData((p) => ({ ...p, name: e.target.value }));
                          setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Maya Lin"
                        aria-invalid={Boolean(errors.name)}
                        className={`w-full h-11 px-4 rounded-xl bg-white/[0.04] border text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:outline-none transition-colors ${
                          errors.name
                            ? 'border-rose-400/80'
                            : 'border-white/12 focus:border-[#A970FF]/70'
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-rose-300" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block font-mono-tech text-[11px] text-[#A1A6B3] mb-2"
                      >
                        Email *
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData((p) => ({ ...p, email: e.target.value }));
                          setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="maya@company.com"
                        aria-invalid={Boolean(errors.email)}
                        className={`w-full h-11 px-4 rounded-xl bg-white/[0.04] border text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:outline-none transition-colors ${
                          errors.email
                            ? 'border-rose-400/80'
                            : 'border-white/12 focus:border-[#A970FF]/70'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-300" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-company"
                      className="block font-mono-tech text-[11px] text-[#A1A6B3] mb-2"
                    >
                      Company / Brand
                    </label>
                    <input
                      id="inquiry-company"
                      type="text"
                      value={formData.company}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, company: e.target.value }))
                      }
                      placeholder="Optional organization name"
                      className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#A970FF]/70 text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Multi-Select Project Scope Pills */}
                  <div>
                    <span className="block font-mono-tech text-[11px] text-[#A1A6B3] mb-2.5">
                      Project Scope *
                    </span>
                    <div
                      role="group"
                      aria-label="Select project scope"
                      className="flex flex-wrap gap-2"
                    >
                      {INQUIRY_SCOPES.map((scope) => {
                        const selected = formData.scopes.includes(scope);
                        return (
                          <button
                            key={scope}
                            type="button"
                            onClick={() => toggleScope(scope)}
                            aria-pressed={selected}
                            className={`h-9 px-4 rounded-full font-mono-tech text-[11px] border transition-all whitespace-nowrap ${
                              selected
                                ? 'bg-[#A970FF]/24 border-[#A970FF] text-[#F5F5F7]'
                                : 'bg-white/[0.03] border-white/12 text-[#A1A6B3] hover:border-white/30 hover:text-[#F5F5F7]'
                            }`}
                          >
                            {scope}
                          </button>
                        );
                      })}
                    </div>
                    {errors.scopes && (
                      <p className="mt-1.5 text-xs text-rose-300" role="alert">
                        {errors.scopes}
                      </p>
                    )}
                  </div>

                  {/* Estimated Budget Selector */}
                  <div>
                    <span className="block font-mono-tech text-[11px] text-[#A1A6B3] mb-2.5">
                      Estimated Budget
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Estimated budget"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    >
                      {BUDGET_TIERS.map((tier) => {
                        const selected = formData.budget === tier;
                        return (
                          <button
                            key={tier}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              soundEngine.playClick();
                              setFormData((p) => ({ ...p, budget: tier }));
                            }}
                            className={`h-10 px-3 rounded-xl font-mono text-xs border transition-all whitespace-nowrap tabular-nums ${
                              selected
                                ? 'bg-[#2DD4BF]/18 border-[#2DD4BF] text-[#F5F5F7]'
                                : 'bg-white/[0.03] border-white/12 text-[#A1A6B3] hover:border-white/30 hover:text-[#F5F5F7]'
                            }`}
                          >
                            {tier}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Project Brief */}
                  <div>
                    <label
                      htmlFor="inquiry-brief"
                      className="block font-mono-tech text-[11px] text-[#A1A6B3] mb-2"
                    >
                      Project Brief *
                    </label>
                    <textarea
                      id="inquiry-brief"
                      rows={4}
                      value={formData.brief}
                      onChange={(e) => {
                        setFormData((p) => ({ ...p, brief: e.target.value }));
                        setErrors((p) => ({ ...p, brief: undefined }));
                      }}
                      placeholder="Describe the experience you want to create, launch window, and key goals..."
                      aria-invalid={Boolean(errors.brief)}
                      className={`w-full p-4 rounded-xl bg-white/[0.04] border text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:outline-none transition-colors resize-none ${
                        errors.brief
                          ? 'border-rose-400/80'
                          : 'border-white/12 focus:border-[#A970FF]/70'
                      }`}
                    />
                    {errors.brief && (
                      <p className="mt-1.5 text-xs text-rose-300" role="alert">
                        {errors.brief}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="at-cta-glow w-full sm:w-auto inline-flex items-center justify-center gap-3 h-12 px-8 rounded-full bg-[#A970FF] hover:bg-[#b887ff] disabled:opacity-65 text-[#0B0B0B] font-mono-tech text-xs font-semibold transition-all whitespace-nowrap"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>TRANSMITTING...</span>
                      </>
                    ) : (
                      <>
                        <span>TRANSMIT INQUIRY</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>

        {/* Single-Line Technical Footer */}
        <footer className="mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-tech text-[10px] sm:text-[11px] text-[#6B7280]">
          <span>© 2026 ACTIVE THEORY — VENICE / AMSTERDAM</span>
          <span className="text-[#A1A6B3]">DREAMWAVE ENGINE v6</span>
          <span>SPACEBAR: SWITCH REALITY</span>
        </footer>
      </div>

      {/* Social External Preview Modal (avoids window.open inside iframe) */}
      {activeSocial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSocial.name} channel preview`}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75"
          onClick={() => setActiveSocial(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl at-glass p-6 space-y-4 border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-xs text-[#2DD4BF]">
                {activeSocial.name}
              </span>
              <button
                type="button"
                onClick={() => setActiveSocial(null)}
                aria-label="Close channel preview"
                className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#F5F5F7]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              {activeSocial.handle}
            </h3>
            <p className="text-sm text-[#A1A6B3] leading-relaxed">
              {activeSocial.previewNote}
            </p>
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-white/10">
              <span className="font-mono text-xs text-[#6B7280] truncate">
                {activeSocial.url}
              </span>
              <a
                href={activeSocial.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A970FF] text-[#0B0B0B] font-mono-tech text-[11px] font-semibold whitespace-nowrap shrink-0"
              >
                <span>Open Link</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
