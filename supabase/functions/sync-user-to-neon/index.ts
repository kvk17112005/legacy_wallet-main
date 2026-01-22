import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Client } from "https://deno.land/x/postgres@v0.17.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get authorization header (optional but recommended)
    const authHeader = req.headers.get("Authorization");
    
    // Get Neon database URL from environment
    const neonDbUrl = Deno.env.get("NEON_DATABASE_URL");
    if (!neonDbUrl) {
      console.error("❌ NEON_DATABASE_URL not configured in Supabase secrets");
      return new Response(
        JSON.stringify({ 
          error: "Neon database URL not configured",
          hint: "Add NEON_DATABASE_URL to Supabase project secrets"
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const { userId, email, fullName } = await req.json();

    if (!userId || !email) {
      return new Response(
        JSON.stringify({ error: "userId and email are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`🔄 Syncing user to Neon: ${email} (${userId})`);

    // Connect to Neon database
    const client = new Client(neonDbUrl);
    await client.connect();

    try {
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

      const result = await client.queryObject({
        text: query,
        args: [userId, email, fullName || null],
      });

      await client.end();

      console.log(`✅ User synced to Neon: ${email}`);

      return new Response(
        JSON.stringify({
          success: true,
          message: "User synced to Neon",
          user: result.rows[0],
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } catch (dbError) {
      await client.end();
      console.error("❌ Database error:", dbError);
      throw dbError;
    }
  } catch (error) {
    console.error("❌ Neon sync error:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to sync user to Neon",
        details: error instanceof Error ? error.message : String(error),
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
