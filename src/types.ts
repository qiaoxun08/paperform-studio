export type FieldType = 'text' | 'single' | 'multiple' | 'number' | 'date';

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  options: string[];
  required: boolean;
}

export interface FormSchema {
  title: string;
  fields: FormField[];
}

export type FieldValue = string | string[] | number | null;

export interface RecognitionResult {
  values: Record<string, FieldValue>;
  confidence: Record<string, number>;
  lowConfidence: string[];
  provider: string;
  notes: string[];
}

export interface ProviderConfig {
  kind: 'mock' | 'openai-compatible';
  baseUrl: string;
  model: string;
  apiKey: string;
}
