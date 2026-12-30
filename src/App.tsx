import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type BatchEntry,
  createBatchEntry,
  editSavedEntry,
  getDisplayedImages,
  removeSavedEntry,
  saveActiveEntry,
  shouldShowHighlight,
} from './batch';
import { DOCUMENT_PRESETS, getPreset } from './presets';
import { defaultSchema, normalizeField, parseSchemaJson, serializeSchema, validateSchema } from './schema';
import { manualRecord, mockRecognize, recognize } from './provider';
import { exportCsv, exportJson, exportXlsx } from './export';
import type { FieldRegion, FieldValue, FieldType, FormField, FormSchema, PresetId, ProviderConfig, RecognitionResult } from './types';

type Lang = 'zh' | 'en';

const copy = {
  zh: {
    htmlTitle: 'Paperform Studio — 从纸张到结构化数据',
    language: 'EN',
    home: '← 寻桥',
    eyebrow: '本地优先 · 多单据校对工作台',
    title: '纸上勾选，',
    titleAccent: '表里校对。',
    lede: '支持纸质问卷、报销发票、实验记录单、报名表与成绩单。聚焦表格行即高亮原图区域，快捷键快速校对并批量导出 Excel。',
    try: '试着纠正一处错填',
    manual: '手动录入',
    draft: '存入本批，继续下一份',
    discard: '放弃当前行',
    confirm: '放弃这一行及尚未导出的修改？',
    clearBatch: '清空本批',
    confirmBatch: '清空本批所有行和当前图片？请先导出需要的内容。',
    count: '本次导出行数',
    locked: '本批共用相同字段。如需更换，请先导出并清空本批。',
    zoom: '放大查看',
    close: '关闭',
    review: '请核对高亮的字段。置信度保留原始值。',
    shortcuts: '快捷键：Alt+L 跳转低置信度 · Ctrl+Enter 存入本批',
    notice: '将向你指定的服务发送图片、字段和密钥。请先确认服务地址和图片内容。',
    stored: '本批只保留在当前页面，刷新前请导出。',
    source: '输入',
    schema: '字段',
    result: '校对与导出',
    presets: '文档模板',
    importSchema: '导入 Schema',
    exportSchema: '导出 Schema',
    drop: '拖入纸质表格照片，或点击选择',
    dropHint: '同一份表的多页可一起选。手动录入和模拟模式在本地运行。',
    sample: '使用合成样张',
    reviewSample: '试校对样张',
    clear: '清空图片',
    schemaTitle: '表单标题',
    addField: '+ 添加字段',
    fieldId: '字段 ID',
    fieldLabel: '显示名称',
    fieldType: '类型',
    options: '选项（用 | 分隔）',
    required: '必填',
    remove: '删除',
    editRow: '编辑',
    provider: '识别方式',
    mock: 'Mock（无需 Key）',
    openai: 'OpenAI-compatible',
    baseUrl: 'Base URL',
    model: 'Model',
    apiKey: 'API Key（仅保留在当前页面内存）',
    recognize: '开始识别',
    recognizing: '识别中…',
    exportJson: '导出 JSON',
    exportCsv: '导出 CSV',
    exportXlsx: '导出 Excel',
    value: '提取值',
    confidence: '置信度',
    low: '低置信度',
    noResult: '识别结果会显示在这里。',
    editHint: '点击单元格即可人工修正，聚焦行会联动高亮原图对应区域。',
    invalidSchema: '字段配置有误',
    demoResult: '对照原图的高亮区域，核对表格里的模拟答案。图片未上传。',
    privacy: '手动录入和模拟模式无需密钥',
    noSourceImage: '该行未关联原图，已隐藏区域高亮。',
    savedList: '已存入本批',
    footer: 'Paperform Studio / local-first document extraction',
  },
  en: {
    htmlTitle: 'Paperform Studio — documents to structured data',
    language: '中文',
    home: '← Xunqiao',
    eyebrow: 'Local-first document review studio',
    title: 'Paper in.',
    titleAccent: 'Excel out.',
    lede: 'Switch between survey, invoice, lab log, registration, and grade sheet presets. Hover or focus a field to highlight its source region, review with keyboard shortcuts, and export one clean spreadsheet.',
    try: 'Fix a sample answer',
    manual: 'Enter manually',
    draft: 'Save row and add another',
    discard: 'Discard current row',
    confirm: 'Discard this row and its edits?',
    clearBatch: 'Clear batch',
    confirmBatch: 'Clear all rows and current images? Export anything you need first.',
    count: 'Rows to export',
    locked: 'Rows share a schema. Export and clear the batch to change fields.',
    zoom: 'Enlarge',
    close: 'Close',
    review: 'Check highlighted fields. Confidence stays at its original value.',
    shortcuts: 'Shortcuts: Alt+L next low-confidence field · Ctrl+Enter save row',
    notice: 'Images, fields and any key go to the service you specify. Check the address and images first.',
    stored: 'This batch lives in this tab. Export before reloading.',
    source: 'Input',
    schema: 'Schema',
    result: 'Review and export',
    presets: 'Templates',
    importSchema: 'Import schema',
    exportSchema: 'Export schema',
    drop: 'Drop paper form photos here, or click to choose',
    dropHint: 'Select multiple pages for one record. Manual entry and Mock run locally.',
    sample: 'Use synthetic sample',
    reviewSample: 'Try sample review',
    clear: 'Clear images',
    schemaTitle: 'Form title',
    addField: '+ Add field',
    fieldId: 'Field ID',
    fieldLabel: 'Display label',
    fieldType: 'Type',
    options: 'Options (separate with |)',
    required: 'Required',
    remove: 'Remove',
    editRow: 'Edit',
    provider: 'Recognition provider',
    mock: 'Mock (no key)',
    openai: 'OpenAI-compatible',
    baseUrl: 'Base URL',
    model: 'Model',
    apiKey: 'API key (memory only)',
    recognize: 'Recognize',
    recognizing: 'Recognizing…',
    exportJson: 'Export JSON',
    exportCsv: 'Export CSV',
    exportXlsx: 'Export Excel',
    value: 'Extracted value',
    confidence: 'Confidence',
    low: 'Low confidence',
    noResult: 'Recognition results will appear here.',
    editHint: 'Click any value to correct it. Focus a row to highlight its source region.',
    invalidSchema: 'Schema needs attention',
    demoResult: 'Preset answers with a deliberate mismatch to catch. No image was uploaded.',
    privacy: 'No key needed for manual entry or Mock',
    noSourceImage: 'No source image is attached to this row; region highlight is hidden.',
    savedList: 'Saved in batch',
    footer: 'Paperform Studio / local-first document extraction',
  },
} as const;

function DownloadButton({ label, makeFile, filename }: { label: string; makeFile: () => Blob | Promise<Blob>; filename: string }) {
  const [failed, setFailed] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  return (
    <>
    <button
      className="button button--light"
      type="button"
      onClick={async () => {
        try {
          setFailed(false);
          setDownloadError('');
          const file = await makeFile();
          const anchor = document.createElement('a');
          anchor.href = URL.createObjectURL(file);
          anchor.download = filename;
          anchor.click();
          setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
        } catch (caught) {
          setFailed(true);
          setDownloadError(caught instanceof Error ? caught.message : String(caught));
        }
      }}
    >{failed ? (document.documentElement.lang === 'en' ? 'Retry ' : '重试') : ''}{label}</button>
    <span className="download-error" role="alert">{downloadError}</span>
    </>
  );
}

const IMAGE_LIMITS = {
  maxFiles: 20,
  maxFileBytes: 15 * 1024 * 1024,
  maxTotalBytes: 50 * 1024 * 1024,
  maxPixels: 40_000_000,
  maxDimension: 2_000,
};

function readDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

async function prepareImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please select image files.');
  if (file.size > IMAGE_LIMITS.maxFileBytes) throw new Error('Each image must be 15 MB or smaller.');
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('The selected image could not be decoded.'));
      element.src = objectUrl;
    });
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height || width * height > IMAGE_LIMITS.maxPixels || width > 10_000 || height > 10_000) {
      throw new Error('Image dimensions are too large.');
    }
    const scale = Math.min(1, IMAGE_LIMITS.maxDimension / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not compress the selected image.')), 'image/jpeg', 0.82);
    });
    return readDataUrl(blob);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function FieldRow({ field, onChange, onRemove, t }: {
  field: FormField;
  onChange: (field: FormField) => void;
  onRemove: () => void;
  t: (typeof copy)[Lang];
}) {
  const [options, setOptions] = useState(field.options.join(' | '));
  useEffect(() => {
    if (field.options.join('|') !== options.split('|').map(value => value.trim()).filter(Boolean).join('|')) {
      setOptions(field.options.join(' | '));
    }
  }, [field.options, options]);
  const typeOptions: FieldType[] = ['text', 'single', 'multiple', 'number', 'date'];
  return (
    <div className="field-row">
      <div className="field-row__top">
        <label>
          <span>{t.fieldId}</span>
          <input value={field.id} onChange={(event) => onChange({ ...field, id: event.target.value.replace(/\s+/g, '_') })} />
        </label>
        <label>
          <span>{t.fieldLabel}</span>
          <input value={field.label} onChange={(event) => onChange({ ...field, label: event.target.value })} />
        </label>
        <button className="remove-button" type="button" onClick={onRemove} aria-label={`${t.remove} ${field.label}`}>×</button>
      </div>
      <div className="field-row__bottom">
        <label>
          <span>{t.fieldType}</span>
          <select value={field.type} onChange={(event) => onChange(normalizeField({ ...field, type: event.target.value as FieldType }))}>
            {typeOptions.map((type) => <option value={type} key={type}>{type}</option>)}
          </select>
        </label>
        {(field.type === 'single' || field.type === 'multiple') && (
          <label className="field-row__options">
            <span>{t.options}</span>
            <input
              value={options}
              onChange={event => {
                setOptions(event.target.value);
                onChange({ ...field, options: event.target.value.split('|').map(item => item.trim()).filter(Boolean) });
              }}
            />
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={field.required} onChange={(event) => onChange({ ...field, required: event.target.checked })} />
          <span>{t.required}</span>
        </label>
      </div>
    </div>
  );
}

function Answer({ field, value, onChange, onFocus }: {
  field: FormField;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  onFocus: () => void;
}) {
  const text = Array.isArray(value) ? value.join(' | ') : String(value ?? '');
  if (field.type === 'single') {
    const choices = new Set(['', ...field.options, text]);
    return <select aria-label={field.label} data-field-id={field.id} value={text} onFocus={onFocus} onChange={event => onChange(event.target.value)}>
      {[...choices].map(option => <option key={option} value={option}>{option || '—'}</option>)}
    </select>;
  }
  return <input aria-label={field.label} data-field-id={field.id} value={text} onFocus={onFocus} onChange={event => {
    const next = event.target.value;
    onChange(field.type === 'multiple' ? next.split('|').map(item => item.trim()).filter(Boolean) : next);
  }} />;
}

function RegionHighlight({ region }: { region: FieldRegion }) {
  const [x, y, width, height] = region;
  return <div className="scan-highlight" aria-hidden="true" style={{
    left: `${x * 100}%`,
    top: `${y * 100}%`,
    width: `${width * 100}%`,
    height: `${height * 100}%`,
  }} />;
}

export function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const requested = new URLSearchParams(location.search).get('lang');
    if (requested === 'zh' || requested === 'en') return requested;
    return navigator.language.startsWith('zh') ? 'zh' : 'en';
  });
  const t = copy[lang];
  const [presetId, setPresetId] = useState<PresetId>('survey');
  const [schema, setSchema] = useState<FormSchema>(defaultSchema);
  const [stagedImages, setStagedImages] = useState<string[]>([]);
  const [provider, setProvider] = useState<ProviderConfig>({ kind: 'mock', baseUrl: '', model: 'mock-vision-1', apiKey: '' });
  const [activeEntry, setActiveEntry] = useState<BatchEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<BatchEntry[]>([]);
  const [zoom, setZoom] = useState('');
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const schemaFileInput = useRef<HTMLInputElement>(null);
  const result = activeEntry?.result ?? null;
  const displayedImages = getDisplayedImages(activeEntry, stagedImages);
  const showHighlight = shouldShowHighlight(activeEntry, displayedImages);
  const rows = useMemo(
    () => (activeEntry ? [...saved.map((entry) => entry.result), activeEntry.result] : saved.map((entry) => entry.result)),
    [saved, activeEntry],
  );
  const locked = busy || activeEntry !== null;
  const isSample = displayedImages.length === 1 && displayedImages[0].startsWith('data:image/svg+xml;charset=utf-8,');
  const requestedPreset = useRef<PresetId>((() => {
    const raw = new URLSearchParams(location.search).get('preset');
    return raw === 'invoice' || raw === 'lab_log' || raw === 'registration' || raw === 'grade_sheet' ? raw : 'survey';
  })());
  const demoRequested = useRef(new URLSearchParams(location.search).get('demo') === '1');
  const [error, setError] = useState('');
  const schemaErrors = useMemo(() => validateSchema(schema), [schema]);

  const activeRegion: FieldRegion | null = useMemo(() => {
    if (!activeFieldId || !showHighlight) return null;
    const fromResult = result?.regions?.[activeFieldId];
    if (fromResult) return fromResult;
    const fromSchema = schema.fields.find((field) => field.id === activeFieldId)?.region;
    return fromSchema ?? null;
  }, [activeFieldId, result, schema, showHighlight]);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.htmlTitle;
  }, [lang, t.htmlTitle]);

  function showStudio() {
    requestAnimationFrame(() => document.querySelector('.studio')?.scrollIntoView({ block: 'start' }));
  }

  async function run(task: () => Promise<void>) {
    if (locked) return;
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setBusy(false);
    }
  }

  function addField() {
    let number = schema.fields.length + 1;
    while (schema.fields.some(field => field.id === `field_${number}` || field.label === `Field ${number}`)) number++;
    const field = normalizeField({ id: `field_${number}`, label: `Field ${number}` });
    setSchema({ ...schema, fields: [...schema.fields, field] });
  }

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    void run(async () => {
      if (stagedImages.length + selected.length > IMAGE_LIMITS.maxFiles) throw new Error('Select at most 20 images at a time.');
      if (selected.reduce((sum, file) => sum + file.size, 0) > IMAGE_LIMITS.maxTotalBytes) throw new Error('The selected images exceed the 50 MB batch limit.');
      const pages: string[] = [];
      for (const file of selected) pages.push(await prepareImageFile(file));
      setStagedImages(current => [...current, ...pages]);
    });
  }

  function loadSample(review = false, targetPresetId: PresetId = presetId, fromHero = false, scroll = true) {
    if (fromHero && (stagedImages.length || schema !== defaultSchema || saved.length || locked)) {
      showStudio();
      return;
    }
    const preset = getPreset(targetPresetId);
    if (targetPresetId === 'survey') {
      void run(async () => {
        const response = await fetch('./samples/sample-form.svg');
        if (!response.ok) throw new Error('Sample unavailable.');
        const content = await response.text();
        const sampleImage = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(content)}`;
        setPresetId('survey');
        setSchema(defaultSchema);
        setProvider(current => ({ ...current, kind: 'mock' }));
        if (review) {
          const next = mockRecognize(defaultSchema);
          setActiveEntry(createBatchEntry(next, [sampleImage]));
          setStagedImages([]);
          setActiveFieldId(next.lowConfidence[0] ?? null);
        } else {
          setStagedImages([sampleImage]);
        }
        if (scroll) showStudio();
      });
      return;
    }
    if (preset.sampleSvg) {
      const sampleImage = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(preset.sampleSvg)}`;
      setPresetId(targetPresetId);
      setSchema(preset.schema);
      setProvider(current => ({ ...current, kind: 'mock' }));
      if (review) {
        const next = mockRecognize(preset.schema);
        setActiveEntry(createBatchEntry(next, [sampleImage]));
        setStagedImages([]);
        setActiveFieldId(next.lowConfidence[0] ?? null);
      } else {
        setStagedImages([sampleImage]);
      }
      if (scroll) showStudio();
    }
  }

  function applyPreset(id: PresetId) {
    if (rows.length) return;
    const preset = getPreset(id);
    setPresetId(id);
    setSchema(preset.schema);
    setError('');
    setActiveFieldId(null);
    // Clear any stale synthetic sample when switching templates without ambushing the user into review mode.
    setStagedImages(current => (current.length === 1 && current[0].startsWith('data:image/svg+xml;charset=utf-8,')) ? [] : current);
  }

  function importSchemaFile(file: File | null) {
    if (!file) return;
    void run(async () => {
      const raw = await file.text();
      const parsed = parseSchemaJson(raw);
      setSchema(parsed);
      setError('');
    });
  }

  useEffect(() => {
    if (demoRequested.current) {
      demoRequested.current = false;
      const target = requestedPreset.current;
      loadSample(true, target === 'invoice' || target === 'lab_log' ? target : 'survey', false, false);
    }
  }, []);

  function runRecognition() {
    void run(async () => {
      const boundImages = [...stagedImages];
      const next = await recognize(schema, boundImages, provider);
      setActiveEntry(createBatchEntry(next, boundImages));
      setStagedImages([]);
      setActiveFieldId(next.lowConfidence[0] ?? schema.fields[0]?.id ?? null);
      showStudio();
    });
  }

  function saveRow() {
    if (!activeEntry) return;
    const nextState = saveActiveEntry(saved, activeEntry);
    setSaved(nextState.saved);
    setActiveEntry(nextState.activeEntry);
    setActiveFieldId(null);
    setError('');
    showStudio();
  }

  function editSavedRow(index: number) {
    if (!saved[index]) return;
    const target = saved[index];
    const nextState = editSavedEntry(saved, activeEntry, index);
    setSaved(nextState.saved);
    setActiveEntry(nextState.activeEntry);
    setActiveFieldId(target.result.lowConfidence[0] ?? schema.fields[0]?.id ?? null);
  }

  function removeSavedRow(index: number) {
    setSaved(current => removeSavedEntry(current, index));
  }

  function clearBatch() {
    if (!window.confirm(t.confirmBatch)) return;
    setSaved([]);
    setActiveEntry(null);
    setStagedImages([]);
    setActiveFieldId(null);
    setError('');
  }

  // Keyboard-first rapid review shortcuts when editing a row.
  useEffect(() => {
    if (!activeEntry) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (dialog.current?.open || event.defaultPrevented || event.isComposing || event.repeat) return;
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        saveRow();
        return;
      }
      if (event.altKey && event.key.toLowerCase() === 'l') {
        const lowIds = activeEntry.result.lowConfidence;
        if (!lowIds.length) return;
        event.preventDefault();
        const curIdx = activeFieldId ? lowIds.indexOf(activeFieldId) : -1;
        const nextId = lowIds[(curIdx + 1) % lowIds.length];
        setActiveFieldId(nextId);
        const target = document.querySelector<HTMLElement>(`[data-field-id="${CSS.escape(nextId)}"]`);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry, activeFieldId, saved]);

  const updateValue = (id: string, value: FieldValue) => {
    setActiveEntry((current) => current ? {
      ...current,
      result: {
        ...current.result,
        values: { ...current.result.values, [id]: value },
      },
    } : current);
  };

  function rowSummary(item: RecognitionResult, idx: number) {
    const first = schema.fields[0];
    const second = schema.fields[1];
    const v1 = first ? String(item.values[first.id] ?? '') : '';
    const v2 = second ? String(item.values[second.id] ?? '') : '';
    return [`#${idx + 1}`, v1, v2].filter(Boolean).join(' · ');
  }

  const currentPreset = getPreset(presetId);
  const [homeNav] = useState(() => {
    const isLocalBundle =
      (location.hostname === '127.0.0.1' || location.hostname === 'localhost') &&
      location.port === '4191';
    const homeBase = isLocalBundle ? 'http://127.0.0.1:3010' : 'https://xunqiao.xyz';
    const params = new URLSearchParams(location.search);
    const fromParam = params.get('from');
    return {
      homeHref: `${homeBase}${fromParam === 'projects' ? '/projects' : '/'}`,
      cameFromXunqiao: params.get('back') === '1' && (fromParam === 'home' || fromParam === 'projects'),
      entryHistoryLength: window.history.length,
    };
  });

  // A shared URL should return to the directory, even in an existing tab.
  useEffect(() => {
    const url = new URL(location.href);
    if (!url.searchParams.has('back')) return;
    url.searchParams.delete('back');
    window.history.replaceState(window.history.state, '', url);
  }, []);

  function handleHomeClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (homeNav.cameFromXunqiao && window.history.length === homeNav.entryHistoryLength && window.history.length > 1) {
      event.preventDefault();
      window.history.back();
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="#top"><span className="wordmark__mark">PF</span><span>paperform studio</span></a>
        <div className="topbar__right">
          <a className="home-link" href={homeNav.homeHref} onClick={handleHomeClick}>{t.home}</a>
          <a className="source" href="https://github.com/qiaoxun08/paperform-studio">GitHub ↗</a>
          <button className="language-toggle" type="button" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>{t.language}</button>
          <span className="status-pill" role="status">{busy ? t.recognizing : rows.length ? `${t.count} · ${rows.length}` : t.privacy}</span>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.title}<br /><em>{t.titleAccent}</em></h1>
            <p className="lede">{t.lede}</p>
            <button className="button button--dark" type="button" disabled={busy} onClick={() => loadSample(true, 'survey', true)}>
              {rows.length || stagedImages.length || schema !== defaultSchema ? (lang === 'zh' ? '返回工作台' : 'Back to studio') : t.try}
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art__sheet">
              <div className="hero-art__line hero-art__line--wide" />
              <div className="hero-art__line" />
              <div className="hero-art__line hero-art__line--short" />
              <div className="hero-art__checks"><i /><i /><i /></div>
              <div className="hero-art__stamp">XLSX</div>
            </div>
          </div>
        </section>

        <section className={`studio${rows.length ? ' has-rows' : ''}`} aria-busy={busy}>
          <section className="panel panel--input">
            <div className="panel__heading"><h2>{!rows.length && <span>01 / </span>}{t.source}</h2></div>
            {!result && <label className="dropzone"
              onDragOver={event => event.preventDefault()}
              onDrop={event => { event.preventDefault(); addFiles(event.dataTransfer.files); }}>
              <input type="file" accept="image/*" multiple disabled={busy} onChange={event => {
                addFiles(event.target.files);
                event.target.value = '';
              }} />
              <strong>{t.drop}</strong>
              <small>{t.dropHint}</small>
            </label>}
            {displayedImages.length > 0 && <div className="image-strip">
              {displayedImages.map((image, index) => (
                <button className="scan" key={index} type="button" onClick={() => {
                  setZoom(image);
                  dialog.current?.showModal();
                }}>
                  <div className="scan-stage">
                    <img src={image} alt={`${t.source} ${index + 1}`} />
                    {index === 0 && showHighlight && activeRegion && (
                      <RegionHighlight region={activeRegion} />
                    )}
                  </div>
                  <span>{t.zoom} ↗</span>
                </button>
              ))}
            </div>}
            {!result && <div className="button-row">
              {currentPreset.hasSample && (
                <>
                  <button className="button button--quiet" type="button" disabled={busy || stagedImages.length > 0} onClick={() => loadSample(false, presetId)}>{t.sample}</button>
                  <button className="button button--light" type="button" disabled={busy} onClick={() => loadSample(true, presetId)}>{t.reviewSample}</button>
                </>
              )}
              <button className="button button--quiet" type="button" disabled={busy || !stagedImages.length} onClick={() => { setStagedImages([]); setError(''); }}>{t.clear}</button>
            </div>}
            {activeEntry && activeEntry.sourceImages.length === 0 && <p className="no-image-notice">{t.noSourceImage}</p>}
          </section>

          {!rows.length && <fieldset className="panel panel--schema" disabled={busy}>
            <div className="panel__heading"><h2><span>02 / </span>{t.schema}</h2></div>
            <div className="preset-bar" role="group" aria-label={t.presets}>
              {DOCUMENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-chip${presetId === preset.id ? ' is-active' : ''}`}
                  onClick={() => applyPreset(preset.id)}
                >
                  {preset.name[lang]}
                </button>
              ))}
            </div>
            <div className="schema-tools">
              <button
                type="button"
                className="button button--quiet"
                onClick={() => schemaFileInput.current?.click()}
              >{t.importSchema}</button>
              <DownloadButton
                label={t.exportSchema}
                makeFile={() => new Blob([serializeSchema(schema)], { type: 'application/json' })}
                filename={`${presetId}-schema.json`}
              />
              <input
                ref={schemaFileInput}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(event) => {
                  importSchemaFile(event.target.files?.[0] ?? null);
                  event.target.value = '';
                }}
              />
            </div>
            <label className="title-field">
              <span>{t.schemaTitle}</span>
              <input value={schema.title} onChange={(event) => setSchema({ ...schema, title: event.target.value })} />
            </label>
            <div className="fields">
              {schema.fields.map((field, index) => (
                <FieldRow
                  key={`${presetId}-${index}`}
                  field={field}
                  t={t}
                  onChange={(next) => setSchema({ ...schema, fields: schema.fields.map((item, i) => i === index ? next : item) })}
                  onRemove={() => setSchema({ ...schema, fields: schema.fields.filter((_, i) => i !== index) })}
                />
              ))}
            </div>
            <button
              className="button button--quiet add-field"
              type="button"
              onClick={addField}
            >{t.addField}</button>
          </fieldset>}

          <section className="panel panel--result">
            <div className="panel__heading"><h2>{!rows.length && <span>03 / </span>}{t.result}</h2></div>
            {!result && <fieldset className="provider-grid" disabled={busy}>
              <label>
                <span>{t.provider}</span>
                <select value={provider.kind} onChange={(event) => setProvider({ ...provider, kind: event.target.value as ProviderConfig['kind'] })}>
                  <option value="mock">{t.mock}</option>
                  <option value="openai-compatible">{t.openai}</option>
                </select>
              </label>
              {provider.kind === 'openai-compatible' && <>
                <p className="notice">{t.notice}</p>
                <label><span>{t.baseUrl}</span><input value={provider.baseUrl} onChange={(event) => setProvider({ ...provider, baseUrl: event.target.value })} placeholder="https://api.example.invalid/v1" /></label>
                <label><span>{t.model}</span><input value={provider.model} onChange={(event) => setProvider({ ...provider, model: event.target.value })} /></label>
                <label><span>{t.apiKey}</span><input type="password" value={provider.apiKey} onChange={(event) => setProvider({ ...provider, apiKey: event.target.value })} /></label>
              </>}
              {schemaErrors.length > 0 && <p className="error" role="alert">{t.invalidSchema} · {schemaErrors.join(' ')}</p>}
              <button className="button button--dark recognize-button" type="button" onClick={runRecognition}
                disabled={!!schemaErrors.length || !stagedImages.length}>{busy ? t.recognizing : t.recognize}</button>
              <button className="button button--light" type="button" disabled={!!schemaErrors.length}
                onClick={() => { setError(''); setActiveEntry(createBatchEntry(manualRecord(schema), [])); setActiveFieldId(schema.fields[0]?.id ?? null); showStudio(); }}>{t.manual}</button>
            </fieldset>}
            {error && <p className="error" role="alert">{error}</p>}
            {!rows.length && <p className="empty-result">{t.noResult}</p>}
            {result && <>
              {result.provider === 'mock' && <p className="demo-note">{isSample ? t.demoResult : (lang === 'zh' ? '模拟结果只按字段填入预设答案。' : 'Mock supplies fixed answers by field ID.')}</p>}
              <div className="review-fields">
                {showHighlight && activeRegion && (
                  <div className="field-proof" aria-hidden="true">
                    <div className="field-proof-track" style={{
                      transform: `translateY(-${(activeRegion[1] + activeRegion[3] / 2) * 100}%)`,
                    }}>
                      <img src={displayedImages[0]} alt="" />
                      <RegionHighlight region={activeRegion} />
                    </div>
                  </div>
                )}
                <div className="result-table-wrap">
                  <table className="result-table">
                    <thead><tr><th>{t.fieldLabel}</th><th>{t.value}</th><th>{t.confidence}</th><th>{t.low}</th></tr></thead>
                    <tbody>
                      {schema.fields.map((field) => {
                        const value = result.values[field.id];
                        const confidence = Math.round((result.confidence[field.id] ?? 0) * 100);
                        const isLow = result.lowConfidence.includes(field.id);
                        const isActive = activeFieldId === field.id;
                        return <tr
                          key={field.id}
                          className={`${isLow ? 'is-low' : ''}${isActive ? ' is-active' : ''}`}
                          onPointerEnter={event => {
                            if (event.pointerType === 'mouse' && !event.currentTarget.closest('table')?.matches(':focus-within')) {
                              setActiveFieldId(field.id);
                            }
                          }}
                        >
                          <td><strong>{field.label}</strong><small>{field.id}</small></td>
                          <td>
                            <Answer
                              field={field}
                              value={value}
                              onFocus={() => setActiveFieldId(field.id)}
                              onChange={next => updateValue(field.id, next)}
                            />
                          </td>
                          <td>{Number.isFinite(result.confidence[field.id]) ? `${confidence}%` : '—'}</td>
                          <td>{isLow && <span aria-label={t.low} title={t.low}>!</span>}</td>
                        </tr>;
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="edit-hint">{result.lowConfidence.length ? t.review : t.editHint}</p>
              <p className="shortcut-hint">{t.shortcuts}</p>
              <div className="button-row">
                <button type="button" className="button button--dark" onClick={saveRow}>{t.draft}</button>
                <button type="button" className="button button--quiet" onClick={() => {
                  if (window.confirm(t.confirm)) { setActiveEntry(null); setActiveFieldId(null); }
                }}>{t.discard}</button>
              </div>
            </>}
            {rows.length > 0 && <section className="batch">
              <strong>{t.count} · {rows.length}</strong>
              {saved.length > 0 && <div className="saved-list" aria-label={t.savedList}>
                {saved.map((item, idx) => (
                  <div className="saved-item" key={idx}>
                    <span>{rowSummary(item.result, idx)}</span>
                    <div className="saved-item__actions">
                      <button type="button" className="mini-btn" onClick={() => editSavedRow(idx)}>{t.editRow}</button>
                      <button type="button" className="mini-btn mini-btn--danger" aria-label={`${t.remove} #${idx + 1}`} onClick={() => removeSavedRow(idx)}>×</button>
                    </div>
                  </div>
                ))}
              </div>}
              <div className="export-row">
                <DownloadButton label={t.exportXlsx} makeFile={() => exportXlsx(schema, rows)} filename="paperform-result.xlsx" />
                <DownloadButton label={t.exportCsv} makeFile={() => exportCsv(schema, rows)} filename="paperform-result.csv" />
                <DownloadButton label={t.exportJson} makeFile={() => exportJson(schema, rows)} filename="paperform-result.json" />
              </div>
              <p>{t.stored} {t.locked}</p>
              <button className="button button--quiet" type="button" disabled={busy} onClick={clearBatch}>{t.clearBatch}</button>
            </section>}
          </section>
        </section>
        <dialog ref={dialog} onClose={() => setZoom('')} aria-label={t.zoom}>
          <form method="dialog"><button className="button button--dark">{t.close}</button></form>
          {zoom && <img alt={t.source} src={zoom} />}
        </dialog>

        <footer className="footer"><span>{t.footer}</span><span>MIT</span></footer>
      </main>
    </div>
  );
}
