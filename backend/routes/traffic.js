/**
 * Traffic Tracking Routes
 * GET /traffic - Get traffic data (auth required)
 * POST /track - Track page visit
 */

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { readJsonFile, writeJsonFile } = require('../utils/database');
const { trafficPath } = require('../config/paths');

const router = express.Router();

// Max records to keep in traffic file
const MAX_RECORDS = 10000;

/**
 * GET /traffic
 * Get traffic data (requires authentication)
 */
router.get('/traffic', authMiddleware, (req, res) => {
  try {
    const traffic = readJsonFile(trafficPath);
    res.json(traffic);
  } catch (error) {
    console.error('Error fetching traffic:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * POST /track
 * Track page visit
 */
router.post('/track', (req, res) => {
  try {
    const { url, userAgent } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    const visit = {
      timestamp: new Date().toISOString(),
      ip: ip.split(',')[0].trim(),
      userAgent,
      url,
    };

    let traffic = readJsonFile(trafficPath);
    traffic.push(visit);

    // Keep only last MAX_RECORDS to prevent file from growing indefinitely
    if (traffic.length > MAX_RECORDS) {
      traffic = traffic.slice(-MAX_RECORDS);
    }

    writeJsonFile(trafficPath, traffic);

    res.status(201).json({ message: 'Visit tracked' });
  } catch (error) {
    console.error('Error tracking visit:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
