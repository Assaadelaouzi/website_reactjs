const axios = require("axios");
const xlsx = require("xlsx");
const crypto = require("crypto");

/**
 * Helper to get clean local dates
 */
function getDates(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');

  return {
    apiDate: `${year}-${month}-${day}`,
    displayDate: `${day}-${month}-${year}`
  };
}

/**
 * Core function to fetch and process data
 */
async function fetchDataForDate(dateObj) {
  const { apiDate, displayDate } = getDates(dateObj);
  
  const API_URL = `https://fundshare.asfim.ma/api/performances/export/?date=${apiDate}&ordering=-date&search=%22alphavest%22&opcvm__sdg__nom__in=ALPHAVEST+ASSET+MANAGEMENT`;

  try {
    const response = await axios.get(API_URL, { 
      responseType: "arraybuffer",
      timeout: 15000 
    });

    const workbook = xlsx.read(response.data, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    // Skip Row 1, Row 2 = Headers
    const dayData = xlsx.utils.sheet_to_json(sheet, { 
      defval: "", 
      range: 1 
    });

    // Map into structure and CLEAN KEYS
    return dayData.map(row => {
      const cleanVls = Object.keys(row).reduce((acc, key) => {
        // .trim() removes spaces at start/end. 
        // If you want to remove ALL spaces (even middle), use: key.replace(/\s+/g, '')
        const cleanKey = key.replace(/\s+/g, '').trim(); 
        
        // Exclude library-generated empty column names
        if (cleanKey && !cleanKey.startsWith("__EMPTY")) {
          acc[cleanKey] = row[key];
        }
        return acc;
      }, {});

      return {
        id: crypto.randomUUID(),
        date: displayDate,
        vls: cleanVls
      };
    });
  } catch (err) {
    console.warn(`⚠️ No data available for ${displayDate} yet.`);
    return [];
  }
}

module.exports = { fetchDataForDate };