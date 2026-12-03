import { useState, useEffect } from 'react';
import { FilePlus2, Pencil, X, AlertCircle, Save } from 'lucide-react';
import {
  DEPARTMENTS,
  PURPOSE_OPTIONS,
  DATA_CATEGORIES,
  STORAGE_FORMATS,
  DATA_COUNT_OPTIONS,
} from '../config/constants';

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
    purpose: PURPOSE_OPTIONS[0],
    dataCategories: [],
    hasSensitiveData: false,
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
      setForm({
        department: editingItem.department || defaultDept,
        unitSection: editingItem.unitSection || '',
        assetCode: editingItem.assetCode || '',
        fileName: editingItem.fileName || '',
        purpose: editingItem.purpose || PURPOSE_OPTIONS[0],
        dataCategories: editingItem.dataCategories || [],
        hasSensitiveData: Boolean(editingItem.hasSensitiveData),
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
        purpose: PURPOSE_OPTIONS[0],
        dataCategories: [],
        hasSensitiveData: false,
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

  const toggleFormat = (fmt) => {
    setForm((prev) => ({
      ...prev,
      storageFormat: prev.storageFormat.includes(fmt)
        ? prev.storageFormat.filter((f) => f !== fmt)
        : [...prev.storageFormat, fmt],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.dataCategories.length) {
      return showToast('請至少勾選一項「包含之個人資料類別」！', 'warning');
    }
    if (!form.storageFormat.length) {
      return showToast('請至少勾選一項「保存媒體」！', 'warning');
    }
    setSaving(true);
    try {
      await onSave(editingItem?.id || null, {
        ...form,
        unitSection: form.unitSection.trim(),
        assetCode: form.assetCode.trim(),
        fileName: form.fileName.trim(),
        storageLocation: form.storageLocation.trim(),
        retentionPeriod: form.retentionPeriod.trim(),
        disposalMethod: form.disposalMethod.trim(),
        notes: form.notes.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                保管處室 <span className="text-rose-500">*</span>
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
                placeholder="例如：註冊組、文書組"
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
                placeholder="例如：ACA-001"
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
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {PURPOSE_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              包含之個人資料類別（可複選，系統自動對應法務部代號） <span className="text-rose-500">*</span>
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
              備註（如委外廠商、廢止原因等）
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
