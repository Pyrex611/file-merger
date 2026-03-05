const express = require('express');
const archiver = require('archiver');
const { getData, deleteData } = require('../utils/store');
const { convertToCSV } = require('../utils/csv');

const router = express.Router();

router.post('/', (req, res) => {
  const { token, splitMode, splitValue } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'Token required' });
  }

  const data = getData(token);
  if (!data) {
    return res.status(404).json({ error: 'Data expired or not found' });
  }

  try {
    if (splitMode === 'full') {
      // Send single CSV file
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=merged.csv');
      res.send(csv);
    } else {
      // Partition data
      let chunks = [];
      if (splitMode === 'chunks') {
        const numChunks = Math.max(1, parseInt(splitValue) || 1);
        const chunkSize = Math.ceil(data.length / numChunks);
        for (let i = 0; i < data.length; i += chunkSize) {
          chunks.push(data.slice(i, i + chunkSize));
        }
      } else if (splitMode === 'rows') {
        const rowsPerChunk = Math.max(1, parseInt(splitValue) || 100);
        for (let i = 0; i < data.length; i += rowsPerChunk) {
          chunks.push(data.slice(i, i + rowsPerChunk));
        }
      } else {
        return res.status(400).json({ error: 'Invalid split mode' });
      }

      // Create ZIP archive
      const archive = archiver('zip', { zlib: { level: 9 } });
      res.attachment('chunks.zip');
      archive.pipe(res);

      chunks.forEach((chunk, index) => {
        const csvChunk = convertToCSV(chunk);
        archive.append(csvChunk, { name: `chunk_${index + 1}.csv` });
      });

      archive.finalize();
    }

    // Optional: remove data after download
    deleteData(token);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Download failed' });
  }
});

module.exports = router;