import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  CONTACT_METHOD_OPTIONS,
  ENQUIRY_SERVICE_OPTIONS,
  EXISTING_SITE_OPTIONS,
  OFFICIAL_CONTACT,
  PROJECT_PURPOSE_OPTIONS,
  TIMELINE_OPTIONS,
} from '../data/siteData';
import {
  buildEnquiryMailtoUrl,
  INITIAL_ENQUIRY_VALUES,
  validateEnquiryStep,
  validateFullEnquiry,
  type FullEnquiryErrors,
  type FullEnquiryValues,
} from '../utils/enquiry';
import { A3Text } from './BrandMark';

interface EnquiryWizardFormProps {
  preselectedService?: string | null;
}

interface SubmissionOutcome {
  delivered: boolean;
  status: string;
  message: string;
  recipient?: string;
}

const STEPS = [
  { id: 0, label: 'Your Details', short: '01' },
  { id: 1, label: 'Services', short: '02' },
  { id: 2, label: 'Project Scope', short: '03' },
  { id: 3, label: 'Preferences', short: '04' },
  { id: 4, label: 'Review', short: '05' },
] as const;

const INPUT_CLASS =
  'w-full rounded-xl border border-[#D8D3C9] bg-[#FFFFFF] px-4 py-3 text-sm text-[#1B201E] placeholder:text-[#757B75] transition-colors focus:border-[#2F5061] focus:outline-none focus:ring-2 focus:ring-[#2F5061]/15';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#1B201E] mb-2';

/**
 * Large, multi-step corporate project consultation enquiry form.
 * Submits to POST /api/enquiries and reports delivery status honestly.
 */
export function EnquiryWizardForm({ preselectedService }: EnquiryWizardFormProps) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<FullEnquiryValues>(() => {
    if (
      preselectedService &&
      ENQUIRY_SERVICE_OPTIONS.some((opt) => opt === preselectedService)
    ) {
      return { ...INITIAL_ENQUIRY_VALUES, services: [preselectedService] };
    }
    return INITIAL_ENQUIRY_VALUES;
  });
  const [errors, setErrors] = useState<FullEnquiryErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<SubmissionOutcome | null>(null);

  useEffect(() => {
    if (
      preselectedService &&
      ENQUIRY_SERVICE_OPTIONS.some((opt) => opt === preselectedService)
    ) {
      setValues((prev) =>
        prev.services.includes(preselectedService)
          ? prev
          : { ...prev, services: [...prev.services, preselectedService] }
      );
    }
  }, [preselectedService]);

  const updateField = <K extends keyof FullEnquiryValues>(
    field: K,
    value: FullEnquiryValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const toggleService = (option: string) => {
    setValues((prev) => {
      const exists = prev.services.includes(option);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((s) => s !== option)
          : [...prev.services, option],
      };
    });
    if (errors.services) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.services;
        return next;
      });
    }
  };

  const goNext = () => {
    const stepErrors = validateEnquiryStep(step, values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((prev) => Math.min(STEPS.length - 1, prev + 1));
  };

  const goBack = () => {
    setErrors({});
    setStep((prev) => Math.max(0, prev - 1));
  };

  const jumpToStep = (target: number) => {
    setErrors({});
    setStep(target);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const allErrors = validateFullEnquiry(values);
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      if (allErrors.fullName || allErrors.email || allErrors.phone || allErrors.whatsapp) {
        setStep(0);
      } else if (allErrors.services) {
        setStep(1);
      } else if (allErrors.description || allErrors.existingUrl) {
        setStep(2);
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as {
        delivered?: boolean;
        status?: string;
        message?: string;
        recipient?: string;
        error?: string;
        errors?: FullEnquiryErrors;
      } | null;

      if (!response.ok) {
        if (data?.errors) {
          setErrors(data.errors);
        }
        setSubmitError(
          data?.error ||
            'Could not submit your enquiry right now. Your details are still saved here—please try again or email us directly.'
        );
        return;
      }

      setOutcome({
        delivered: Boolean(data?.delivered),
        status: data?.status || 'pending_email_config',
        message:
          data?.message ||
          `Your enquiry has been validated. Direct email delivery to ${OFFICIAL_CONTACT.email} requires server mail configuration.`,
        recipient: data?.recipient || OFFICIAL_CONTACT.email,
      });
    } catch {
      setSubmitError(
        'Network error while submitting your enquiry. All your entered details are preserved—please retry or use the direct email option below.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setOutcome(null);
    setSubmitError(null);
    setErrors({});
    setStep(0);
    setValues(INITIAL_ENQUIRY_VALUES);
  };

  const mailtoFallback = buildEnquiryMailtoUrl(OFFICIAL_CONTACT.email, values);
  const progressPercent = ((step + 1) / STEPS.length) * 100;

  if (outcome) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="editorial-surface rounded-2xl p-8 sm:p-12 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${
              outcome.delivered
                ? 'border-[#D6DEC8] bg-[#F3F5EE] text-[#596A42]'
                : 'border-[#CFDBE1] bg-[#F0F4F6] text-[#2F5061]'
            }`}
          >
            {outcome.delivered ? (
              <CheckCircle2 className="h-7 w-7" />
            ) : (
              <AlertCircle className="h-7 w-7" />
            )}
          </div>
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#757B75]">
              {outcome.delivered ? 'Enquiry dispatched' : 'Server mail not configured'}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1B201E]">
              {outcome.delivered
                ? 'Thank you—your project enquiry has been sent.'
                : 'Enquiry validated—email delivery needs one more step.'}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#545B56] max-w-2xl">
              {outcome.message}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-[#E6E2DA] bg-[#F7F6F3] p-5 text-sm">
          <div>
            <p className="text-xs text-[#757B75] mb-1">Recipient Email</p>
            <a
              href={OFFICIAL_CONTACT.emailHref}
              className="inline-flex items-center gap-2 text-[#1B201E] hover:opacity-75 transition-opacity"
            >
              <Mail className="h-4 w-4 text-[#2F5061]" />
              {OFFICIAL_CONTACT.email}
            </a>
          </div>
          <div>
            <p className="text-xs text-[#757B75] mb-1">Official Phone</p>
            <a
              href={OFFICIAL_CONTACT.phoneHref}
              className="inline-flex items-center gap-2 text-[#1B201E] hover:opacity-75 transition-opacity tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#8F6A3B]" />
              {OFFICIAL_CONTACT.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-[#E6E2DA] bg-[#FFFFFF] p-5 space-y-2 text-xs text-[#545B56]">
          <p className="font-semibold text-[#1B201E]">Submitted Summary</p>
          <p>
            <span className="text-[#757B75]">Name:</span> {values.fullName} ({values.email})
          </p>
          <p>
            <span className="text-[#757B75]">Services:</span> {values.services.join(', ')}
          </p>
          {values.projectName && (
            <p>
              <span className="text-[#757B75]">Project:</span> {values.projectName}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={mailtoFallback}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B201E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-88 transition-opacity"
          >
            <Mail className="h-4 w-4" />
            Send via Email App
          </a>
          <button
            type="button"
            onClick={() => setOutcome(null)}
            className="inline-flex items-center gap-2 rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-5 py-3.5 text-xs font-medium text-[#1B201E] hover:border-[#1B201E] transition-colors cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Details
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-2 rounded-full border border-[#E6E2DA] px-5 py-3.5 text-xs font-medium text-[#545B56] hover:text-[#1B201E] transition-colors cursor-pointer"
          >
            Start New Enquiry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="editorial-surface-soft rounded-2xl p-6 sm:p-10 lg:p-12">
      {/* Header & progress bar */}
      <div className="space-y-6 mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2F5061]">
              Project consultation form
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-4xl font-medium tracking-tight text-[#1B201E]">
              Tell us what you need.
            </h2>
          </div>
          <p className="font-mono text-xs tabular-nums text-[#757B75]">
            Step {step + 1} of {STEPS.length}
          </p>
        </div>

        {/* Stepper */}
        <div className="space-y-3">
          <div className="h-1 w-full rounded-full bg-[#E6E2DA] overflow-hidden">
            <motion.div
              className="h-full bg-[#2F5061]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((item) => {
              const isCompleted = item.id < step;
              const isCurrent = item.id === step;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id <= step) jumpToStep(item.id);
                  }}
                  disabled={item.id > step}
                  className={`flex items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors ${
                    isCurrent
                      ? 'bg-[#FFFFFF] text-[#1B201E] border border-[#D4CFC4]'
                      : isCompleted
                        ? 'text-[#545B56] hover:bg-[#EFECE6] cursor-pointer'
                        : 'text-[#9A9E98] cursor-default'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-mono ${
                      isCompleted
                        ? 'bg-[#E5EEF1] text-[#2F5061]'
                        : isCurrent
                          ? 'bg-[#1B201E] text-white'
                          : 'bg-[#E6E2DA] text-[#757B75]'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : item.short}
                  </span>
                  <span className="hidden md:inline text-[11px] font-medium truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Animated step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                  Your details
                </h3>
                <p className="mt-1 text-sm text-[#545B56]">
                  Share how our team at <A3Text /> Cube Technologies can reach you.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="enq-fullName" className={LABEL_CLASS}>
                    Full Name <span className="text-[#8A5240]">*</span>
                  </label>
                  <input
                    id="enq-fullName"
                    type="text"
                    autoComplete="name"
                    value={values.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Your full name"
                    className={INPUT_CLASS}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-700">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enq-email" className={LABEL_CLASS}>
                    Email Address <span className="text-[#8A5240]">*</span>
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@company.com"
                    className={INPUT_CLASS}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-700">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enq-phone" className={LABEL_CLASS}>
                    Phone Number <span className="text-[#8A5240]">*</span>
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className={INPUT_CLASS}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-rose-700">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enq-whatsapp" className={LABEL_CLASS}>
                    WhatsApp Number <span className="font-normal text-[#757B75]">(Optional)</span>
                  </label>
                  <input
                    id="enq-whatsapp"
                    type="tel"
                    value={values.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    placeholder="Include country code if different"
                    className={INPUT_CLASS}
                  />
                  {errors.whatsapp && (
                    <p className="mt-1.5 text-xs text-rose-700">{errors.whatsapp}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enq-company" className={LABEL_CLASS}>
                    Company / Organization <span className="font-normal text-[#757B75]">(Optional)</span>
                  </label>
                  <input
                    id="enq-company"
                    type="text"
                    value={values.company}
                    onChange={(e) => updateField('company', e.target.value)}
                    placeholder="Business, institution, or startup name"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="enq-role" className={LABEL_CLASS}>
                    Your Role <span className="font-normal text-[#757B75]">(Optional)</span>
                  </label>
                  <input
                    id="enq-role"
                    type="text"
                    value={values.role}
                    onChange={(e) => updateField('role', e.target.value)}
                    placeholder="Founder, Manager, Director, Student..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                  What are you looking for?
                </h3>
                <p className="mt-1 text-sm text-[#545B56]">
                  Select one or more services that fit your project requirement.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {ENQUIRY_SERVICE_OPTIONS.map((option) => {
                  const selected = values.services.includes(option);
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleService(option)}
                      aria-pressed={selected}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#2F5061] bg-[#EDF2F4] text-[#1B201E]'
                          : 'border-[#E6E2DA] bg-[#FFFFFF] text-[#545B56] hover:border-[#ABA69B] hover:text-[#1B201E]'
                      }`}
                    >
                      <span className="leading-snug font-medium">{option}</span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          selected
                            ? 'border-[#2F5061] bg-[#2F5061] text-white'
                            : 'border-[#CFCBC2] bg-transparent'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.services && (
                <p className="text-xs text-rose-700">{errors.services}</p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                  Project details
                </h3>
                <p className="mt-1 text-sm text-[#545B56]">
                  Give us the context, goals, and features you have in mind.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="enq-projectName" className={LABEL_CLASS}>
                    Project Name <span className="font-normal text-[#757B75]">(Optional)</span>
                  </label>
                  <input
                    id="enq-projectName"
                    type="text"
                    value={values.projectName}
                    onChange={(e) => updateField('projectName', e.target.value)}
                    placeholder="Working title or brand name"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="enq-purpose" className={LABEL_CLASS}>
                    Project Purpose <span className="font-normal text-[#757B75]">(Optional)</span>
                  </label>
                  <select
                    id="enq-purpose"
                    value={values.projectPurpose}
                    onChange={(e) => updateField('projectPurpose', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">Select purpose...</option>
                    {PROJECT_PURPOSE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="enq-description" className={LABEL_CLASS}>
                  Describe Your Requirement <span className="text-[#8A5240]">*</span>
                </label>
                <textarea
                  id="enq-description"
                  value={values.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Tell us about your goals, key features, users, or integrations..."
                  className={`${INPUT_CLASS} min-h-[180px] resize-y leading-relaxed`}
                />
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  {errors.description ? (
                    <p className="text-rose-700">{errors.description}</p>
                  ) : (
                    <p className="text-[#757B75]">Minimum 15 characters recommended detail.</p>
                  )}
                  <span className="font-mono tabular-nums text-[#757B75]">
                    {values.description.trim().length} chars
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <span className={LABEL_CLASS}>Existing Website / App?</span>
                <div className="flex flex-wrap gap-2.5">
                  {EXISTING_SITE_OPTIONS.map((opt) => {
                    const active = values.hasExistingSite === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => updateField('hasExistingSite', opt)}
                        className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1B201E] bg-[#1B201E] text-white'
                            : 'border-[#D8D3C9] bg-[#FFFFFF] text-[#545B56] hover:border-[#1B201E] hover:text-[#1B201E]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {values.hasExistingSite === 'Yes' && (
                <div>
                  <label htmlFor="enq-existingUrl" className={LABEL_CLASS}>
                    Existing Website / App URL
                  </label>
                  <input
                    id="enq-existingUrl"
                    type="url"
                    value={values.existingUrl}
                    onChange={(e) => updateField('existingUrl', e.target.value)}
                    placeholder="https://your-existing-site.com"
                    className={INPUT_CLASS}
                  />
                  {errors.existingUrl && (
                    <p className="mt-1.5 text-xs text-rose-700">{errors.existingUrl}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                  Preferences &amp; notes
                </h3>
                <p className="mt-1 text-sm text-[#545B56]">
                  Help us align on scope, schedule, and how you prefer to communicate.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="enq-budget" className={LABEL_CLASS}>
                    Expected Budget (INR)
                  </label>
                  <select
                    id="enq-budget"
                    value={values.budget}
                    onChange={(e) => updateField('budget', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">Select budget range...</option>
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="enq-timeline" className={LABEL_CLASS}>
                    Expected Timeline
                  </label>
                  <select
                    id="enq-timeline"
                    value={values.timeline}
                    onChange={(e) => updateField('timeline', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">Select timeline...</option>
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <span className={LABEL_CLASS}>Preferred Contact Method</span>
                <div className="flex flex-wrap gap-2.5">
                  {CONTACT_METHOD_OPTIONS.map((opt) => {
                    const active = values.contactMethod === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => updateField('contactMethod', opt)}
                        className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1B201E] bg-[#1B201E] text-white'
                            : 'border-[#D8D3C9] bg-[#FFFFFF] text-[#545B56] hover:border-[#1B201E] hover:text-[#1B201E]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="enq-additionalInfo" className={LABEL_CLASS}>
                  Additional Information <span className="font-normal text-[#757B75]">(Optional)</span>
                </label>
                <textarea
                  id="enq-additionalInfo"
                  value={values.additionalInfo}
                  onChange={(e) => updateField('additionalInfo', e.target.value)}
                  placeholder="Any reference links, languages, hosting preferences, or questions..."
                  className={`${INPUT_CLASS} min-h-[140px] resize-y leading-relaxed`}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#1B201E]">
                  Review your enquiry
                </h3>
                <p className="mt-1 text-sm text-[#545B56]">
                  Confirm your details before submitting. Recipient:{' '}
                  <span className="font-medium text-[#1B201E]">{OFFICIAL_CONTACT.email}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="editorial-surface rounded-xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2F5061]">
                      Personal Information
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToStep(0)}
                      className="text-xs text-[#757B75] hover:text-[#1B201E] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p className="text-sm font-medium text-[#1B201E]">{values.fullName}</p>
                  <p className="text-xs text-[#545B56]">{values.email}</p>
                  <p className="text-xs text-[#545B56]">Phone: {values.phone}</p>
                  {values.whatsapp && (
                    <p className="text-xs text-[#545B56]">WhatsApp: {values.whatsapp}</p>
                  )}
                  {(values.company || values.role) && (
                    <p className="text-xs text-[#545B56]">
                      {[values.role, values.company].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="editorial-surface rounded-xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#3E6259]">
                      Preferences
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToStep(3)}
                      className="text-xs text-[#757B75] hover:text-[#1B201E] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <p className="text-xs text-[#545B56]">
                    Budget: {values.budget || 'Not specified'}
                  </p>
                  <p className="text-xs text-[#545B56]">
                    Timeline: {values.timeline || 'Not specified'}
                  </p>
                  <p className="text-xs text-[#545B56]">
                    Preferred Contact: {values.contactMethod || 'Email'}
                  </p>
                </div>
              </div>

              <div className="editorial-surface rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2F5061]">
                    Selected Services ({values.services.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToStep(1)}
                    className="text-xs text-[#757B75] hover:text-[#1B201E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                </div>
                <p className="text-sm text-[#1B201E]">
                  {values.services.join(' · ')}
                </p>
              </div>

              <div className="editorial-surface rounded-xl p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#8F6A3B]">
                    Project Scope
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToStep(2)}
                    className="text-xs text-[#757B75] hover:text-[#1B201E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                </div>
                {values.projectName && (
                  <p className="text-sm font-medium text-[#1B201E]">{values.projectName}</p>
                )}
                {values.projectPurpose && (
                  <p className="text-xs text-[#545B56]">Purpose: {values.projectPurpose}</p>
                )}
                {values.hasExistingSite && (
                  <p className="text-xs text-[#545B56]">
                    Existing Website/App: {values.hasExistingSite}
                    {values.existingUrl ? ` (${values.existingUrl})` : ''}
                  </p>
                )}
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#545B56] pt-1">
                  {values.description}
                </p>
                {values.additionalInfo && (
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#545B56] border-t border-[#E6E2DA] pt-3 mt-3">
                    Additional Notes: {values.additionalInfo}
                  </p>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Footer navigation controls */}
      <div className="mt-10 pt-6 border-t border-[#E6E2DA] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0 || isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4CFC4] bg-[#FFFFFF] px-6 py-3 text-xs font-medium text-[#1B201E] transition-colors hover:border-[#1B201E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1B201E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-88 cursor-pointer"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2F5061] px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Enquiry
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
