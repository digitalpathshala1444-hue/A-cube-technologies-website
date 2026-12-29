import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { validateFullEnquiry, type FullEnquiryValues } from './src/utils/enquiry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const TARGET_EMAIL = process.env.ENQUIRY_TO_EMAIL || 'a3technologies3@gmail.com';

// Lightweight in-memory duplicate-submission & burst guard keyed by email + project snippet
const recentSubmissions = new Map<string, number>();
const storedEnquiries: Array<FullEnquiryValues & { id: string; receivedAt: string; delivered: boolean }> = [];

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildEnquiryText(data: FullEnquiryValues): string {
  const lines = [
    'A³ CUBE TECHNOLOGIES — NEW PROJECT ENQUIRY',
    '==========================================',
    `Full Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    data.whatsapp ? `WhatsApp: ${data.whatsapp}` : null,
    data.company ? `Company / Organization: ${data.company}` : null,
    data.role ? `Role: ${data.role}` : null,
    '',
    `Services Requested: ${data.services.join(', ')}`,
    '',
    data.projectName ? `Project Name: ${data.projectName}` : null,
    `Project Purpose: ${data.projectPurpose || 'Not specified'}`,
    `Existing Website/App: ${data.hasExistingSite || 'Not specified'}`,
    data.existingUrl ? `Existing URL: ${data.existingUrl}` : null,
    '',
    'Requirement Description:',
    data.description,
    '',
    `Expected Budget: ${data.budget || 'Not specified'}`,
    `Expected Timeline: ${data.timeline || 'Not specified'}`,
    `Preferred Contact Method: ${data.contactMethod || 'Not specified'}`,
    data.additionalInfo ? `\nAdditional Information:\n${data.additionalInfo}` : null,
  ];
  return lines.filter((line) => line !== null).join('\n');
}

function buildEnquiryHtml(data: FullEnquiryValues): string {
  const row = (label: string, val: string) =>
    val
      ? `<tr><td style="padding:6px 12px;color:#64748b;font-weight:600;vertical-align:top;">${escapeHtml(
          label
        )}</td><td style="padding:6px 12px;color:#0f172a;white-space:pre-wrap;">${escapeHtml(
          val
        )}</td></tr>`
      : '';

  return `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#0f172a;">
      <h2 style="margin-bottom:8px;">A<sup>3</sup> Cube Technologies — New Project Enquiry</h2>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;">
        ${row('Full Name', data.fullName)}
        ${row('Email', data.email)}
        ${row('Phone', data.phone)}
        ${row('WhatsApp', data.whatsapp)}
        ${row('Company', data.company)}
        ${row('Role', data.role)}
        ${row('Services', data.services.join(', '))}
        ${row('Project Name', data.projectName)}
        ${row('Purpose', data.projectPurpose)}
        ${row('Existing Site/App', data.hasExistingSite)}
        ${row('Existing URL', data.existingUrl)}
        ${row('Description', data.description)}
        ${row('Budget', data.budget)}
        ${row('Timeline', data.timeline)}
        ${row('Preferred Contact', data.contactMethod)}
        ${row('Additional Info', data.additionalInfo)}
      </table>
    </div>
  `;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.ENQUIRY_FROM_EMAIL),
    });
  });

  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<FullEnquiryValues>;
    const normalized: FullEnquiryValues = {
      fullName: typeof body.fullName === 'string' ? body.fullName.trim() : '',
      email: typeof body.email === 'string' ? body.email.trim() : '',
      phone: typeof body.phone === 'string' ? body.phone.trim() : '',
      whatsapp: typeof body.whatsapp === 'string' ? body.whatsapp.trim() : '',
      company: typeof body.company === 'string' ? body.company.trim() : '',
      role: typeof body.role === 'string' ? body.role.trim() : '',
      services: Array.isArray(body.services)
        ? body.services.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 20)
        : [],
      projectName: typeof body.projectName === 'string' ? body.projectName.trim() : '',
      description: typeof body.description === 'string' ? body.description.trim() : '',
      projectPurpose: typeof body.projectPurpose === 'string' ? body.projectPurpose.trim() : '',
      hasExistingSite: typeof body.hasExistingSite === 'string' ? body.hasExistingSite.trim() : '',
      existingUrl: typeof body.existingUrl === 'string' ? body.existingUrl.trim() : '',
      budget: typeof body.budget === 'string' ? body.budget.trim() : '',
      timeline: typeof body.timeline === 'string' ? body.timeline.trim() : '',
      contactMethod: typeof body.contactMethod === 'string' ? body.contactMethod.trim() : '',
      additionalInfo: typeof body.additionalInfo === 'string' ? body.additionalInfo.trim() : '',
    };

    const errors = validateFullEnquiry(normalized);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        ok: false,
        delivered: false,
        status: 'validation_error',
        message: 'Please review the highlighted required fields before submitting.',
        errors,
      });
      return;
    }

    // Duplicate-submission protection (30-second window)
    const dedupeKey = `${normalized.email.toLowerCase()}::${normalized.description.slice(0, 80).toLowerCase()}`;
    const now = Date.now();
    const lastTime = recentSubmissions.get(dedupeKey);
    if (lastTime && now - lastTime < 30_000) {
      res.status(429).json({
        ok: false,
        delivered: false,
        status: 'duplicate',
        message: 'This enquiry was just submitted. Please wait a moment before sending again.',
      });
      return;
    }
    recentSubmissions.set(dedupeKey, now);

    // Clean up stale keys
    if (recentSubmissions.size > 500) {
      for (const [k, ts] of recentSubmissions.entries()) {
        if (now - ts > 60_000) recentSubmissions.delete(k);
      }
    }

    const enquiryId = `A3-${now.toString(36).toUpperCase()}`;
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const fromEmail = process.env.ENQUIRY_FROM_EMAIL?.trim();

    if (resendApiKey && fromEmail) {
      try {
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [TARGET_EMAIL],
            reply_to: normalized.email,
            subject: `Project Enquiry [${enquiryId}] — ${normalized.projectName || normalized.fullName}`,
            text: buildEnquiryText(normalized),
            html: buildEnquiryHtml(normalized),
          }),
        });

        if (!emailResponse.ok) {
          recentSubmissions.delete(dedupeKey);
          res.status(502).json({
            ok: false,
            delivered: false,
            status: 'provider_error',
            enquiryId,
            message: `Email delivery service returned an error. Your details are preserved—please try again or email ${TARGET_EMAIL} directly.`,
          });
          return;
        }

        storedEnquiries.unshift({
          ...normalized,
          id: enquiryId,
          receivedAt: new Date().toISOString(),
          delivered: true,
        });

        res.status(200).json({
          ok: true,
          delivered: true,
          status: 'sent',
          enquiryId,
          recipient: TARGET_EMAIL,
          message: `Your enquiry (${enquiryId}) has been delivered to ${TARGET_EMAIL}.`,
        });
        return;
      } catch {
        recentSubmissions.delete(dedupeKey);
        res.status(502).json({
          ok: false,
          delivered: false,
          status: 'provider_unreachable',
          enquiryId,
          message: `Unable to reach the email delivery service right now. Your details are preserved—please email ${TARGET_EMAIL} directly.`,
        });
        return;
      }
    }

    // Honest unconfigured-email fallback: never claim an email was sent when no mail provider is connected
    storedEnquiries.unshift({
      ...normalized,
      id: enquiryId,
      receivedAt: new Date().toISOString(),
      delivered: false,
    });
    if (storedEnquiries.length > 200) storedEnquiries.pop();

    res.status(202).json({
      ok: true,
      delivered: false,
      status: 'pending_email_config',
      enquiryId,
      recipient: TARGET_EMAIL,
      message: `Enquiry ${enquiryId} passed validation and was saved on the server, but email delivery is not configured yet. Please configure RESEND_API_KEY and ENQUIRY_FROM_EMAIL on the server, or click Send via Email below to deliver directly to ${TARGET_EMAIL}.`,
    });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const compressibleExt = /\.(js|mjs|css|html|svg|json|txt|xml)$/i;

    app.use((req: Request, res: Response, next) => {
      const acceptEncoding = req.headers['accept-encoding'] || '';
      if (
        req.method !== 'GET' ||
        !acceptEncoding.includes('gzip') ||
        !compressibleExt.test(req.path)
      ) {
        next();
        return;
      }
      const filePath = path.resolve(distDir, `.${req.path}`);
      if (
        !filePath.startsWith(`${distDir}${path.sep}`) ||
        !fs.existsSync(filePath)
      ) {
        next();
        return;
      }
      const stat = fs.statSync(filePath);
      if (!stat.isFile() || stat.size < 1024) {
        next();
        return;
      }
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (req.path.startsWith('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      res.type(path.extname(filePath));
      const gzip = zlib.createGzip({ level: 6 });
      fs.createReadStream(filePath).on('error', () => res.end()).pipe(gzip).pipe(res);
    });

    app.use(
      express.static(distDir, {
        etag: true,
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            filePath.includes(`${path.sep}assets${path.sep}`) &&
            /\.(js|mjs|css|webp|jpg|jpeg|png|svg|woff2)$/i.test(filePath)
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.use((_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`A³ Cube Technologies server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
