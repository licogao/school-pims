export function exportInventoryToCsv(rows, selectedYear, deptLabel) {
  const headers = [
    '學年度', '檢核狀態', '檔案編號', '保管處室', '組別/承辦業務',
    '個資檔案名稱', '特定目的', '個人資料類別', '含特種敏感個資',
    '約略筆數', '保存媒體', '存放地點與防護措施', '保存期限', '銷毀方式', '備註',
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
        r.fileName,
        r.purpose,
        (r.dataCategories || []).join('；'),
        r.hasSensitiveData ? '是（第6條特種個資）' : '否',
        r.dataCount || '',
        Array.isArray(r.storageFormat) ? r.storageFormat.join('、') : r.storageFormat || '',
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
