/**
 * Funds Routes
 * GET /funds - Get all funds
 * POST /funds - Create new fund
 * PUT /funds/:id - Update fund
 * DELETE /funds/:id - Delete fund
 */

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const {
  readJsonFile,
  writeJsonFile,
  readJsonFileAsync,
  writeJsonFileAsync,
} = require('../utils/database');
const { fondsPath } = require('../config/paths');

const router = express.Router();

/**
 * GET /funds/
 * Get all funds
 */
router.get('/', (req, res) => {
  try {
    const fonds = readJsonFile(fondsPath);
    res.json(fonds);
  } catch (error) {
    console.error('Error fetching fonds:', error);
    res.status(500).json({ message: 'Error fetching funds' });
  }
});

/**
 * POST /fonds
 * Create new fund
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    let fonds = await readJsonFileAsync(fondsPath);

    const newFond = { id: Date.now(), ...req.body };
    fonds.push(newFond);

    await writeJsonFileAsync(fondsPath, fonds);

    res.status(201).json(newFond);
  } catch (error) {
    console.error('Error saving fund:', error);
    res.status(500).json({ message: 'Failed to save fund' });
  }
});

/**
 * PUT /funds/:id
 * Update fund
 */
router.put('/:id', authMiddleware, (req, res) => {
  try {
    if (!fondsPath) {
      return res.status(404).json({ message: 'No funds file found' });
    }

    let fonds = readJsonFile(fondsPath);
    const index = fonds.findIndex(f => String(f.id) === String(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'Fund not found' });
    }

    fonds[index] = { ...fonds[index], ...req.body };
    writeJsonFile(fondsPath, fonds);

    res.json(fonds[index]);
  } catch (error) {
    console.error('Error updating fund:', error);
    res.status(500).json({ message: 'Failed to update fund' });
  }
});

/**
 * DELETE /funds/:id
 * Delete fund
 */
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    if (!fondsPath) {
      return res.status(404).json({ message: 'No funds file found' });
    }

    let fonds = readJsonFile(fondsPath);
    const newFonds = fonds.filter(f => String(f.id) !== String(req.params.id));

    writeJsonFile(fondsPath, newFonds);

    res.json({ message: 'Fund deleted successfully' });
  } catch (error) {
    console.error('Error deleting fund:', error);
    res.status(500).json({ message: 'Failed to delete fund' });
  }
});

module.exports = router;
