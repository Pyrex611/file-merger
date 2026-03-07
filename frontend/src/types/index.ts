export interface Row {
  [key: string]: string | number;
}

export interface UploadSummary {
  fileName: string;         // name of the first file or "Multiple files"
  fileCount: number;        // number of files uploaded
  rowCount: number;
  duplicateCount: number;
  timestamp: number;        // Date.now()
}