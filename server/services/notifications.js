// New-inquiry alerts: email (nodemailer/SMTP) and SMS (Fast2SMS or Twilio).
// Every sender is optional: if its credentials are missing it is skipped, never thrown,
// so the inquiry form keeps working before any keys are added to .env.
const nodemailer = require('nodemailer');
const Settings = require('../models/Settings');

const DEFAULT_NOTIFY_EMAIL = 'sales@autoconsolutions.in';
const BRAND = 'Autocon Solutions';
const HTTP_TIMEOUT_MS = 10000;

const env = (k) => String(process.env[k] || '').trim();

const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Strip CR/LF so a form value can never inject extra email headers via the subject.
const oneLine = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();

const servicesOf = (inq) => (Array.isArray(inq.servicesInterested) ? inq.servicesInterested.filter(Boolean) : []);

const formatTime = (d) =>
  new Date(d || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';

/** Notification settings from the admin panel, falling back to .env and the defaults. */
async function getNotifySettings() {
  const doc = (await Settings.findOne({ key: 'site' }).lean()) || {};
  const d = Settings.DEFAULTS;
  return {
    email: doc.notifyEmail || env('NOTIFY_EMAIL') || DEFAULT_NOTIFY_EMAIL,
    smsPhone: doc.notifySmsPhone || env('NOTIFY_SMS_PHONE') || d.notifySmsPhone,
    emailEnabled: doc.isEmailAlertEnabled ?? d.isEmailAlertEnabled,
    smsEnabled: doc.isSmsAlertEnabled ?? d.isSmsAlertEnabled,
  };
}

/* ---------------------------------------------------------------- email */

let transporter;
function getTransporter() {
  if (!env('SMTP_HOST') || !env('SMTP_USER') || !env('SMTP_PASS')) return null;
  if (!transporter) {
    const port = Number(env('SMTP_PORT')) || 587;
    transporter = nodemailer.createTransport({
      host: env('SMTP_HOST'),
      port,
      secure: port === 465,
      auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
      connectionTimeout: HTTP_TIMEOUT_MS,
      greetingTimeout: HTTP_TIMEOUT_MS,
      socketTimeout: 20000,
    });
  }
  return transporter;
}

const fromAddress = () => `"${BRAND}" <${env('SMTP_FROM') || env('SMTP_USER')}>`;

function row(label, valueHtml) {
  return `<tr>
    <td style="padding:12px 0;border-bottom:1px solid #1E293B;color:#94A3B8;font-size:13px;width:150px;vertical-align:top">${label}</td>
    <td style="padding:12px 0;border-bottom:1px solid #1E293B;color:#F1F5F9;font-size:15px;vertical-align:top">${valueHtml}</td>
  </tr>`;
}

function shell(title, inner) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#070B14;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070B14;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#0D1526;border:1px solid #1E3A5F;border-radius:14px;overflow:hidden">
        <tr><td style="height:4px;background:linear-gradient(90deg,#1FB0EC,#3EE3F5)"></td></tr>
        <tr><td style="padding:28px 32px 8px">
          <div style="color:#3EE3F5;font-size:11px;letter-spacing:3px;text-transform:uppercase">${BRAND}</div>
          <h1 style="margin:8px 0 0;color:#F8FAFC;font-size:22px;font-weight:600">${title}</h1>
        </td></tr>
        <tr><td style="padding:12px 32px 28px">${inner}</td></tr>
        <tr><td style="padding:16px 32px;background:#0A1120;color:#64748B;font-size:12px">${BRAND} · Smart Home &amp; AV Automation · Surat</td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

function adminEmailHtml(inq) {
  const dash = '<span style="color:#64748B">Not provided</span>';
  const val = (v) => (v ? escapeHtml(v) : dash);
  const phone = inq.phone
    ? `<a href="tel:${escapeHtml(String(inq.phone).replace(/[^\d+]/g, ''))}" style="color:#3EE3F5;text-decoration:none;font-weight:600">${escapeHtml(inq.phone)}</a>`
    : dash;
  const email = inq.email
    ? `<a href="mailto:${escapeHtml(inq.email)}" style="color:#3EE3F5;text-decoration:none">${escapeHtml(inq.email)}</a>`
    : dash;
  const services = servicesOf(inq).length
    ? servicesOf(inq)
        .map((s) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border:1px solid #1E3A5F;border-radius:999px;background:#0A1120;color:#CFFAFE;font-size:13px">${escapeHtml(s)}</span>`)
        .join('')
    : dash;
  const message = inq.message
    ? `<div style="margin-top:20px;padding:16px;border-left:3px solid #1FB0EC;background:#0A1120;color:#CBD5E1;font-size:14px;line-height:1.6;white-space:pre-wrap">${escapeHtml(inq.message)}</div>`
    : '';

  return shell(
    'New Site Visit Inquiry',
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row('Client Name', `<strong>${val(inq.fullName)}</strong>`)}
      ${row('Phone', phone)}
      ${row('Email', email)}
      ${row('City', val(inq.city))}
      ${row('Property Type', val(inq.propertyType))}
      ${row('Estimated Budget', val(inq.estimatedBudget))}
      ${row('Services', services)}
      ${row('Received', escapeHtml(formatTime(inq.createdAt)))}
    </table>${message}`
  );
}

function adminEmailText(inq) {
  return [
    'New Site Visit Inquiry',
    '',
    `Client Name:      ${inq.fullName || '-'}`,
    `Phone:            ${inq.phone || '-'}`,
    `Email:            ${inq.email || '-'}`,
    `City:             ${inq.city || '-'}`,
    `Property Type:    ${inq.propertyType || '-'}`,
    `Estimated Budget: ${inq.estimatedBudget || '-'}`,
    `Services:         ${servicesOf(inq).join(', ') || '-'}`,
    `Received:         ${formatTime(inq.createdAt)}`,
    inq.message ? `\nMessage:\n${inq.message}` : '',
  ].join('\n');
}

function clientEmailHtml(inq) {
  const first = escapeHtml(String(inq.fullName || '').split(/\s+/)[0] || 'there');
  const services = servicesOf(inq).length ? ` about <strong style="color:#F1F5F9">${escapeHtml(servicesOf(inq).join(', '))}</strong>` : '';
  return shell(
    'Thank you for your inquiry',
    `<p style="color:#CBD5E1;font-size:15px;line-height:1.7;margin:0 0 14px">Hello ${first},</p>
     <p style="color:#CBD5E1;font-size:15px;line-height:1.7;margin:0 0 14px">Thank you for contacting ${BRAND}${services}. We have received your request, and a member of our team will call you shortly to understand your requirements and arrange a site visit.</p>
     <p style="color:#CBD5E1;font-size:15px;line-height:1.7;margin:0">Warm regards,<br><strong style="color:#F1F5F9">Team ${BRAND}</strong></p>`
  );
}

/** Email the admin about a new inquiry. Resolves with a status object; throws only on a real send failure. */
async function sendAdminEmail(inq, to) {
  const t = getTransporter();
  if (!t) return { skipped: 'SMTP_HOST / SMTP_USER / SMTP_PASS not set' };
  const subject = oneLine(`New Site Visit Inquiry: ${inq.fullName || 'Unknown'}${inq.city ? ` (${inq.city})` : ''} - ${BRAND}`);
  const info = await t.sendMail({
    from: fromAddress(),
    to,
    replyTo: inq.email || undefined,
    subject,
    text: adminEmailText(inq),
    html: adminEmailHtml(inq),
  });
  return { sent: info.messageId };
}

/** Polite confirmation to the client, only when they left an email address. */
async function sendClientConfirmation(inq) {
  if (!inq.email) return { skipped: 'client gave no email' };
  const t = getTransporter();
  if (!t) return { skipped: 'SMTP not configured' };
  const info = await t.sendMail({
    from: fromAddress(),
    to: inq.email,
    subject: `We received your inquiry - ${BRAND}`,
    text: `Hello ${inq.fullName || ''},\n\nThank you for contacting ${BRAND}. We have received your request and our team will call you shortly to arrange a site visit.\n\nWarm regards,\nTeam ${BRAND}`,
    html: clientEmailHtml(inq),
  });
  return { sent: info.messageId };
}

/* ------------------------------------------------------------------ SMS */

const SMS_MAX = 300;

function smsText(inq) {
  const services = servicesOf(inq).join(', ') || '-';
  const text = `Autocon Lead: ${oneLine(inq.fullName)} (${oneLine(inq.phone)}), ${oneLine(inq.city) || '-'} | ${oneLine(inq.propertyType) || '-'} | Budget: ${oneLine(inq.estimatedBudget) || '-'} | Services: ${oneLine(services)}`;
  return text.length > SMS_MAX ? `${text.slice(0, SMS_MAX - 1)}…` : text;
}

async function fetchJson(url, options) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(HTTP_TIMEOUT_MS) });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

/** Fast2SMS (India): needs a 10-digit Indian mobile number. */
async function sendViaFast2SMS(digits, message) {
  const number = digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
  if (!/^\d{10}$/.test(number)) throw new Error(`Fast2SMS needs a 10-digit Indian number, got "${digits}"`);
  const { ok, status, body } = await fetchJson('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: { authorization: env('FAST2SMS_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ route: env('FAST2SMS_ROUTE') || 'q', message, language: 'english', flash: 0, numbers: number }),
  });
  if (!ok || body.return === false) throw new Error(`Fast2SMS ${status}: ${JSON.stringify(body.message || body)}`);
  return { sent: 'fast2sms', id: body.request_id };
}

/** Twilio: E.164 number, e.g. +919099000575. */
async function sendViaTwilio(digits, message) {
  const sid = env('TWILIO_ACCOUNT_SID');
  const auth = Buffer.from(`${sid}:${env('TWILIO_AUTH_TOKEN')}`).toString('base64');
  const { ok, status, body } = await fetchJson(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: `+${digits}`, From: env('TWILIO_PHONE_NUMBER'), Body: message }),
  });
  if (!ok) throw new Error(`Twilio ${status}: ${body.message || JSON.stringify(body)}`);
  return { sent: 'twilio', id: body.sid };
}

/** SMS the admin about a new inquiry, using whichever provider has keys in .env (Fast2SMS first). */
async function sendAdminSMS(inq, phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return { skipped: 'no admin SMS number set' };
  const message = smsText(inq);
  if (env('FAST2SMS_API_KEY')) return sendViaFast2SMS(digits, message);
  if (env('TWILIO_ACCOUNT_SID') && env('TWILIO_AUTH_TOKEN') && env('TWILIO_PHONE_NUMBER')) return sendViaTwilio(digits, message);
  return { skipped: 'no FAST2SMS_API_KEY or TWILIO_* keys set' };
}

/* ------------------------------------------------------------ dispatcher */

/**
 * Sends every enabled alert for a saved inquiry. Never throws: each channel's
 * outcome is logged, so a missing key or a provider outage cannot affect the lead.
 */
async function notifyNewInquiry(inquiry) {
  const inq = typeof inquiry.toObject === 'function' ? inquiry.toObject() : inquiry;
  let cfg;
  try {
    cfg = await getNotifySettings();
  } catch (err) {
    console.error('[notify] could not load settings:', err.message);
    return;
  }

  const jobs = [];
  if (cfg.emailEnabled) {
    jobs.push(['admin email', sendAdminEmail(inq, cfg.email)]);
    jobs.push(['client email', sendClientConfirmation(inq)]);
  }
  if (cfg.smsEnabled) jobs.push(['admin SMS', sendAdminSMS(inq, cfg.smsPhone)]);

  const results = await Promise.allSettled(jobs.map(([, p]) => p));
  results.forEach((r, i) => {
    const name = jobs[i][0];
    if (r.status === 'rejected') console.error(`[notify] ${name} failed:`, r.reason?.message || r.reason);
    else if (r.value?.skipped) console.log(`[notify] ${name} skipped: ${r.value.skipped}`);
    else console.log(`[notify] ${name} sent`);
  });
}

module.exports = { notifyNewInquiry, sendAdminEmail, sendClientConfirmation, sendAdminSMS, smsText };
