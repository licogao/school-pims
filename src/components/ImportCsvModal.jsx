import { useState } from 'react';
import {
  Upload,
  Download,
  X,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import {
  downloadImportTemplateCsv,
  decodeCsvBuffer,
  parseCsvText,
  mapCsvRowsToDocs,
} from '../utils/importCsv';
import { getRiskLevel } from '../config/riskConstants';

/**
 * 管理員專用：批次匯入舊資料（CSV）視窗
 * 支援同時匯入「個資盤點項目」與「風險評鑑分數（含再評估）」，
 * 並依「承辦人信箱」自動歸戶，讓老師登入即可看到自己的歷史資料。
 */
export default function ImportCsvModal({
  isOpen,
  selectedYear,
  adminEmail,
  adminName,
  existingItems = [],
  onImport,
  onClose,
  showToast,
}) {
  const [fileName, setFileName] = useState('');
  const [defaultStatus, setDefaultStatus] = useState('pending');
  const [parsedDocs, setParsedDocs] = useState([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [warnings, setWarnings] = useState([]);
  const [importing, setImporting] = useState(false);

  if (!isOpen) return null;

  const resetState = () => {
    setFileName('');
    setParsedDocs([]);
    setSkippedCount(0);
    setWarnings([]);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = decodeCsvBuffer(evt.target?.result);
        const rows = parseCsvText(text);
        const existingAssetCodes = new Set(
          existingItems.map((i) => String(i.assetCode || '').trim()).filter(Boolean)
        );
        const result = mapCsvRowsToDocs(rows, {
          selectedYear,
          defaultStatus,
          adminEmail,
          adminName,
          existingAssetCodes,
          skipDuplicates: true,
        });
        setParsedDocs(result.docs);
        setSkippedCount(result.skippedCount || 0);
        setWarnings(result.warnings);
      } catch (err) {
        showToast(`檔案解析失敗：${err.message}`, 'error');
        resetState();
      }
    };
    reader.readAsArrayBuffer(file);
    // 清空 input 值，方便修改完同一份檔案後可直接重選上傳
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!parsedDocs.length) {
      return showToast('請先選擇包含有效資料的 CSV 檔案！', 'warning');
    }
    setImporting(true);
    try {
      // 套用使用者最後選擇的預設檢核狀態
      const finalDocs = parsedDocs.map((d) => ({ ...d, reviewStatus: defaultStatus }));
      await onImport(finalDocs);
      resetState();
      onClose();
    } finally {
      setImporting(false);
    }
  };

  const riskCount = parsedDocs.filter((d) => d.riskAssessment?.riskScore).length;

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* 頂部標題 */}
        <div className="px-6 py-4 bg-brand-900 text-white flex items-center justify-between shrink-0">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Upload className="w-5 h-5 text-teal-300" />
            <span>批次匯入舊資料至「{selectedYear} 學年度」（含盤點與風險評鑑）</span>
          </h3>
          <button
            type="button"
            onClick={() => {
              resetState();
              onClose();
            }}
            className="text-teal-200 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 主內容區 */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* 步驟 1：下載範本與說明 */}
          <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-base font-bold text-brand-900">
                步驟 1：下載標準範本並貼入去年 Excel 資料
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                請務必填寫<strong>「承辦人信箱」</strong>（可只填帳號前綴，系統會自動補上{' '}
                <code className="font-mono text-brand-800">@ckgsh.tn.edu.tw</code>
                ），匯入後該承辦人登入即可直接看到自己的項目並一鍵確認！存檔時請選{' '}
                <strong>CSV UTF-8 (逗號分隔)</strong>。
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadImportTemplateCsv(selectedYear)}
              className="shrink-0 inline-flex items-center justify-center gap-2 bg-white hover:bg-brand-50 text-brand-800 border-2 border-brand-600 font-bold text-sm px-4 py-2.5 rounded-xl shadow-sm cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>下載標準範本 (CSV)</span>
            </button>
          </div>

          {/* 步驟 2：選擇檔案與匯入後狀態 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                步驟 2：上傳整理好的 CSV 檔案
              </label>
              <label className="flex items-center justify-center gap-2.5 border-2 border-dashed border-slate-300 hover:border-brand-500 bg-slate-50 hover:bg-brand-50/30 rounded-xl px-4 py-3.5 cursor-pointer transition-colors">
                <FileSpreadsheet className="w-5 h-5 text-brand-700 shrink-0" />
                <span className="text-sm font-semibold text-slate-700 truncate">
                  {fileName ? `已選擇：${fileName}` : '點擊選擇 .csv 檔案...'}
                </span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                匯入後預設狀態
              </label>
              <select
                value={defaultStatus}
                onChange={(e) => setDefaultStatus(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-3 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="pending">⏳ 待本年度確認（推薦）</option>
                <option value="confirmed">✅ 已確認完成</option>
              </select>
            </div>
          </div>

          {/* 警告提示 */}
          {warnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1 text-xs text-amber-900">
              <div className="font-bold flex items-center gap-1.5 text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>匯入前提醒（共 {warnings.length} 則）</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5 max-h-24 overflow-y-auto">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 步驟 3：匯入預覽 */}
          {parsedDocs.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    解析成功：準備新增 <strong className="text-brand-700">{parsedDocs.length}</strong> 筆
                    （含風險評鑑 <strong className="text-amber-700">{riskCount}</strong> 筆
                    {skippedCount > 0 ? `；已自動略過 ${skippedCount} 筆既有編號，絕不動到原資料` : ''}）
                  </span>
                </div>
                <span className="text-xs text-slate-500">預覽前 10 筆資料</span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                        <th className="py-2.5 px-3">編號</th>
                        <th className="py-2.5 px-3">保管單位</th>
                        <th className="py-2.5 px-3">個資檔案名稱</th>
                        <th className="py-2.5 px-3">歸戶承辦人信箱</th>
                        <th className="py-2.5 px-3">匯入風險值</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedDocs.slice(0, 10).map((doc, idx) => {
                        const r = doc.riskAssessment;
                        const lvl = r ? getRiskLevel(r.riskScore) : null;
                        return (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono font-bold text-slate-700">
                              {doc.assetCode}
                            </td>
                            <td className="py-2 px-3">
                              {doc.department} / {doc.unitSection}
                            </td>
                            <td className="py-2 px-3 font-bold text-slate-900">{doc.fileName}</td>
                            <td className="py-2 px-3 font-mono text-brand-800">
                              {doc.createdByName} ({doc.createdBy})
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap">
                              {r ? (
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-bold ${lvl.badgeCls}`}
                                >
                                  <ShieldAlert className="w-3 h-3" />
                                  {r.riskScore}分
                                  {r.reassessScore ? ` → 再評${r.reassessScore}分` : ''}
                                </span>
                              ) : (
                                <span className="text-slate-400">未填（待評鑑）</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底部按鈕 */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetState();
              onClose();
            }}
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            disabled={!parsedDocs.length || importing}
            onClick={handleConfirmImport}
            className="px-6 py-2.5 text-sm font-bold bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>
              {importing
                ? '正在寫入雲端資料庫...'
                : `確認匯入 ${parsedDocs.length} 筆至 ${selectedYear} 學年度`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}