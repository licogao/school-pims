/**
 * 匯出「個資盤點清冊」Excel 相容 CSV（含 UTF-8 BOM 防亂碼）
 * 已同步納入作業流程、是否委外與委外廠商欄位
 */
export function exportInventoryToCsv(rows, selectedYear, deptLabel) {
  const headers = [
    '學年度',
    '檢核狀態',
    '檔案編號',
    '保管處室/單位',
    '組別/承辦業務',
    '填報人',
    '作業流程',
    '個資檔案名稱',
    '資料來源屬性',
    '蒐集或衍生方法',
    '蒐集依據(法規)',
    '特定目的',
    '個人資料類別',
    '含特種敏感個資',
    '是否委外',
    '委外廠商',
    '內部傳送',
    '外部傳送',
    '資料利用與揭露',
    '約略筆數',
    '保存媒體',
    '存放地點與防護措施',
    '保存期限',
    '銷毀方式',
    '備註',
  ];

  const statusMap = {
    confirmed: '已確認完成',
    pending: '待本年度確認',
    deprecated: '已廢止停用',
  };

  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const lines = [
    headers.map(csvEsc).join(','),
    ...rows.map((r) =>
      [
        r.year,
        statusMap[r.reviewStatus] || r.reviewStatus,
        r.assetCode,
        r.department,
        r.unitSection,
        r.createdByName || r.createdBy || '',
        r.workflow || '',
        r.fileName,
        r.sourceType === 'derived' ? '衍生資料' : '原始資料',
        r.sourceMethod || '',
        r.legalBasis || '',
        r.purpose,
        (r.dataCategories || []).join('；'),
        r.hasSensitiveData ? '是（第6條特種個資）' : '否',
        r.isOutsourced ? '是' : '否',
        r.isOutsourced ? r.outsourceVendor || '' : '',
        r.hasInternalTransfer ? `有：${r.internalTransferDetail || ''}` : '無',
        r.hasExternalTransfer ? `有：${r.externalTransferDetail || ''}` : '無',
        Array.isArray(r.utilizationMethods) && r.utilizationMethods.length > 0
          ? r.utilizationMethods.join('；')
          : '僅供校內原目的業務使用（不對外揭露）',
        r.dataCount || '',
        Array.isArray(r.storageFormat)
          ? r.storageFormat.join('、')
          : r.storageFormat || '',
        r.storageLocation,
        r.retentionPeriod,
        r.disposalMethod,
        r.notes || '',
      ]
        .map(csvEsc)
        .join(',')
    ),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `長榮女中_${selectedYear}學年度_個資盤點清冊_${deptLabel}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}