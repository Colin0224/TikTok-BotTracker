const { Redis } = require('@upstash/redis');

// Create Redis client
// If Upstash credentials are provided, use Upstash, otherwise fall back to local Redis
let client;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  // Use Upstash Redis (REST API)
  client = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
  console.log('✅ Connected to Upstash Redis');
} else {
  // Fall back to local Redis
  const redis = require('redis');
  client = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  });
  
  client.connect().catch(console.error);
  client.on('error', (err) => console.error('Redis Client Error', err));
  client.on('connect', () => console.log('✅ Connected to Local Redis'));
}

/**
 * Get all live instances from Redis
 * Scans for all instance:* keys and returns their data
 */
async function getLiveInstances() {
  try {
    // For Upstash, we need to track instance IDs separately since SCAN might not be available
    const instanceIdsData = await client.get('instance:ids');
    let instanceIds = [];
    
    if (instanceIdsData) {
      if (Array.isArray(instanceIdsData)) {
        instanceIds = instanceIdsData;
      } else if (typeof instanceIdsData === 'string') {
        try {
          instanceIds = JSON.parse(instanceIdsData);
        } catch (e) {
          instanceIds = [];
        }
      }
    }

    if (instanceIds.length === 0) {
      return [];
    }

    // Get all instances (only returns those that haven't expired)
    const instances = await Promise.all(
      instanceIds.map(async (id) => {
        const key = `instance:${id}`;
        const data = await client.get(key);
        if (!data) return null; // TTL expired
        
        // Upstash auto-parses JSON
        if (typeof data === 'object') {
          return data;
        } else if (typeof data === 'string') {
          try {
            return JSON.parse(data);
          } catch (e) {
            return null;
          }
        }
        return null;
      })
    );

    // Filter out nulls (expired instances) and clean up the IDs list
    const liveInstances = instances.filter(i => i !== null);
    const liveIds = liveInstances.map(i => i.instanceId);
    
    // Update the IDs list to remove expired ones
    if (liveIds.length !== instanceIds.length) {
      await client.set('instance:ids', JSON.stringify(liveIds));
    }

    return liveInstances;
  } catch (error) {
    console.error('Error getting live instances from Redis:', error);
    throw error;
  }
}

/**
 * Report instance status (called by bots via POST /api/instance-status)
 * Writes to Redis with 60-second TTL
 */
async function reportInstanceStatus(data) {
  try {
    const { instanceId, state, lastSeen } = data;
    const key = `instance:${instanceId}`;
    
    const instanceData = {
      instanceId,
      state,
      lastSeen
    };

    // Save with 60 second TTL
    await client.set(key, JSON.stringify(instanceData), { ex: 60 });
    
    // Track this instance ID
    const instanceIdsData = await client.get('instance:ids');
    let instanceIds = [];
    
    if (instanceIdsData) {
      if (Array.isArray(instanceIdsData)) {
        instanceIds = instanceIdsData;
      } else if (typeof instanceIdsData === 'string') {
        try {
          instanceIds = JSON.parse(instanceIdsData);
        } catch (e) {
          instanceIds = [];
        }
      }
    }
    
    if (!instanceIds.includes(instanceId)) {
      instanceIds.push(instanceId);
      await client.set('instance:ids', JSON.stringify(instanceIds));
    }

    return true;
  } catch (error) {
    console.error('Error reporting instance status to Redis:', error);
    throw error;
  }
}


module.exports = {
  getLiveInstances,
  reportInstanceStatus,
  client
};
