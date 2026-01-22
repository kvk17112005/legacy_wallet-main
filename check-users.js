import pg from 'pg';

const { Client } = pg;

const connectionString = 'postgresql://neondb_owner:npg_kCj3BIuPlS8w@ep-fancy-credit-ahzlm3s2-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const client = new Client({ connectionString });

async function checkUsers() {
  try {
    console.log('🔄 Connecting to Neon...');
    await client.connect();
    console.log('✅ Connected!\n');

    // Get all users
    const result = await client.query('SELECT id, email, full_name, created_at FROM user_profiles ORDER BY created_at DESC;');
    
    console.log('📊 USERS IN NEON DATABASE:');
    console.log('═'.repeat(80));
    
    if (result.rows.length === 0) {
      console.log('❌ No users found');
    } else {
      console.log(`\nTotal Users: ${result.rows.length}\n`);
      result.rows.forEach((user, index) => {
        console.log(`${index + 1}. Email: ${user.email}`);
        console.log(`   Name: ${user.full_name || 'N/A'}`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Created: ${new Date(user.created_at).toLocaleString()}`);
        console.log('─'.repeat(80));
      });
    }

    // Get table statistics
    const stats = await client.query(`
      SELECT 
        COUNT(*) as total_users,
        MAX(created_at) as last_user_created
      FROM user_profiles;
    `);

    console.log('\n📈 STATISTICS:');
    console.log(`Total users synced: ${stats.rows[0].total_users}`);
    if (stats.rows[0].last_user_created) {
      console.log(`Last user created: ${new Date(stats.rows[0].last_user_created).toLocaleString()}`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

checkUsers();
