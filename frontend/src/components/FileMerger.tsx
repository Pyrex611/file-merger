import React, { useState } from 'react';
import { UploadArea } from './UploadArea';
import { PreviewTable } from './PreviewTable';
import { api } from '../services/api';
import { Row, UploadSummary } from '../types';

export const FileMerger: React.FC = () => {
  const [processing, setProcessing] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [preview, setPreview] = useState<Row[]>([]);
  const [summary, setSummary] = useState<UploadSummary | null>(null);
  const [splitMode, setSplitMode] = useState<'full' | 'chunks' | 'rows'>('full');
  const [splitValue, setSplitValue] = useState<number>(5);

  const handleUpload = async (files: File[]) => {
    setProcessing(true);
    setToken(null);
    setPreview([]);
    setSummary(null);
    try {
      const result = await api.merge(files);
      setToken(result.token);
      setPreview(result.preview);
      setSummary(result.summary);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!token) return;
    try {
      const blob = await api.download({
        token,
        splitMode,
        splitValue: splitMode !== 'full' ? splitValue : undefined
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      if (splitMode === 'full') {
        link.download = 'merged.csv';
      } else {
        link.download = 'chunks.zip';
      }
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Merge & Deduplicate Files</h1>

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
          <p className="text-sm">Total rows: {summary.totalRows} | Duplicates removed: {summary.duplicatesRemoved}</p>
        </div>
      )}

      {preview.length > 0 && (
        <div className="mt-8 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Preview (first 10 rows)</h2>
          <PreviewTable data={preview} />
        </div>
      )}

      {token && (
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