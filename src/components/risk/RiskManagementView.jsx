import { useState, useMemo } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Download,
  Printer,
  ClipboardCheck,
  Inbox,
} from 'lucide-react';
import { DEPARTMENTS } from '../../config/constants';
import { HIGH_RISK_THRESHOLD, getRiskLevel } from '../../config/riskConstants';

/**
 * 個資風險管理主畫面元件
 */
export default function RiskManagementView({
  activeItems = [],
  selectedYear,
  isAdmin,
  isYearLocked,
  userProfile,
  filterDept,
  onFilterDeptChange,
  onAssessItem,
  onExportRiskCsv,
  onPrintRiskReport,
}) {
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const readonly = isYearLocked && !isAdmin;

  // 統計數據
  const stats = useMemo(() => {
    const total = activeItems.length;
    const assessed = activeItems.filter((i) => i.riskAssessment?.riskScore).length;
    const unassessed = total - assessed;
    const highRisk = activeItems.filter(
      (i) => (i.riskAssessment?.riskScore || 0) >= HIGH_RISK_THRESHOLD
    ).length;
    const pct = total ? Math.round((assessed / total) * 100) : 0;
    return { total, assessed, unassessed, highRisk, pct };
  }, [activeItems]);

  // 依條件篩選顯示清單
  const filteredList = useMemo(() => {
    const kw = searchText.trim().toLowerCase();
    return activeItems.filter((item) => {
      if (filterDept !== 'ALL' && item.department !== filterDept) return false;

      const score = item.riskAssessment?.riskScore || 0;
      const isAssessed = score > 0;
      if (riskFilter === 'unassessed' && isAssessed) return false;
      if (riskFilter === 'assessed' && !isAssessed) return false;
      if (riskFilter === 'high' && score < HIGH_RISK_THRESHOLD) return false;
      if (riskFilter === 'medium' && (score < 6 || score >= HIGH_RISK_THRESHOLD)) return false;
      if (riskFilter === 'low' && (!isAssessed || score >= 6)) return false;

      if (kw) {
        const text = [
          item.assetCode,
          item.department,
          item.unitSection,
          item.fileName,
          item.riskAssessment?.mitigationPlan,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(kw)) return false;
      }
      return true;
    });
  }, [activeItems, filterDept, riskFilter, searchText]);

  return (
    <div className="space-y-5">
      {/* 上方 4 張風險統計卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">需評鑑個資項目</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">已完成評鑑</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-3xl font-bold text-emerald-600">{stats.assessed}</p>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {stats.pct}%
              </span>
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">尚未評鑑</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{stats.unassessed}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">高風險（≥{HIGH_RISK_THRESHOLD}分）</p>
            <p className="text-3xl font-bold text-rose-600 mt-1">{stats.highRisk}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 工具列 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <select
            value={filterDept}
            onChange={(e) => onFilterDeptChange(e.target.value)}
            className="min-w-[160px] bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                <option value="ALL">我建立的全部項目</option>
              </>
            )}
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="min-w-[145px] bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="ALL">全部評鑑狀態</option>
            <option value="unassessed">⏳ 尚未評鑑</option>
            <option value="high">🔴 高風險 (≥12分)</option>
            <option value="medium">🟡 中風險 (6~11分)</option>
            <option value="low">🟢 低風險 (1~5分)</option>
            <option value="assessed">✅ 已完成評鑑</option>
          </select>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜尋檔案名稱、編號、組別或改善對策..."
              className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onExportRiskCsv(filteredList)}
            className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4 text-amber-600" />
            <span>匯出風險評鑑彙整表 (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => onPrintRiskReport(filteredList)}
            className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-700" />
            <span>列印核章報表</span>
          </button>
        </div>
      </div>

      {/* 風險評鑑清單表格 */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-4 w-32">檔案編號</th>
                <th className="py-3.5 px-4 w-36">保管單位</th>
                <th className="py-3.5 px-4 min-w-[220px]">個資檔案名稱</th>
                <th className="py-3.5 px-4 min-w-[220px]">初始風險評估（價值×衝擊×可能性）</th>
                <th className="py-3.5 px-4 min-w-[220px]">風險再評估（高風險改善對策）</th>
                <th className="py-3.5 px-4 text-right w-36">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredList.map((item) => {
                const r = item.riskAssessment;
                const isAssessed = Boolean(r && r.riskScore);
                const level = isAssessed ? getRiskLevel(r.riskScore) : null;
                const needsReassess = isAssessed && r.riskScore >= HIGH_RISK_THRESHOLD;
                const reassessLevel =
                  needsReassess && r.reassessScore ? getRiskLevel(r.reassessScore) : null;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 align-top">
                    <td className="py-4 px-4 font-mono text-xs font-bold text-slate-700 whitespace-nowrap">
                      {item.assetCode}
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-800">{item.department}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.unitSection}</div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900 text-base leading-snug">
                        {item.fileName}
                        {item.hasSensitiveData && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-700 ml-1.5">
                            ★特種個資
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        筆數：{item.dataCount || '-'}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {isAssessed ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`text-lg font-extrabold ${level.scoreCls}`}>
                              {r.riskScore} 分
                            </span>
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-full border ${level.badgeCls}`}
                            >
                              {level.shortLabel}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            價值 {r.assetValue} × 衝擊 {r.impactScore} × 可能性 {r.likelihoodScore}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                          <Clock className="w-3.5 h-3.5" /> 尚未評鑑
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-xs">
                      {!isAssessed ? (
                        <span className="text-slate-400">—</span>
                      ) : needsReassess ? (
                        <div className="space-y-1">
                          {r.reassessScore ? (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-600">殘餘風險：</span>
                              <span className={`text-base font-extrabold ${reassessLevel.scoreCls}`}>
                                {r.reassessScore} 分
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${reassessLevel.badgeCls}`}
                              >
                                {reassessLevel.shortLabel}
                              </span>
                            </div>
                          ) : (
                            <span className="text-rose-600 font-bold">待補充再評估</span>
                          )}
                          {r.mitigationPlan && (
                            <p className="text-slate-600 bg-rose-50/70 border border-rose-100 rounded-lg px-2.5 py-1.5 leading-relaxed">
                              對策：{r.mitigationPlan}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded">
                          免再評估（低於 {HIGH_RISK_THRESHOLD} 分）
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {readonly ? (
                        <span className="text-xs text-slate-400">已封存唯讀</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAssessItem(item)}
                          className={`inline-flex items-center gap-1.5 text-sm font-bold px-3.5 py-2 rounded-xl cursor-pointer transition-colors ${
                            isAssessed
                              ? 'bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200'
                              : 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                          }`}
                        >
                          <ClipboardCheck className="w-4 h-4" />
                          <span>{isAssessed ? '編輯評鑑' : '開始評鑑'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredList.length === 0 && (
          <div className="py-16 px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-700">
              {selectedYear} 學年度目前沒有符合條件的風險評鑑項目
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              請先在「個資盤點」分頁新增項目，或調整上方篩選條件。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}