import {
  ALLOWED_DOMAIN,
  PURPOSE_OPTIONS,
  LEGAL_BASIS_OPTIONS,
  COLLECTION_METHODS,
  UTILIZATION_OPTIONS,
} from '../config/constants';
import { HIGH_RISK_THRESHOLD, getRiskLevel } from '../config/riskConstants';

/**
 * 長榮女中專屬「盤點資料＋風險評估細項」統一匯入範本表頭
 * 100% 對齊校內原本 Excel 的欄位名稱與順序，匯入時完整保留原文字不被系統改寫
 */
export const IMPORT_TEMPLATE_HEADERS = [
  '承辦人信箱',
  '承辦人姓名',
  '個資資產編號',
  '管理單位',
  '管理單位名稱',
  '作業流程',
  '個資資產名稱',
  '表單、檔案、系統名稱',
  '資料型態',
  '蒐集、處理、利用之目的',
  '資料類別',
  '是否有特種個資',
  '是否委外',
  '蒐集及處理依據(校內)',
  '蒐集及處理依據(校外)',
  '個資保管數量(每年)',
  '個資保管總數量(歷年累積)',
  '蒐集方式',
  '蒐集來源',
  '處理方式',
  '處理單位',
  '保存期限',
  '現有保存措施',
  '銷毀方式',
  '銷毀頻率',
  '利用期間',
  '利用的用途',
  '揭露對象',
  '揭露方式',
  '揭露範圍',
  // --- 風險評估細項（對齊「風險評估」分頁） ---
  '個資價值(個人資料內容)',
  '當事人損害影響',
  '財務影響',
  '營運影響',
  '作業管理規定',
  '盤點落實度',
  '保存',
  '銷毀落實度',
  '教育訓練',
  '個資事件',
  // --- 高風險（>=12分）再評估（選填） ---
  '改善對策(高風險填寫)',
  '再評估-個資價值',
  '再評估-衝擊',
  '再評估-可能性',
];

/**
 * 下載標準 CSV 匯入範本（直接內建您提供的註冊組 5 筆範例資料，方便對照貼上）
 */
export function downloadImportTemplateCsv(selectedYear = '115') {
  const sampleRows = [
    [
      '請填承辦人帳號@ckgsh.tn.edu.tw',
      '註冊組承辦人',
      'RS203-001',
      '教務處',
      '註冊組',
      '學籍資料管理',
      '學籍異動名冊',
      '學籍異動名冊',
      '紙本',
      '158 學生（員）(含畢、結業生)資料管理',
      'C001 辨識個人者、C011_個人描述',
      'N',
      '是',
      '學生學籍管理辦法',
      '高級中等學校學生學籍管理辦法',
      '未滿500筆',
      '2,000筆(含)~15,000筆以內',
      '直接蒐集',
      '學籍系統',
      '輸入、編輯、檢索、輸出、儲存',
      '欣河資訊有限公司',
      '永久保存',
      '紙本收存於上鎖櫃子',
      '無需銷毀',
      '無',
      '有(業務期間)',
      '學生休轉或更正資料',
      '無',
      '無',
      '無',
      '4', '4', '3', '1',
      '1', '1', '1', '1', '2', '1',
      '紙本移入上鎖櫃子專人保管並督導完成年度教育訓練',
      '4', '3', '1',
    ],
    [
      '請填承辦人帳號@ckgsh.tn.edu.tw',
      '註冊組承辦人',
      'RS203-002',
      '教務處',
      '註冊組',
      '學籍資料管理',
      '學生學籍表',
      '學生學籍表',
      '紙本/電子',
      '158 學生（員）(含畢、結業生)資料管理',
      'C001 辨識個人者、C011_個人描述',
      'N',
      '是',
      '學生學籍管理辦法',
      '高級中等學校學生學籍管理辦法',
      '未滿500筆',
      '2,000筆(含)~15,000筆以內',
      '直接蒐集',
      '當事人',
      '輸入、編輯、檢索、輸出、儲存',
      '行政單位',
      '永久保存',
      '紙本收存於上鎖櫃子',
      '無需銷毀',
      '無',
      '有(業務期間)',
      '學生基本資料',
      '無',
      '無',
      '無',
      '3', '3', '2', '1',
      '1', '1', '1', '1', '1', '1',
      '', '', '', '',
    ],
    [
      '請填承辦人帳號@ckgsh.tn.edu.tw',
      '註冊組承辦人',
      'RS203-003',
      '教務處',
      '註冊組',
      '成績資料管理',
      '成績資料',
      '成績冊',
      '紙本/電子',
      '158 學生（員）(含畢、結業生)資料管理',
      'C001 辨識個人者、C011_個人描述',
      'N',
      '是',
      '學生學籍管理辦法',
      '高級中等學校學生學籍管理辦法',
      '未滿500筆',
      '2,000筆(含)~15,000筆以內',
      '直接蒐集',
      '成績系統',
      '輸入、編輯、檢索、輸出、儲存',
      '欣河資訊有限公司',
      '永久保存',
      '紙本收存於上鎖櫃子',
      '無需銷毀',
      '無',
      '有(業務期間)',
      '學生成績資料',
      '無',
      '無',
      '無',
      '2', '2', '1', '1',
      '1', '1', '1', '1', '1', '1',
      '', '', '', '',
    ],
    [
      '請填承辦人帳號@ckgsh.tn.edu.tw',
      '註冊組承辦人',
      'RS203-004',
      '教務處',
      '註冊組',
      '升學資料管理',
      '升學資料',
      '升學確認表、繁星申請表',
      '紙本',
      '158 學生（員）(含畢、結業生)資料管理',
      'C001 辨識個人者、C011_個人描述',
      'N',
      '否',
      '學生學籍管理辦法',
      '高級中等學校學生學籍管理辦法',
      '未滿500筆',
      '500筆(含)~2,000筆以內',
      '直接蒐集',
      '當事人',
      '輸入、編輯、檢索、輸出、儲存',
      '行政單位',
      '5年',
      '歸檔存放資料櫃',
      '碎紙機銷毀',
      '5年一次',
      '有(業務期間)',
      '學生升學資料',
      '無',
      '無',
      '無',
      '2', '2', '1', '1',
      '1', '1', '1', '1', '1', '1',
      '', '', '', '',
    ],
    [
      '請填承辦人帳號@ckgsh.tn.edu.tw',
      '註冊組承辦人',
      'RS203-005',
      '教務處',
      '註冊組',
      '獎學金資料管理',
      '獎學金資料',
      '校內獎學金申請、校外獎學金申請',
      '紙本',
      '158 學生（員）(含畢、結業生)資料管理',
      'C001 辨識個人者、C011_個人描述',
      'N',
      '否',
      '獎學金辦法',
      '臺灣獎學金作業要點',
      '未滿500筆',
      '未滿500筆',
      '直接蒐集',
      '當事人',
      '輸入、編輯、檢索、輸出、儲存',
      '行政單位',
      '10年',
      '歸檔存放資料櫃',
      '碎紙機銷毀',
      '10年一次',
      '有(業務期間)',
      '學生獎學金資料',
      '無',
      '無',
      '無',
      '2', '2', '1', '1',
      '1', '1', '1', '1', '1', '1',
      '', '', '', '',
    ],
  ];

  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    IMPORT_TEMPLATE_HEADERS.map(esc).join(','),
    ...sampleRows.map((row) => row.map(esc).join(',')),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `長榮女中_${selectedYear}學年度_個資盤點與風險評鑑匯入範本.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * 自動偵測上傳檔案的編碼（支援 UTF-8、UTF-16 與台灣 Excel 常見的 Big5），避免中文亂碼
 */
export function decodeCsvBuffer(buffer) {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);

  // 偵測 UTF-16 LE / BE BOM
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes);
  }

  // 優先嘗試嚴格 UTF-8，若失敗則自動改用 Big5 (Excel 台灣版預設 CSV 編碼)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('big5').decode(bytes);
  }
}

/**
 * 解析 CSV/TSV 純文字為二維陣列（自動判斷逗號或 Excel 誤轉的 Tab 分隔符，支援引號與換行）
 */
export function parseCsvText(rawText) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/)[0] || '';
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = tabCount > commaCount ? '\t' : ',';

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  return rows;
}

const splitCategories = (val) =>
  String(val || '')
    .split(/[、;；,，]+/)
    .map((s) => s.trim())
    .filter(Boolean);

const splitFormats = (val) =>
  String(val || '')
    .split(/[、;；,，/／]+/)
    .map((s) => {
      const t = s.trim();
      if (t === '電子') return '電腦電子檔';
      return t;
    })
    .filter(Boolean);

const clampScore = (val) => {
  const n = parseInt(String(val || '').trim(), 10);
  return n >= 1 && n <= 4 ? n : null;
};

const isNoText = (val) => {
  const t = String(val || '').trim().toUpperCase();
  return !t || t === '無' || t === '否' || t === 'N' || t === 'NO';
};

/**
 * 將解析後的 CSV 轉換為系統資料格式（100% 保留原始文字與 9 項細部風險評分，不覆蓋已存在編號）
 */
export function mapCsvRowsToDocs(
  csvRows,
  {
    selectedYear,
    defaultStatus = 'pending',
    adminEmail,
    adminName,
    existingAssetCodes = new Set(),
    skipDuplicates = true,
  }
) {
  if (!csvRows || csvRows.length < 2) {
    return { docs: [], skippedCount: 0, warnings: ['CSV 檔案內容為空或缺少資料列。'] };
  }

  const headers = csvRows[0].map((h) => h.trim());
  const warnings = [];
  const docs = [];
  let skippedCount = 0;

  const pick = (rowObj, aliases) => {
    for (const key of aliases) {
      if (rowObj[key] !== undefined && String(rowObj[key]).trim() !== '') {
        return String(rowObj[key]).trim();
      }
    }
    return '';
  };

  csvRows.slice(1).forEach((cells, idx) => {
    const lineNum = idx + 2;
    const rowObj = {};
    headers.forEach((h, i) => {
      rowObj[h] = cells[i] ?? '';
    });

    const department = pick(rowObj, ['管理單位', '保管處室', '保管處室/單位', '處室']);
    const unitSection = pick(rowObj, ['管理單位名稱', '組別/承辦業務', '權責單位', '組別']) || '綜合業務';
    const fileName = pick(rowObj, ['個資資產名稱', '個資檔案名稱', '檔案名稱']);
    const assetCode =
      pick(rowObj, ['個資資產編號', '檔案編號', '個資檔案編號']) ||
      `IMP-${String(idx + 1).padStart(3, '0')}`;

    if (!department || !fileName) {
      warnings.push(`第 ${lineNum} 列缺少「管理單位（處室）」或「個資資產名稱」，已略過。`);
      return;
    }

    // 防呆保護：若系統中已有相同編號，直接略過絕不動到已建好的資料
    if (skipDuplicates && existingAssetCodes.has(assetCode)) {
      skippedCount += 1;
      warnings.push(`第 ${lineNum} 列「${assetCode} ${fileName}」系統中已存在，已自動略過以保留原資料。`);
      return;
    }

    // 承辦人信箱處理
    let ownerEmail = pick(rowObj, ['承辦人信箱', '填報人信箱', 'Email', 'email']).toLowerCase();
    if (!ownerEmail || ownerEmail.includes('請填承辦人')) {
      ownerEmail = adminEmail;
      warnings.push(`第 ${lineNum} 列（${assetCode} ${fileName}）未填承辦人信箱，暫由管理員帳號承接。`);
    } else if (!ownerEmail.includes('@')) {
      ownerEmail = `${ownerEmail}${ALLOWED_DOMAIN}`;
    }

    const ownerName =
      pick(rowObj, ['承辦人姓名', '填報人', '承辦人']) || ownerEmail.split('@')[0];

    // 完整保留「校內規定 ＋ 校外規定」法規依據
    const legalIn = pick(rowObj, ['蒐集及處理依據(校內)']);
    const legalOut = pick(rowObj, ['蒐集及處理依據(校外)']);
    const legalCombined = [
      legalIn ? `校內規定：${legalIn}` : '',
      legalOut ? `校外規定：${legalOut}` : '',
    ]
      .filter(Boolean)
      .join('；');
    const legalBasis =
      legalCombined ||
      pick(rowObj, ['蒐集依據(法規)', '蒐集及處理依據']) ||
      LEGAL_BASIS_OPTIONS[0];

    // 完整保留「蒐集方式 ＋ 蒐集來源」
    const collectMethod = pick(rowObj, ['蒐集方式', '蒐集或衍生方法']);
    const collectSource = pick(rowObj, ['蒐集來源']);
    const sourceMethod =
      [collectMethod, collectSource ? `來源：${collectSource}` : ''].filter(Boolean).join('（') +
        (collectMethod && collectSource ? '）' : '') || COLLECTION_METHODS[0];

    // 完整保留「利用的用途」與「揭露對象/方式/範圍」
    const usagePurpose = pick(rowObj, ['利用的用途', '資料利用與揭露']);
    const usagePeriod = pick(rowObj, ['利用期間']);
    const discloseTarget = pick(rowObj, ['揭露對象']);
    const discloseMethod = pick(rowObj, ['揭露方式']);
    const discloseScope = pick(rowObj, ['揭露範圍']);

    const hasExternalTransfer =
      !isNoText(discloseTarget) || !isNoText(pick(rowObj, ['校外傳送', '外部傳送']));
    const externalTransferDetail = hasExternalTransfer
      ? [
          pick(rowObj, ['校外傳送', '外部傳送']),
          !isNoText(discloseTarget) ? `對象：${discloseTarget}` : '',
          !isNoText(discloseMethod) ? `方式：${discloseMethod}` : '',
          !isNoText(discloseScope) ? `範圍：${discloseScope}` : '',
        ]
          .filter(Boolean)
          .join('／')
      : '';

    const internalRaw = pick(rowObj, ['校內傳送', '內部傳送']);
    const hasInternalTransfer = !isNoText(internalRaw);
    const internalTransferDetail = hasInternalTransfer
      ? internalRaw.replace(/^有[：:\s]*/, '').trim() || '有'
      : '';

    const utilizationMethods = usagePurpose
      ? [usagePeriod ? `${usagePurpose}（${usagePeriod}）` : usagePurpose]
      : [UTILIZATION_OPTIONS[0]];

    // 完整保留「銷毀方式 ＋ 銷毀頻率」
    const disposalRaw = pick(rowObj, ['銷毀方式', '銷毀']);
    const disposalFreq = pick(rowObj, ['銷毀頻率']);
    const disposalMethod =
      disposalRaw && !isNoText(disposalFreq)
        ? `${disposalRaw}（${disposalFreq}）`
        : disposalRaw || '碎紙機銷毀';

    // 獨立解析「作業流程」與「是否委外／委外廠商」，其餘補充資訊保留進備註
    const formSysName = pick(rowObj, ['表單、檔案、系統名稱']);
    const workflow = pick(rowObj, ['作業流程']);
    const isOutsourcedRaw = pick(rowObj, ['是否委外']);
    const isOutsourced = ['是', 'Y', 'YES', 'TRUE', '1'].includes(isOutsourcedRaw.toUpperCase());
    const handlerUnit = pick(rowObj, ['處理單位']);
    const outsourceVendor =
      isOutsourced && handlerUnit && handlerUnit !== '行政單位' ? handlerUnit : '';
    const yearlyCount = pick(rowObj, ['個資保管數量(每年)']);
    const extraNotes = [
      formSysName && formSysName !== fileName ? `表單/系統：${formSysName}` : '',
      handlerUnit && !isOutsourced ? `處理單位：${handlerUnit}` : '',
      yearlyCount ? `年增數量：${yearlyCount}` : '',
      pick(rowObj, ['備註']),
    ]
      .filter(Boolean)
      .join('｜');

    const dataCategories = splitCategories(pick(rowObj, ['資料類別', '個人資料類別']));
    const sensitiveRaw = pick(rowObj, ['是否有特種個資', '含特種個資', '含特種敏感個資']).toUpperCase();
    const hasSensitiveData =
      ['是', 'Y', 'YES', 'TRUE', '1'].includes(sensitiveRaw) ||
      dataCategories.some((c) => c.startsWith('C111'));

    const formats = splitFormats(pick(rowObj, ['資料型態', '保存媒體']));

    // 解析風險評鑑（優先讀取 9 項細分指標，若無細項則相容舊版總分欄位）
    const assetValue = clampScore(
      pick(rowObj, ['個資價值(個人資料內容)', '個人資料內容', '個資價值(1-4)', '個資價值'])
    );
    const impSubj = clampScore(pick(rowObj, ['當事人損害影響']));
    const impFin = clampScore(pick(rowObj, ['財務影響']));
    const impOps = clampScore(pick(rowObj, ['營運影響']));
    const impSummary = clampScore(pick(rowObj, ['衝擊評估', '衝擊值(1-4)', '衝擊值', '衝擊']));

    const likReg = clampScore(pick(rowObj, ['作業管理規定']));
    const likInv = clampScore(pick(rowObj, ['盤點落實度']));
    const likSto = clampScore(pick(rowObj, ['保存']));
    const likDis = clampScore(pick(rowObj, ['銷毀落實度']));
    const likTrn = clampScore(pick(rowObj, ['教育訓練']));
    const likAcc = clampScore(pick(rowObj, ['個資事件']));
    const likSummary = clampScore(pick(rowObj, ['可能性評估', '可能性(1-4)', '可能性']));

    const hasImpact = Boolean(impSubj || impFin || impOps || impSummary);
    const hasLikelihood = Boolean(
      likReg || likInv || likSto || likDis || likTrn || likAcc || likSummary
    );

    let riskAssessment = null;
    if (assetValue && hasImpact && hasLikelihood) {
      const impactDetails = {
        subjectDamage: impSubj || impSummary || assetValue,
        financialImpact: impFin || impSummary || 1,
        operationImpact: impOps || impSummary || 1,
      };
      const impactScore = Math.max(
        impactDetails.subjectDamage,
        impactDetails.financialImpact,
        impactDetails.operationImpact
      );

      const likelihoodDetails = {
        regulation: likReg || likSummary || 1,
        inventoryExecution: likInv || 1,
        storageControl: likSto || 1,
        disposalControl: likDis || 1,
        trainingRate: likTrn || 1,
        unauthorizedAccess: likAcc || 1,
      };
      const likelihoodScore = Math.max(...Object.values(likelihoodDetails));

      const riskScore = assetValue * impactScore * likelihoodScore;
      const needsReassess = riskScore >= HIGH_RISK_THRESHOLD;

      const rVal = clampScore(pick(rowObj, ['再評估-個資價值', '再評估-價值(1-4)']));
      const rImp = clampScore(pick(rowObj, ['再評估-衝擊', '再評估-衝擊(1-4)']));
      const rLik = clampScore(pick(rowObj, ['再評估-可能性', '再評估-可能性(1-4)']));
      const hasReassess = Boolean(needsReassess && rVal && rImp && rLik);

      riskAssessment = {
        assetValue,
        impactDetails,
        impactScore,
        likelihoodDetails,
        likelihoodScore,
        riskScore,
        riskLevel: getRiskLevel(riskScore).level,
        needsReassess,
        mitigationPlan: needsReassess
          ? pick(rowObj, ['改善對策(高風險填寫)', '風險處理/改善對策', '改善對策'])
          : '',
        reassessAssetValue: hasReassess ? rVal : null,
        reassessImpact: hasReassess ? rImp : null,
        reassessLikelihood: hasReassess ? rLik : null,
        reassessScore: hasReassess ? rVal * rImp * rLik : null,
        assessedAt: new Date().toISOString(),
      };
    }

    docs.push({
      year: selectedYear,
      department,
      unitSection,
      assetCode,
      workflow,
      fileName,
      purpose:
        pick(rowObj, ['蒐集、處理、利用之目的', '蒐集之特定目的', '特定目的']) ||
        PURPOSE_OPTIONS[0],
      sourceType: pick(rowObj, ['資料來源屬性']).includes('衍生') ? 'derived' : 'original',
      sourceMethod,
      legalBasis,
      dataCategories: dataCategories.length ? dataCategories : ['C001 辨識個人者'],
      hasSensitiveData,
      hasInternalTransfer,
      internalTransferDetail,
      hasExternalTransfer,
      externalTransferDetail,
      isOutsourced,
      outsourceVendor,
      utilizationMethods,
      dataCount: pick(rowObj, ['個資保管總數量(歷年累積)', '約略筆數']) || '未滿500筆',
      storageFormat: formats.length ? formats : ['紙本'],
      storageLocation: pick(rowObj, ['現有保存措施', '存放地點與防護措施']) || '單位上鎖鐵櫃',
      retentionPeriod: pick(rowObj, ['保存期限']) || '依檔案保存年限規定',
      disposalMethod,
      reviewStatus: defaultStatus,
      notes: extraNotes,
      createdBy: ownerEmail,
      createdByName: ownerName,
      updatedBy: adminEmail,
      importedBy: adminName || adminEmail,
      ...(riskAssessment ? { riskAssessment } : {}),
    });
  });

  return { docs, skippedCount, warnings };
}