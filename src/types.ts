export type FieldType = 'text' | 'single' | 'multiple' | 'number' | 'date';

/** Normalized bounding box [x, y, width, height] in 0..1 image coordinates. */
export type FieldRegion = [number, number, number, number];

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  options: string[];
  required: boolean;
  region?: FieldRegion;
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
  regions?: Record<string, FieldRegion>;
}

export interface ProviderConfig {
  kind: 'mock' | 'openai-compatible';
  baseUrl: string;
  model: string;
  apiKey: string;
}

export type PresetId = 'survey' | 'invoice' | 'lab_log' | 'registration' | 'grade_sheet';

export interface DocumentPreset {
  id: PresetId;
  name: { zh: string; en: string };
  schema: FormSchema;
  hasSample: boolean;
  sampleSvg?: string;
}
