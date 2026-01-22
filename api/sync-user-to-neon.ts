import pg from 'pg';

const { Client } = pg;

/**
 * POST /api/sync-user-to-neon
 * Syncs user from Supabase Auth to Neon database
 */

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId, email, fullName } = req.body;

  if (!userId || !email) {
    return res.status(400).json({ error: 'userId and email are required' });
  }

  try {
    // Connect to Neon
    const client = new Client({
      connectionString: process.env.VITE_DATABASE_URL,
    });

    await client.connect();

    // Insert or update user in Neon
    const query = `
      INSERT INTO public.user_profiles (id, email, full_name, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET 
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        updated_at = NOW()
      RETURNING *;
    `;

    const result = await client.query(query, [userId, email, fullName || '']);

    await client.end();

    console.log('✅ User synced to Neon:', email);

    return res.status(200).json({
      success: true,
      message: 'User synced to Neon',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('❌ Neon sync error:', error);
    return res.status(500).json({
      error: 'Failed to sync user to Neon',
      details: error.message,
    });
  }
}
