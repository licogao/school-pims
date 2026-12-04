/**
 * 長榮女中個資風險評鑑標準設定檔（對齊校內 BS 10012 / 教育部規範）
 * 公式：風險值 = 個資價值(1~4) × 衝擊(3面向取最大值) × 可能性(6面向取最大值)
 * 門檻：風險值 >= 12 分為高風險（需擬定改善對策並執行「風險再評估」）
 */

export const HIGH_RISK_THRESHOLD = 12;
export const MEDIUM_RISK_THRESHOLD = 6;

// 1. 個資檔案價值（1~4分）
export const ASSET_VALUE_OPTIONS = [
  {
    score: 4,
    label: '極高 (4)',
    shortDesc: '含特種個人資料',
    detail: '含可直接或間接識別個人之資料與「特種個人資料」（如病歷、醫療、健康檢查、特教身障證明、犯罪前科等）。',
  },
  {
    score: 3,
    label: '高 (3)',
    shortDesc: '含財務資訊或 C003 身分證／證照號',
    detail: '含財務資訊（如薪資、局帳號）或 C003 政府資料中之辨識者（如身分證字號、護照、居留證、殘障手冊號碼），但不含特種個資。',
  },
  {
    score: 2,
    label: '中 (2)',
    shortDesc: '含 C001 辨識個人者、學號或員工編號',
    detail: '含 C001 辨識個人者（姓名、電話、地址、Email、相片等）或含員工編號、學號者。',
  },
  {
    score: 1,
    label: '低 (1)',
    shortDesc: '不含前三項所列之個資',
    detail: '不含前三項所列之各項個人資料者。',
  },
];

// 2. 衝擊程度評估（3 個面向，最終取最大值）
export const IMPACT_DIMENSIONS = [
  {
    key: 'subjectDamage',
    title: '對當事人損害影響',
    hint: '系統已依「個資價值」自動對應建議分數',
    options: [
      { score: 4, label: '極高 (4)', desc: '外洩將造成身心危害、社會地位損害或財物損失，權益非常嚴重受損（對應特種個資）。' },
      { score: 3, label: '高 (3)', desc: '外洩可能導致隱私遭冒犯，個人權益嚴重受損（對應財務資訊、C003 證號）。' },
      { score: 2, label: '中 (2)', desc: '外洩僅導致個人權益輕微受損（對應 C001、學號、員工編號）。' },
      { score: 1, label: '低 (1)', desc: '外洩不致影響個人權益。' },
    ],
  },
  {
    key: 'financialImpact',
    title: '對組織財務影響（依資料筆數）',
    hint: '依該個資檔案歷年累積保管總筆數判定',
    options: [
      { score: 4, label: '極高 (4)', desc: '所含個資檔案 15,000 筆以上（全校性歷史資料）。' },
      { score: 3, label: '高 (3)', desc: '2,000 筆以上未滿 15,000 筆（全校性資料）。' },
      { score: 2, label: '中 (2)', desc: '500 筆以上未滿 2,000 筆（約為處室／年級規模資料）。' },
      { score: 1, label: '低 (1)', desc: '未滿 500 筆（約為班級／組別小規模資料）。' },
    ],
  },
  {
    key: 'operationImpact',
    title: '對組織營運影響',
    hint: '若遭禁止蒐集處理或命令刪除銷毀時對校務之衝擊',
    options: [
      { score: 4, label: '極高 (4)', desc: '影響學校聲譽與「關鍵業務運作」（如全校學籍、薪資、升學）。' },
      { score: 3, label: '高 (3)', desc: '影響學校聲譽與「單一部門業務運作」。' },
      { score: 2, label: '中 (2)', desc: '影響學校聲譽與「該業務流程運作」。' },
      { score: 1, label: '低 (1)', desc: '影響學校聲譽，但「不影響業務流程運作」。' },
    ],
  },
];

// 3. 發生可能性評估（6 個面向，最終取最大值；預設皆為 1 分方便快速檢核）
export const LIKELIHOOD_DIMENSIONS = [
  {
    key: 'regulation',
    title: '1. 作業管理規定',
    options: [
      { score: 1, label: '低 (1)', desc: '已建立作業管理規定及相關文件，且已落實安全控管。' },
      { score: 2, label: '中 (2)', desc: '未建立作業管理規定及相關文件，但已有實施部分安全控管。' },
      { score: 3, label: '高 (3)', desc: '已建立作業管理規定及相關文件，但部分未落實安全控管。' },
      { score: 4, label: '極高 (4)', desc: '未建立作業管理規定及相關文件，亦無任何安全控管。' },
    ],
  },
  {
    key: 'inventoryExecution',
    title: '2. 個資盤點的落實度',
    options: [
      { score: 1, label: '低 (1)', desc: '前一年度個資檔案未納入盤點計有 2 項(含)以下。' },
      { score: 2, label: '中 (2)', desc: '前一年度未納入盤點 3-5 項，或已盤點但欄位不完整達 5 項(含)以上。' },
      { score: 3, label: '高 (3)', desc: '前一年度未納入盤點 6-8 項，或未執行個資盤點作業。' },
      { score: 4, label: '極高 (4)', desc: '前一年度稽核發現個資檔案未納入盤點達 9 項(含)以上。' },
    ],
  },
  {
    key: 'storageControl',
    title: '3. 保存安全控管',
    options: [
      { score: 1, label: '低 (1)', desc: '前一年度稽核發現未依程序保存計有 2 項(含)以下。' },
      { score: 2, label: '中 (2)', desc: '未依程序保存 3-5 項，或單位已有上鎖區域但個資未置於該處。' },
      { score: 3, label: '高 (3)', desc: '未依程序保存 6-8 項，或單位未有可上鎖檔案存放區域。' },
      { score: 4, label: '極高 (4)', desc: '前一年度稽核發現未依程序保存達 9 項(含)以上。' },
    ],
  },
  {
    key: 'disposalControl',
    title: '4. 銷毀程序落實',
    options: [
      { score: 1, label: '低 (1)', desc: '前一年度稽核發現未依程序銷毀計有 2 項(含)以下。' },
      { score: 2, label: '中 (2)', desc: '未依程序銷毀 3-5 項，或已執行銷毀作業但未留存相關紀錄。' },
      { score: 3, label: '高 (3)', desc: '未依程序銷毀 6-8 項，或未執行個資銷毀作業。' },
      { score: 4, label: '極高 (4)', desc: '前一年度稽核發現未依程序銷毀達 9 項(含)以上。' },
    ],
  },
  {
    key: 'trainingRate',
    title: '5. 資安與個資教育訓練（達 3 小時）',
    options: [
      { score: 1, label: '低 (1)', desc: '單位內人員前一年度接受教育訓練達成率 91% 以上。' },
      { score: 2, label: '中 (2)', desc: '單位內人員前一年度接受教育訓練達成率 71%～90%。' },
      { score: 3, label: '高 (3)', desc: '單位內人員前一年度接受教育訓練達成率 51%～70%。' },
      { score: 4, label: '極高 (4)', desc: '單位內人員前一年度接受教育訓練達成率低於 50%。' },
    ],
  },
  {
    key: 'unauthorizedAccess',
    title: '6. 個資檔案不當存取事件',
    options: [
      { score: 1, label: '低 (1)', desc: '單位過去三年內不曾發生個資檔案不當存取事件。' },
      { score: 2, label: '中 (2)', desc: '單位過去三年內曾發生一次(含)以上不當存取事件。' },
      { score: 3, label: '高 (3)', desc: '單位過去二年內曾發生一次(含)以上不當存取事件。' },
      { score: 4, label: '極高 (4)', desc: '單位過去一年內曾發生一次(含)以上不當存取事件。' },
    ],
  },
];

// 風險處理／改善對策懶人快選膠囊（高風險 >= 12 分時供快速點選）
export const QUICK_MITIGATION_PLANS = [
  '紙本個資全面移入上鎖鐵櫃，落實鑰匙專人保管與借閱登記',
  '電子檔設定開啟密碼並定期更換，避免存放於公用電腦桌面',
  '定期檢視校務／雲端系統帳號權限，離職或異動立即停權',
  '與委外廠商簽訂保密協議（NDA）並定期檢核資安防護',
  '到期個資確實以碎紙機銷毀或永久刪除，並留存銷毀紀錄',
  '督導單位人員完成年度 3 小時以上資安與個資保護教育訓練',
];

/**
 * 依據盤點項目的資料類別，自動推算建議的「個資檔案價值 (1~4)」
 */
export function suggestAssetValue(item) {
  if (!item) return 2;
  const cats = Array.isArray(item.dataCategories) ? item.dataCategories : [];
  const hasC111 = cats.some((c) => c.startsWith('C111'));
  if (item.hasSensitiveData || hasC111) return 4;

  const hasHigh = cats.some(
    (c) => c.startsWith('C002') || c.startsWith('C003') || c.startsWith('C068')
  );
  if (hasHigh) return 3;

  const hasMid = cats.some(
    (c) => c.startsWith('C001') || c.startsWith('C051') || c.startsWith('C061')
  );
  if (hasMid) return 2;

  return 1;
}

/**
 * 依據盤點項目的約略筆數，自動推算建議的「財務影響 (1~4)」
 * 100% 對齊校內標準：未滿500(1分)、500~2000(2分)、2000~15000(3分)、15000以上(4分)
 */
export function suggestFinancialImpact(item) {
  const cnt = String(item?.dataCount || '');
  if (cnt.includes('15,000筆以上') || cnt.includes('15,000以上')) return 4;
  if (cnt.includes('2,000') || cnt.includes('5,001')) return 3;
  if (cnt.includes('500筆(含)') || cnt.includes('500~') || cnt.includes('1,001')) return 2;
  return 1;
}

/**
 * 判定風險等級與顯示樣式
 */
export function getRiskLevel(score) {
  const num = Number(score) || 0;
  if (num >= HIGH_RISK_THRESHOLD) {
    return {
      level: 'high',
      label: '高風險（需再評估）',
      shortLabel: '高風險',
      badgeCls: 'bg-rose-100 text-rose-800 border-rose-300',
      scoreCls: 'text-rose-700',
    };
  }
  if (num >= MEDIUM_RISK_THRESHOLD) {
    return {
      level: 'medium',
      label: '中風險（持續監控）',
      shortLabel: '中風險',
      badgeCls: 'bg-amber-100 text-amber-800 border-amber-300',
      scoreCls: 'text-amber-700',
    };
  }
  return {
    level: 'low',
    label: '低風險（可接受）',
    shortLabel: '低風險',
    badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    scoreCls: 'text-emerald-700',
  };
}