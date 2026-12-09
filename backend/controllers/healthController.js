import prisma from '../config/prisma.js';

export async function health(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ success: true, database: 'connected', uptime: process.uptime() });
  } catch {
    return res.status(503).json({ success: false, database: 'unavailable' });
  }
}
