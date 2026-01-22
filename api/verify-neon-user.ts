import pg from 'pg';

const { Client } = pg;

/**
 * GET /api/verify-neon-user?userId=...
 * Verifies if user exists in Neon database
 */

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  try {
    const client = new Client({
      connectionString: process.env.VITE_DATABASE_URL,
    });

    await client.connect();

    const query = `
      SELECT id, email, full_name, created_at, updated_at
      FROM public.user_profiles
      WHERE id = $1;
    `;

    const result = await client.query(query, [userId]);

    await client.end();

    if (result.rows.length === 0) {
      return res.status(200).json({
        exists: false,
        user: null,
      });
    }

    return res.status(200).json({
      exists: true,
      user: result.rows[0],
    });
  } catch (error) {
    console.error('❌ Verification error:', error);
    return res.status(500).json({
      error: 'Failed to verify user',
      details: error.message,
    });
  }
}
