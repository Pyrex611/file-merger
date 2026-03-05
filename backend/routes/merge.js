const express = require('express');
const multer = require('multer');
const { parseFiles } = require('../utils/parser');
const { generateToken, storeData } = require('../utils/store');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.array('files'), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Parse all files into rows
    let allRows = [];
    for (const file of req.files) {
      const rows = await parseFiles(file);
      allRows = allRows.concat(rows);
    }

    // Deduplicate based on JSON stringify (simple all-columns dedup)
    const seen = new Set();
    const uniqueRows = allRows.filter(row => {
      const key = JSON.stringify(row);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const duplicatesRemoved = allRows.length - uniqueRows.length;

    // Store in memory with a token
    const token = generateToken();
    storeData(token, uniqueRows);

    // Return preview (first 10 rows) and summary
    const preview = uniqueRows.slice(0, 10);
    res.json({
      token,
      summary: {
        totalRows: uniqueRows.length,
        duplicatesRemoved
      },
      preview
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Processing failed' });
  }
});

module.exports = router;