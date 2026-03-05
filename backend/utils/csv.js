/**
 * Convert array of objects to CSV string
 * @param {Array} data 
 * @returns {string}
 */
function convertToCSV(data) {
  if (!data || data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [];

  // Add headers
  csvRows.push(headers.join(','));

  // Add rows
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header] ?? '';
      // Escape quotes and commas
      return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

module.exports = { convertToCSV };