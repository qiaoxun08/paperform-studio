import type { DocumentPreset, FieldRegion, FormSchema, PresetId } from './types';

export const SURVEY_REGIONS: Record<string, FieldRegion> = {
  respondent_code: [0.07, 0.19, 0.56, 0.08],
  program: [0.07, 0.27, 0.68, 0.08],
  satisfaction: [0.07, 0.35, 0.72, 0.08],
  topics: [0.07, 0.44, 0.72, 0.13],
  comments: [0.07, 0.58, 0.84, 0.23],
};

export const INVOICE_SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <rect width="800" height="1000" rx="12" fill="#fffdf8"/>
  <rect x="42" y="42" width="716" height="916" rx="8" fill="none" stroke="#17202a" stroke-width="3"/>
  <text x="76" y="114" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#17202a">EXPENSE RECEIPT / INVOICE</text>
  <text x="76" y="158" font-family="Arial, sans-serif" font-size="20" fill="#6c726f">Synthetic sample for Paperform Studio</text>
  <line x1="76" y1="190" x2="724" y2="190" stroke="#d9d8d0" stroke-width="2"/>
  <text x="76" y="254" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Invoice No.</text>
  <text x="340" y="254" font-family="Menlo, monospace" font-size="26" font-weight="700" fill="#17202a">INV-2026-0419</text>
  <text x="76" y="334" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Vendor</text>
  <text x="340" y="334" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#17202a">Northstar Print Lab</text>
  <text x="76" y="414" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Invoice Date</text>
  <text x="340" y="414" font-family="Menlo, monospace" font-size="24" fill="#17202a">2026-12-18</text>
  <text x="76" y="494" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Category</text>
  <rect x="340" y="464" width="160" height="44" rx="8" fill="#fff5d9" stroke="#b74031" stroke-width="2.5"/>
  <text x="372" y="493" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#17202a">Supplies</text>
  <line x1="76" y1="560" x2="724" y2="560" stroke="#d9d8d0" stroke-width="2"/>
  <text x="76" y="630" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Subtotal</text>
  <text x="580" y="630" font-family="Menlo, monospace" font-size="24" fill="#17202a">128.00</text>
  <text x="76" y="700" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Tax (8%)</text>
  <text x="580" y="700" font-family="Menlo, monospace" font-size="24" fill="#17202a">10.24</text>
  <rect x="64" y="742" width="672" height="82" rx="10" fill="#f4f1e6" stroke="#b74031" stroke-width="3"/>
  <text x="86" y="794" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#17202a">Total Due (USD)</text>
  <text x="556" y="794" font-family="Menlo, monospace" font-size="30" font-weight="700" fill="#b74031">138.24</text>
  <text x="76" y="904" font-family="Arial, sans-serif" font-size="18" fill="#6c726f">Check OCR digit order: 138.24 vs 183.24</text>
</svg>`;

export const LAB_LOG_SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <rect width="800" height="1000" rx="12" fill="#fffdf8"/>
  <rect x="42" y="42" width="716" height="916" rx="8" fill="none" stroke="#17202a" stroke-width="3"/>
  <text x="76" y="114" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#17202a">LAB INSPECTION LOG</text>
  <text x="76" y="158" font-family="Arial, sans-serif" font-size="20" fill="#6c726f">Bench verification sheet (synthetic sample)</text>
  <line x1="76" y1="190" x2="724" y2="190" stroke="#d9d8d0" stroke-width="2"/>
  <text x="76" y="264" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Sample ID</text>
  <text x="340" y="264" font-family="Menlo, monospace" font-size="26" font-weight="700" fill="#17202a">LAB-09</text>
  <text x="76" y="354" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Operator</text>
  <text x="340" y="354" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#17202a">L. Chen</text>
  <text x="76" y="444" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Temperature (C)</text>
  <text x="340" y="444" font-family="Menlo, monospace" font-size="26" fill="#17202a">22.4</text>
  <text x="76" y="544" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Inspection Status</text>
  <rect x="336" y="508" width="32" height="32" rx="6" fill="none" stroke="#17202a" stroke-width="3"/>
  <path d="M342 524l8 8 16-18" fill="none" stroke="#b74031" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="382" y="534" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#17202a">Pass</text>
  <rect x="498" y="508" width="32" height="32" rx="6" fill="none" stroke="#17202a" stroke-width="3"/>
  <text x="544" y="534" font-family="Arial, sans-serif" font-size="24" fill="#17202a">Needs check</text>
  <text x="76" y="650" font-family="Arial, sans-serif" font-size="22" fill="#575e5a">Notes</text>
  <rect x="76" y="676" width="648" height="148" rx="8" fill="#f7f5ef" stroke="#d9d8d0" stroke-width="2"/>
  <text x="102" y="732" font-family="Arial, sans-serif" font-size="22" fill="#17202a">Zero drift observed during 30m hold.</text>
  <text x="76" y="904" font-family="Arial, sans-serif" font-size="18" fill="#6c726f">Check status box carefully before exporting batch.</text>
</svg>`;

export const SURVEY_SCHEMA: FormSchema = {
  title: 'Community Program Feedback',
  fields: [
    { id: 'respondent_code', label: 'Respondent code', type: 'text', options: [], required: true, region: SURVEY_REGIONS.respondent_code },
    { id: 'program', label: 'Program', type: 'single', options: ['Design', 'Robotics', 'Media'], required: true, region: SURVEY_REGIONS.program },
    { id: 'satisfaction', label: 'Satisfaction', type: 'single', options: ['Excellent', 'Good', 'Fair'], required: true, region: SURVEY_REGIONS.satisfaction },
    { id: 'topics', label: 'Interested topics', type: 'multiple', options: ['AI', 'Design', 'Electronics', 'Writing'], required: false, region: SURVEY_REGIONS.topics },
    { id: 'comments', label: 'Comments', type: 'text', options: [], required: false, region: SURVEY_REGIONS.comments },
  ],
};

export const DOCUMENT_PRESETS: DocumentPreset[] = [
  {
    id: 'survey',
    name: { zh: '纸质问卷', en: 'Survey' },
    schema: SURVEY_SCHEMA,
    hasSample: true,
  },
  {
    id: 'invoice',
    name: { zh: '报销发票', en: 'Invoice' },
    hasSample: true,
    sampleSvg: INVOICE_SAMPLE_SVG,
    schema: {
      title: 'Expense Receipt',
      fields: [
        { id: 'invoice_no', label: 'Invoice No.', type: 'text', options: [], required: true, region: [0.07, 0.21, 0.72, 0.07] },
        { id: 'vendor', label: 'Vendor', type: 'text', options: [], required: true, region: [0.07, 0.29, 0.72, 0.07] },
        { id: 'invoice_date', label: 'Invoice date', type: 'date', options: [], required: true, region: [0.07, 0.37, 0.72, 0.07] },
        { id: 'category', label: 'Category', type: 'single', options: ['Supplies', 'Travel', 'Software', 'Meals'], required: true, region: [0.07, 0.45, 0.72, 0.07] },
        { id: 'subtotal', label: 'Subtotal', type: 'number', options: [], required: false, region: [0.07, 0.59, 0.8, 0.06] },
        { id: 'tax', label: 'Tax', type: 'number', options: [], required: false, region: [0.07, 0.66, 0.8, 0.06] },
        { id: 'total_amount', label: 'Total amount', type: 'number', options: [], required: true, region: [0.07, 0.73, 0.86, 0.1] },
      ],
    },
  },
  {
    id: 'lab_log',
    name: { zh: '实验记录单', en: 'Lab log' },
    hasSample: true,
    sampleSvg: LAB_LOG_SAMPLE_SVG,
    schema: {
      title: 'Lab Inspection Log',
      fields: [
        { id: 'sample_id', label: 'Sample ID', type: 'text', options: [], required: true, region: [0.07, 0.22, 0.7, 0.07] },
        { id: 'operator', label: 'Operator', type: 'text', options: [], required: true, region: [0.07, 0.31, 0.7, 0.07] },
        { id: 'temperature_c', label: 'Temperature (C)', type: 'number', options: [], required: true, region: [0.07, 0.4, 0.7, 0.07] },
        { id: 'status', label: 'Status', type: 'single', options: ['Pass', 'Needs check', 'Fail'], required: true, region: [0.07, 0.49, 0.82, 0.07] },
        { id: 'notes', label: 'Notes', type: 'text', options: [], required: false, region: [0.07, 0.65, 0.86, 0.19] },
      ],
    },
  },
  {
    id: 'registration',
    name: { zh: '活动报名表', en: 'Registration' },
    hasSample: false,
    schema: {
      title: 'Event Registration Sheet',
      fields: [
        { id: 'badge_id', label: 'Badge ID', type: 'text', options: [], required: true },
        { id: 'attendee_name', label: 'Attendee name', type: 'text', options: [], required: true },
        { id: 'track', label: 'Track', type: 'single', options: ['Web', 'AI', 'Systems', 'Design'], required: true },
        { id: 'dietary', label: 'Dietary notes', type: 'multiple', options: ['None', 'Vegetarian', 'Gluten-free', 'Nut-free'], required: false },
        { id: 'checked_in', label: 'Checked in', type: 'single', options: ['Yes', 'No'], required: true },
      ],
    },
  },
  {
    id: 'grade_sheet',
    name: { zh: '成绩单', en: 'Grade sheet' },
    hasSample: false,
    schema: {
      title: 'Course Grade Sheet',
      fields: [
        { id: 'student_code', label: 'Student code', type: 'text', options: [], required: true },
        { id: 'section', label: 'Section', type: 'single', options: ['A', 'B', 'C'], required: true },
        { id: 'midterm', label: 'Midterm score', type: 'number', options: [], required: true },
        { id: 'final_exam', label: 'Final score', type: 'number', options: [], required: true },
        { id: 'remark', label: 'Remark', type: 'text', options: [], required: false },
      ],
    },
  },
];

export function getPreset(id: PresetId): DocumentPreset {
  return DOCUMENT_PRESETS.find((preset) => preset.id === id) ?? DOCUMENT_PRESETS[0];
}
