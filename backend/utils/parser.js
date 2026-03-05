const XLSX = require('xlsx');
const Papa = require('papaparse');

/**
 * Parse a file buffer based on extension
 * @param {Object} file - multer file object
 * @returns {Promise<Array>} Array of row objects
 */
async function parseFiles(file) {
  const ext = file.originalname.split('.').pop().toLowerCase();
  const buffer = file.buffer;

  if (ext === 'csv') {
    return new Promise((resolve, reject) => {
      Papa.parse(buffer.toString(), {
        header: true,
        skipEmptyLines: true,
        transformHeader: (h) => h.trim(), // clean headers
        complete: (result) => resolve(result.data),
        error: (err) => reject(err)
      });
    });
  } else if (ext === 'xlsx' || ext === 'xls') {
    const workbook = XLSX.read(buffer);
    const firstSheet = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheet];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    if (rows.length === 0) return [];
    // Assume first row is headers
    const headers = rows[0].map(h => h?.toString().trim() || '');
    const dataRows = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx] !== undefined ? row[idx] : '';
      });
      return obj;
    });
    return dataRows;
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }
}

module.exports = { parseFiles };