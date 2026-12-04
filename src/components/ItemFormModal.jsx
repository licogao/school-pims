import { useState, useEffect } from 'react';
import {
  FilePlus2,
  Pencil,
  Copy,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  Check,
  Wand2,
  LayoutList,
} from 'lucide-react';
import {
  DEPARTMENTS,
  PURPOSE_OPTIONS,
  LEGAL_BASIS_OPTIONS,
  COLLECTION_METHODS,
  DERIVATION_METHODS,
  DATA_CATEGORIES,
  UTILIZATION_OPTIONS,
  STORAGE_FORMATS,
  DATA_COUNT_OPTIONS,
} from '../config/constants';
import {
  SECTION_CHIPS,
  QUICK_INTERNAL_TRANSFERS,
  QUICK_EXTERNAL_TRANSFERS,
  QUICK_LOCATIONS,
  QUICK_RETENTIONS,
  QUICK_DISPOSALS,
  QUICK_OUTSOURCE_VENDORS,
} from '../config/formPresets';

const CUSTOM_VALUE = '__CUSTOM__';
const PRESET_CODES = DATA_CATEGORIES.map((c) => c.code);

const STEPS = [
  { step: 1, title: '承辦單位' },
  { step: 2, title: '名稱與來源' },
  { step: 3, title: '個資項目' },
  { step: 4, title: '傳送與用途' },
  { step: 5, title: '保管與銷毀' },
];

// 統一放大版樣式（方便長輩閱讀與點擊）
const labelCls = 'block text-base font-bold text-slate-800 mb-2';
const inputCls =
  'w-full border border-slate-300 rounded-xl px-4 py-3 text-base bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500';
const chipBtnCls =
  'text-sm px-3 py-1.5 rounded-full border border-slate-300 bg-slate-50 hover:bg-brand-50 hover:border-brand-400 text-slate-700 cursor-pointer transition-colors';

export default function ItemFormModal({
  isOpen,
  editingItem,
  cloningItem,
  selectedYear,
  isAdmin,
  defaultDept,
  currentUserInfo,
  existingItems = [],
  onSave,
  onClose,
  showToast,
}) {
  const [viewMode, setViewMode] = useState('wizard');
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    department: defaultDept || DEPARTMENTS[0].name,
    unitSection: '',
    assetCode: '',
    workflow: '',
    fileName: '',
    purposeSelect: PURPOSE_OPTIONS[0],
    customPurpose: '',
    sourceType: 'original',
    sourceMethodSelect: COLLECTION_METHODS[0],
    customSourceMethod: '',
    legalBasisSelect: LEGAL_BASIS_OPTIONS[0],
    customLegalBasis: '',
    dataCategories: [],
    hasCustomCategory: false,
    customCategoryText: '',
    hasSensitiveData: false,
    hasInternalTransfer: false,
    internalTransferDetail: '',
    hasExternalTransfer: false,
    externalTransferDetail: '',
    isOutsourced: false,
    outsourceVendor: '',
    utilizationMethods: [UTILIZATION_OPTIONS[0]],
    hasCustomUtilization: false,
    customUtilizationText: '',
    storageFormat: [],
    dataCount: DATA_COUNT_OPTIONS[0],
    storageLocation: '',
    retentionPeriod: '',
    disposalMethod: '',
    reviewStatus: 'confirmed',
    notes: '',
  });

  // 自動帶出登入者姓名（優先使用設定檔姓名，其次 Google 帳號姓名或信箱前綴）
  const resolvedReporterName =
    editingItem?.createdByName ||
    currentUserInfo?.name ||
    currentUserInfo?.displayName ||
    (currentUserInfo?.email ? currentUserInfo.email.split('@')[0] : '') ||
    '校內同仁';

  // 自動配發處室檔案編號
  const generateCode = (deptName) => {
    const deptObj = DEPARTMENTS.find((d) => d.name === deptName) || { prefix: 'DOC' };
    const nums = existingItems
      .filter((i) => i.department === deptName)
      .map((i) => parseInt(String(i.assetCode || '').match(/(\d+)$/)?.[1] || '0', 10));
    const nextNum = String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
    return `${deptObj.prefix}-${nextNum}`;
  };

  useEffect(() => {
    if (!isOpen) return;
    const src = editingItem || cloningItem;
    const isCloning = Boolean(!editingItem && cloningItem);

    // 新增時預設走 5 步驟引導；編輯或複製時預設一頁式完整呈現
    setViewMode(src ? 'all' : 'wizard');
    setCurrentStep(1);

    if (src) {
      const savedPurpose = src.purpose || PURPOSE_OPTIONS[0];
      const savedType = src.sourceType === 'derived' ? 'derived' : 'original';
      const pool = savedType === 'derived' ? DERIVATION_METHODS : COLLECTION_METHODS;
      const savedMethod = src.sourceMethod || pool[0];
      const savedLegal = src.legalBasis || LEGAL_BASIS_OPTIONS[0];
      const cats = Array.isArray(src.dataCategories) ? src.dataCategories : [];
      const utils =
        Array.isArray(src.utilizationMethods) && src.utilizationMethods.length
          ? src.utilizationMethods
          : [UTILIZATION_OPTIONS[0]];
      const targetDept = isCloning
        ? isAdmin
          ? src.department
          : defaultDept || src.department
        : src.department || defaultDept;

      setForm({
        department: targetDept,
        unitSection: src.unitSection || '',
        assetCode: isCloning ? generateCode(targetDept) : src.assetCode || '',
        workflow: src.workflow || '',
        fileName: isCloning ? `${src.fileName || ''}（複製）` : src.fileName || '',
        purposeSelect: PURPOSE_OPTIONS.includes(savedPurpose) ? savedPurpose : CUSTOM_VALUE,
        customPurpose: PURPOSE_OPTIONS.includes(savedPurpose) ? '' : savedPurpose,
        sourceType: savedType,
        sourceMethodSelect: pool.includes(savedMethod) ? savedMethod : CUSTOM_VALUE,
        customSourceMethod: pool.includes(savedMethod) ? '' : savedMethod,
        legalBasisSelect: LEGAL_BASIS_OPTIONS.includes(savedLegal) ? savedLegal : CUSTOM_VALUE,
        customLegalBasis: LEGAL_BASIS_OPTIONS.includes(savedLegal) ? '' : savedLegal,
        dataCategories: cats.filter((c) => PRESET_CODES.includes(c)),
        hasCustomCategory: cats.some((c) => !PRESET_CODES.includes(c)),
        customCategoryText: cats.filter((c) => !PRESET_CODES.includes(c)).join('、'),
        hasSensitiveData: Boolean(src.hasSensitiveData),
        hasInternalTransfer: Boolean(src.hasInternalTransfer),
        internalTransferDetail: src.internalTransferDetail || '',
        hasExternalTransfer: Boolean(src.hasExternalTransfer),
        externalTransferDetail: src.externalTransferDetail || '',
        isOutsourced: Boolean(src.isOutsourced),
        outsourceVendor: src.outsourceVendor || '',
        utilizationMethods: utils.filter((u) => UTILIZATION_OPTIONS.includes(u)),
        hasCustomUtilization: utils.some((u) => !UTILIZATION_OPTIONS.includes(u)),
        customUtilizationText: utils.filter((u) => !UTILIZATION_OPTIONS.includes(u)).join('、'),
        storageFormat: Array.isArray(src.storageFormat) ? src.storageFormat : [],
        dataCount: src.dataCount || DATA_COUNT_OPTIONS[0],
        storageLocation: src.storageLocation || '',
        retentionPeriod: src.retentionPeriod || '',
        disposalMethod: src.disposalMethod || '',
        reviewStatus: isCloning ? 'confirmed' : src.reviewStatus || 'confirmed',
        notes: src.notes || '',
      });
    } else {
      const targetDept = defaultDept || DEPARTMENTS[0].name;
      setForm({
        department: targetDept,
        unitSection: '',
        assetCode: generateCode(targetDept),
        workflow: '',
        fileName: '',
        purposeSelect: PURPOSE_OPTIONS[0],
        customPurpose: '',
        sourceType: 'original',
        sourceMethodSelect: COLLECTION_METHODS[0],
        customSourceMethod: '',
        legalBasisSelect: LEGAL_BASIS_OPTIONS[0],
        customLegalBasis: '',
        dataCategories: [],
        hasCustomCategory: false,
        customCategoryText: '',
        hasSensitiveData: false,
        hasInternalTransfer: false,
        internalTransferDetail: '',
        hasExternalTransfer: false,
        externalTransferDetail: '',
        isOutsourced: false,
        outsourceVendor: '',
        utilizationMethods: [UTILIZATION_OPTIONS[0]],
        hasCustomUtilization: false,
        customUtilizationText: '',
        storageFormat: [],
        dataCount: DATA_COUNT_OPTIONS[0],
        storageLocation: '',
        retentionPeriod: '',
        disposalMethod: '',
        reviewStatus: 'confirmed',
        notes: '',
      });
    }
  }, [isOpen, editingItem, cloningItem, defaultDept]);

  if (!isOpen) return null;

  const splitCustom = (txt) =>
    txt
      .split(/[、,，;；]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const toggleItem = (list, val) =>
    list.includes(val) ? list.filter((x) => x !== val) : [...list, val];

  // 點擊快選標籤自動填入（已有文字時自動用分號串接）
  const appendChipText = (field, text) => {
    setForm((p) => {
      const cur = p[field].trim();
      if (!cur) return { ...p, [field]: text };
      return cur.includes(text) ? p : { ...p, [field]: `${cur}；${text}` };
    });
  };

  // 分步防呆驗證
  const validateStep = (step) => {
    if (step === 1 && (!form.unitSection.trim() || !form.assetCode.trim())) {
      showToast('請填寫或點選「組別／業務名稱」！', 'warning');
      return false;
    }
    if (step === 2) {
      if (!form.fileName.trim()) {
        showToast('請輸入「個資檔案名稱」！', 'warning');
        return false;
      }
      const p = form.purposeSelect === CUSTOM_VALUE ? form.customPurpose.trim() : form.purposeSelect;
      const m =
        form.sourceMethodSelect === CUSTOM_VALUE
          ? form.customSourceMethod.trim()
          : form.sourceMethodSelect;
      const l =
        form.legalBasisSelect === CUSTOM_VALUE ? form.customLegalBasis.trim() : form.legalBasisSelect;
      if (!p || !m || !l) {
        showToast('請完整填寫自訂說明欄位！', 'warning');
        return false;
      }
    }
    if (step === 3) {
      const customCats = form.hasCustomCategory ? splitCustom(form.customCategoryText) : [];
      if (form.dataCategories.length + customCats.length === 0) {
        showToast('請至少勾選一項包含的「個資項目」！', 'warning');
        return false;
      }
    }
    if (step === 4) {
      if (form.hasInternalTransfer && !form.internalTransferDetail.trim()) {
        showToast('請填寫或點選「校內傳送對象」！', 'warning');
        return false;
      }
      if (form.hasExternalTransfer && !form.externalTransferDetail.trim()) {
        showToast('請填寫或點選「校外傳送對象」！', 'warning');
        return false;
      }
      if (form.isOutsourced && !form.outsourceVendor.trim()) {
        showToast('您選擇了「有委外處理」，請填寫或點選「委外廠商名稱」！', 'warning');
        return false;
      }
      const customUtils = form.hasCustomUtilization ? splitCustom(form.customUtilizationText) : [];
      if (form.utilizationMethods.length + customUtils.length === 0) {
        showToast('請至少勾選一項「資料用途」！', 'warning');
        return false;
      }
    }
    if (step === 5) {
      if (!form.storageFormat.length) {
        showToast('請勾選「保存形式」（如紙本、電子檔）！', 'warning');
        return false;
      }
      if (!form.storageLocation.trim() || !form.retentionPeriod.trim() || !form.disposalMethod.trim()) {
        showToast('請填寫或點選「存放地點、保存期限與銷毀方式」！', 'warning');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (viewMode === 'wizard' && currentStep < 5) {
      if (validateStep(currentStep)) setCurrentStep((s) => s + 1);
      return;
    }
    for (let s = 1; s <= 5; s += 1) {
      if (!validateStep(s)) {
        if (viewMode === 'wizard') setCurrentStep(s);
        return;
      }
    }

    const customCats = form.hasCustomCategory ? splitCustom(form.customCategoryText) : [];
    const customUtils = form.hasCustomUtilization ? splitCustom(form.customUtilizationText) : [];

    setSaving(true);
    try {
      await onSave(editingItem?.id || null, {
        department: form.department,
        unitSection: form.unitSection.trim(),
        assetCode: form.assetCode.trim(),
        workflow: form.workflow.trim(),
        fileName: form.fileName.trim(),
        purpose: form.purposeSelect === CUSTOM_VALUE ? form.customPurpose.trim() : form.purposeSelect,
        sourceType: form.sourceType,
        sourceMethod:
          form.sourceMethodSelect === CUSTOM_VALUE
            ? form.customSourceMethod.trim()
            : form.sourceMethodSelect,
        legalBasis:
          form.legalBasisSelect === CUSTOM_VALUE
            ? form.customLegalBasis.trim()
            : form.legalBasisSelect,
        dataCategories: [...new Set([...form.dataCategories, ...customCats])],
        hasSensitiveData: form.hasSensitiveData,
        hasInternalTransfer: form.hasInternalTransfer,
        internalTransferDetail: form.hasInternalTransfer ? form.internalTransferDetail.trim() : '',
        hasExternalTransfer: form.hasExternalTransfer,
        externalTransferDetail: form.hasExternalTransfer ? form.externalTransferDetail.trim() : '',
        isOutsourced: form.isOutsourced,
        outsourceVendor: form.isOutsourced ? form.outsourceVendor.trim() : '',
        utilizationMethods: [...new Set([...form.utilizationMethods, ...customUtils])],
        storageFormat: form.storageFormat,
        dataCount: form.dataCount,
        storageLocation: form.storageLocation.trim(),
        retentionPeriod: form.retentionPeriod.trim(),
        disposalMethod: form.disposalMethod.trim(),
        reviewStatus: form.reviewStatus,
        notes: form.notes.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  const methodOptions = form.sourceType === 'derived' ? DERIVATION_METHODS : COLLECTION_METHODS;

  // Step 1: 承辦單位
  const renderStep1 = () => (
    <div className="space-y-6">
      {viewMode === 'wizard' && (
        <h4 className="text-xl font-bold text-slate-900">1. 確認承辦單位與組別</h4>
      )}

      <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-base">
        <div>
          <span className="text-slate-600">填報人：</span>
          <strong className="text-slate-900">{resolvedReporterName}</strong>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">自動編號：</span>
          <input
            type="text"
            value={form.assetCode}
            onChange={(e) => setForm({ ...form, assetCode: e.target.value })}
            className="w-32 border border-teal-300 bg-white rounded-lg px-3 py-1 text-base font-mono font-bold text-brand-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className={labelCls}>處室／單位</label>
          <select
            disabled={!isAdmin}
            value={form.department}
            onChange={(e) => {
              const dept = e.target.value;
              setForm((p) => ({
                ...p,
                department: dept,
                assetCode: editingItem ? p.assetCode : generateCode(dept),
              }));
            }}
            className={inputCls}
          >
            {DEPARTMENTS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>
            組別／承辦業務 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.unitSection}
            onChange={(e) => setForm({ ...form, unitSection: e.target.value })}
            placeholder="請點選下方按鈕或直接輸入"
            className={inputCls}
          />
          {(SECTION_CHIPS[form.department] || []).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2.5">
              {(SECTION_CHIPS[form.department] || []).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setForm({ ...form, unitSection: sec })}
                  className={
                    form.unitSection === sec
                      ? 'text-sm px-3.5 py-1.5 rounded-full bg-brand-700 text-white font-bold cursor-pointer'
                      : chipBtnCls
                  }
                >
                  {sec}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Step 2: 名稱與來源
  const renderStep2 = () => (
    <div className="space-y-6">
      {viewMode === 'wizard' && (
        <h4 className="text-xl font-bold text-slate-900">2. 檔案名稱與資料來源</h4>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>
            個資檔案／表單名稱 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.fileName}
            onChange={(e) => setForm({ ...form, fileName: e.target.value })}
            placeholder="例：學籍異動名冊、校外教學同意書"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>作業流程分類（選填，對齊彙整表）</label>
          <input
            type="text"
            value={form.workflow}
            onChange={(e) => setForm({ ...form, workflow: e.target.value })}
            placeholder="例：學籍資料管理、成績資料管理、獎學金管理"
            className={inputCls}
          />
        </div>
      </div>

      <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-2xl p-5">
        <label className={labelCls}>資料怎麼來的？（二選一）</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { id: 'original', label: '📥 原始蒐集（填表、系統匯入）' },
            { id: 'derived', label: '⚙️ 衍生加工（由校內既有資料統計）' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  sourceType: opt.id,
                  sourceMethodSelect:
                    opt.id === 'derived' ? DERIVATION_METHODS[0] : COLLECTION_METHODS[0],
                  customSourceMethod: '',
                }))
              }
              className={`p-3.5 rounded-xl border-2 text-base font-bold text-left cursor-pointer transition-all ${
                form.sourceType === opt.id
                  ? 'border-brand-600 bg-brand-50 text-brand-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div>
          <label className={labelCls}>
            {form.sourceType === 'original' ? '取得方式' : '加工方式'}
          </label>
          <select
            value={form.sourceMethodSelect}
            onChange={(e) => setForm({ ...form, sourceMethodSelect: e.target.value })}
            className={inputCls}
          >
            {methodOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>✏️ 其他方式（手動輸入）</option>
          </select>
          {form.sourceMethodSelect === CUSTOM_VALUE && (
            <input
              type="text"
              value={form.customSourceMethod}
              onChange={(e) => setForm({ ...form, customSourceMethod: e.target.value })}
              placeholder="請簡述方式..."
              className={`${inputCls} mt-2`}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>蒐集目的</label>
          <select
            value={form.purposeSelect}
            onChange={(e) => setForm({ ...form, purposeSelect: e.target.value })}
            className={inputCls}
          >
            {PURPOSE_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>✏️ 其他目的（手動輸入）</option>
          </select>
          {form.purposeSelect === CUSTOM_VALUE && (
            <input
              type="text"
              value={form.customPurpose}
              onChange={(e) => setForm({ ...form, customPurpose: e.target.value })}
              placeholder="請輸入目的..."
              className={`${inputCls} mt-2`}
            />
          )}
        </div>

        <div>
          <label className={labelCls}>法規依據</label>
          <select
            value={form.legalBasisSelect}
            onChange={(e) => setForm({ ...form, legalBasisSelect: e.target.value })}
            className={inputCls}
          >
            {LEGAL_BASIS_OPTIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>✏️ 其他法規（手動輸入）</option>
          </select>
          {form.legalBasisSelect === CUSTOM_VALUE && (
            <input
              type="text"
              value={form.customLegalBasis}
              onChange={(e) => setForm({ ...form, customLegalBasis: e.target.value })}
              placeholder="例：學生輔導法第19條"
              className={`${inputCls} mt-2`}
            />
          )}
        </div>
      </div>
    </div>
  );

  // Step 3: 個資項目
  const renderStep3 = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h4 className="text-xl font-bold text-slate-900">
          {viewMode === 'wizard' ? '3. 勾選包含的個資項目（可複選）' : '包含之個人資料'}
        </h4>
        <span className="text-sm font-bold px-3 py-1 rounded-full bg-brand-100 text-brand-900">
          已選{' '}
          {form.dataCategories.length +
            (form.hasCustomCategory ? splitCustom(form.customCategoryText).length : 0)}{' '}
          項
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {DATA_CATEGORIES.map((cat) => {
          const checked = form.dataCategories.includes(cat.code);
          return (
            <label
              key={cat.code}
              className={`flex items-center gap-3.5 border-2 rounded-xl p-4 cursor-pointer transition-all ${
                checked
                  ? cat.sensitive
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-brand-600 bg-brand-50/60'
                  : 'border-slate-200 bg-white hover:border-brand-400'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() =>
                  setForm((p) => ({
                    ...p,
                    dataCategories: toggleItem(p.dataCategories, cat.code),
                    hasSensitiveData: !checked && cat.sensitive ? true : p.hasSensitiveData,
                  }))
                }
                className="w-5 h-5 rounded text-brand-600 shrink-0"
              />
              <div className="flex-1">
                <div
                  className={`text-base font-bold ${
                    cat.sensitive ? 'text-rose-800' : 'text-slate-900'
                  }`}
                >
                  {cat.desc}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{cat.code}</div>
              </div>
            </label>
          );
        })}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <label className="flex items-center gap-3 text-base font-bold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={form.hasCustomCategory}
            onChange={(e) => setForm({ ...form, hasCustomCategory: e.target.checked })}
            className="w-5 h-5 rounded text-brand-600"
          />
          <span>✏️ 其他未列出的個資（手動補充）</span>
        </label>
        {form.hasCustomCategory && (
          <input
            type="text"
            value={form.customCategoryText}
            onChange={(e) =>
              setForm({ ...form, hasCustomCategory: true, customCategoryText: e.target.value })
            }
            placeholder="例：車牌號碼、職業（多項請用頓號「、」隔開）"
            className={inputCls}
          />
        )}

        <label className="flex items-center gap-3 pt-2 border-t border-slate-200 text-base font-bold text-rose-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.hasSensitiveData}
            onChange={(e) => setForm({ ...form, hasSensitiveData: e.target.checked })}
            className="w-5 h-5 rounded text-rose-600"
          />
          <span>★ 包含特種敏感個資（體檢、病歷、身心障礙證明等）</span>
        </label>
      </div>
    </div>
  );

  // Step 4: 傳送與用途
  const renderStep4 = () => (
    <div className="space-y-6">
      {viewMode === 'wizard' && (
        <div className="space-y-2">
          <h4 className="text-xl font-bold text-slate-900">4. 資料會傳給其他單位嗎？</h4>
          <p className="text-base font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
            💡 只在本組內使用、沒傳給別處室或校外？不用改，直接按「下一步」！
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
          <label className={labelCls}>校內傳送（給其他處室／導師）</label>
          <div className="flex gap-6 text-base font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!form.hasInternalTransfer}
                onChange={() => setForm({ ...form, hasInternalTransfer: false })}
                className="w-5 h-5 text-brand-600"
              />
              無
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-brand-800">
              <input
                type="radio"
                checked={form.hasInternalTransfer}
                onChange={() => setForm({ ...form, hasInternalTransfer: true })}
                className="w-5 h-5 text-brand-600"
              />
              有
            </label>
          </div>
          {form.hasInternalTransfer && (
            <div className="space-y-2.5 pt-1">
              <input
                type="text"
                value={form.internalTransferDetail}
                onChange={(e) => setForm({ ...form, internalTransferDetail: e.target.value })}
                placeholder="可點選下方快選鈕或直接輸入..."
                className={inputCls}
              />
              <div className="flex flex-wrap gap-2">
                {QUICK_INTERNAL_TRANSFERS.map((txt) => (
                  <button
                    key={txt}
                    type="button"
                    onClick={() => appendChipText('internalTransferDetail', txt)}
                    className={chipBtnCls}
                  >
                    + {txt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
          <label className={labelCls}>校外傳送（給教育部／廠商）</label>
          <div className="flex gap-6 text-base font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!form.hasExternalTransfer}
                onChange={() => setForm({ ...form, hasExternalTransfer: false })}
                className="w-5 h-5 text-brand-600"
              />
              無
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-amber-800">
              <input
                type="radio"
                checked={form.hasExternalTransfer}
                onChange={() => setForm({ ...form, hasExternalTransfer: true })}
                className="w-5 h-5 text-brand-600"
              />
              有
            </label>
          </div>
          {form.hasExternalTransfer && (
            <div className="space-y-2.5 pt-1">
              <input
                type="text"
                value={form.externalTransferDetail}
                onChange={(e) => setForm({ ...form, externalTransferDetail: e.target.value })}
                placeholder="可點選下方快選鈕或直接輸入..."
                className={inputCls}
              />
              <div className="flex flex-wrap gap-2">
                {QUICK_EXTERNAL_TRANSFERS.map((txt) => (
                  <button
                    key={txt}
                    type="button"
                    onClick={() => appendChipText('externalTransferDetail', txt)}
                    className={chipBtnCls}
                  >
                    + {txt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 是否委外處理（稽核必查獨立欄位） */}
      <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-base font-bold text-slate-800">
            是否委外處理（如資訊系統商、團保、製卡廠商）
          </label>
          <div className="flex gap-6 text-base font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!form.isOutsourced}
                onChange={() => setForm({ ...form, isOutsourced: false })}
                className="w-5 h-5 text-brand-600"
              />
              否（校內自行處理）
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-amber-800">
              <input
                type="radio"
                checked={form.isOutsourced}
                onChange={() => setForm({ ...form, isOutsourced: true })}
                className="w-5 h-5 text-amber-600"
              />
              是（有委外廠商）
            </label>
          </div>
        </div>

        {form.isOutsourced && (
          <div className="space-y-2.5 pt-1">
            <input
              type="text"
              value={form.outsourceVendor}
              onChange={(e) => setForm({ ...form, outsourceVendor: e.target.value })}
              placeholder="請輸入委外廠商名稱（例：欣河資訊有限公司）..."
              className={inputCls}
            />
            <div className="flex flex-wrap gap-2">
              {QUICK_OUTSOURCE_VENDORS.map((vendor) => (
                <button
                  key={vendor}
                  type="button"
                  onClick={() => appendChipText('outsourceVendor', vendor)}
                  className={chipBtnCls}
                >
                  + {vendor}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
        <label className={labelCls}>資料用途（可複選）</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {UTILIZATION_OPTIONS.map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-3 text-base text-slate-800 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={form.utilizationMethods.includes(opt)}
                onChange={() =>
                  setForm((p) => ({
                    ...p,
                    utilizationMethods: toggleItem(p.utilizationMethods, opt),
                  }))
                }
                className="w-5 h-5 rounded text-brand-600 shrink-0"
              />
              <span>{opt}</span>
            </label>
          ))}
          <label className="flex items-center gap-3 text-base font-bold text-brand-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasCustomUtilization}
              onChange={(e) => setForm({ ...form, hasCustomUtilization: e.target.checked })}
              className="w-5 h-5 rounded text-brand-600 shrink-0"
            />
            <span>✏️ 其他用途說明</span>
          </label>
        </div>
        {form.hasCustomUtilization && (
          <input
            type="text"
            value={form.customUtilizationText}
            onChange={(e) =>
              setForm({
                ...form,
                hasCustomUtilization: true,
                customUtilizationText: e.target.value,
              })
            }
            placeholder="請說明其他用途..."
            className={inputCls}
          />
        )}
      </div>
    </div>
  );

  // Step 5: 保管與銷毀
  const renderStep5 = () => (
    <div className="space-y-6">
      {viewMode === 'wizard' && (
        <h4 className="text-xl font-bold text-slate-900">5. 存在哪裡？放多久銷毀？</h4>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="sm:col-span-2">
          <label className={labelCls}>
            保存形式（可複選） <span className="text-rose-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2.5">
            {STORAGE_FORMATS.map((fmt) => {
              const active = form.storageFormat.includes(fmt);
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, storageFormat: toggleItem(p.storageFormat, fmt) }))
                  }
                  className={`px-4 py-2.5 rounded-xl text-base font-bold border-2 cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-brand-700 text-white border-brand-700'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {active && <Check className="w-4 h-4" />}
                  {fmt}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={labelCls}>約略筆數</label>
          <select
            value={form.dataCount}
            onChange={(e) => setForm({ ...form, dataCount: e.target.value })}
            className={inputCls}
          >
            {DATA_COUNT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelCls}>
          存放地點與防護 <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          value={form.storageLocation}
          onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
          placeholder="可點選下方快選鈕（可連點多個組合）"
          className={inputCls}
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {QUICK_LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => appendChipText('storageLocation', loc)}
              className={chipBtnCls}
            >
              + {loc}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>
            保存期限 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.retentionPeriod}
            onChange={(e) => setForm({ ...form, retentionPeriod: e.target.value })}
            placeholder="例：永久保存、畢業後 5 年"
            className={inputCls}
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {QUICK_RETENTIONS.map((ret) => (
              <button
                key={ret}
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    retentionPeriod: ret,
                    // 點選「永久保存」時自動帶入「無需銷毀」，省去重複點擊
                    disposalMethod: ret === '永久保存' ? '無需銷毀' : p.disposalMethod,
                  }))
                }
                className={chipBtnCls}
              >
                {ret}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={labelCls}>
            到期銷毀方式 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.disposalMethod}
            onChange={(e) => setForm({ ...form, disposalMethod: e.target.value })}
            placeholder="例：碎紙機銷毀、刪除電子檔"
            className={inputCls}
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {QUICK_DISPOSALS.map((disp) => (
              <button
                key={disp}
                type="button"
                onClick={() => setForm({ ...form, disposalMethod: disp })}
                className={chipBtnCls}
              >
                {disp}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-slate-200">
        <div>
          <label className={labelCls}>檢核狀態</label>
          <select
            value={form.reviewStatus}
            onChange={(e) => setForm({ ...form, reviewStatus: e.target.value })}
            className={inputCls}
          >
            <option value="confirmed">✅ 已確認完成</option>
            <option value="pending">⏳ 待確認</option>
            <option value="deprecated">🗑️ 已廢止停用</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>備註（選填）</label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="選填（如委外廠商名稱、停用原因）"
            className={inputCls}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* 頂部標題與切換模式按鈕 */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <h3 className="font-bold text-xl text-slate-900 flex items-center gap-2.5 truncate">
            {editingItem ? (
              <Pencil className="w-6 h-6 text-brand-700" />
            ) : cloningItem ? (
              <Copy className="w-6 h-6 text-indigo-700" />
            ) : (
              <FilePlus2 className="w-6 h-6 text-brand-700" />
            )}
            <span>
              {editingItem
                ? '編輯盤點項目'
                : cloningItem
                ? '複製新增項目'
                : `新增盤點項目（${selectedYear} 學年）`}
            </span>
          </h3>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'wizard' ? 'all' : 'wizard'))}
              className="inline-flex items-center gap-1.5 text-sm font-bold px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              {viewMode === 'wizard' ? (
                <LayoutList className="w-4 h-4 text-brand-700" />
              ) : (
                <Wand2 className="w-4 h-4 text-brand-700" />
              )}
              <span>{viewMode === 'wizard' ? '改用一頁式檢視' : '改用分步引導'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1.5 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* 簡潔大字版進度列 */}
        {viewMode === 'wizard' && (
          <div className="px-6 py-3 bg-white border-b border-slate-200 grid grid-cols-5 gap-2 shrink-0">
            {STEPS.map((s) => {
              const active = currentStep === s.step;
              const done = currentStep > s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => {
                    if (s.step < currentStep || validateStep(currentStep)) setCurrentStep(s.step);
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 flex items-center justify-center sm:justify-start gap-2 cursor-pointer transition-all ${
                    active
                      ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold'
                      : done
                      ? 'border-emerald-300 bg-emerald-50/50 text-emerald-900 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-brand-700 text-white'
                        : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : s.step}
                  </span>
                  <span className="hidden sm:inline text-sm md:text-base truncate">{s.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* 表單主體 */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
            <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5 text-sm sm:text-base font-semibold text-rose-800">
              ⚠️ 請填寫「表單名稱與保管方式」，切勿填入真實學生或教職員個人資料。
            </div>

            {viewMode === 'wizard' ? (
              <>
                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}
                {currentStep === 4 && renderStep4()}
                {currentStep === 5 && renderStep5()}
              </>
            ) : (
              <div className="space-y-8 divide-y divide-slate-200">
                <div>{renderStep1()}</div>
                <div className="pt-8">{renderStep2()}</div>
                <div className="pt-8">{renderStep3()}</div>
                <div className="pt-8">{renderStep4()}</div>
                <div className="pt-8">{renderStep5()}</div>
              </div>
            )}
          </div>

          {/* 底部大按鈕列 */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
            {viewMode === 'wizard' ? (
              <>
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((s) => s - 1)}
                    className="px-5 py-3 text-base font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" /> 上一步
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 text-base font-bold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer"
                  >
                    取消
                  </button>
                )}

                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={() => validateStep(currentStep) && setCurrentStep((s) => s + 1)}
                    className="px-7 py-3 text-base font-bold bg-brand-700 hover:bg-brand-800 text-white rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    下一步（{currentStep}/5） <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-7 py-3 text-base font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-5 h-5" />
                    <span>{saving ? '儲存中...' : '完成並儲存'}</span>
                  </button>
                )}
              </>
            ) : (
              <div className="w-full flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 text-base font-bold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-3 text-base font-bold bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-5 h-5" />
                  <span>{saving ? '儲存中...' : '儲存項目'}</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}