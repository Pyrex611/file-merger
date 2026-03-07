import React, { useState, useEffect } from 'react';
import { UploadArea } from './UploadArea';
import { PreviewTable } from './PreviewTable';
import { UploadSummaryCard } from './UploadSummaryCard';
import {
  mergeAndDeduplicate,
  downloadCSV,
  downloadZIP,
  splitData,
  Row,
  ProcessResult,
} from '../utils/fileProcessor';
import { UploadSummary } from '../types';

const STORAGE_KEY = 'fileMergerHistory';
const MAX_HISTORY = 5;

export const FileMerger: React.FC = () => {
  const [processing, setProcessing] = useState(false);
  const [data, setData] = useState<Row[]>([]);
  const [summary, setSummary] = useState<{ totalRows: number; duplicatesRemoved: number } | null>(null);
  const [history, setHistory] = useState<UploadSummary[]>([]);
  const [splitMode, setSplitMode] = useState<'full' | 'chunks' | 'rows'>('full');
  const [splitValue, setSplitValue] = useState<number>(5);

  // Load history from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleUpload = async (files: File[]) => {
    setProcessing(true);
    setData([]);
    setSummary(null);

    try {
      const result: ProcessResult = await mergeAndDeduplicate(files);
      setData(result.data);
      setSummary(result.summary);

      // Create a summary entry for history
      const fileCount = files.length;
      const fileName = fileCount === 1 ? files[0].name : `${fileCount} files`;
      const newSummary: UploadSummary = {
        fileName,
        fileCount,
        rowCount: result.summary.totalRows,
        duplicateCount: result.summary.duplicatesRemoved,
        timestamp: Date.now(),
      };

      setHistory(prev => [newSummary, ...prev].slice(0, MAX_HISTORY));
    } catch (error: any) {
      alert(error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (data.length === 0) return;

    const chunks = splitData(data, splitMode, splitValue);

    if (splitMode === 'full') {
      downloadCSV(data, 'merged.csv');
    } else {
      await downloadZIP(chunks, 'chunks.zip');
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const preview = data.slice(0, 10);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 pt-20">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Merge & Deduplicate Files</h1>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Clear History
          </button>
        )}
      </div>

      <UploadArea onFilesSelected={handleUpload} multiple accept=".csv,.xlsx,.xls" />

      {processing && (
        <div className="mt-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Processing files...</span>
        </div>
      )}

      {summary && (
        <div className="mt-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-md">
          <p className="font-medium">✅ Merge complete</p>
          <p className="text-sm">
            Total rows: {summary.totalRows} | Duplicates removed: {summary.duplicatesRemoved}
          </p>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Uploads</h2>
          <div className="flex overflow-x-auto space-x-4 pb-4">
            {history.map((item, idx) => (
              <UploadSummaryCard key={idx} summary={item} />
            ))}
          </div>
        </div>
      )}

      {preview.length > 0 && (
        <div className="mt-8 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Preview – Latest Upload (first 10 rows)
          </h2>
          <PreviewTable data={preview} />
        </div>
      )}

      {data.length > 0 && (
        <div className="mt-8 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Download Options</h2>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="radio"
                name="splitMode"
                value="full"
                checked={splitMode === 'full'}
                onChange={() => setSplitMode('full')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="ml-2 text-gray-700">Full merged file (CSV)</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="splitMode"
                value="chunks"
                checked={splitMode === 'chunks'}
                onChange={() => setSplitMode('chunks')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="ml-2 text-gray-700">Split into</span>
              <input
                type="number"
                min="2"
                value={splitValue}
                onChange={(e) => setSplitValue(parseInt(e.target.value) || 2)}
                disabled={splitMode !== 'chunks'}
                className="ml-2 w-20 px-2 py-1 border border-gray-300 rounded-md disabled:bg-gray-100"
              />
              <span className="ml-2 text-gray-700">chunks</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="splitMode"
                value="rows"
                checked={splitMode === 'rows'}
                onChange={() => setSplitMode('rows')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="ml-2 text-gray-700">Split with</span>
              <input
                type="number"
                min="1"
                value={splitValue}
                onChange={(e) => setSplitValue(parseInt(e.target.value) || 1)}
                disabled={splitMode !== 'rows'}
                className="ml-2 w-20 px-2 py-1 border border-gray-300 rounded-md disabled:bg-gray-100"
              />
              <span className="ml-2 text-gray-700">rows per chunk</span>
            </label>
          </div>
          <button
            onClick={handleDownload}
            className="mt-6 px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Download
          </button>
        </div>
      )}
    </div>
  );
};