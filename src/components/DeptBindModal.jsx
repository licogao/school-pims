import { useState, useEffect } from 'react';
import { Building2, X } from 'lucide-react';
import { DEPARTMENTS } from '../config/constants';

export default function DeptBindModal({
  isOpen,
  isFirstTime,
  initialName,
  initialDept,
  onSave,
  onClose,
}) {
  const [name, setName] = useState(initialName || '');
  const [department, setDepartment] = useState(initialDept || DEPARTMENTS[0].name);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(initialName || '');
      setDepartment(initialDept || DEPARTMENTS[0].name);
    }
  }, [isOpen, initialName, initialDept]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !department) return;
    setSaving(true);
    try {
      await onSave(name.trim(), department);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-brand-800 px-6 py-4 text-white flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal-200" />
            <span>設定您的所屬處室</span>
          </h3>
          {!isFirstTime && (
            <button type="button" onClick={onClose} className="text-teal-200 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            歡迎使用長榮女中個資盤點系統！請確認您的姓名與所屬處室，系統將自動為您篩選所屬單位的盤點清冊。
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              您的姓名 / 職稱 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：王小明 組長"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              所屬處室 <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
            >
              {saving ? '儲存中...' : '儲存並進入系統'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}