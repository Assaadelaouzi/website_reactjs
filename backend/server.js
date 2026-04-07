const express = require('express');
const fs = require('fs');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const multer = require('multer');


const app = express();
const SECRET_KEY = "your_secret_key";

app.use(cors());
app.use(express.json());

const usersPath = './data/users.json';
const trafficPath = './data/traffic.json';

// Initialize traffic file if it doesn't exist
if (!fs.existsSync(trafficPath)) {
  fs.writeFileSync(trafficPath, JSON.stringify([], null, 2));
}
// Path to store PDFs
const notesFolder = path.join(__dirname, 'data', 'Notes_information_fonds');

// Create folder if it doesn't exist
if (!fs.existsSync(notesFolder)) fs.mkdirSync(notesFolder, { recursive: true });

// Serve static files from /data
app.use('/data', express.static(path.join(__dirname, 'data')));

// Multer setup for uploading PDFs
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, notesFolder); // save in /data/Notes_information_fonds
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname); // keep original file name
  },
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// Upload route
app.post('/upload', upload.single('pdf'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Return the public URL
  const fileUrl = `${req.protocol}://${req.get('host')}/data/Notes_information_fonds/${req.file.originalname}`;
  res.json({ message: 'File uploaded successfully', url: fileUrl });
});

// ====== Traffic Tracking ======

app.post('/track', (req, res) => {
  const { url, userAgent } = req.body;
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  
  const visit = {
    timestamp: new Date().toISOString(),
    ip: ip.replace(/^.*:f{3,4}:/, ''), // Clean IPv6-mapped IPv4
    userAgent,
    url
  };

  try {
    const traffic = JSON.parse(fs.readFileSync(trafficPath));
    traffic.push(visit);
    // Keep only last 10,000 records to prevent file from growing indefinitely
    if (traffic.length > 10000) traffic.shift(); 
    fs.writeFileSync(trafficPath, JSON.stringify(traffic, null, 2));
    res.status(201).json({ message: 'Visit tracked' });
  } catch (err) {
    console.error('Error tracking visit:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/traffic', authMiddleware, (req, res) => {
  try {
    if (!fs.existsSync(trafficPath)) return res.json([]);
    const traffic = JSON.parse(fs.readFileSync(trafficPath));
    res.json(traffic);
  } catch (err) {
    console.error('Error fetching traffic:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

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


app.post('/fonds', authMiddleware, (req, res) => {
  let fonds = [];
  if (fs.existsSync(fondsPath)) fonds = JSON.parse(fs.readFileSync(fondsPath));
  
  const newFond = { id: Date.now(), ...req.body };
  fonds.push(newFond);
  
  fs.writeFileSync(fondsPath, JSON.stringify(fonds, null, 4));
  res.status(201).json(newFond);
});

app.put('/fonds/:id', authMiddleware, (req, res) => {
  if (!fs.existsSync(fondsPath)) return res.status(404).json({ message: 'No funds file found' });
  
  let fonds = JSON.parse(fs.readFileSync(fondsPath));
  const index = fonds.findIndex(f => f.id == req.params.id);
  
  if (index === -1) return res.status(404).json({ message: 'Fund not found' });
  
  fonds[index] = { ...fonds[index], ...req.body };
  fs.writeFileSync(fondsPath, JSON.stringify(fonds, null, 4));
  res.json(fonds[index]);
});

app.delete('/fonds/:id', authMiddleware, (req, res) => {
  if (!fs.existsSync(fondsPath)) return res.status(404).json({ message: 'No funds file found' });
  
  let fonds = JSON.parse(fs.readFileSync(fondsPath));
  const newFonds = fonds.filter(f => f.id != req.params.id);
  
  fs.writeFileSync(fondsPath, JSON.stringify(newFonds, null, 4));
  res.json({ message: 'Fund deleted successfully' });
});

app.get('/vls', (req, res) => {
  if (fs.existsSync(vlsPath)) {
    res.json(JSON.parse(fs.readFileSync(vlsPath)));
  } else {
    res.status(404).json({ message: 'No VLs found' });
  }
});

app.post('/vls', authMiddleware, (req, res) => {
  let vls = [];
  if (fs.existsSync(vlsPath)) vls = JSON.parse(fs.readFileSync(vlsPath));
  
  const newVl = { id: Date.now(), ...req.body };
  vls.push(newVl);
  
  fs.writeFileSync(vlsPath, JSON.stringify(vls, null, 2));
  res.status(201).json(newVl);
});

app.put('/vls/:id', authMiddleware, (req, res) => {
  if (!fs.existsSync(vlsPath)) return res.status(404).json({ message: 'No VLs file found' });
  
  let vls = JSON.parse(fs.readFileSync(vlsPath));
  const index = vls.findIndex(v => v.id == req.params.id);
  
  if (index === -1) return res.status(404).json({ message: 'VL not found' });
  
  vls[index] = { ...vls[index], ...req.body };
  fs.writeFileSync(vlsPath, JSON.stringify(vls, null, 2));
  res.json(vls[index]);
});

app.delete('/vls/:id', authMiddleware, (req, res) => {
  if (!fs.existsSync(vlsPath)) return res.status(404).json({ message: 'No VLs file found' });
  
  let vls = JSON.parse(fs.readFileSync(vlsPath));
  const newVls = vls.filter(v => v.id != req.params.id);
  
  fs.writeFileSync(vlsPath, JSON.stringify(newVls, null, 2));
  res.json({ message: 'VL deleted successfully' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
