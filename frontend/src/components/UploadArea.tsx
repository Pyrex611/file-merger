import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface UploadAreaProps {
  onFilesSelected: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
}

export const UploadArea: React.FC<UploadAreaProps> = ({
  onFilesSelected,
  multiple = true,
  accept = '.csv,.xlsx,.xls'
}) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesSelected(acceptedFiles);
  }, [onFilesSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple,
    accept: accept.split(',').reduce((acc, ext) => ({ ...acc, [ext]: [] }), {})
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input {...getInputProps()} />
      {isDragActive ? (
        <p className="text-blue-600">Drop the files here ...</p>
      ) : (
        <p className="text-gray-600">Drag & drop files here, or click to select</p>
      )}
      <p className="text-sm text-gray-500 mt-2">Supported formats: CSV, XLSX, XLS</p>
    </div>
  );
};