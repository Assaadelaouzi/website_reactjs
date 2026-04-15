/**
 * VLS Routes
 * GET /vls - Get all VLS
 * POST /vls - Create new VL
 * PUT /vls/:id - Update VL
 * DELETE /vls/:id - Delete VL
 */

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { readJsonFile, writeJsonFile } = require('../utils/database');
const { vlsPath } = require('../config/paths');
const { fetchDataForDate } = require('../fetch_Vl_to_day_Excel');


const router = express.Router();

/**
 * GET /vls/
 * Fetch VLs for a specific date directly from remote API
 */
router.get('/', async (req, res) => {
  try {
    const { date } = req.query; // Expecting format DD-MM-YYYY
    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' });
    }
    const [day, month, year] = date.split('-');
    const dateObj = new Date(year, month - 1, day);
    const records = await fetchDataForDate(dateObj);
    res.json(records);
  } catch (error) {
    console.error('Error fetching VLS:', error);
    res.status(500).json({ message: 'Error fetching VLS' });
  }
});

/**
 * POST /vls
 * Create new VL
 */
router.post('/', authMiddleware, (req, res) => {
  try {
    let vls = readJsonFile(vlsPath);

    const newVl = { id: Date.now(), ...req.body };
    vls.push(newVl);

    writeJsonFile(vlsPath, vls);

    res.status(201).json(newVl);
  } catch (error) {
    console.error('Error saving VL:', error);
    res.status(500).json({ message: 'Failed to save VL' });
  }
});

/**
 * PUT /vls/:id
 * Update VL
 */
router.put('/:id', authMiddleware, (req, res) => {
  try {
    if (!vlsPath) {
      return res.status(404).json({ message: 'No VLS file found' });
    }

    let vls = readJsonFile(vlsPath);
    const index = vls.findIndex(v => v.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'VL not found' });
    }

    vls[index] = { ...vls[index], ...req.body };
    writeJsonFile(vlsPath, vls);

    res.json(vls[index]);
  } catch (error) {
    console.error('Error updating VL:', error);
    res.status(500).json({ message: 'Failed to update VL' });
  }
});

/**
 * DELETE /vls/:id
 * Delete VL
 */
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    if (!vlsPath) {
      return res.status(404).json({ message: 'No VLS file found' });
    }

    let vls = readJsonFile(vlsPath);
    const newVls = vls.filter(v => v.id !== parseInt(req.params.id));

    writeJsonFile(vlsPath, newVls);

    res.json({ message: 'VL deleted successfully' });
  } catch (error) {
    console.error('Error deleting VL:', error);
    res.status(500).json({ message: 'Failed to delete VL' });
  }
});

module.exports = router;
