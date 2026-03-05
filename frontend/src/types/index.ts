export interface Row {
  [key: string]: string | number;
}

export interface UploadSummary {
  totalRows: number;
  duplicatesRemoved: number;
}

export interface MergeResponse {
  token: string;
  summary: UploadSummary;
  preview: Row[];
}