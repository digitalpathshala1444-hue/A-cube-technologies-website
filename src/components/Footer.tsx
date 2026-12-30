import { ArrowUpRight, Mail, MessageSquare, Phone, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EDITORIAL_SERVICES } from '../data/editorialServices';
import { NAV_ROUTES, OFFICIAL_CONTACT } from '../data/siteData';
import { buildFullWhatsAppUrl } from '../utils/enquiry';
import { A3Text, BrandLogo } from './BrandMark';

/**
 * Quiet editorial footer preserving official contact details, WhatsApp chat,
 * all six dedicated services, and main site routes.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const whatsappUrl = buildFullWhatsAppUrl(OFFICIAL_CONTACT.whatsappNumber);

  const toTitleCase = (raw: string) =>
    raw
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  return (
    <footer className="border-t border-[#E6E2DA] bg-[#F7F6F3] text-[#1B201E]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-3 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <BrandLogo size="sm" className="h-10 w-auto" />
              <div className="flex flex-col leading-tight">
                <span className="font-display text-base font-medium text-[#1B201E]">
                  <A3Text /> Cube Technologies
                </span>
                <span className="text-xs text-[#757B75]">
                  Engineering the Digital Future.
                </span>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#545B56]">
              Thoughtful websites, mobile applications, WhatsApp and Telegram bots, POS and billing
              software, and focused web pages.
            </p>
          </div>

          {/* Services column */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-semibold text-[#1B201E]">
              Services
            </h3>
            <ul className="space-y-2.5">
              {EDITORIAL_SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="text-sm text-[#545B56] transition-colors hover:text-[#1B201E]"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold text-[#1B201E]">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {NAV_ROUTES.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-[#545B56] transition-colors hover:text-[#1B201E]"
                  >
                    {toTitleCase(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact column */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-semibold text-[#1B201E]">
              Official Contact
            </h3>
            <div className="space-y-2.5">
              <a
                href={OFFICIAL_CONTACT.emailHref}
                className="group flex items-center gap-2.5 rounded-xl border border-[#E6E2DA] bg-[#FFFFFF] px-4 py-3 text-[13px] text-[#1B201E] transition-colors hover:border-[#ABA69B]"
              >
                <Mail className="h-4 w-4 text-[#2F5061] shrink-0" />
                <span className="whitespace-nowrap">{OFFICIAL_CONTACT.email}</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-[#757B75] shrink-0" />
              </a>
              <a
                href={OFFICIAL_CONTACT.phoneHref}
                className="group flex items-center gap-2.5 rounded-xl border border-[#E6E2DA] bg-[#FFFFFF] px-4 py-3 text-sm text-[#1B201E] transition-colors hover:border-[#ABA69B]"
              >
                <Phone className="h-4 w-4 text-[#8F6A3B] shrink-0" />
                <span className="tabular-nums">{OFFICIAL_CONTACT.phoneDisplay}</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-[#757B75] shrink-0" />
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 rounded-xl border border-[#D6DEC8] bg-[#F3F5EE] px-4 py-3 text-sm text-[#354025] transition-colors hover:border-[#596A42]"
                >
                  <MessageSquare className="h-4 w-4 text-[#596A42] shrink-0" />
                  <span>WhatsApp Chat</span>
                  <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-[#596A42] shrink-0" />
                </a>
              )}
              <a
                href={OFFICIAL_CONTACT.whatsappCatalogueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 rounded-xl border border-[#C6E0D2] bg-[#EFF7F2] px-4 py-3 text-sm text-[#155233] transition-colors hover:border-[#1F7A4C]"
              >
                <ShoppingBag className="h-4 w-4 text-[#1F7A4C] shrink-0" />
                <span>View Our Catalogue</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-[#1F7A4C] shrink-0" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#E6E2DA] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#757B75]">
          <p>
            © {year} <A3Text /> Cube Technologies. All rights reserved.
          </p>
          <p>Engineering the Digital Future.</p>
        </div>
      </div>
    </footer>
  );
}
