import { useState } from 'react';
import { ArrowUpRight, Mail, MessageSquare, Phone, Settings2, ShoppingBag } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { OFFICIAL_CONTACT } from '../data/siteData';
import {
  buildFullWhatsAppUrl,
  sanitizeFullWhatsAppNumber,
} from '../utils/enquiry';
import { EnquiryWizardForm } from '../components/EnquiryWizardForm';
import { A3Text } from '../components/BrandMark';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

const WA_STORAGE_KEY = 'a3_configured_whatsapp';

/**
 * Editorial Contact page (/contact) preserving official email, phone (9216031379),
 * configurable WhatsApp direct chat (+919216031379), and the 5-step enquiry wizard.
 */
export function ContactPage() {
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service');

  const [savedWa, setSavedWa] = useState<string>(() => {
    try {
      return window.localStorage.getItem(WA_STORAGE_KEY) || OFFICIAL_CONTACT.whatsappNumber;
    } catch {
      return OFFICIAL_CONTACT.whatsappNumber;
    }
  });
  const [waDraft, setWaDraft] = useState(savedWa);
  const [showWaConfig, setShowWaConfig] = useState(false);
  const [waError, setWaError] = useState<string | null>(null);

  const activeWhatsAppUrl = buildFullWhatsAppUrl(savedWa);

  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waDraft.trim()) {
      setSavedWa('');
      setWaError(null);
      try {
        window.localStorage.removeItem(WA_STORAGE_KEY);
      } catch {
        // ignore
      }
      setShowWaConfig(false);
      return;
    }
    const sanitized = sanitizeFullWhatsAppNumber(waDraft);
    if (!sanitized) {
      setWaError(
        'Enter a complete 10–15 digit phone number including country code (e.g. 919XXXXXXXXX).'
      );
      return;
    }
    setSavedWa(sanitized);
    setWaDraft(sanitized);
    setWaError(null);
    try {
      window.localStorage.setItem(WA_STORAGE_KEY, sanitized);
    } catch {
      // ignore
    }
    setShowWaConfig(false);
  };

  return (
    <div className="pt-28 pb-24 bg-[#FFFFFF] text-[#1B201E]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-14">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-[#757B75]">
            Contact <A3Text /> Cube Technologies
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-tight leading-[1.06] text-[#1B201E]">
            Let&apos;s build something thoughtful together.
          </h1>
          <p className="text-base sm:text-lg text-[#545B56] leading-relaxed">
            Reach us directly using our official contact details or complete the project
            consultation form below.
          </p>
        </div>

        {/* Official Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="editorial-surface rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#CFDBE1] bg-[#F0F4F6] text-[#2F5061]">
                <Mail className="h-5 w-5" />
              </div>
              <p className="text-xs text-[#757B75]">Official Email</p>
              <p className="text-base font-medium text-[#1B201E] break-all">
                {OFFICIAL_CONTACT.email}
              </p>
            </div>
            <a
              href={OFFICIAL_CONTACT.emailHref}
              className="inline-flex items-center justify-between rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-5 py-2.5 text-xs font-medium text-[#1B201E] hover:border-[#1B201E] transition-colors"
            >
              <span>Email Us</span>
              <ArrowUpRight className="h-4 w-4 text-[#2F5061]" />
            </a>
          </div>

          <div className="editorial-surface rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2D4C0] bg-[#F8F4EE] text-[#8F6A3B]">
                <Phone className="h-5 w-5" />
              </div>
              <p className="text-xs text-[#757B75]">Official Phone</p>
              <p className="text-base font-medium text-[#1B201E] tabular-nums tracking-wide">
                {OFFICIAL_CONTACT.phoneDisplay}
              </p>
            </div>
            <a
              href={OFFICIAL_CONTACT.phoneHref}
              className="inline-flex items-center justify-between rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-5 py-2.5 text-xs font-medium text-[#1B201E] hover:border-[#1B201E] transition-colors"
            >
              <span>Call Us</span>
              <ArrowUpRight className="h-4 w-4 text-[#8F6A3B]" />
            </a>
          </div>

          <div className="editorial-surface rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D6DEC8] bg-[#F3F5EE] text-[#596A42]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowWaConfig((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E2DA] px-3 py-1.5 text-[11px] font-medium text-[#545B56] hover:text-[#1B201E] hover:border-[#ABA69B] cursor-pointer"
                >
                  <Settings2 className="h-3 w-3" />
                  <span>Configure</span>
                </button>
              </div>
              <p className="text-xs text-[#757B75]">WhatsApp Direct</p>
              <p className="text-sm text-[#545B56] leading-relaxed">
                {activeWhatsAppUrl
                  ? `Configured for +${savedWa}.`
                  : 'Disabled until a complete 10–15 digit phone number with country code is configured.'}
              </p>
            </div>

            {showWaConfig ? (
              <form onSubmit={handleSaveWhatsApp} className="space-y-2.5">
                <input
                  type="tel"
                  value={waDraft}
                  onChange={(e) => setWaDraft(e.target.value)}
                  placeholder="e.g. 9198XXXXXXXX"
                  className="w-full rounded-xl border border-[#D4CFC4] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#1B201E] placeholder:text-[#757B75] focus:border-[#2F5061] focus:outline-none"
                />
                {waError && <p className="text-[11px] text-rose-700">{waError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#1B201E] px-4 py-2 text-xs font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  Save Number
                </button>
              </form>
            ) : activeWhatsAppUrl ? (
              <a
                href={activeWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-full border border-[#596A42] bg-[#596A42] px-5 py-2.5 text-xs font-medium text-white hover:opacity-90 transition-opacity"
              >
                <span>Open WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center rounded-full border border-[#E6E2DA] bg-[#F7F6F3] px-4 py-2.5 text-xs font-medium text-[#757B75] cursor-not-allowed"
              >
                Add Full Number To Enable
              </button>
            )}
          </div>
        </div>

        {/* Official WhatsApp Business Catalogue */}
        <div className="editorial-surface rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C6E0D2] bg-[#EFF7F2] text-[#1F7A4C]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-[#757B75]">Official WhatsApp Business Catalogue</p>
              <p className="text-sm sm:text-base text-[#1B201E]">
                Browse our services and solutions directly on WhatsApp.
              </p>
            </div>
          </div>
          <a
            href={OFFICIAL_CONTACT.whatsappCatalogueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1F7A4C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#17603B] whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>View Our Catalogue</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Multi-Step Consultation Form */}
        <EnquiryWizardForm preselectedService={preselectedService} />
      </div>
    </div>
  );
}
