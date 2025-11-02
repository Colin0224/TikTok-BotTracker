const express = require('express');
const router = express.Router();
const redisService = require('../services/redis');

/**
 * GET /api/instances/live
 * Returns ALL live instances from Redis (those with active TTL)
 */
router.get('/instances/live', async (req, res) => {
  try {
    const instances = await redisService.getLiveInstances();
    res.json(instances);
  } catch (error) {
    console.error('Error fetching live instances:', error);
    res.status(500).json({ error: 'Failed to fetch live instances' });
  }
});

/**
 * POST /api/instance-status
 * Bots call this to report their current state
 * Body: { instanceId, state, timestamp? }
 */
router.post('/instance-status', async (req, res) => {
  try {
    const { instanceId, state, timestamp } = req.body;

    if (!instanceId || !state) {
      return res.status(400).json({ error: 'instanceId and state are required' });
    }

    await redisService.reportInstanceStatus({
      instanceId,
      state,
      lastSeen: new Date().toISOString() // Always use server time
    });

    res.json({ ok: true });
  } catch (error) {
    console.error('Error saving instance status:', error);
    res.status(500).json({ error: 'Failed to save instance status' });
  }
});

/**
 * POST /api/instances
 * Tracks instance state transitions and calculates average time
 * Body: { instanceId, state, updatedAt }
 */
router.post('/instances', async (req, res) => {
  try {
    const { instanceId, state, updatedAt } = req.body;

    if (!instanceId || !state || !updatedAt) {
      return res.status(400).json({ error: 'instanceId, state, and updatedAt are required' });
    }

    const result = await redisService.handleInstanceStateUpdate({
      instanceId,
      state,
      updatedAt
    });

    res.json({ ok: true, ...result });
  } catch (error) {
    console.error('Error handling instance state update:', error);
    res.status(500).json({ error: 'Failed to process instance state update' });
  }
});

module.exports = router;
