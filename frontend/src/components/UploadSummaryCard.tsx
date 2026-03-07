import React from 'react';
import { UploadSummary } from '../types';

interface UploadSummaryCardProps {
  summary: UploadSummary;
}

export const UploadSummaryCard: React.FC<UploadSummaryCardProps> = ({ summary }) => {
  const date = new Date(summary.timestamp);
  const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDate = date.toLocaleDateString();

  return (
    <div className="flex-shrink-0 w-64 bg-white rounded-lg shadow border border-gray-200 p-4 mr-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600 truncate" title={summary.fileName}>
          {summary.fileName}
        </span>
        <span className="text-xs text-gray-500">
          {formattedDate} {formattedTime}
        </span>
      </div>
      <div className="space-y-1">
        <p className="text-xs text-gray-600">
          Files: <span className="font-medium">{summary.fileCount}</span>
        </p>
        <p className="text-xs text-gray-600">
          Rows: <span className="font-medium">{summary.rowCount}</span>
        </p>
        <p className="text-xs text-gray-600">
          Duplicates removed: <span className="font-medium">{summary.duplicateCount}</span>
        </p>
      </div>
    </div>
  );
};