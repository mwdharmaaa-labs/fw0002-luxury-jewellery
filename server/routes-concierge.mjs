import crypto from 'node:crypto';
import { readJsonBody, sendError, sendJson } from './http-utils.mjs';

const ALLOWED_BOUTIQUES = new Set([
  'Geneva - Rue du Rhone',
  'Paris - Place Vendome',
  'Singapore - Orchard Road',
  'Jakarta - Senayan Salon',
  'Tokyo - Ginza Flagship',
]);

export async function handleConciergeRoutes(req, res, url, db) {
  const { pathname } = url;

  if (req.method === 'POST' && pathname === '/api/appointments') {
    const body = await readJsonBody(req);
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const boutique = String(body.boutique || '').trim();
    const preferredDate = String(body.preferredDate || '').trim();
    const preferredTime = String(body.preferredTime || '').trim();
    const interest = String(body.interest || '').trim().slice(0, 120);
    const notes = String(body.notes || '').trim().slice(0, 500);

    if (fullName.length < 2) {
      sendError(res, 400, 'Please enter your full name.', 'VALIDATION_ERROR');
      return true;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      sendError(res, 400, 'Please enter a valid email address.', 'VALIDATION_ERROR');
      return true;
    }
    if (!ALLOWED_BOUTIQUES.has(boutique)) {
      sendError(res, 400, 'Please select a valid salon location.', 'VALIDATION_ERROR');
      return true;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      sendError(res, 400, 'Please select a preferred date.', 'VALIDATION_ERROR');
      return true;
    }
    if (!preferredTime) {
      sendError(res, 400, 'Please select a preferred time slot.', 'VALIDATION_ERROR');
      return true;
    }

    const referenceCode = `APT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const result = db
      .prepare(
        `INSERT INTO appointments (
           reference_code, full_name, email, phone, boutique,
           preferred_date, preferred_time, interest, notes
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        referenceCode,
        fullName,
        email,
        phone,
        boutique,
        preferredDate,
        preferredTime,
        interest || 'Private Viewing',
        notes,
      );

    const row = db.prepare('SELECT * FROM appointments WHERE id = ?').get(Number(result.lastInsertRowid));
    sendJson(res, 201, {
      appointment: {
        referenceCode: row.reference_code,
        fullName: row.full_name,
        email: row.email,
        boutique: row.boutique,
        preferredDate: row.preferred_date,
        preferredTime: row.preferred_time,
        interest: row.interest,
        status: row.status,
        createdAt: row.created_at,
      },
    });
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/newsletter') {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      sendError(res, 400, 'Please enter a valid email address.', 'VALIDATION_ERROR');
      return true;
    }

    const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(email);
    if (existing) {
      sendJson(res, 200, {
        subscribed: true,
        alreadySubscribed: true,
        message: 'This address is already enrolled in the Veral private journal.',
      });
      return true;
    }

    db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
    sendJson(res, 201, {
      subscribed: true,
      alreadySubscribed: false,
      message: 'Welcome to the Veral private journal.',
    });
    return true;
  }

  return false;
}
