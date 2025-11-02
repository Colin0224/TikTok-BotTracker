const { Redis } = require('@upstash/redis');

let client;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  client = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
  console.log('Connected to Upstash Redis');
} else {
  const redis = require('redis');
  client = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  });
  
  client.connect().catch(console.error);
  client.on('error', (err) => console.error('Redis Client Error', err));
  client.on('connect', () => console.log('Connected to Local Redis'));
}

function parseValue(data) {
  if (!data) return null;
  if (typeof data === 'object') return data;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  return null;
}

async function getLiveInstances() {
  try {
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

    if (instanceIds.length === 0) return [];

    const instances = await Promise.all(
      instanceIds.map(async (id) => {
        const data = await client.get(`instance:${id}`);
        if (!data) return null;
        return parseValue(data);
      })
    );

    const liveInstances = instances.filter(i => i !== null);
    const liveIds = liveInstances.map(i => i.instanceId);
    
    if (liveIds.length !== instanceIds.length) {
      await client.set('instance:ids', JSON.stringify(liveIds));
    }

    return liveInstances;
  } catch (error) {
    console.error('Error getting live instances:', error);
    throw error;
  }
}

async function reportInstanceStatus(data) {
  try {
    const { instanceId, state, lastSeen } = data;
    await client.set(`instance:${instanceId}`, JSON.stringify({
      instanceId,
      state,
      lastSeen
    }), { ex: 60 });
    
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
    console.error('Error reporting instance status:', error);
    throw error;
  }
}

// Get average transition time
async function getAverageTransitionTime() {
  try {
    const data = await client.get('stats:avg_transition_time');
    if (!data) return 0;
    return typeof data === 'number' ? data : parseFloat(data) || 0;
  } catch {
    return 0;
  }
}

// Record transition time and update average
async function recordTransitionTime(durationMs) {
  const timesData = await client.get('stats:transition_times');
  let times = [];
  if (timesData) {
    const parsed = parseValue(timesData);
    if (Array.isArray(parsed)) times = parsed;
  }
  
  times.push(durationMs);
  if (times.length > 1000) times.shift();
  
  const average = times.reduce((acc, val) => acc + val, 0) / times.length;
  
  await client.set('stats:transition_times', JSON.stringify(times));
  await client.set('stats:avg_transition_time', average.toString());
  
  return average;
}

// Flag slow instance in Redis
async function flagSlowInstance(instanceId, reason) {
  await client.set(`flagged:${instanceId}`, JSON.stringify({
    instanceId,
    reason,
    flaggedAt: new Date().toISOString()
  }), { ex: 86400 });
  
  console.log(`Flagged slow instance: ${instanceId} - ${reason}`);
}

// Handle instance state update
async function handleInstanceStateUpdate(data) {
  const { instanceId, state, updatedAt } = data;
  const updatedAtDate = new Date(updatedAt);
  
  await client.set(`instance:${instanceId}`, JSON.stringify({
    instanceId,
    state,
    updatedAt
  }));
  
  // Track when creating_account starts
  if (state === 'creating_account') {
    await client.set(`transition:${instanceId}:start`, updatedAt);
    
    const creatingData = await client.get('tracking:creating_instances');
    let creatingIds = [];
    if (creatingData) {
      const parsed = parseValue(creatingData);
      if (Array.isArray(parsed)) creatingIds = parsed;
    }
    
    if (!creatingIds.includes(instanceId)) {
      creatingIds.push(instanceId);
      await client.set('tracking:creating_instances', JSON.stringify(creatingIds));
    }
    
    return { message: 'Tracking creation start' };
  }
  
  // Calculate duration when finished_creating
  if (state === 'finished_creating') {
    const startTimeStr = await client.get(`transition:${instanceId}:start`);
    
    // Remove from creating list
    const creatingData = await client.get('tracking:creating_instances');
    let creatingIds = [];
    if (creatingData) {
      const parsed = parseValue(creatingData);
      if (Array.isArray(parsed)) creatingIds = parsed;
    }
    creatingIds = creatingIds.filter(id => id !== instanceId);
    await client.set('tracking:creating_instances', JSON.stringify(creatingIds));
    
    // Calculate duration and update average
    if (startTimeStr) {
      const startTime = new Date(startTimeStr);
      const durationMs = updatedAtDate.getTime() - startTime.getTime();
      
      if (durationMs > 0) {
        const newAverage = await recordTransitionTime(durationMs);
        
        try {
          if (typeof client.del === 'function') {
            await client.del(`transition:${instanceId}:start`);
          } else if (typeof client.delete === 'function') {
            await client.delete(`transition:${instanceId}:start`);
          }
        } catch {}
        
        return { durationMs, averageMs: newAverage };
      }
    }
    
    return { message: 'Creation finished' };
  }
  
  return { message: 'State updated' };
}

// Monitor for slow instances
async function monitorSlowInstances() {
  try {
    const thresholdPercent = parseFloat(process.env.SLOW_THRESHOLD_PERCENTAGE || '150');
    const avgTime = await getAverageTransitionTime();
    if (avgTime === 0) return;
    
    const thresholdMs = avgTime * (thresholdPercent / 100);
    
    const creatingData = await client.get('tracking:creating_instances');
    let creatingIds = [];
    if (creatingData) {
      const parsed = parseValue(creatingData);
      if (Array.isArray(parsed)) creatingIds = parsed;
    }
    
    const now = new Date();
    
    for (const instanceId of creatingIds) {
      const instanceData = await client.get(`instance:${instanceId}`);
      if (!instanceData) continue;
      
      const instance = parseValue(instanceData);
      if (!instance || instance.state !== 'creating_account') continue;
      
      const startTimeStr = await client.get(`transition:${instanceId}:start`);
      if (!startTimeStr) continue;
      
      const elapsedMs = now.getTime() - new Date(startTimeStr).getTime();
      const isFlagged = await client.get(`flagged:${instanceId}`);
      
      if (elapsedMs > thresholdMs && !isFlagged) {
        await flagSlowInstance(
          instanceId,
          `Took ${(elapsedMs / 1000).toFixed(2)}s (threshold: ${(thresholdMs / 1000).toFixed(2)}s, avg: ${(avgTime / 1000).toFixed(2)}s)`
        );
      }
    }
  } catch (error) {
    console.error('Error monitoring slow instances:', error);
  }
}

// Start monitoring every 10 seconds
let monitoringInterval;

function startMonitoring() {
  if (monitoringInterval) clearInterval(monitoringInterval);
  
  monitoringInterval = setInterval(() => {
    monitorSlowInstances().catch(console.error);
  }, 10000);
  
  console.log('Started monitoring slow instances');
}

if (typeof setInterval !== 'undefined') {
  startMonitoring();
}

module.exports = {
  getLiveInstances,
  reportInstanceStatus,
  handleInstanceStateUpdate,
  client
};
