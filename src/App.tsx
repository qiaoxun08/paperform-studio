import { useEffect, useMemo, useState } from 'react';
import { defaultSchema, normalizeField, validateSchema } from './schema';
import { recognize } from './provider';
import { exportCsv, exportJson, exportXlsx } from './export';
import type { FieldValue, FieldType, FormField, FormSchema, ProviderConfig, RecognitionResult } from './types';

type Lang = 'zh' | 'en';

const copy = {
  zh: {
    htmlTitle: 'Paperform Studio — 从纸张到结构化数据',
    language: 'EN',
    eyebrow: '本地优先 · 表单识别工作台',
    title: '从纸张到',
    titleAccent: '结构化数据。',
    lede: '定义字段、上传纸质表格、识别、校对，然后导出 JSON、CSV 或 Excel。Mock 模式无需 API Key，下载后 30 秒即可体验完整流程。',
    try: '加载合成样张',
    source: '01 / 输入',
    schema: '02 / 字段',
    result: '03 / 结果',
    drop: '拖入纸质表格照片，或点击选择',
    dropHint: '支持多张照片；文件只在当前浏览器会话中处理。',
    sample: '使用合成样张',
    clear: '清空图片',
    schemaTitle: '表单标题',
    addField: '+ 添加字段',
    fieldId: '字段 ID',
    fieldLabel: '显示名称',
    fieldType: '类型',
    options: '选项（用 | 分隔）',
    required: '必填',
    remove: '删除',
    provider: '识别 Provider',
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
    editHint: '点击单元格即可人工修正。',
    invalidSchema: '字段配置有误',
    done: '识别完成',
    demoResult: '当前是合成演示结果，没有上传图片到任何服务器。',
    privacy: '隐私说明：图片和 API Key 不会写入 localStorage；关闭页面即消失。',
    footer: 'Paperform Studio / local-first form extraction',
  },
  en: {
    htmlTitle: 'Paperform Studio — paper to structured data',
    language: '中文',
    eyebrow: 'Local-first form extraction studio',
    title: 'Paper in.',
    titleAccent: 'Structured data out.',
    lede: 'Define fields, upload paper forms, recognize, review, and export JSON, CSV, or Excel. Mock mode needs no API key and runs in 30 seconds.',
    try: 'Load synthetic sample',
    source: '01 / Input',
    schema: '02 / Schema',
    result: '03 / Result',
    drop: 'Drop paper form photos here, or click to choose',
    dropHint: 'Multiple photos are supported. Files stay in this browser session.',
    sample: 'Use synthetic sample',
    clear: 'Clear images',
    schemaTitle: 'Form title',
    addField: '+ Add field',
    fieldId: 'Field ID',
    fieldLabel: 'Display label',
    fieldType: 'Type',
    options: 'Options (separate with |)',
    required: 'Required',
    remove: 'Remove',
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
    editHint: 'Click any value to correct it manually.',
    invalidSchema: 'Schema needs attention',
    done: 'Recognition complete',
    demoResult: 'This is a synthetic demo result. No image was sent to a server.',
    privacy: 'Privacy: images and API keys are never written to localStorage and disappear when the page closes.',
    footer: 'Paperform Studio / local-first form extraction',
  },
} as const;

function DownloadButton({ label, makeFile, filename }: { label: string; makeFile: () => Blob | Promise<Blob>; filename: string }) {
  return (
    <button
      className="button button--light"
      type="button"
      onClick={async () => {
        const file = await makeFile();
        const url = URL.createObjectURL(file);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        URL.revokeObjectURL(url);
      }}
    >{label}</button>
  );
}

function FieldRow({ field, onChange, onRemove, t }: {
  field: FormField;
  onChange: (field: FormField) => void;
  onRemove: () => void;
  t: (typeof copy)[Lang];
}) {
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
              value={field.options.join(' | ')}
              onChange={(event) => onChange({ ...field, options: event.target.value.split('|').map((item) => item.trim()).filter(Boolean) })}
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

export function App() {
  const [lang, setLang] = useState<Lang>('zh');
  const t = copy[lang];
  const [schema, setSchema] = useState<FormSchema>(defaultSchema);
  const [images, setImages] = useState<string[]>([]);
  const [provider, setProvider] = useState<ProviderConfig>({ kind: 'mock', baseUrl: '', model: 'mock-vision-1', apiKey: '' });
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const schemaErrors = useMemo(() => validateSchema(schema), [schema]);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.htmlTitle;
  }, [lang, t.htmlTitle]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const reader = new FileReader();
      reader.onload = () => setImages((current) => [...current, String(reader.result)]);
      reader.readAsDataURL(file);
    }
  };

  const loadSample = async () => {
    const response = await fetch('./samples/sample-form.svg');
    const text = await response.text();
    setImages([`data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(text)))}`]);
    setError('');
  };

  const runRecognition = async () => {
    if (schemaErrors.length) {
      setError(t.invalidSchema);
      return;
    }
    setStatus(t.recognizing);
    setError('');
    try {
      const next = await recognize(schema, images, provider);
      setResult(next);
      setStatus(t.done);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
      setStatus('');
    }
  };

  const updateValue = (id: string, value: FieldValue) => {
    setResult((current) => current ? {
      ...current,
      values: { ...current.values, [id]: value },
    } : current);
  };

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="#top"><span className="wordmark__mark">PF</span><span>paperform studio</span></a>
        <div className="topbar__right">
          <button className="language-toggle" type="button" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>{t.language}</button>
          <span className="status-pill">{status || t.privacy}</span>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.title}<br /><em>{t.titleAccent}</em></h1>
            <p className="lede">{t.lede}</p>
            <button className="button button--dark" type="button" onClick={loadSample}>{t.try}</button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art__sheet">
              <div className="hero-art__line hero-art__line--wide" />
              <div className="hero-art__line" />
              <div className="hero-art__line hero-art__line--short" />
              <div className="hero-art__checks"><i /><i /><i /></div>
              <div className="hero-art__stamp">JSON</div>
            </div>
          </div>
        </section>

        <section className="studio">
          <section className="panel panel--input">
            <div className="panel__heading"><span>01</span><h2>{t.source}</h2></div>
            <label className="dropzone">
              <input type="file" accept="image/*" multiple onChange={(event) => addFiles(event.target.files)} />
              <strong>{t.drop}</strong>
              <small>{t.dropHint}</small>
            </label>
            <div className="image-strip">
              {images.map((image, index) => <img src={image} alt={`Form ${index + 1}`} key={`${image.slice(0, 30)}-${index}`} />)}
              {!images.length && <div className="empty-image">—</div>}
            </div>
            <div className="button-row">
              <button className="button button--quiet" type="button" onClick={loadSample}>{t.sample}</button>
              <button className="button button--quiet" type="button" onClick={() => setImages([])}>{t.clear}</button>
            </div>
          </section>

          <section className="panel panel--schema">
            <div className="panel__heading"><span>02</span><h2>{t.schema}</h2></div>
            <label className="title-field">
              <span>{t.schemaTitle}</span>
              <input value={schema.title} onChange={(event) => setSchema({ ...schema, title: event.target.value })} />
            </label>
            <div className="fields">
              {schema.fields.map((field, index) => (
                <FieldRow
                  key={field.id}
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
              onClick={() => setSchema({ ...schema, fields: [...schema.fields, normalizeField({ id: `field_${schema.fields.length + 1}`, label: `Field ${schema.fields.length + 1}`, type: 'text', options: [], required: false })] })}
            >{t.addField}</button>
          </section>

          <section className="panel panel--result">
            <div className="panel__heading"><span>03</span><h2>{t.result}</h2></div>
            <div className="provider-grid">
              <label>
                <span>{t.provider}</span>
                <select value={provider.kind} onChange={(event) => setProvider({ ...provider, kind: event.target.value as ProviderConfig['kind'] })}>
                  <option value="mock">{t.mock}</option>
                  <option value="openai-compatible">{t.openai}</option>
                </select>
              </label>
              {provider.kind === 'openai-compatible' && <>
                <label><span>{t.baseUrl}</span><input value={provider.baseUrl} onChange={(event) => setProvider({ ...provider, baseUrl: event.target.value })} placeholder="https://api.example.invalid/v1" /></label>
                <label><span>{t.model}</span><input value={provider.model} onChange={(event) => setProvider({ ...provider, model: event.target.value })} /></label>
                <label><span>{t.apiKey}</span><input type="password" value={provider.apiKey} onChange={(event) => setProvider({ ...provider, apiKey: event.target.value })} /></label>
              </>}
            </div>
            <button className="button button--dark recognize-button" type="button" onClick={runRecognition} disabled={status === t.recognizing}>{status === t.recognizing ? t.recognizing : t.recognize}</button>
            {error && <p className="error">{error}</p>}
            {!result && <p className="empty-result">{t.noResult}</p>}
            {result && <>
              <div className="result-table-wrap">
                <table className="result-table">
                  <thead><tr><th>{t.fieldLabel}</th><th>{t.value}</th><th>{t.confidence}</th><th>{t.low}</th></tr></thead>
                  <tbody>
                    {schema.fields.map((field) => {
                      const value = result.values[field.id];
                      const confidence = Math.round((result.confidence[field.id] ?? 0) * 100);
                      return <tr key={field.id} className={result.lowConfidence.includes(field.id) ? 'is-low' : ''}>
                        <td><strong>{field.label}</strong><small>{field.id}</small></td>
                        <td>
                          {field.type === 'multiple'
                            ? <input value={Array.isArray(value) ? value.join(' | ') : ''} onChange={(event) => updateValue(field.id, event.target.value.split('|').map((item) => item.trim()).filter(Boolean))} />
                            : <input value={value === null ? '' : String(value)} onChange={(event) => updateValue(field.id, event.target.value)} />}
                        </td>
                        <td>{confidence}%</td>
                        <td>{result.lowConfidence.includes(field.id) ? '!' : ''}</td>
                      </tr>;
                    })}
                  </tbody>
                </table>
              </div>
              <p className="edit-hint">{t.editHint}</p>
              <div className="export-row">
                <DownloadButton label={t.exportJson} makeFile={() => exportJson(schema, result)} filename="paperform-result.json" />
                <DownloadButton label={t.exportCsv} makeFile={() => exportCsv(schema, result)} filename="paperform-result.csv" />
                <DownloadButton label={t.exportXlsx} makeFile={() => exportXlsx(schema, result)} filename="paperform-result.xlsx" />
              </div>
              {provider.kind === 'mock' && <p className="demo-note">{t.demoResult}</p>}
            </>}
          </section>
        </section>

        <footer className="footer"><span>{t.footer}</span><span>MIT</span></footer>
      </main>
    </div>
  );
}
