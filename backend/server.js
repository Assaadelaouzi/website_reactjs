const express = require('express');
const fs = require('fs');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const SECRET_KEY = "your_secret_key";

app.use(cors());
app.use(express.json());

const usersPath = './data/users.json';

// ====== Authentication ======
  
// change password
app.put('/change-password', authMiddleware, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const users = JSON.parse(fs.readFileSync(usersPath));
  const userIndex = users.findIndex(u => u.id === req.user.id);

  if (userIndex === -1) return res.status(400).json({ message: 'User not found' });

  // Verify old password
  const valid = await bcrypt.compare(oldPassword, users[userIndex].password);
  if (!valid) return res.status(400).json({ message: 'Old password is incorrect' });

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  users[userIndex].password = hashedPassword;

  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
  res.json({ message: 'Password changed successfully!' });
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync(usersPath));
  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ message: 'User not found' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: 'Invalid password' });

  const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
  res.json({ token });
});

// Middleware
function authMiddleware(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    req.user = jwt.verify(token, SECRET_KEY);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

// ====== Employee CRUD ======

// // Get employees
// app.get('/employees', authMiddleware, (req, res) => {
//   let employees = [];
//   if (fs.existsSync(employeesPath)) {
//     employees = JSON.parse(fs.readFileSync(employeesPath));
//   }
//   res.json(employees);
// });

// // Add employee
// app.post('/employees', authMiddleware, (req, res) => {
//   let employees = [];
//   if (fs.existsSync(employeesPath)) {
//     employees = JSON.parse(fs.readFileSync(employeesPath));
//   }
//   const newEmployee = { id: Date.now(), ...req.body };
//   employees.push(newEmployee);
//   fs.writeFileSync(employeesPath, JSON.stringify(employees, null, 2));
//   res.json({ message: 'Employee added!' });
// });

// // Delete employee
// app.delete('/employees/:id', authMiddleware, (req, res) => {
//   let employees = JSON.parse(fs.readFileSync(employeesPath));
//   employees = employees.filter(e => e.id != req.params.id);
//   fs.writeFileSync(employeesPath, JSON.stringify(employees, null, 2));
//   res.json({ message: 'Employee deleted!' });
// });

// ====== Content Routes ======
const fondsPath = './data/fonds.json';
const vlsPath = './data/vls.json';

app.get('/fonds', (req, res) => {
  if (fs.existsSync(fondsPath)) {
    res.json(JSON.parse(fs.readFileSync(fondsPath)));
  } else {
    res.status(404).json({ message: 'No funds found' });
  }
});

app.get('/vls', (req, res) => {
  if (fs.existsSync(vlsPath)) {
    res.json(JSON.parse(fs.readFileSync(vlsPath)));
  } else {
    res.status(404).json({ message: 'No VLs found' });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
