export interface Issue {
  text: string;
  severity: 'High' | 'Medium' | 'Low';
  provenance: string;
}

export interface Opportunity {
  text: string;
  impact: 'High' | 'Medium' | 'Low';
  confidence: number;
  provenance: string;
}

export interface SOPStep {
  step: number;
  description: string;
  owner_role: string;
  due_timeline: string;
}

export interface NumericHighlight {
  label: string;
  value: string;
}

export interface AnalysisResult {
  summary_manager: string[];
  summary_ceo: string;
  issues: Issue[];
  opportunities: Opportunity[];
  sop: SOPStep[];
  numeric_highlights: NumericHighlight[];
  confidence_score: number;
  provenance_snippets: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export type FileType = 'pdf' | 'image' | 'csv' | 'text' | 'unknown';

export interface UploadedFile {
  name: string;
  type: FileType;
  content: string; // Base64 or Text
  mimeType: string;
}