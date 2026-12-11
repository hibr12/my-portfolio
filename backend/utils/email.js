import env from '../config/env.js';
import logger from './logger.js';

const testSender = 'onboarding@resend.dev';

async function send(kind, { to, subject, text, replyTo }) {
  if (!env.RESEND_API_KEY || !to) return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.RESEND_FROM || testSender,
        to: [to],
        subject,
        text,
        reply_to: replyTo,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      logger.warn(`Resend rejected ${kind} (HTTP ${response.status})`);
      return;
    }
    const { id } = await response.json();
    logger.info(`Resend accepted ${kind}`, id);
  } catch (error) {
    logger.warn(`Resend ${kind} failed:`, error.name);
  }
}

async function sendContactThankYou(visitorName, visitorEmail) {
  // Resend's test sender can only deliver to the account owner's address.
  if (!env.RESEND_FROM || env.RESEND_FROM.toLowerCase().includes('@resend.dev')) return;
  await send('contact confirmation', {
    to: visitorEmail,
    subject: 'Thank you for contacting me!',
    text: `Thank you, ${visitorName}! I received your message and will get back to you as soon as possible.\n\nHibru Yitayew`,
  });
}

async function sendAdminNotification(contactName, contactEmail, message) {
  await send('admin contact notification', {
    to: env.CONTACT_NOTIFICATION_EMAIL || env.ADMIN_EMAIL,
    subject: 'New portfolio contact message',
    text: `From: ${contactName} (${contactEmail})\n\n${message}\n\nOpen your portfolio admin inbox to view the saved message.`,
    replyTo: contactEmail,
  });
}

export default { sendContactThankYou, sendAdminNotification };
