/**
 * Database Utilities
 */

const fs = require('fs');

/**
 * Read JSON file safely
 */
const readJsonFile = (filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    throw error;
  }
};

/**
 * Write JSON file safely
 */
const writeJsonFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error);
    throw error;
  }
};

/**
 * Read JSON file asynchronously
 */
const readJsonFileAsync = async (filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const data = await fs.promises.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    throw error;
  }
};

/**
 * Write JSON file asynchronously
 */
const writeJsonFileAsync = async (filePath, data) => {
  try {
    await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error);
    throw error;
  }
};

/**
 * Initialize data files
 */
const initializeDataFiles = (filePaths) => {
  filePaths.forEach(filePath => {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    }
  });
};

/**
 * Create folders if they don't exist
 */
const ensureFolders = (folders) => {
  folders.forEach(folder => {
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
  });
};

module.exports = {
  readJsonFile,
  writeJsonFile,
  readJsonFileAsync,
  writeJsonFileAsync,
  initializeDataFiles,
  ensureFolders,
};
