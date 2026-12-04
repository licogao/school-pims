import { HIGH_RISK_THRESHOLD, getRiskLevel } from '../config/riskConstants';

/**
 * 匯出「個人資料檔案風險評鑑彙整表（含再評估）」Excel 相容 CSV
 * 欄位順序完全對齊長榮女中原有風險評鑑彙整表格式
 */
export function exportRiskAssessmentToCsv(items, selectedYear, scopeLabel) {
  const headers = [
    '學年度',
    '個資檔案編號',
    '保管處室',
    '組別/權責單位',
    '作業流程',
    '個資檔案名稱',
    '填報人',
    '含特種個資',
    '是否委外',
    '委外廠商',
    '評鑑狀態',
    '個資價值',
    '衝擊值(取最大)',
    '當事人損害',
    '組織財務影響',
    '組織營運影響',
    '可能性(取最大)',
    '初始風險值',
    '初始風險等級',
    '需執行再評估',
    '風險處理/改善對策',
    '再評估-個資價值',
    '再評估-衝擊',
    '再評估-可能性',
    '再評估-殘餘風險值',
    '殘餘風險等級',
    '評鑑更新時間',
  ];

  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const lines = [
    headers.map(csvEsc).join(','),
    ...items.map((item) => {
      const r = item.riskAssessment;
      const isAssessed = Boolean(r && r.riskScore);
      const needsReassess = isAssessed && r.riskScore >= HIGH_RISK_THRESHOLD;
      const hasReassess = Boolean(needsReassess && r.reassessScore);

      return [
        item.year || selectedYear,
        item.assetCode || '',
        item.department || '',
        item.unitSection || '',
        item.workflow || '',
        item.fileName || '',
        item.createdByName || item.createdBy || '',
        item.hasSensitiveData ? 'Y' : 'N',
        item.isOutsourced ? '是' : '否',
        item.isOutsourced ? item.outsourceVendor || '' : '',
        isAssessed ? '已完成評鑑' : '尚未評鑑',
        isAssessed ? r.assetValue : '',
        isAssessed ? r.impactScore : '',
        isAssessed ? r.impactDetails?.subjectDamage ?? '' : '',
        isAssessed ? r.impactDetails?.financialImpact ?? '' : '',
        isAssessed ? r.impactDetails?.operationImpact ?? '' : '',
        isAssessed ? r.likelihoodScore : '',
        isAssessed ? r.riskScore : '',
        isAssessed ? getRiskLevel(r.riskScore).shortLabel : '',
        isAssessed ? (needsReassess ? '是' : '否') : '',
        needsReassess ? r.mitigationPlan || '' : '',
        hasReassess ? r.reassessAssetValue : '',
        hasReassess ? r.reassessImpact : '',
        hasReassess ? r.reassessLikelihood : '',
        hasReassess ? r.reassessScore : '',
        hasReassess ? getRiskLevel(r.reassessScore).shortLabel : '',
        isAssessed && r.assessedAt ? r.assessedAt.slice(0, 10) : '',
      ]
        .map(csvEsc)
        .join(',');
    }),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `長榮女中_${selectedYear}學年度_個人資料檔案風險評鑑彙整表_${scopeLabel}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}