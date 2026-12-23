import { useState, useEffect, useMemo } from 'react';
import { Printer, X, FileText, ShieldAlert, Check, Lock, Filter } from 'lucide-react';
import { getTodayRocInfo, openFormalPrintReport } from '../utils/printReport';

const SIGNER_PRESETS = [
  {
    id: 'dept_2',
    label: '處室自評版（2 格）',
    desc: '承辦人｜單位主管（處室主任）',
    signers: ['承辦人', '單位主管（處室主任）'],
  },
  {
    id: 'school_3',
    label: '全校陳核版（3 格）',
    desc: '承辦人（資訊組）｜總務主任｜校長',
    signers: ['承辦人（資訊組）', '總務主任', '校長'],
  },
  {
    id: 'audit_4',
    label: '稽核會簽版（4 格）',
    desc: '承辦人｜單位主管｜個資保護執行秘書｜校長',
    signers: ['承辦人', '單位主管', '個資保護執行秘書', '校長'],
  },
];

export default function PrintReportModal({
  isOpen,
  reportType = 'inventory',
  rows = [],
  selectedYear = '115',
  isAdmin = false,
  defaultUnitTitle = '全校各處室彙整',
  onClose,
  showToast,
}) {
  const [unitTitle, setUnitTitle] = useState(defaultUnitTitle);
  const [recordNo, setRecordNo] = useState('');
  const [reportDate, setReportDate] = useState('');
  const [presetId, setPresetId] = useState('dept_2');
  const [signers, setSigners] = useState([...SIGNER_PRESETS[0].signers]);
  const [showSignDate, setShowSignDate] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState('ALL');

  const groupOptions = useMemo(() => {
    const map = new Map();
    rows.forEach((r) => {
      const section = (r.unitSection || '').trim() || '未分類組別';
      const owner = (r.createdByName || r.createdBy || '').trim();
      const key = `${section}__${owner}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          section,
          owner,
          label: owner ? `${section}（${owner}）` : section,
          count: 0,
        });
      }
      map.get(key).count += 1;
    });
    return Array.from(map.values());
  }, [rows]);

  const printableRows = useMemo(() => {
    if (selectedGroup === 'ALL') return rows;
    return rows.filter((r) => {
      const section = (r.unitSection || '').trim() || '未分類組別';
      const owner = (r.createdByName || r.createdBy || '').trim();
      return `${section}__${owner}` === selectedGroup;
    });
  }, [rows, selectedGroup]);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const today = getTodayRocInfo();
      setRecordNo(today.recordNo);
      setReportDate(today.rocDateText);
      setSelectedGroup('ALL');
      setUnitTitle(defaultUnitTitle || (isAdmin ? '全校各處室彙整' : '本處室'));

      const defaultPreset =
        isAdmin && (!defaultUnitTitle || defaultUnitTitle.includes('全校'))
          ? SIGNER_PRESETS[1]
          : SIGNER_PRESETS[0];
      setPresetId(defaultPreset.id);
      setSigners([...defaultPreset.signers]);
    } catch (err) {
      showToast?.(`初始化列印設定失敗：${err.message}`, 'error');
    }
  }, [isOpen, isAdmin, defaultUnitTitle, showToast]);

  if (!isOpen) return null;

  const handleGroupChange = (key) => {
    setSelectedGroup(key);
    if (key === 'ALL') {
      setUnitTitle(defaultUnitTitle || (isAdmin ? '全校各處室彙整' : '本處室'));
      return;
    }
    const found = groupOptions.find((g) => g.key === key);
    if (found) {
      const baseDept =
        defaultUnitTitle && !defaultUnitTitle.includes('全校') ? defaultUnitTitle : '';
      setUnitTitle(baseDept ? `${baseDept}－${found.label}` : found.label);
    }
  };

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
    if (!printableRows.length) {
      showToast?.('目前畫面上沒有可列印的資料！', 'warning');
      return;
    }

    const finalSigners = isAdmin ? signers : [...SIGNER_PRESETS[0].signers];

    const ok = openFormalPrintReport({
      reportType,
      rows: printableRows,
      selectedYear,
      unitTitle: unitTitle.trim() || '全校彙整',
      recordNo: recordNo.trim(),
      reportDate: reportDate.trim(),
      signers: finalSigners,
      showSignDate,
      onPopupBlocked: () =>
        showToast?.(
          '瀏覽器攔截了列印視窗，請允許本網站開啟彈出視窗後再試一次！',
          'warning'
        ),
    });

    if (ok) {
      onClose();
    }
  };

  const isRisk = reportType === 'risk';
  const activeSigners = isAdmin ? signers : SIGNER_PRESETS[0].signers;

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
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

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between text-sm">
            <span className="text-slate-600">
              即將列印 <strong>{selectedYear} 學年度</strong> 報表（A4 橫式排版，每頁自動保留標題與表頭）
            </span>
            <span className="font-bold text-brand-800 bg-brand-50 border border-brand-200 px-2.5 py-0.5 rounded-full">
              共 {printableRows.length} 筆
            </span>
          </div>

          {groupOptions.length > 1 && (
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <Filter className="w-4 h-4 text-amber-700" />
                <span>分開列印對象（組別／承辦人）</span>
              </label>
              <select
                value={selectedGroup}
                onChange={(e) => handleGroupChange(e.target.value)}
                className="w-full border border-amber-300 bg-white rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="ALL">全部合併列印（共 {rows.length} 筆）</option>
                {groupOptions.map((g) => (
                  <option key={g.key} value={g.key}>
                    僅印 {g.label}（{g.count} 筆）
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-slate-800 mb-1">
                權責單位名稱
              </label>
              <input
                type="text"
                value={unitTitle}
                onChange={(e) => setUnitTitle(e.target.value)}
                placeholder="例如：教務處（註冊組）或 全校各處室彙整"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                紀錄編號
              </label>
              <input
                type="text"
                value={recordNo}
                onChange={(e) => setRecordNo(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                製表日期
              </label>
              <input
                type="text"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-800">
                底部核章欄位格式
              </label>
              {!isAdmin && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <Lock className="w-3.5 h-3.5" /> 已鎖定
                </span>
              )}
            </div>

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
                          ? 'border-brand-600 bg-white shadow-sm'
                          : 'border-slate-200 bg-white/70 hover:border-brand-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-sm font-bold text-slate-900">
                        <span>{preset.label}</span>
                        {active && <Check className="w-4 h-4 text-brand-700" />}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 leading-snug">
                        {preset.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
                各處室自評報表已鎖定為 2 格核章（承辦人｜單位主管）。印出核章後請交回資訊組存查
              </div>
            )}

            <div
              className="grid gap-2.5 pt-1"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, activeSigners.length)}, minmax(0, 1fr))`,
              }}
            >
              {activeSigners.map((role, idx) => (
                <div key={idx} className="bg-white border border-slate-300 rounded-lg p-2">
                  <input
                    type="text"
                    disabled={!isAdmin}
                    value={role}
                    onChange={(e) => handleSignerChange(idx, e.target.value)}
                    className="w-full text-center text-sm font-bold text-slate-800 bg-transparent disabled:text-slate-600 focus:outline-none"
                  />
                  <div className="h-10 border-t border-dashed border-slate-200 mt-1.5" />
                </div>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={showSignDate}
                onChange={(e) => setShowSignDate(e.target.checked)}
                className="rounded text-brand-600"
              />
              <span>核章格下方顯示「日期：　年　月　日」欄位</span>
            </label>
          </div>
        </div>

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