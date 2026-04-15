/**
 * Authentication Routes
 * POST /login - User login
 * PUT /change-password - Change password
 * PUT /change-email - Change email
 */

const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const { authMiddleware } = require('../middleware/auth');
const {
  validateUsername,
  validatePassword,
  validateEmail,
} = require('../utils/validators');
const { readJsonFile, writeJsonFile } = require('../utils/database');
const { usersPath } = require('../config/paths');

const router = express.Router();
const SECRET_KEY = process.env.SECRET_KEY;

// Rate limiter for login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many login attempts, try again later',
});

/**
 * POST /login
 * User login endpoint
 */
router.post("/login", loginLimiter, async (req, res) => {
  try {
    let { username, password } = req.body;

    // Normalize input
    username = username?.trim();
    password = password?.trim();

    // Input validation
    if (!validateUsername(username) || !validatePassword(password)) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Read users
    const users = readJsonFile(usersPath);

    const user = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    // 🔐 Same response for security (no user existence leak)
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 🔥 Generate JWT (include role for authorization system)
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role || "user", // important for requireRole middleware
      },
      SECRET_KEY,
      { expiresIn: "30m" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role || "user",
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


/**
 * PUT /change-password
 * Change user password
 */
router.put("/change-password", authMiddleware, async (req, res) => {
  try {
    let { oldPassword, newPassword } = req.body;

    // Normalize input
    oldPassword = oldPassword?.trim();
    newPassword = newPassword?.trim();

    // Check empty values
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "Both old and new password are required",
      });
    }

    // Validate format
    if (
      !validatePassword(oldPassword) ||
      !validatePassword(newPassword)
    ) {
      return res.status(400).json({
        message: "Invalid password format",
      });
    }

    // Prevent same password
    if (oldPassword === newPassword) {
      return res.status(400).json({
        message: "New password must be different",
      });
    }

    // Load users
    const users = readJsonFile(usersPath);

    // Find user
    const userIndex = users.findIndex((u) => u.id === req.user.id);

    if (userIndex === -1) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = users[userIndex];

    // Verify old password
    const isValid = await bcrypt.compare(oldPassword, user.password);

    if (!isValid) {
      return res.status(401).json({
        message: "Old password is incorrect",
      });
    }

    // Hash new password (secure cost factor)
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password safely
    users[userIndex] = {
      ...user,
      password: hashedPassword,
      updatedAt: new Date().toISOString(),
    };

    // Save
    writeJsonFile(usersPath, users);

    return res.json({
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
});


/**
 * PUT /change-email
 * Change user email
 */
  router.put('/change-email', authMiddleware, (req, res) => {
    try {
      const { newEmail } = req.body;

      // Email validation
      if (!validateEmail(newEmail)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }

      // Read users
      const users = readJsonFile(usersPath);
      const userIndex = users.findIndex(u => u.id === req.user.id);

      if (userIndex === -1) {
        return res.status(400).json({ message: 'User not found' });
      }

      // Check if email already exists
      if (users.some(u => u.email === newEmail && u.id !== req.user.id)) {
        return res.status(400).json({ message: 'Email already in use' });
      }

      users[userIndex].email = newEmail;

      // Write users
      writeJsonFile(usersPath, users);

      res.json({ message: 'Email changed successfully!' });
    } catch (error) {
      console.error('Change email error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

module.exports = router;
