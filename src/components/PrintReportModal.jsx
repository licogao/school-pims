import { useState, useEffect } from 'react';
import { Printer, X, FileText, ShieldAlert, Check, Lock } from 'lucide-react';
import { getTodayRocInfo, openFormalPrintReport } from '../utils/printReport';

/**
 * 核章範本預設組
 */
const SIGNER_PRESETS = [
  {
    id: 'dept_2',
    label: '處室自評版（2 格）',
    desc: '各處室印出後請主任核章，交回資訊組存查',
    signers: ['承辦人', '單位主管（處室主任）'],
  },
  {
    id: 'school_3',
    label: '全校彙整陳核版（3 格）',
    desc: '資訊組彙整全校總表，統一簽陳校長核定',
    signers: ['承辦人（資訊組）', '總務主任', '校長'],
  },
  {
    id: 'full_4',
    label: '完整四層簽核版（4 格）',
    desc: '需經組長、單位主管、執行秘書至校長核定',
    signers: ['承辦人', '單位主管', '個資保護執行秘書', '校長'],
  },
];

export default function PrintReportModal({
  isOpen,
  reportType = 'inventory',
  rows = [],
  selectedYear = '115',
  isAdmin = false,
  defaultUnitTitle = '',
  onClose,
  showToast,
}) {
  const [unitTitle, setUnitTitle] = useState('');
  const [recordNo, setRecordNo] = useState('');
  const [reportDate, setReportDate] = useState('');
  const [presetId, setPresetId] = useState('dept_2');
  const [signers, setSigners] = useState(SIGNER_PRESETS[0].signers);
  const [showSignDate, setShowSignDate] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const today = getTodayRocInfo();
    setRecordNo(today.recordNo);
    setReportDate(today.rocDateText);
    setUnitTitle(defaultUnitTitle || (isAdmin ? '全校各處室彙整' : '本處室'));

    const defaultPreset =
      isAdmin && (!defaultUnitTitle || defaultUnitTitle.includes('全校'))
        ? SIGNER_PRESETS[1]
        : SIGNER_PRESETS[0];
    setPresetId(defaultPreset.id);
    setSigners([...defaultPreset.signers]);
  }, [isOpen, isAdmin, defaultUnitTitle]);

  if (!isOpen) return null;

  const handleSelectPreset = (preset) => {
    if (!isAdmin) return;
    setPresetId(preset.id);
    setSigners([...preset.signers]);
  };

  const handleSignerChange = (idx, value) => {
    if (!isAdmin) return;
    setSigners((prev) => prev.map((s, i) => (i === idx ? value : s)));
  };

  const handlePrint = () => {
    if (!rows.length) {
      showToast('目前畫面上沒有可列印的資料！', 'warning');
      return;
    }

    const finalSigners = isAdmin ? signers : [...SIGNER_PRESETS[0].signers];

    const ok = openFormalPrintReport({
      reportType,
      rows,
      selectedYear,
      unitTitle: unitTitle.trim() || '全校彙整',
      recordNo: recordNo.trim(),
      reportDate: reportDate.trim(),
      signers: finalSigners,
      fontFamily: 'sans',
      showSignDate,
      onPopupBlocked: () =>
        showToast('瀏覽器攔截了列印視窗，請允許本網站開啟彈出視窗後再試一次！', 'warning'),
    });

    if (ok) {
      onClose();
    }
  };

  const isRisk = reportType === 'risk';

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* 頂部標題 */}
        <div
          className={`px-6 py-4 text-white flex items-center justify-between shrink-0 ${
            isRisk ? 'bg-amber-700' : 'bg-brand-800'
          }`}
        >
          <h3 className="font-bold text-lg flex items-center gap-2">
            {isRisk ? <ShieldAlert className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            <span>
              列印正式核章報表（{isRisk ? '風險評鑑彙整表' : '個資盤點清冊'}）
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 設定內容區 */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between text-sm">
            <span className="text-slate-600">
              即將列印 <strong>{selectedYear} 學年度</strong> 報表（A4 橫式排版，自動跨頁重印表頭）
            </span>
            <span className="font-bold text-brand-800 bg-brand-50 border border-brand-200 px-2.5 py-0.5 rounded-full">
              共 {rows.length} 筆
            </span>
          </div>

          {/* 報表表頭資訊 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                權責單位名稱
              </label>
              <input
                type="text"
                value={unitTitle}
                onChange={(e) => setUnitTitle(e.target.value)}
                placeholder="例：教務處（註冊組）"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                紀錄編號
              </label>
              <input
                type="text"
                value={recordNo}
                onChange={(e) => setRecordNo(e.target.value)}
                placeholder="例：1151222-001"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                製表日期（民國年）
              </label>
              <input
                type="text"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* 核章欄位範本選擇 */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">
              {isAdmin
                ? '選擇底部核章欄位格式（符合教育部私校安維辦法兩段式核章）'
                : '底部核章欄位格式'}
            </label>

            {isAdmin ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SIGNER_PRESETS.map((preset) => {
                  const active = presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                        active
                          ? 'border-brand-600 bg-brand-50/70 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-brand-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold text-slate-900">{preset.label}</span>
                        {active && <Check className="w-4 h-4 text-brand-700 shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-snug">{preset.desc}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="bg-teal-50/70 border border-teal-200 rounded-xl px-4 py-2.5 text-xs text-brand-900 flex items-start gap-2 leading-relaxed">
                <Lock className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
                <span>
                  各處室自評報表已鎖定為 <strong>2 格核章（承辦人｜單位主管）</strong>。印出核章後請交回資訊組存查
                </span>
              </div>
            )}

            {/* 核章職稱預覽 */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-600">
                {isAdmin
                  ? '核章欄職稱預覽（由左至右，可直接點框修改職稱文字）：'
                  : '核章欄預覽（由左至右）：'}
              </div>
              <div
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${signers.length}, minmax(0, 1fr))` }}
              >
                {signers.map((role, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-300 rounded-lg overflow-hidden"
                  >
                    <input
                      type="text"
                      value={role}
                      readOnly={!isAdmin}
                      onChange={(e) => handleSignerChange(idx, e.target.value)}
                      className={`w-full bg-slate-100 border-b border-slate-300 px-2 py-1.5 text-center text-xs font-bold text-slate-800 focus:outline-none ${
                        isAdmin ? 'focus:bg-brand-50' : 'cursor-default'
                      }`}
                    />
                    <div className="h-12 flex items-center justify-center text-[11px] text-slate-300">
                      蓋章處
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 核章日期選項 */}
          <div className="flex items-center justify-end pt-2 border-t border-slate-200">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showSignDate}
                onChange={(e) => setShowSignDate(e.target.checked)}
                className="w-4 h-4 rounded text-brand-600"
              />
              <span>核章格內顯示簽核日期底線</span>
            </label>
          </div>
        </div>

        {/* 底部操作按鈕 */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className={`px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-colors ${
              isRisk ? 'bg-amber-600 hover:bg-amber-700' : 'bg-brand-700 hover:bg-brand-800'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>開啟列印預覽 / 另存 PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}