import {
  Search,
  Download,
  Upload,
  Printer,
  Plus,
  Inbox,
  Check,
  Clock,
  CheckCircle,
  Copy,
  Pencil,
  Trash2,
} from 'lucide-react';
import { DEPARTMENTS, DATA_CATEGORIES } from '../config/constants';

const PRESET_CODES = new Set(DATA_CATEGORIES.map((c) => c.code));

/**
 * 個資盤點篩選工具列與清冊資料表元件
 * 負責顯示處室／狀態篩選、關鍵字搜尋、CSV 匯出、新增按鈕與完整盤點清冊
 */
export default function InventorySection({
  isAdmin,
  isYearLocked,
  loading,
  userProfile,
  filterDept,
  onFilterDeptChange,
  filterStatus,
  onFilterStatusChange,
  filterSearch,
  onFilterSearchChange,
  filteredItems = [],
  onExportCsv,
  onPrintReport,
  onOpenImport,
  onAddItem,
  onQuickConfirm,
  onCloneItem,
  onEditItem,
  onDeleteItem,
}) {
  const readonly = isYearLocked && !isAdmin;

  return (
    <div className="space-y-4">
      {/* 篩選與操作工具列 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <select
            value={filterDept}
            onChange={(e) => onFilterDeptChange(e.target.value)}
            className="min-w-[160px] bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {isAdmin ? (
              <>
                <option value="ALL">全校各處室 (全部)</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </>
            ) : (
              <>
                <option value={userProfile?.department || ''}>
                  {userProfile?.department}（僅我建立）
                </option>
                <option value="ALL">我建立的全部項目（跨單位調動）</option>
              </>
            )}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => onFilterStatusChange(e.target.value)}
            className="min-w-[130px] bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">全部狀態</option>
            <option value="pending">⏳ 待本年度確認</option>
            <option value="confirmed">✅ 已確認完成</option>
            <option value="deprecated">🗑️ 已廢止停用</option>
          </select>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterSearch}
              onChange={(e) => onFilterSearchChange(e.target.value)}
              placeholder="搜尋檔案名稱、編號、法規依據或存放地點..."
              className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenImport}
              className="flex items-center gap-1.5 bg-teal-50 hover:bg-teal-100 text-brand-800 border border-brand-300 text-sm font-semibold px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-brand-700" />
              <span>匯入舊資料 (CSV)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExportCsv}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>匯出 Excel (CSV)</span>
          </button>

          <button
            type="button"
            onClick={onPrintReport}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4 text-brand-700" />
            <span>列印核章報表</span>
          </button>

          {!readonly && (
            <button
              type="button"
              onClick={onAddItem}
              className="flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>新增個資項目</span>
            </button>
          )}
        </div>
      </div>

      {/* 盤點清冊資料表 */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-4 w-28">狀態 / 編號</th>
                <th className="py-3.5 px-4 w-36">保管單位</th>
                <th className="py-3.5 px-4 min-w-[240px]">檔案名稱、來源與法規依據</th>
                <th className="py-3.5 px-4 min-w-[190px]">個人資料類別</th>
                <th className="py-3.5 px-4 min-w-[240px]">保存、傳送與利用揭露</th>
                <th className="py-3.5 px-4 text-right w-40">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {!loading &&
                filteredItems.map((item) => {
                  const formats = Array.isArray(item.storageFormat)
                    ? item.storageFormat.join('、')
                    : item.storageFormat || '';
                  const utilText =
                    Array.isArray(item.utilizationMethods) && item.utilizationMethods.length > 0
                      ? item.utilizationMethods.join('；')
                      : '僅供校內原目的業務使用';
                  const isDerived = item.sourceType === 'derived';

                  return (
                    <tr
                      key={item.id}
                      className={`${
                        item.reviewStatus === 'deprecated'
                          ? 'opacity-60 bg-slate-50/70'
                          : 'hover:bg-slate-50/80'
                      } align-top`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.reviewStatus === 'confirmed' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <Check className="w-3 h-3" /> 已確認
                          </span>
                        )}
                        {item.reviewStatus === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" /> 待確認
                          </span>
                        )}
                        {item.reviewStatus === 'deprecated' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-600">
                            已廢止
                          </span>
                        )}
                        <div className="font-mono text-xs font-bold text-slate-600 mt-1.5">
                          {item.assetCode}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{item.department}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{item.unitSection}</div>
                        {isAdmin && item.createdBy && (
                          <div className="text-[11px] text-brand-700 mt-1 font-mono bg-brand-50 inline-block px-1.5 py-0.5 rounded">
                            {item.createdByName || item.createdBy.split('@')[0]}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        {item.workflow && (
                          <div className="text-[11px] font-bold text-indigo-700 bg-indigo-50 inline-block px-2 py-0.5 rounded">
                            {item.workflow}
                          </div>
                        )}
                        <div className="font-bold text-slate-900 leading-snug text-base">
                          {item.fileName}
                          {item.hasSensitiveData && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-700 ml-1.5">
                              ★特種個資
                            </span>
                          )}
                          {item.isOutsourced && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 ml-1.5">
                              委外{item.outsourceVendor ? `：${item.outsourceVendor}` : ''}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-brand-700 font-medium">{item.purpose}</div>
                        {item.sourceMethod && (
                          <div className="text-xs text-slate-600 flex items-start gap-1.5 pt-0.5">
                            <span
                              className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                isDerived
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-teal-100 text-teal-800'
                              }`}
                            >
                              {isDerived ? '衍生' : '原始'}
                            </span>
                            <span>{item.sourceMethod}</span>
                          </div>
                        )}
                        {item.legalBasis && (
                          <div className="text-xs text-slate-500">
                            <span className="font-semibold text-slate-600">依據：</span>
                            {item.legalBasis}
                          </div>
                        )}
                        {item.notes && (
                          <div className="text-xs text-slate-500 mt-1 bg-slate-100/80 px-2 py-1 rounded">
                            備註：{item.notes}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap">
                          {(item.dataCategories || []).map((c) => {
                            const isCustom = !PRESET_CODES.has(c);
                            return (
                              <span
                                key={c}
                                className={`inline-block text-xs font-medium px-1.5 py-0.5 rounded mr-1 mb-1 ${
                                  c.startsWith('C111')
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : isCustom
                                    ? 'bg-teal-50 text-brand-800 border border-teal-200'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {c}
                              </span>
                            );
                          })}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 space-y-1">
                        <div className="flex flex-wrap gap-1 mb-1">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                              item.hasInternalTransfer
                                ? 'bg-sky-50 text-sky-800 border border-sky-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            校內傳送：{item.hasInternalTransfer ? item.internalTransferDetail || '有' : '無'}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                              item.hasExternalTransfer
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            校外傳送：{item.hasExternalTransfer ? item.externalTransferDetail || '有' : '無'}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">用途：</span>
                          {utilText}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">媒體：</span>
                          {formats} <span className="text-slate-400">({item.dataCount || '-'})</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">地點：</span>
                          {item.storageLocation}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">年限：</span>
                          {item.retentionPeriod} ｜{' '}
                          <span className="font-semibold text-slate-700">銷毀：</span>
                          {item.disposalMethod}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {readonly ? (
                          <span className="text-xs text-slate-400">已封存唯讀</span>
                        ) : (
                          <div className="flex flex-col items-end gap-1.5">
                            {item.reviewStatus === 'pending' && (
                              <button
                                type="button"
                                onClick={() => onQuickConfirm(item)}
                                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-sm cursor-pointer"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>確認無異動</span>
                              </button>
                            )}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onCloneItem(item)}
                                title="複製此筆設定以新增相似項目"
                                className="p-2 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg cursor-pointer"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onEditItem(item)}
                                title="編輯項目（一頁式總覽）"
                                className="p-2 text-slate-500 hover:text-brand-700 hover:bg-brand-50 rounded-lg cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteItem(item)}
                                title="刪除項目"
                                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="py-16 text-center text-slate-500">
            <div className="inline-block w-8 h-8 border-4 border-brand-200 border-t-brand-700 rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium">正在從雲端資料庫讀取盤點清冊...</p>
          </div>
        )}

        {!loading && filteredItems.length === 0 && (
          <div className="py-16 px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-700">目前沒有符合條件的盤點項目</h3>
            <p className="text-xs text-slate-500 mt-1">
              您可以點擊右上角「新增個資項目」開始逐步填報，系統僅會顯示您個人新增的紀錄。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}