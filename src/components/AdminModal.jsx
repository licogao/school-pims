import { useState, useEffect } from 'react';
import { Settings, X, CopyPlus, Sparkles, Lock, Trash2 } from 'lucide-react';

/**
 * 管理員專用：年度與系統管理視窗
 * 提供建立新學年度（含跨年度繼承）、設為預設年度、封存鎖定與刪除學年度功能
 */
export default function AdminModal({
  isOpen,
  systemConfig,
  onCreateYear,
  onToggleLock,
  onSetDefaultYear,
  onDeleteYear,
  onClose,
}) {
  const years = [...(systemConfig.availableYears || ['115'])].sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true })
  );
  const lockedYears = systemConfig.lockedYears || [];

  const [newYear, setNewYear] = useState('');
  const [cloneSource, setCloneSource] = useState('NONE');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const maxYear = Math.max(...years.map((y) => parseInt(y, 10) || 115));
      setNewYear(String(maxYear + 1));
      setCloneSource(years[0] || 'NONE');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreate = async () => {
    setCreating(true);
    try {
      await onCreateYear(newYear.trim(), cloneSource);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* 頂部標題 */}
        <div className="px-6 py-4 bg-brand-900 text-white flex items-center justify-between shrink-0">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-300" />
            <span>年度與系統管理（管理員專用）</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-teal-200 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* 區塊 1：建立新學年度 */}
          <div className="border border-brand-200 bg-brand-50/50 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-brand-900 font-bold text-sm">
              <CopyPlus className="w-4 h-4 text-brand-700" />
              <span>建立新學年度（一鍵繼承上年度盤點清冊）</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              建立新學年度時，可選擇將某一舊學年度「尚未廢止」的所有盤點項目自動複製一份，並將狀態設為「⏳ 待本年度確認」。
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  新學年度名稱
                </label>
                <input
                  type="text"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  placeholder="例如：116"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  資料繼承來源
                </label>
                <select
                  value={cloneSource}
                  onChange={(e) => setCloneSource(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="NONE">不繼承（建立空白年度）</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      繼承「{y} 學年度」未廢止項目
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              disabled={creating}
              onClick={handleCreate}
              className="w-full sm:w-auto bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{creating ? '建立中...' : '立即建立新學年度'}</span>
            </button>
          </div>

          {/* 區塊 2：學年度狀態、封存與刪除管理 */}
          <div className="border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Lock className="w-4 h-4 text-slate-600" />
              <span>學年度狀態、封存與刪除管理</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              盤點結束並簽核完畢後可設為「已封存」（唯讀保護）。若為測試或誤建之學年度，可於「解除封存」狀態下點擊刪除（將一併清除該年度所有盤點資料）。
            </p>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {years.map((y) => {
                const isLocked = lockedYears.includes(y);
                const isDefault = systemConfig.currentYear === y;
                const canDelete = years.length > 1 && !isLocked;

                return (
                  <div
                    key={y}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{y} 學年度</span>
                      {isDefault && (
                        <span className="text-[10px] font-bold bg-brand-100 text-brand-800 px-1.5 py-0.5 rounded">
                          目前預設
                        </span>
                      )}
                      {isLocked ? (
                        <span className="text-[10px] font-bold bg-slate-700 text-white px-1.5 py-0.5 rounded">
                          已封存
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                          填報中
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {!isDefault && (
                        <button
                          type="button"
                          onClick={() => onSetDefaultYear(y)}
                          className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                        >
                          設為預設
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleLock(y)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer ${
                          isLocked
                            ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                            : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isLocked ? '解除封存' : '鎖定封存'}
                      </button>
                      <button
                        type="button"
                        disabled={!canDelete}
                        onClick={() => onDeleteYear(y)}
                        title={
                          years.length <= 1
                            ? '系統至少需保留 1 個學年度'
                            : isLocked
                            ? '已封存的年度受保護，請先解除封存再刪除'
                            : `刪除 ${y} 學年度及該年度所有資料`
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>刪除</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}