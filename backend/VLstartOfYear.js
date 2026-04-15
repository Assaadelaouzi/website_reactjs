const cron = require("node-cron");
const axios = require("axios");
const xlsx = require("xlsx");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const FILE_PATH = path.join(__dirname, "data/vls.json");

async function fetchLast30Days() {
  try {
    console.log("⏰ Starting data extraction...");
    let allData = [];

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Use a separate variable for the loop to avoid reference issues
    for (let d = new Date(startOfYear); d <= now; d.setDate(d.getDate() + 1)) {
        
        // Create a "clean" copy for the current iteration
        const current = new Date(d);

        // 1. Manual Formatting (Safest for Local Time)
        const day = String(current.getDate()).padStart(2, '0');
        const month = String(current.getMonth() + 1).padStart(2, '0');
        const year = current.getFullYear();

        const customDate = `${day}-${month}-${year}`; // DD-MM-YYYY
        
        // 2. API Date (YYYY-MM-DD)
        // Avoid toISOString() to prevent UTC timezone shifts
        const apiDate = `${year}-${month}-${day}`; 

        const API_URL = `https://fundshare.asfim.ma/api/performances/export/?date=${apiDate}&ordering=-date&search=%22alphavest%22&opcvm__sdg__nom__in=ALPHAVEST+ASSET+MANAGEMENT`;
      try {
        const response = await axios.get(API_URL, { responseType: "arraybuffer" });
        const workbook = xlsx.read(response.data, { type: "buffer" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // 1. Get raw JSON data
        // Using range: 1 assumes Row 1 is a title/garbage and Row 2 contains actual headers
        const dayData = xlsx.utils.sheet_to_json(sheet, { 
          defval: "", 
          range: 1 
        });

        // 2. Process and Clean Keys
        const processedData = dayData.map(row => {
          const cleanVls = {};
          
          Object.keys(row).forEach(key => {
            // Remove ALL spaces from the key and trim
            // Example: "VLS  Current " -> "VLSCurrent"
            const cleanKey = key.replace(/\s+/g, '').trim();
            
            // Only add if the key isn't empty or a library-generated empty tag
            if (cleanKey && !cleanKey.startsWith('__EMPTY')) {
                cleanVls[cleanKey] = row[key];
            }
          });

          return {
            id: crypto.randomUUID(),
            date: customDate,
            vls: cleanVls 
          };
        });

        if (processedData.length > 0) {
          allData = [...allData, ...processedData];
          console.log(`✅ Processed ${processedData.length} rows for ${customDate}`);
        }
      } catch (error) {
        console.error(`❌ Error fetching for ${customDate}:`, error.message);
      }
    }

    const dir = path.dirname(FILE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    fs.writeFileSync(FILE_PATH, JSON.stringify(allData, null, 2));
    console.log(`\n✨ Saved ${allData.length} records to ${FILE_PATH}`);

  } catch (err) {
    console.error("❌ Critical Error:", err.message);
  }
}

fetchLast30Days();