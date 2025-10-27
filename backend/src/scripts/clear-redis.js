require('dotenv').config();
const { Redis } = require('@upstash/redis');

async function clearRedis() {
  const client = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  console.log('Clearing corrupted Redis data...');
  
  try {
    // Delete the corrupted key
    await client.del('bot:instance:ids');
    console.log('✅ Deleted bot:instance:ids');
    
    // Initialize with empty array
    await client.set('bot:instance:ids', JSON.stringify([]));
    console.log('✅ Initialized bot:instance:ids with empty array');
    
    console.log('✅ Redis cleared successfully!');
  } catch (error) {
    console.error('❌ Error clearing Redis:', error);
  }
  
  process.exit(0);
}

clearRedis();
