import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_ENQUIRY_VALUES,
  buildEnquiryMailtoUrl,
  buildFullWhatsAppUrl,
  isValidOptionalWebUrl,
  sanitizeFullWhatsAppNumber,
  validateEnquiryStep,
  validateFullEnquiry,
} from './enquiry';

test('validateEnquiryStep catches missing fields per step', () => {
  const step0 = validateEnquiryStep(0, INITIAL_ENQUIRY_VALUES);
  assert.ok(step0.fullName);
  assert.ok(step0.email);
  assert.ok(step0.phone);

  const step1 = validateEnquiryStep(1, INITIAL_ENQUIRY_VALUES);
  assert.ok(step1.services);

  const step2 = validateEnquiryStep(2, INITIAL_ENQUIRY_VALUES);
  assert.ok(step2.description);
});

test('validateFullEnquiry passes valid multi-service submission', () => {
  const valid = {
    ...INITIAL_ENQUIRY_VALUES,
    fullName: 'Rohan Verma',
    email: 'rohan@example.com',
    phone: '9216031379',
    services: ['Website Development', 'AI Agent Development'],
    projectName: 'Automation Portal',
    description: 'We need a responsive corporate site connected to an AI triage workflow.',
    hasExistingSite: 'Yes',
    existingUrl: 'https://example.com',
    budget: '₹30,000 – ₹50,000',
    timeline: 'Within 1 Month',
    contactMethod: 'Email',
  };
  assert.deepEqual(validateFullEnquiry(valid), {});
});

test('isValidOptionalWebUrl blocks javascript: scheme and accepts http/https', () => {
  assert.equal(isValidOptionalWebUrl(''), true);
  assert.equal(isValidOptionalWebUrl('https://apnabaithak.com'), true);
  assert.equal(isValidOptionalWebUrl('javascript:alert(1)'), false);
});

test('sanitizeFullWhatsAppNumber requires 10 to 15 digits and builds wa.me link', () => {
  assert.equal(sanitizeFullWhatsAppNumber('12345'), null);
  assert.equal(buildFullWhatsAppUrl('12345'), null);
  assert.equal(sanitizeFullWhatsAppNumber('+91 92160 31379'), '919216031379');
  assert.ok(buildFullWhatsAppUrl('919216031379')?.startsWith('https://wa.me/919216031379'));
});

test('buildEnquiryMailtoUrl encodes recipient, subject, and services cleanly', () => {
  const url = buildEnquiryMailtoUrl('a3technologies3@gmail.com', {
    ...INITIAL_ENQUIRY_VALUES,
    fullName: 'Aarav',
    email: 'aarav@example.com',
    phone: '9876543210',
    services: ['Custom Software Development', 'Telegram Bot Development'],
    projectName: 'Ops Hub',
    description: 'Build an automated workflow hub with Telegram notifications.',
  });
  assert.ok(url.startsWith('mailto:a3technologies3%40gmail.com?subject='));
  assert.ok(url.includes('Ops%20Hub'));
  assert.ok(url.includes('Telegram%20Bot%20Development'));
});
