import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export interface Row {
  [key: string]: string | number;
}

export interface ProcessResult {
  data: Row[];
  summary: {
    totalRows: number;
    duplicatesRemoved: number;
  };
}

/**
 * Parse a single file (CSV or Excel) into an array of row objects.
 */
async function parseFile(file: File): Promise<Row[]> {
  const ext = file.name.split('.').pop()?.toLowerCase();

  if (ext === 'csv') {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (h) => h.trim(),
        complete: (result) => resolve(result.data as Row[]),
        error: reject,
      });
    });
  } else if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const firstSheet = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheet];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as any[][];
    if (rows.length === 0) return [];
    const headers = rows[0].map((h: any) => String(h).trim());
    const dataRows = rows.slice(1).map((row) => {
      const obj: Row = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx] !== undefined ? String(row[idx]) : '';
      });
      return obj;
    });
    return dataRows;
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }
}

/**
 * Merge multiple files and remove duplicate rows (based on JSON.stringify of all columns).
 */
export async function mergeAndDeduplicate(files: File[]): Promise<ProcessResult> {
  const allRows: Row[] = [];

  for (const file of files) {
    const rows = await parseFile(file);
    allRows.push(...rows);
  }

  const seen = new Set<string>();
  const uniqueRows: Row[] = [];

  for (const row of allRows) {
    const key = JSON.stringify(row);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueRows.push(row);
    }
  }

  const duplicatesRemoved = allRows.length - uniqueRows.length;

  return {
    data: uniqueRows,
    summary: {
      totalRows: uniqueRows.length,
      duplicatesRemoved,
    },
  };
}

/**
 * Convert array of rows to CSV string.
 */
export function generateCSV(data: Row[]): string {
  if (!data.length) return '';
  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];

  for (const row of data) {
    const values = headers.map((header) => {
      const val = row[header] ?? '';
      // Escape quotes and commas
      return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

/**
 * Trigger download of a single CSV file.
 */
export function downloadCSV(data: Row[], filename: string) {
  const csv = generateCSV(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, filename);
}

/**
 * Split data into chunks based on mode.
 */
export function splitData(
  data: Row[],
  mode: 'full' | 'chunks' | 'rows',
  value: number
): Row[][] {
  if (mode === 'full') return [data];
  if (mode === 'chunks') {
    const numChunks = Math.max(1, value);
    const chunkSize = Math.ceil(data.length / numChunks);
    const chunks: Row[][] = [];
    for (let i = 0; i < data.length; i += chunkSize) {
      chunks.push(data.slice(i, i + chunkSize));
    }
    return chunks;
  } else {
    // rows per chunk
    const rowsPerChunk = Math.max(1, value);
    const chunks: Row[][] = [];
    for (let i = 0; i < data.length; i += rowsPerChunk) {
      chunks.push(data.slice(i, i + rowsPerChunk));
    }
    return chunks;
  }
}

/**
 * Download multiple chunks as a ZIP file.
 */
export async function downloadZIP(chunks: Row[][], zipFilename: string) {
  const zip = new JSZip();

  chunks.forEach((chunk, index) => {
    const csv = generateCSV(chunk);
    zip.file(`chunk_${index + 1}.csv`, csv);
  });

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, zipFilename);
}