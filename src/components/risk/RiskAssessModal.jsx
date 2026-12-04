import { useState, useEffect, useMemo } from 'react';
import {
  X,
  Save,
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Check,
  Wand2,
  LayoutList,
} from 'lucide-react';
import {
  HIGH_RISK_THRESHOLD,
  ASSET_VALUE_OPTIONS,
  IMPACT_DIMENSIONS,
  LIKELIHOOD_DIMENSIONS,
  QUICK_MITIGATION_PLANS,
  suggestAssetValue,
  suggestFinancialImpact,
  getRiskLevel,
} from '../../config/riskConstants';

// 4 步驟引導設定
const RISK_STEPS = [
  { step: 1, title: '個資價值' },
  { step: 2, title: '衝擊程度' },
  { step: 3, title: '發生機率' },
  { step: 4, title: '結果與對策' },
];

/**
 * 個資風險評鑑視窗（大字體、雙模式：新評鑑走 4 步驟引導；編輯評鑑走一頁式總覽）
 * 公式：風險值 = 個資價值 × Max(3項衝擊) × Max(6項可能性)
 * 當風險值 >= 12 分時，於第 4 步自動展開改善對策與「風險再評估」區塊
 */
export default function RiskAssessModal({
  isOpen,
  item,
  onSave,
  onClose,
  showToast,
}) {
  // 'wizard' (分步引導) | 'all' (一頁式總覽)
  const [viewMode, setViewMode] = useState('wizard');
  const [currentStep, setCurrentStep] = useState(1);

  // 評鑑分數狀態
  const [assetValue, setAssetValue] = useState(2);
  const [impactDetails, setImpactDetails] = useState({
    subjectDamage: 2,
    financialImpact: 1,
    operationImpact: 2,
  });
  const [likelihoodDetails, setLikelihoodDetails] = useState({
    regulation: 1,
    inventoryExecution: 1,
    storageControl: 1,
    disposalControl: 1,
    trainingRate: 1,
    unauthorizedAccess: 1,
  });

  // 高風險（>=12分）專用：改善對策與再評估分數
  const [mitigationPlan, setMitigationPlan] = useState('');
  const [reassessAssetValue, setReassessAssetValue] = useState(2);
  const [reassessImpact, setReassessImpact] = useState(2);
  const [reassessLikelihood, setReassessLikelihood] = useState(1);
  const [saving, setSaving] = useState(false);

  // 開啟視窗時初始化：已評過預設一頁式回填；未評過預設走 4 步驟引導並帶入建議分
  useEffect(() => {
    if (!isOpen || !item) return;

    const existing = item.riskAssessment;
    const isEditing = Boolean(existing && existing.riskScore);

    setViewMode(isEditing ? 'all' : 'wizard');
    setCurrentStep(1);

    if (isEditing) {
      setAssetValue(existing.assetValue || 2);
      setImpactDetails({
        subjectDamage: existing.impactDetails?.subjectDamage || existing.assetValue || 2,
        financialImpact: existing.impactDetails?.financialImpact || 1,
        operationImpact: existing.impactDetails?.operationImpact || 2,
      });
      setLikelihoodDetails({
        regulation: existing.likelihoodDetails?.regulation || 1,
        inventoryExecution: existing.likelihoodDetails?.inventoryExecution || 1,
        storageControl: existing.likelihoodDetails?.storageControl || 1,
        disposalControl: existing.likelihoodDetails?.disposalControl || 1,
        trainingRate: existing.likelihoodDetails?.trainingRate || 1,
        unauthorizedAccess: existing.likelihoodDetails?.unauthorizedAccess || 1,
      });
      setMitigationPlan(existing.mitigationPlan || '');
      setReassessAssetValue(existing.reassessAssetValue || existing.assetValue || 2);
      setReassessImpact(existing.reassessImpact || existing.impactScore || 2);
      setReassessLikelihood(existing.reassessLikelihood || 1);
    } else {
      const autoVal = suggestAssetValue(item);
      const autoFin = suggestFinancialImpact(item);
      setAssetValue(autoVal);
      setImpactDetails({
        subjectDamage: autoVal, // 依校內標準，當事人損害與個資價值對應
        financialImpact: autoFin,
        operationImpact: 2,
      });
      setLikelihoodDetails({
        regulation: 1,
        inventoryExecution: 1,
        storageControl: 1,
        disposalControl: 1,
        trainingRate: 1,
        unauthorizedAccess: 1,
      });
      setMitigationPlan('');
      setReassessAssetValue(autoVal);
      setReassessImpact(Math.max(autoVal, autoFin, 2));
      setReassessLikelihood(1);
    }
  }, [isOpen, item]);

  // 即時計算初始風險值與殘餘風險值
  const impactScore = useMemo(
    () =>
      Math.max(
        impactDetails.subjectDamage,
        impactDetails.financialImpact,
        impactDetails.operationImpact
      ),
    [impactDetails]
  );

  const likelihoodScore = useMemo(
    () => Math.max(...Object.values(likelihoodDetails)),
    [likelihoodDetails]
  );

  const riskScore = assetValue * impactScore * likelihoodScore;
  const riskLevel = getRiskLevel(riskScore);
  const needsReassess = riskScore >= HIGH_RISK_THRESHOLD;

  const reassessScore = reassessAssetValue * reassessImpact * reassessLikelihood;
  const reassessLevel = getRiskLevel(reassessScore);

  if (!isOpen || !item) return null;

  // 點選個資價值時，同步更新「當事人損害」與再評估價值
  const handleAssetValueChange = (val) => {
    setAssetValue(val);
    setImpactDetails((prev) => ({ ...prev, subjectDamage: val }));
    setReassessAssetValue(val);
  };

  // 快選改善對策累加
  const appendMitigation = (text) => {
    setMitigationPlan((prev) => {
      const cur = prev.trim();
      if (!cur) return text;
      return cur.includes(text) ? prev : `${cur}；${text}`;
    });
  };

  // 送出儲存
  const handleSubmit = async (e) => {
    e.preventDefault();

    // 在分步模式前 3 步按到 Enter 時，自動推進下一步
    if (viewMode === 'wizard' && currentStep < 4) {
      setCurrentStep((s) => s + 1);
      return;
    }

    if (needsReassess && !mitigationPlan.trim()) {
      showToast('此項目為高風險（≥12分），請點選或填寫「風險處理／改善對策」！', 'warning');
      if (viewMode === 'wizard') setCurrentStep(4);
      return;
    }

    const payload = {
      assetValue,
      impactDetails,
      impactScore,
      likelihoodDetails,
      likelihoodScore,
      riskScore,
      riskLevel: riskLevel.level,
      needsReassess,
      mitigationPlan: needsReassess ? mitigationPlan.trim() : '',
      reassessAssetValue: needsReassess ? reassessAssetValue : null,
      reassessImpact: needsReassess ? reassessImpact : null,
      reassessLikelihood: needsReassess ? reassessLikelihood : null,
      reassessScore: needsReassess ? reassessScore : null,
      assessedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      await onSave(item.id, payload);
    } finally {
      setSaving(false);
    }
  };

  // ============================================================================
  // 各步驟區塊渲染（供分步模式與一頁式模式共用）
  // ============================================================================
  const renderStep1 = () => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xl font-bold text-slate-900">1. 確認個資檔案的價值（1～4 分）</h4>
        <span className="text-xs sm:text-sm font-semibold text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1 rounded-full flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          已依盤點資料類別自動帶入建議分
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {ASSET_VALUE_OPTIONS.map((opt) => {
          const active = assetValue === opt.score;
          return (
            <button
              key={opt.score}
              type="button"
              onClick={() => handleAssetValueChange(opt.score)}
              className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                active
                  ? 'border-brand-600 bg-brand-50/70 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-brand-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold text-slate-900">
                  {opt.label} — {opt.shortDesc}
                </span>
                {active && <CheckCircle2 className="w-5 h-5 text-brand-700 shrink-0" />}
              </div>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{opt.detail}</p>
            </button>
          );
        })}
      </div>
    </section>
  );

  const renderStep2 = () => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xl font-bold text-slate-900">
          2. 衝擊程度評估（3 面向取最高分）
        </h4>
        <span className="text-sm font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
          目前衝擊最高分：{impactScore} 分
        </span>
      </div>

      <div className="space-y-4">
        {IMPACT_DIMENSIONS.map((dim) => (
          <div
            key={dim.key}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <span className="text-base font-bold text-slate-800">{dim.title}</span>
              <span className="text-xs sm:text-sm text-slate-500">{dim.hint}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {dim.options.map((opt) => {
                const active = impactDetails[dim.key] === opt.score;
                return (
                  <button
                    key={opt.score}
                    type="button"
                    onClick={() =>
                      setImpactDetails((prev) => ({ ...prev, [dim.key]: opt.score }))
                    }
                    className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-white shadow-sm'
                        : 'border-slate-200 bg-white/70 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-indigo-900">{opt.label}</span>
                      {active && <Check className="w-4 h-4 text-indigo-700" />}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 mt-1 leading-snug">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderStep3 = () => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xl font-bold text-slate-900">
          3. 發生可能性評估（6 面向取最高分）
        </h4>
        <span className="text-sm font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
          目前可能性最高分：{likelihoodScore} 分
        </span>
      </div>

      <p className="text-sm sm:text-base font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
        💡 快速檢核：若貴單位平時皆有上鎖保存、依規銷毀、完成訓練且近三年無外洩事件，維持預設「低 (1)」直接按「下一步」即可！
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LIKELIHOOD_DIMENSIONS.map((dim) => (
          <div
            key={dim.key}
            className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5"
          >
            <label className="block text-base font-bold text-slate-800">{dim.title}</label>
            <select
              value={likelihoodDetails[dim.key]}
              onChange={(e) =>
                setLikelihoodDetails((prev) => ({
                  ...prev,
                  [dim.key]: Number(e.target.value),
                }))
              }
              className="w-full border border-slate-300 bg-white rounded-xl px-3.5 py-3 text-sm sm:text-base font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {dim.options.map((opt) => (
                <option key={opt.score} value={opt.score}>
                  {opt.label} — {opt.desc}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </section>
  );

  const renderStep4 = () => (
    <section className="space-y-5">
      {viewMode === 'wizard' && (
        <h4 className="text-xl font-bold text-slate-900">4. 評鑑結果確認與改善對策</h4>
      )}

      {!needsReassess ? (
        // 低／中風險：清楚呈現免再評估的確認卡片
        <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            初始風險值：<span className={riskLevel.scoreCls}>{riskScore} 分</span>（{riskLevel.shortLabel}）
          </div>
          <p className="text-base text-slate-700">
            計算明細：個資價值 <strong>{assetValue}</strong> × 衝擊 <strong>{impactScore}</strong> × 可能性{' '}
            <strong>{likelihoodScore}</strong> ＝ <strong>{riskScore} 分</strong>
          </p>
          <p className="text-sm sm:text-base font-semibold text-emerald-800 bg-white/80 inline-block px-4 py-2 rounded-xl border border-emerald-200">
            低於 {HIGH_RISK_THRESHOLD} 分門檻，屬於可接受／持續監控範圍，無須填寫再評估，請直接點擊右下角「完成並儲存」！
          </p>
        </div>
      ) : (
        // 高風險（>=12分）：展開改善對策與風險再評估
        <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-5 space-y-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-lg font-bold text-rose-900">
                高風險處理對策與「風險再評估」（風險值達 {riskScore} 分 ≥ {HIGH_RISK_THRESHOLD} 分必填）
              </h5>
              <p className="text-sm text-rose-800 mt-0.5">
                請點選或填寫具體防護改善措施，並評估採取措施後的「殘餘風險值」。
              </p>
            </div>
          </div>

          {/* 改善對策輸入 + 快選膠囊 */}
          <div className="space-y-2">
            <label className="block text-base font-bold text-slate-800">
              風險處理／改善對策 <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows="2"
              value={mitigationPlan}
              onChange={(e) => setMitigationPlan(e.target.value)}
              placeholder="可點選下方快選對策（支援連點組合），或自行輸入改善做法..."
              className="w-full border border-rose-300 bg-white rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_MITIGATION_PLANS.map((plan) => (
                <button
                  key={plan}
                  type="button"
                  onClick={() => appendMitigation(plan)}
                  className="text-xs sm:text-sm bg-white hover:bg-rose-100 text-slate-700 border border-rose-200 px-3 py-1.5 rounded-full cursor-pointer transition-colors"
                >
                  + {plan}
                </button>
              ))}
            </div>
          </div>

          {/* 再評估 3 指標 */}
          <div className="bg-white border border-rose-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-bold text-slate-800">
                改善後「風險再評估」分數
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">殘餘風險值：</span>
                <span className={`text-xl font-extrabold ${reassessLevel.scoreCls}`}>
                  {reassessScore} 分
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full border ${reassessLevel.badgeCls}`}
                >
                  {reassessLevel.shortLabel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  再評估－個資價值
                </label>
                <select
                  value={reassessAssetValue}
                  onChange={(e) => setReassessAssetValue(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-base font-semibold bg-white"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} 分
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  再評估－衝擊值
                </label>
                <select
                  value={reassessImpact}
                  onChange={(e) => setReassessImpact(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-base font-semibold bg-white"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} 分
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  再評估－可能性
                </label>
                <select
                  value={reassessLikelihood}
                  onChange={(e) => setReassessLikelihood(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-base font-semibold bg-white"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} 分
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* 頂部標題列與「分步／一頁式」切換按鈕 */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-amber-300 font-mono font-bold">
              <span>{item.assetCode}</span>
              <span>•</span>
              <span>
                {item.department} / {item.unitSection}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold truncate mt-0.5">
              個資風險評鑑：{item.fileName}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'wizard' ? 'all' : 'wizard'))}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold px-3 py-2 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-white cursor-pointer transition-colors"
            >
              {viewMode === 'wizard' ? (
                <LayoutList className="w-4 h-4 text-amber-300" />
              ) : (
                <Wand2 className="w-4 h-4 text-amber-300" />
              )}
              <span>{viewMode === 'wizard' ? '改用一頁式' : '改用分步引導'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1.5 rounded-lg cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* 即時算分看板 */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-bold text-slate-700">
            <span className="bg-white border border-slate-300 px-2.5 py-1 rounded-lg">
              價值 <strong className="text-brand-700">{assetValue}</strong>
            </span>
            <span>×</span>
            <span className="bg-white border border-slate-300 px-2.5 py-1 rounded-lg">
              衝擊 <strong className="text-indigo-700">{impactScore}</strong>
            </span>
            <span>×</span>
            <span className="bg-white border border-slate-300 px-2.5 py-1 rounded-lg">
              可能性 <strong className="text-amber-700">{likelihoodScore}</strong>
            </span>
            <span>＝</span>
            <span className={`text-xl sm:text-2xl font-extrabold ${riskLevel.scoreCls}`}>
              {riskScore} 分
            </span>
          </div>

          <span
            className={`text-xs sm:text-sm font-bold px-3 py-1 rounded-full border ${riskLevel.badgeCls}`}
          >
            {riskLevel.label}
          </span>
        </div>

        {/* 4 步驟進度列（僅在分步模式顯示） */}
        {viewMode === 'wizard' && (
          <div className="px-6 py-3 bg-white border-b border-slate-200 grid grid-cols-4 gap-2 shrink-0">
            {RISK_STEPS.map((s) => {
              const active = currentStep === s.step;
              const done = currentStep > s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setCurrentStep(s.step)}
                  className={`py-2.5 px-3 rounded-xl border-2 flex items-center justify-center sm:justify-start gap-2 cursor-pointer transition-all ${
                    active
                      ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold'
                      : done
                      ? 'border-emerald-300 bg-emerald-50/50 text-emerald-900 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-amber-600 text-white'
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

        {/* 評鑑表單主體 */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
            {viewMode === 'wizard' ? (
              <>
                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}
                {currentStep === 4 && renderStep4()}
              </>
            ) : (
              <div className="space-y-8 divide-y divide-slate-200">
                <div>{renderStep1()}</div>
                <div className="pt-8">{renderStep2()}</div>
                <div className="pt-8">{renderStep3()}</div>
                <div className="pt-8">{renderStep4()}</div>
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

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((s) => s + 1)}
                    className="px-7 py-3 text-base font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    下一步（{currentStep}/4） <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-7 py-3 text-base font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-5 h-5" />
                    <span>{saving ? '儲存中...' : '完成並儲存評鑑'}</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>評鑑結果將同步更新至本年度風險評鑑彙整表</span>
                </div>
                <div className="flex items-center gap-3 ml-auto">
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
                    className="px-7 py-3 text-base font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-5 h-5" />
                    <span>{saving ? '儲存中...' : '儲存風險評鑑結果'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}