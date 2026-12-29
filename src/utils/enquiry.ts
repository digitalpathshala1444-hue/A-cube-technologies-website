export interface FullEnquiryValues {
  // Section A — Personal Information
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  company: string;
  role: string;
  // Section B — Multi-select Services
  services: string[];
  // Section C — Project Details
  projectName: string;
  description: string;
  projectPurpose: string;
  hasExistingSite: string;
  existingUrl: string;
  // Section D — Project Preferences
  budget: string;
  timeline: string;
  contactMethod: string;
  additionalInfo: string;
}

export type FullEnquiryErrors = Partial<Record<keyof FullEnquiryValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const INITIAL_ENQUIRY_VALUES: FullEnquiryValues = {
  fullName: '',
  email: '',
  phone: '',
  whatsapp: '',
  company: '',
  role: '',
  services: [],
  projectName: '',
  description: '',
  projectPurpose: '',
  hasExistingSite: '',
  existingUrl: '',
  budget: '',
  timeline: '',
  contactMethod: 'Email',
  additionalInfo: '',
};

/**
 * Validates a single URL only when provided, rejecting non-http(s) schemes.
 */
export function isValidOptionalWebUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Validates one step (0 = Personal, 1 = Services, 2 = Project Details, 3 = Preferences).
 */
export function validateEnquiryStep(step: number, values: FullEnquiryValues): FullEnquiryErrors {
  const errors: FullEnquiryErrors = {};

  if (step === 0) {
    if (values.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!values.email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    const phoneDigits = values.phone.replace(/\D/g, '');
    if (!values.phone.trim()) {
      errors.phone = 'Please enter your phone number.';
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = 'Please enter a valid phone number (7 to 15 digits).';
    }
    if (values.whatsapp.trim()) {
      const waDigits = values.whatsapp.replace(/\D/g, '');
      if (waDigits.length < 10 || waDigits.length > 15) {
        errors.whatsapp = 'Include country code for a valid WhatsApp number (10 to 15 digits).';
      }
    }
  }

  if (step === 1) {
    if (values.services.length === 0) {
      errors.services = 'Please select at least one service you are looking for.';
    }
  }

  if (step === 2) {
    if (values.description.trim().length < 15) {
      errors.description = 'Please describe your requirement in detail (at least 15 characters).';
    }
    if (values.hasExistingSite === 'Yes' && values.existingUrl.trim() && !isValidOptionalWebUrl(values.existingUrl)) {
      errors.existingUrl = 'Please enter a valid website URL (e.g. https://example.com).';
    }
  }

  return errors;
}

/**
 * Validates the entire consultation enquiry payload across all steps.
 */
export function validateFullEnquiry(values: FullEnquiryValues): FullEnquiryErrors {
  return {
    ...validateEnquiryStep(0, values),
    ...validateEnquiryStep(1, values),
    ...validateEnquiryStep(2, values),
    ...validateEnquiryStep(3, values),
  };
}

/**
 * Validates a complete international WhatsApp number (10–15 digits).
 * Intentionally rejects shorter numbers such as 9-digit local numbers so WhatsApp stays safely disabled until configured.
 */
export function sanitizeFullWhatsAppNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}

/**
 * Builds a complete mailto URI targeting a3technologies3@gmail.com with the structured enquiry.
 */
export function buildEnquiryMailtoUrl(recipient: string, values: FullEnquiryValues): string {
  const subject = values.projectName.trim()
    ? `Project Enquiry: ${values.projectName.trim()} — A³ Cube Technologies`
    : `Project Enquiry from ${values.fullName.trim() || 'Website Visitor'} — A³ Cube Technologies`;

  const lines = [
    'Hello A³ Cube Technologies,',
    '',
    `Full Name: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    `Phone: ${values.phone.trim()}`,
    values.whatsapp.trim() ? `WhatsApp: ${values.whatsapp.trim()}` : null,
    values.company.trim() ? `Company / Organization: ${values.company.trim()}` : null,
    values.role.trim() ? `Role: ${values.role.trim()}` : null,
    '',
    `Services Required: ${values.services.join(', ')}`,
    values.projectName.trim() ? `Project Name: ${values.projectName.trim()}` : null,
    values.projectPurpose ? `Purpose: ${values.projectPurpose}` : null,
    values.hasExistingSite ? `Existing Website/App: ${values.hasExistingSite}` : null,
    values.existingUrl.trim() ? `Existing URL: ${values.existingUrl.trim()}` : null,
    '',
    'Project Requirement:',
    values.description.trim(),
    '',
    values.budget ? `Expected Budget: ${values.budget}` : null,
    values.timeline ? `Expected Timeline: ${values.timeline}` : null,
    values.contactMethod ? `Preferred Contact: ${values.contactMethod}` : null,
    values.additionalInfo.trim() ? `\nAdditional Information:\n${values.additionalInfo.trim()}` : null,
  ].filter((line): line is string => line !== null);

  return `mailto:${encodeURIComponent(recipient.trim())}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Builds a WhatsApp link when a complete 10–15 digit number is configured.
 */
export function buildFullWhatsAppUrl(
  configuredNumber: string,
  values?: Partial<FullEnquiryValues>
): string | null {
  const sanitized = sanitizeFullWhatsAppNumber(configuredNumber);
  if (!sanitized) return null;

  const lines = ['Hello A³ Cube Technologies,'];
  if (values?.fullName?.trim()) lines.push(`Name: ${values.fullName.trim()}`);
  if (values?.services?.length) lines.push(`Services: ${values.services.join(', ')}`);
  if (values?.projectName?.trim()) lines.push(`Project: ${values.projectName.trim()}`);
  if (values?.description?.trim()) lines.push(`Details: ${values.description.trim()}`);
  if (lines.length === 1) lines.push('I would like to discuss a project.');

  return `https://wa.me/${sanitized}?text=${encodeURIComponent(lines.join('\n'))}`;
}
