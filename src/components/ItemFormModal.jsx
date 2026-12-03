import { useState, useEffect } from 'react';
import { FilePlus2, Pencil, X, AlertCircle, Save, Share2, Scale } from 'lucide-react';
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

const CUSTOM_VALUE = '__CUSTOM__';
const PRESET_CATEGORY_CODES = DATA_CATEGORIES.map((c) => c.code);

export default function ItemFormModal({
  isOpen,
  editingItem,
  selectedYear,
  isAdmin,
  defaultDept,
  existingItems,
  onSave,
  onClose,
  showToast,
}) {
  const [form, setForm] = useState({
    department: defaultDept || DEPARTMENTS[0].name,
    unitSection: '',
    assetCode: '',
    fileName: '',
    purposeSelect: PURPOSE_OPTIONS[0],
    customPurpose: '',
    // 資料來源二選一：'original' (原始+蒐集方法) | 'derived' (衍生+衍生方法)
    sourceType: 'original',
    sourceMethodSelect: COLLECTION_METHODS[0],
    customSourceMethod: '',
    // 蒐集依據（法規）
    legalBasisSelect: LEGAL_BASIS_OPTIONS[0],
    customLegalBasis: '',
    // 個資類別
    dataCategories: [],
    hasCustomCategory: false,
    customCategoryText: '',
    hasSensitiveData: false,
    // 內外部傳送與利用揭露
    hasInternalTransfer: false,
    internalTransferDetail: '',
    hasExternalTransfer: false,
    externalTransferDetail: '',
    utilizationMethods: [UTILIZATION_OPTIONS[0]],
    hasCustomUtilization: false,
    customUtilizationText: '',
    // 保存媒體與銷毀
    storageFormat: [],
    dataCount: DATA_COUNT_OPTIONS[0],
    storageLocation: '',
    retentionPeriod: '',
    disposalMethod: '',
    reviewStatus: 'confirmed',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  const generateCode = (deptName) => {
    const deptObj = DEPARTMENTS.find((d) => d.name === deptName) || { prefix: 'DOC' };
    const nextNum = String(
      existingItems.filter((i) => i.department === deptName).length + 1
    ).padStart(3, '0');
    return `${deptObj.prefix}-${nextNum}`;
  };

  useEffect(() => {
    if (!isOpen) return;

    if (editingItem) {
      // 1. 解析特定目的
      const savedPurpose = editingItem.purpose || PURPOSE_OPTIONS[0];
      const isPresetPurpose = PURPOSE_OPTIONS.includes(savedPurpose);

      // 2. 解析「原始／衍生」與對應方法
      const savedSourceType = editingItem.sourceType === 'derived' ? 'derived' : 'original';
      const methodPool = savedSourceType === 'derived' ? DERIVATION_METHODS : COLLECTION_METHODS;
      const savedMethod = editingItem.sourceMethod || methodPool[0];
      const isPresetMethod = methodPool.includes(savedMethod);

      // 3. 解析蒐集依據（法規）
      const savedLegal = editingItem.legalBasis || LEGAL_BASIS_OPTIONS[0];
      const isPresetLegal = LEGAL_BASIS_OPTIONS.includes(savedLegal);

      // 4. 解析個資類別
      const savedCats = Array.isArray(editingItem.dataCategories)
        ? editingItem.dataCategories
        : [];
      const presetCats = savedCats.filter((c) => PRESET_CATEGORY_CODES.includes(c));
      const customCats = savedCats.filter((c) => !PRESET_CATEGORY_CODES.includes(c));

      // 5. 解析資料利用／揭露
      const savedUtils =
        Array.isArray(editingItem.utilizationMethods) && editingItem.utilizationMethods.length > 0
          ? editingItem.utilizationMethods
          : [UTILIZATION_OPTIONS[0]];
      const presetUtils = savedUtils.filter((u) => UTILIZATION_OPTIONS.includes(u));
      const customUtils = savedUtils.filter((u) => !UTILIZATION_OPTIONS.includes(u));

      setForm({
        department: editingItem.department || defaultDept,
        unitSection: editingItem.unitSection || '',
        assetCode: editingItem.assetCode || '',
        fileName: editingItem.fileName || '',
        purposeSelect: isPresetPurpose ? savedPurpose : CUSTOM_VALUE,
        customPurpose: isPresetPurpose ? '' : savedPurpose,
        sourceType: savedSourceType,
        sourceMethodSelect: isPresetMethod ? savedMethod : CUSTOM_VALUE,
        customSourceMethod: isPresetMethod ? '' : savedMethod,
        legalBasisSelect: isPresetLegal ? savedLegal : CUSTOM_VALUE,
        customLegalBasis: isPresetLegal ? '' : savedLegal,
        dataCategories: presetCats,
        hasCustomCategory: customCats.length > 0,
        customCategoryText: customCats.join('、'),
        hasSensitiveData: Boolean(editingItem.hasSensitiveData),
        hasInternalTransfer: Boolean(editingItem.hasInternalTransfer),
        internalTransferDetail: editingItem.internalTransferDetail || '',
        hasExternalTransfer: Boolean(editingItem.hasExternalTransfer),
        externalTransferDetail: editingItem.externalTransferDetail || '',
        utilizationMethods: presetUtils,
        hasCustomUtilization: customUtils.length > 0,
        customUtilizationText: customUtils.join('、'),
        storageFormat: Array.isArray(editingItem.storageFormat)
          ? editingItem.storageFormat
          : [],
        dataCount: editingItem.dataCount || DATA_COUNT_OPTIONS[0],
        storageLocation: editingItem.storageLocation || '',
        retentionPeriod: editingItem.retentionPeriod || '',
        disposalMethod: editingItem.disposalMethod || '',
        reviewStatus: editingItem.reviewStatus || 'confirmed',
        notes: editingItem.notes || '',
      });
    } else {
      const targetDept = defaultDept || DEPARTMENTS[0].name;
      setForm({
        department: targetDept,
        unitSection: '',
        assetCode: generateCode(targetDept),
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
  }, [isOpen, editingItem, defaultDept]);

  if (!isOpen) return null;

  // 切換「原始／衍生」時，自動將方法重設為該類別的第一個預設選項
  const handleSourceTypeChange = (nextType) => {
    setForm((prev) => ({
      ...prev,
      sourceType: nextType,
      sourceMethodSelect:
        nextType === 'derived' ? DERIVATION_METHODS[0] : COLLECTION_METHODS[0],
      customSourceMethod: '',
    }));
  };

  const toggleCategory = (cat) => {
    setForm((prev) => {
      const exists = prev.dataCategories.includes(cat.code);
      const nextCats = exists
        ? prev.dataCategories.filter((c) => c !== cat.code)
        : [...prev.dataCategories, cat.code];
      return {
        ...prev,
        dataCategories: nextCats,
        hasSensitiveData: !exists && cat.sensitive ? true : prev.hasSensitiveData,
      };
    });
  };

  const toggleUtilization = (opt) => {
    setForm((prev) => ({
      ...prev,
      utilizationMethods: prev.utilizationMethods.includes(opt)
        ? prev.utilizationMethods.filter((u) => u !== opt)
        : [...prev.utilizationMethods, opt],
    }));
  };

  const toggleFormat = (fmt) => {
    setForm((prev) => ({
      ...prev,
      storageFormat: prev.storageFormat.includes(fmt)
        ? prev.storageFormat.filter((f) => f !== fmt)
        : [...prev.storageFormat, fmt],
    }));
  };

  const splitCustomText = (text) =>
    text
      .split(/[、,，;；]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. 驗證特定目的
    const finalPurpose =
      form.purposeSelect === CUSTOM_VALUE ? form.customPurpose.trim() : form.purposeSelect;
    if (!finalPurpose) {
      return showToast('請填寫自訂之「蒐集特定目的」代號或說明！', 'warning');
    }

    // 2. 驗證資料來源方法（蒐集方法／衍生方法二選一）
    const finalSourceMethod =
      form.sourceMethodSelect === CUSTOM_VALUE
        ? form.customSourceMethod.trim()
        : form.sourceMethodSelect;
    if (!finalSourceMethod) {
      return showToast(
        form.sourceType === 'original' ? '請填寫「蒐集方法」說明！' : '請填寫「衍生方法」說明！',
        'warning'
      );
    }

    // 3. 驗證蒐集依據（法規）
    const finalLegalBasis =
      form.legalBasisSelect === CUSTOM_VALUE
        ? form.customLegalBasis.trim()
        : form.legalBasisSelect;
    if (!finalLegalBasis) {
      return showToast('請填寫自訂之「蒐集依據（法規名稱）」！', 'warning');
    }

    // 4. 驗證個資類別
    const customCatList = form.hasCustomCategory
      ? splitCustomText(form.customCategoryText)
      : [];
    if (form.hasCustomCategory && customCatList.length === 0) {
      return showToast('您勾選了其他個資類別，請輸入具體代號或內容！', 'warning');
    }
    const finalCategories = [...new Set([...form.dataCategories, ...customCatList])];
    if (!finalCategories.length) {
      return showToast('請至少勾選或填寫一項「包含之個人資料類別」！', 'warning');
    }

    // 5. 驗證內部／外部傳送
    if (form.hasInternalTransfer && !form.internalTransferDetail.trim()) {
      return showToast('請說明「內部傳送」之對象與方式！', 'warning');
    }
    if (form.hasExternalTransfer && !form.externalTransferDetail.trim()) {
      return showToast('請說明「外部傳送」之對象與方式！', 'warning');
    }

    // 6. 驗證資料利用／揭露
    const customUtilList = form.hasCustomUtilization
      ? splitCustomText(form.customUtilizationText)
      : [];
    if (form.hasCustomUtilization && customUtilList.length === 0) {
      return showToast('您勾選了其他利用／揭露方式，請輸入說明內容！', 'warning');
    }
    const finalUtilizations = [...new Set([...form.utilizationMethods, ...customUtilList])];
    if (!finalUtilizations.length) {
      return showToast('請至少勾選一項「資料利用／揭露方式」！', 'warning');
    }

    // 7. 驗證保存媒體
    if (!form.storageFormat.length) {
      return showToast('請至少勾選一項「保存媒體」！', 'warning');
    }

    setSaving(true);
    try {
      await onSave(editingItem?.id || null, {
        department: form.department,
        unitSection: form.unitSection.trim(),
        assetCode: form.assetCode.trim(),
        fileName: form.fileName.trim(),
        purpose: finalPurpose,
        sourceType: form.sourceType,
        sourceMethod: finalSourceMethod,
        legalBasis: finalLegalBasis,
        dataCategories: finalCategories,
        hasSensitiveData: form.hasSensitiveData,
        hasInternalTransfer: form.hasInternalTransfer,
        internalTransferDetail: form.hasInternalTransfer
          ? form.internalTransferDetail.trim()
          : '',
        hasExternalTransfer: form.hasExternalTransfer,
        externalTransferDetail: form.hasExternalTransfer
          ? form.externalTransferDetail.trim()
          : '',
        utilizationMethods: finalUtilizations,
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

  const currentMethodOptions =
    form.sourceType === 'derived' ? DERIVATION_METHODS : COLLECTION_METHODS;

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            {editingItem ? (
              <Pencil className="w-5 h-5 text-brand-700" />
            ) : (
              <FilePlus2 className="w-5 h-5 text-brand-700" />
            )}
            <span>
              {editingItem
                ? '編輯個資盤點項目'
                : `新增個資盤點項目（${selectedYear} 學年度）`}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          <div className="bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              請填寫檔案類型與管理資訊（例如「學生註冊報名表」），切勿填入真實個人資料。
            </span>
          </div>

          {/* 區塊 1：基本識別與特定目的 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                保管處室／單位 <span className="text-rose-500">*</span>
              </label>
              <select
                required
                disabled={!isAdmin}
                value={form.department}
                onChange={(e) => {
                  const dept = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    department: dept,
                    assetCode: editingItem ? prev.assetCode : generateCode(dept),
                  }));
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                組別 / 承辦業務 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.unitSection}
                onChange={(e) => setForm({ ...form, unitSection: e.target.value })}
                placeholder="例如：註冊組、系統管理"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                檔案編號 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.assetCode}
                onChange={(e) => setForm({ ...form, assetCode: e.target.value })}
                placeholder="例如：INF-001"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                個資檔案名稱 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.fileName}
                onChange={(e) => setForm({ ...form, fileName: e.target.value })}
                placeholder="例如：新生報到暨學籍基本資料表"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                蒐集之特定目的（法務部代號） <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.purposeSelect}
                onChange={(e) => setForm({ ...form, purposeSelect: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {PURPOSE_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
                <option value={CUSTOM_VALUE}>
                  ✏️ 其他未列出之特定目的（手動輸入代號／說明）
                </option>
              </select>
              {form.purposeSelect === CUSTOM_VALUE && (
                <input
                  type="text"
                  required
                  value={form.customPurpose}
                  onChange={(e) => setForm({ ...form, customPurpose: e.target.value })}
                  placeholder="請輸入法務部特定目的代號或業務說明（例：120 稅務行政）"
                  className="mt-2 w-full border border-brand-400 bg-brand-50/30 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              )}
            </div>
          </div>

          {/* 區塊 2：資料來源（原始+蒐集方法 ／ 衍生+衍生方法 二選一）＆ 蒐集依據（法規） */}
          <div className="border border-indigo-200/80 rounded-xl p-4 bg-indigo-50/30 space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
              <Scale className="w-4 h-4 text-indigo-700" />
              <span>資料來源方式（原始／衍生二選一）與蒐集法規依據</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700">
                  資料來源屬性（二選一） <span className="text-rose-500">*</span>
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                  <button
                    type="button"
                    onClick={() => handleSourceTypeChange('original')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      form.sourceType === 'original'
                        ? 'bg-brand-700 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    📥 原始資料（填寫蒐集方法）
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSourceTypeChange('derived')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      form.sourceType === 'derived'
                        ? 'bg-indigo-700 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ⚙️ 衍生資料（填寫衍生方法）
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {form.sourceType === 'original'
                    ? '蒐集方法（如何取得原始個資）'
                    : '衍生方法（如何由既有資料加工／統計產生）'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={form.sourceMethodSelect}
                  onChange={(e) => setForm({ ...form, sourceMethodSelect: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {currentMethodOptions.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                  <option value={CUSTOM_VALUE}>
                    ✏️ 其他{form.sourceType === 'original' ? '蒐集方法' : '衍生方法'}（手動輸入說明）
                  </option>
                </select>

                {form.sourceMethodSelect === CUSTOM_VALUE && (
                  <input
                    type="text"
                    required
                    value={form.customSourceMethod}
                    onChange={(e) => setForm({ ...form, customSourceMethod: e.target.value })}
                    placeholder={
                      form.sourceType === 'original'
                        ? '請輸入具體蒐集方法（例：紙本公文來函提供、電話訪談紀錄）'
                        : '請輸入具體衍生方法（例：跨處室名單比對後產出清冊）'
                    }
                    className="mt-2 w-full border border-brand-400 bg-brand-50/30 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                )}
              </div>
            </div>

            {/* 蒐集依據（法規） */}
            <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                蒐集依據（法規／合法性依據） <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.legalBasisSelect}
                onChange={(e) => setForm({ ...form, legalBasisSelect: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {LEGAL_BASIS_OPTIONS.map((law) => (
                  <option key={law} value={law}>{law}</option>
                ))}
                <option value={CUSTOM_VALUE}>
                  ✏️ 其他法規或依據（手動輸入具體法規名稱）
                </option>
              </select>
              {form.legalBasisSelect === CUSTOM_VALUE && (
                <input
                  type="text"
                  required
                  value={form.customLegalBasis}
                  onChange={(e) => setForm({ ...form, customLegalBasis: e.target.value })}
                  placeholder="請輸入具體法規名稱與條文（例：學生輔導法第19條、傳染病防治法）"
                  className="w-full border border-indigo-400 bg-indigo-50/30 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              )}
            </div>
          </div>

          {/* 區塊 3：個人資料類別（含自訂輸入） */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              包含之個人資料類別（可複選，未列出者可於下方手動補充） <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DATA_CATEGORIES.map((cat) => (
                <label
                  key={cat.code}
                  className={`flex items-start gap-2 bg-white border ${
                    cat.sensitive ? 'border-rose-200 bg-rose-50/40' : 'border-slate-200'
                  } rounded-lg p-2.5 cursor-pointer hover:border-brand-500 transition-colors`}
                >
                  <input
                    type="checkbox"
                    checked={form.dataCategories.includes(cat.code)}
                    onChange={() => toggleCategory(cat)}
                    className="mt-0.5 rounded text-brand-600 focus:ring-brand-500"
                  />
                  <div className="leading-tight">
                    <div className={`text-xs font-bold ${cat.sensitive ? 'text-rose-700' : 'text-slate-800'}`}>
                      {cat.code}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{cat.desc}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="bg-white border border-dashed border-slate-300 rounded-lg p-3 space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-brand-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hasCustomCategory}
                  onChange={(e) =>
                    setForm({ ...form, hasCustomCategory: e.target.checked })
                  }
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span>✏️ 包含其他未列出之個資類別（手動輸入代號或白話內容）</span>
              </label>
              {form.hasCustomCategory && (
                <input
                  type="text"
                  value={form.customCategoryText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hasCustomCategory: true,
                      customCategoryText: e.target.value,
                    })
                  }
                  placeholder="例如：C038 職業、車牌號碼（若有多項請用頓號「、」分隔）"
                  className="w-full border border-brand-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-start gap-2.5">
              <input
                id="item-sensitive"
                type="checkbox"
                checked={form.hasSensitiveData}
                onChange={(e) => setForm({ ...form, hasSensitiveData: e.target.checked })}
                className="mt-1 w-4 h-4 text-rose-600 rounded border-slate-300 cursor-pointer"
              />
              <label htmlFor="item-sensitive" className="text-xs text-slate-700 cursor-pointer leading-relaxed">
                <strong className="text-rose-700">包含個資法第 6 條「特種（敏感）個人資料」</strong>
                （如：病歷、醫療、基因、性生活、健康檢查、犯罪前科、特教身心障礙證明等）。
              </label>
            </div>
          </div>

          {/* 區塊 4：內部傳送、外部傳送與資料利用／揭露 */}
          <div className="border border-brand-200/80 rounded-xl p-4 bg-brand-50/30 space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-900">
              <Share2 className="w-4 h-4 text-brand-700" />
              <span>資料傳送範圍與利用／揭露方式</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 內部傳送 */}
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  是否內部傳送（校內跨單位／人員） <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                    <input
                      type="radio"
                      name="internalTransfer"
                      checked={!form.hasInternalTransfer}
                      onChange={() => setForm({ ...form, hasInternalTransfer: false })}
                      className="text-brand-600"
                    />
                    無內部傳送
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-brand-800">
                    <input
                      type="radio"
                      name="internalTransfer"
                      checked={form.hasInternalTransfer}
                      onChange={() => setForm({ ...form, hasInternalTransfer: true })}
                      className="text-brand-600"
                    />
                    有內部傳送
                  </label>
                </div>
                {form.hasInternalTransfer && (
                  <input
                    type="text"
                    required
                    value={form.internalTransferDetail}
                    onChange={(e) =>
                      setForm({ ...form, internalTransferDetail: e.target.value })
                    }
                    placeholder="請填寫校內對象與方式（例：會辦學務處、授權導師查閱）"
                    className="w-full border border-brand-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                )}
              </div>

              {/* 外部傳送 */}
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  是否外部傳送（校外機關／廠商） <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                    <input
                      type="radio"
                      name="externalTransfer"
                      checked={!form.hasExternalTransfer}
                      onChange={() => setForm({ ...form, hasExternalTransfer: false })}
                      className="text-brand-600"
                    />
                    無外部傳送
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-amber-800">
                    <input
                      type="radio"
                      name="externalTransfer"
                      checked={form.hasExternalTransfer}
                      onChange={() => setForm({ ...form, hasExternalTransfer: true })}
                      className="text-brand-600"
                    />
                    有外部傳送
                  </label>
                </div>
                {form.hasExternalTransfer && (
                  <input
                    type="text"
                    required
                    value={form.externalTransferDetail}
                    onChange={(e) =>
                      setForm({ ...form, externalTransferDetail: e.target.value })
                    }
                    placeholder="請填寫校外對象與方式（例：上傳國教署、提供團保廠商）"
                    className="w-full border border-amber-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                )}
              </div>
            </div>

            {/* 資料利用／揭露方式 */}
            <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                資料利用／揭露方式（可複選） <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {UTILIZATION_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:text-brand-800"
                  >
                    <input
                      type="checkbox"
                      checked={form.utilizationMethods.includes(opt)}
                      onChange={() => toggleUtilization(opt)}
                      className="rounded text-brand-600"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 text-xs font-semibold text-brand-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.hasCustomUtilization}
                    onChange={(e) =>
                      setForm({ ...form, hasCustomUtilization: e.target.checked })
                    }
                    className="rounded text-brand-600"
                  />
                  <span>✏️ 其他利用／揭露說明</span>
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
                  placeholder="請說明其他資料利用或對外揭露方式..."
                  className="w-full border border-brand-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              )}
            </div>
          </div>

          {/* 區塊 5：保存媒體與銷毀 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                保存媒體（可複選） <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {STORAGE_FORMATS.map((fmt) => (
                  <label
                    key={fmt}
                    className="inline-flex items-center gap-1.5 bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs cursor-pointer hover:border-brand-500"
                  >
                    <input
                      type="checkbox"
                      checked={form.storageFormat.includes(fmt)}
                      onChange={() => toggleFormat(fmt)}
                      className="rounded text-brand-600"
                    />
                    {fmt}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">資料約略筆數</label>
              <select
                value={form.dataCount}
                onChange={(e) => setForm({ ...form, dataCount: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {DATA_COUNT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                存放地點與安全防護措施 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.storageLocation}
                onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
                placeholder="例如：教務處上鎖鐵櫃；電子檔存於承辦人電腦並設定開機與檔案密碼"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                保存期限 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.retentionPeriod}
                onChange={(e) => setForm({ ...form, retentionPeriod: e.target.value })}
                placeholder="例如：永久保存、5年"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                到期銷毀方式 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.disposalMethod}
                onChange={(e) => setForm({ ...form, disposalMethod: e.target.value })}
                placeholder="例如：碎紙機銷毀 / 刪除電子檔"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">本年度檢核狀態</label>
              <select
                value={form.reviewStatus}
                onChange={(e) => setForm({ ...form, reviewStatus: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="confirmed">✅ 已確認完成 / 無異動</option>
                <option value="pending">⏳ 待本年度確認</option>
                <option value="deprecated">🗑️ 本年度已廢止停用</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              備註（如委外廠商名稱、廢止原因等）
            </label>
            <textarea
              rows="2"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="選填..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? '儲存中...' : '儲存盤點項目'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}