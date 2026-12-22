import { HIGH_RISK_THRESHOLD } from '../config/riskConstants';

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

/**
 * 取得今日民國年資訊
 */
export function getTodayRocInfo() {
  const now = new Date();
  const rocYear = now.getFullYear() - 1911;
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return {
    rocYear,
    recordNo: `${rocYear}${month}${day}-001`,
    rocDateText: `中華民國 ${rocYear} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日`,
  };
}

/**
 * 建立每頁固定顯示的報表大標題區塊
 */
function buildDocHeaderHtml({ reportTitle, unitTitle, recordNo, reportDate, summaryHtml }) {
  return `
    <div class="doc-header">
      <div class="school-name">臺南市私立長榮女子高級中學</div>
      <div class="doc-title">${escapeHtml(reportTitle)}</div>
      <div class="meta-row">
        <div>
          <strong>權責單位：</strong>${escapeHtml(unitTitle)}
          ${recordNo ? `&nbsp;&nbsp;&nbsp;&nbsp;<strong>紀錄編號：</strong><span class="mono">${escapeHtml(recordNo)}</span>` : ''}
        </div>
        <div>
          <strong>製表日期：</strong>${escapeHtml(reportDate)}
          &nbsp;&nbsp;&nbsp;&nbsp;<strong>頁次：</strong><span class="page-indicator">第 1 頁／共 1 頁</span>
        </div>
      </div>
    </div>
    ${summaryHtml}
  `;
}

/**
 * 建立「個資盤點清冊」表格規格
 */
function buildInventorySpec(rows) {
  const total = rows.length;
  const confirmed = rows.filter((r) => r.reviewStatus === 'confirmed').length;
  const sensitive = rows.filter((r) => r.hasSensitiveData).length;
  const outsourced = rows.filter((r) => r.isOutsourced).length;

  const summaryHtml = `
    <div class="summary-bar">
      <span>盤點總項目：<strong>${total}</strong> 筆</span>
      <span>已完成確認：<strong>${confirmed}</strong> 筆</span>
      <span>含特種敏感個資：<strong>${sensitive}</strong> 筆</span>
      <span>委外處理項目：<strong>${outsourced}</strong> 筆</span>
    </div>
  `;

  const colgroupHtml = `
    <colgroup>
      <col style="width: 32px;" />
      <col style="width: 72px;" />
      <col style="width: 78px;" />
      <col style="width: 16%;" />
      <col style="width: 16%;" />
      <col style="width: 14%;" />
      <col style="width: 16%;" />
      <col style="width: 11%;" />
      <col style="width: 12%;" />
    </colgroup>
  `;

  const theadHtml = `
    <thead>
      <tr>
        <th>項次</th>
        <th>檔案編號</th>
        <th>保管單位</th>
        <th>作業流程與檔案名稱</th>
        <th>特定目的與法規依據</th>
        <th>個人資料類別</th>
        <th>保存媒體、筆數與地點</th>
        <th>保存與銷毀</th>
        <th>委外、傳送與備註</th>
      </tr>
    </thead>
  `;

  const bodyRowsHtml = rows.length
    ? rows
        .map((r, idx) => {
          const formats = Array.isArray(r.storageFormat)
            ? r.storageFormat.join('、')
            : r.storageFormat || '-';
          const categories = (r.dataCategories || []).join('、');
          const transferParts = [];
          if (r.hasInternalTransfer) {
            transferParts.push(`校內：${r.internalTransferDetail || '有'}`);
          }
          if (r.hasExternalTransfer) {
            transferParts.push(`校外：${r.externalTransferDetail || '有'}`);
          }
          const transferText = transferParts.length
            ? transferParts.join('<br/>')
            : '僅校內原業務';
          const outsourceText = r.isOutsourced
            ? `<span class="tag-box tag-dark">是</span> ${escapeHtml(r.outsourceVendor || '')}`
            : '否';

          return `
            <tr>
              <td class="center">${idx + 1}</td>
              <td class="mono center">${escapeHtml(r.assetCode || '')}</td>
              <td>
                <div class="bold">${escapeHtml(r.department || '')}</div>
                <div class="sub">${escapeHtml(r.unitSection || '')}</div>
              </td>
              <td>
                ${r.workflow ? `<div class="sub">[${escapeHtml(r.workflow)}]</div>` : ''}
                <div class="bold">
                  ${escapeHtml(r.fileName || '')}
                  ${r.hasSensitiveData ? '<span class="tag-box tag-dark">★特種</span>' : ''}
                </div>
                <div class="sub">來源：${r.sourceType === 'derived' ? '衍生' : '原始'}（${escapeHtml(r.sourceMethod || '-')}）</div>
              </td>
              <td>
                <div>${escapeHtml(r.purpose || '')}</div>
                ${r.legalBasis ? `<div class="sub">依據：${escapeHtml(r.legalBasis)}</div>` : ''}
              </td>
              <td>${escapeHtml(categories)}</td>
              <td>
                <div><strong>媒體：</strong>${escapeHtml(formats)}</div>
                <div><strong>筆數：</strong>${escapeHtml(r.dataCount || '-')}</div>
                <div><strong>地點：</strong>${escapeHtml(r.storageLocation || '-')}</div>
              </td>
              <td>
                <div><strong>年限：</strong>${escapeHtml(r.retentionPeriod || '-')}</div>
                <div><strong>銷毀：</strong>${escapeHtml(r.disposalMethod || '-')}</div>
              </td>
              <td>
                <div><strong>委外：</strong>${outsourceText}</div>
                <div class="sub"><strong>傳送：</strong>${transferText}</div>
                ${r.notes ? `<div class="sub"><strong>備註：</strong>${escapeHtml(r.notes)}</div>` : ''}
              </td>
            </tr>
          `;
        })
        .join('')
    : '<tr><td colspan="9" class="center">目前無盤點資料</td></tr>';

  return { summaryHtml, colgroupHtml, theadHtml, bodyRowsHtml };
}

/**
 * 建立個人資料檔案風險評鑑彙整
 */
function buildRiskSpec(rows) {
  const total = rows.length;
  const assessed = rows.filter((r) => r.riskAssessment?.riskScore).length;
  const high = rows.filter((r) => (r.riskAssessment?.riskScore || 0) >= HIGH_RISK_THRESHOLD).length;
  const medium = rows.filter((r) => {
    const s = r.riskAssessment?.riskScore || 0;
    return s >= 6 && s < HIGH_RISK_THRESHOLD;
  }).length;
  const low = rows.filter((r) => {
    const s = r.riskAssessment?.riskScore || 0;
    return s > 0 && s < 6;
  }).length;

  const summaryHtml = `
    <div class="summary-bar">
      <span>應評鑑項目：<strong>${total}</strong> 筆</span>
      <span>已完成評鑑：<strong>${assessed}</strong> 筆</span>
      <span>高風險 (≥${HIGH_RISK_THRESHOLD}分)：<strong>${high}</strong> 筆</span>
      <span>中風險 (6~11分)：<strong>${medium}</strong> 筆</span>
      <span>低風險 (1~5分)：<strong>${low}</strong> 筆</span>
      <span class="sub">公式：風險值 ＝ 個資價值 × 衝擊 × 可能性</span>
    </div>
  `;

  const colgroupHtml = `
    <colgroup>
      <col style="width: 32px;" />
      <col style="width: 76px;" />
      <col style="width: 82px;" />
      <col style="width: 19%;" />
      <col style="width: 44px;" />
      <col style="width: 44px;" />
      <col style="width: 50px;" />
      <col style="width: 52px;" />
      <col />
      <col style="width: 44px;" />
      <col style="width: 44px;" />
      <col style="width: 50px;" />
      <col style="width: 56px;" />
    </colgroup>
  `;

  const theadHtml = `
    <thead>
      <tr>
        <th rowspan="2">項次</th>
        <th rowspan="2">個資檔案編號</th>
        <th rowspan="2">權責單位</th>
        <th rowspan="2">作業流程與個資檔案名稱</th>
        <th colspan="4">風險評估（初始評鑑）</th>
        <th colspan="5">風險再評估（高風險 ≥ ${HIGH_RISK_THRESHOLD} 分填寫）</th>
      </tr>
      <tr>
        <th>價值</th>
        <th>衝擊</th>
        <th>可能性</th>
        <th>風險值</th>
        <th>風險處理／改善對策</th>
        <th>價值</th>
        <th>衝擊</th>
        <th>可能性</th>
        <th>殘餘值</th>
      </tr>
    </thead>
  `;

  const bodyRowsHtml = rows.length
    ? rows
        .map((item, idx) => {
          const r = item.riskAssessment;
          const isAssessed = Boolean(r && r.riskScore);
          const isHigh = isAssessed && r.riskScore >= HIGH_RISK_THRESHOLD;
          const hasReassess = Boolean(isHigh && r.reassessScore);

          return `
            <tr>
              <td class="center">${idx + 1}</td>
              <td class="mono center">${escapeHtml(item.assetCode || '')}</td>
              <td>
                <div class="bold">${escapeHtml(item.department || '')}</div>
                <div class="sub">${escapeHtml(item.unitSection || '')}</div>
              </td>
              <td>
                ${item.workflow ? `<div class="sub">[${escapeHtml(item.workflow)}]</div>` : ''}
                <div class="bold">
                  ${escapeHtml(item.fileName || '')}
                  ${item.hasSensitiveData ? '<span class="tag-box tag-dark">★特種</span>' : ''}
                </div>
              </td>
              <td class="center">${isAssessed ? r.assetValue : '-'}</td>
              <td class="center">${isAssessed ? r.impactScore : '-'}</td>
              <td class="center">${isAssessed ? r.likelihoodScore : '-'}</td>
              <td class="center ${isHigh ? 'high-risk-cell' : 'bold'}">
                ${isAssessed ? r.riskScore : '未評'}
              </td>
              <td>
                ${
                  !isAssessed
                    ? '<span class="sub">尚未評鑑</span>'
                    : isHigh
                    ? escapeHtml(r.mitigationPlan || '（尚未填寫改善對策）')
                    : '<span class="sub">可接受／免再評估</span>'
                }
              </td>
              <td class="center">${hasReassess ? r.reassessAssetValue : ''}</td>
              <td class="center">${hasReassess ? r.reassessImpact : ''}</td>
              <td class="center">${hasReassess ? r.reassessLikelihood : ''}</td>
              <td class="center bold">${hasReassess ? r.reassessScore : ''}</td>
            </tr>
          `;
        })
        .join('')
    : '<tr><td colspan="13" class="center">目前無風險評鑑資料</td></tr>';

  return { summaryHtml, colgroupHtml, theadHtml, bodyRowsHtml };
}

/**
 * 開啟 A4 橫式正式報表列印預覽視窗並自動分頁
 */
export function openFormalPrintReport({
  reportType = 'inventory',
  rows = [],
  selectedYear = '115',
  unitTitle = '全校彙整',
  recordNo = '',
  reportDate = '',
  signers = ['承辦人', '單位主管（處室主任）'],
  showSignDate = true,
  onPopupBlocked,
}) {
  const reportTitle =
    reportType === 'risk'
      ? `${selectedYear} 學年度 個人資料檔案風險評鑑彙整表（含再評估）`
      : `${selectedYear} 學年度 個人資料檔案盤點清冊`;

  const spec = reportType === 'risk' ? buildRiskSpec(rows) : buildInventorySpec(rows);
  const docHeaderHtml = buildDocHeaderHtml({
    reportTitle,
    unitTitle,
    recordNo,
    reportDate,
    summaryHtml: spec.summaryHtml,
  });

  const fontStack = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';

  const validSigners = signers.map((s) => s.trim()).filter(Boolean);
  const signCells = (validSigners.length ? validSigners : ['承辦人', '單位主管'])
    .map(
      (role) => `
      <td class="sign-cell">
        <div class="sign-title">${escapeHtml(role)}</div>
        <div class="sign-space"></div>
        ${showSignDate ? '<div class="sign-date">日期：　　年　　月　　日</div>' : ''}
      </td>
    `
    )
    .join('');

  const signWrapperHtml = `
    <div class="sign-wrapper">
      <div class="sign-note">※ 本清冊僅記錄個資檔案之管理中繼資料，嚴禁登載真實個人資料；經單位確認核章後存查備稽。</div>
      <table class="sign-table">
        <tr>${signCells}</tr>
      </table>
    </div>
  `;

  const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <title>長榮女中_${escapeHtml(reportTitle)}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 10mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: ${fontStack};
      color: #111827;
      background: #cbd5e1;
      font-size: 10pt;
      line-height: 1.4;
    }
    .toolbar {
      max-width: 297mm;
      margin: 0 auto 14px auto;
      background: #0f172a;
      color: #fff;
      padding: 10px 16px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "Microsoft JhengHei", sans-serif;
      font-size: 13px;
    }
    .toolbar-actions { display: flex; gap: 8px; }
    .btn {
      border: none;
      border-radius: 6px;
      padding: 7px 14px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .btn-print { background: #0d9488; color: #fff; }
    .btn-print:hover { background: #0f766e; }
    .btn-close { background: #334155; color: #fff; }
    .btn-close:hover { background: #475569; }

    /* 離屏實際尺寸量測沙盒（寬度與 A4 橫式可列印寬度 277mm 完全一致） */
    #measure-sandbox {
      position: absolute;
      left: -9999px;
      top: 0;
      width: 277mm;
      visibility: hidden;
      pointer-events: none;
    }

    /* 每一張獨立 A4 橫式紙張容器 */
    .print-page {
      width: 297mm;
      min-height: 210mm;
      margin: 0 auto 16px auto;
      background: #fff;
      padding: 10mm;
      box-shadow: 0 4px 20px rgba(0,0,0,0.14);
    }

    .doc-header {
      text-align: center;
      margin-bottom: 6px;
    }
    .school-name {
      font-size: 13pt;
      font-weight: 700;
      letter-spacing: 2px;
    }
    .doc-title {
      font-size: 15.5pt;
      font-weight: 700;
      margin-top: 2px;
      letter-spacing: 1px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 9.5pt;
      margin-top: 5px;
      padding-bottom: 4px;
      border-bottom: 2px solid #111827;
    }
    .summary-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 9pt;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      padding: 4px 10px;
      margin-bottom: 8px;
    }
    table.report-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    thead {
      display: table-header-group;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    tbody { display: table-row-group; }
    tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    table.report-table th,
    table.report-table td {
      border: 1px solid #334155;
      padding: 4px 5px;
      vertical-align: top;
      word-wrap: break-word;
      overflow-wrap: break-word;
      font-size: 9pt;
    }
    table.report-table th {
      background: #f1f5f9;
      text-align: center;
      vertical-align: middle;
      font-weight: 700;
    }
    .center { text-align: center; vertical-align: middle; }
    .bold { font-weight: 700; }
    .mono { font-family: Consolas, monospace; font-size: 8.5pt; }
    .sub { font-size: 8.2pt; color: #475569; margin-top: 2px; }
    .tag-box {
      display: inline-block;
      border: 1px solid #111827;
      padding: 0 3px;
      font-size: 7.5pt;
      font-weight: 700;
      border-radius: 2px;
      margin-left: 2px;
    }
    .tag-dark {
      background: #e2e8f0;
    }
    .high-risk-cell {
      font-weight: 700;
      font-size: 10.5pt;
      background: #e2e8f0;
      border: 2px solid #111827;
    }

    /* 核章簽核區塊 */
    .sign-wrapper {
      margin-top: 14px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .sign-note {
      font-size: 8.5pt;
      color: #475569;
      margin-bottom: 5px;
    }
    .sign-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .sign-cell {
      border: 1px solid #111827;
      padding: 0;
      vertical-align: top;
    }
    .sign-title {
      background: #f1f5f9;
      border-bottom: 1px solid #111827;
      text-align: center;
      font-weight: 700;
      font-size: 10pt;
      padding: 5px 4px;
    }
    .sign-space {
      height: 72px;
    }
    .sign-date {
      text-align: center;
      font-size: 8.5pt;
      color: #475569;
      border-top: 1px dashed #cbd5e1;
      padding: 3px 4px;
    }

    @media print {
      body {
        background: #fff;
        padding: 0;
        margin: 0;
      }
      .toolbar,
      #measure-sandbox {
        display: none !important;
      }
      .print-page {
        width: 100%;
        min-height: 0;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
      .print-page + .print-page {
        break-before: page;
        page-break-before: always;
      }
      table.report-table th,
      .summary-bar,
      .sign-title,
      .high-risk-cell,
      .tag-dark {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div id="toolbar-info">🖨️ 報表列印預覽（紙張設定：<strong>A4 橫向</strong>，每頁皆自動保留完整標題與表頭）</div>
    <div class="toolbar-actions">
      <button class="btn btn-print" onclick="window.print()">列印 / 另存 PDF</button>
      <button class="btn btn-close" onclick="window.close()">關閉視窗</button>
    </div>
  </div>

  <!-- 實際 DOM 高度量測區（分頁完成後自動移除） -->
  <div id="measure-sandbox" aria-hidden="true">
    <div id="mm-ruler" style="height: 100mm; width: 10mm;"></div>
    <div id="measure-header">${docHeaderHtml}</div>
    <table id="measure-table" class="report-table">
      ${spec.colgroupHtml}
      ${spec.theadHtml}
      <tbody id="measure-tbody">${spec.bodyRowsHtml}</tbody>
    </table>
    <div id="measure-sign">${signWrapperHtml}</div>
  </div>

  <!-- 分頁後的正式 A4 頁面容器 -->
  <div id="pages-root"></div>

  <script>
    (function () {
      function paginateAndPrint() {
        var sandbox = document.getElementById('measure-sandbox');
        var ruler = document.getElementById('mm-ruler');
        var headerEl = document.getElementById('measure-header');
        var tableEl = document.getElementById('measure-table');
        var theadEl = tableEl.querySelector('thead');
        var colgroupEl = tableEl.querySelector('colgroup');
        var tbodyEl = document.getElementById('measure-tbody');
        var signEl = document.getElementById('measure-sign');
        var pagesRoot = document.getElementById('pages-root');

        var pxPerMm = (ruler.getBoundingClientRect().height || 377.95) / 100;
        // A4 橫式高 210mm 扣除上下邊界 20mm = 190mm；取 178mm 預留安全緩衝避免印表機溢頁
        var maxPagePx = 178 * pxPerMm;

        var headerTemplateHtml = headerEl.innerHTML;
        var colgroupHtml = colgroupEl ? colgroupEl.outerHTML : '';
        var theadHtml = theadEl ? theadEl.outerHTML : '';
        var signHtml = signEl.innerHTML;

        var headerPx = headerEl.getBoundingClientRect().height;
        var theadPx = theadEl ? theadEl.getBoundingClientRect().height : 0;
        var signPx = signEl.getBoundingClientRect().height + 16;
        var baseTopPx = headerPx + theadPx + 4;
        var maxRowsPx = Math.max(60 * pxPerMm, maxPagePx - baseTopPx);

        var trNodes = Array.prototype.slice.call(tbodyEl.children);
        var rowItems = trNodes.map(function (tr) {
          return {
            html: tr.outerHTML,
            height: tr.getBoundingClientRect().height,
          };
        });

        var pages = [];
        var currentRows = [];
        var currentUsed = 0;

        for (var i = 0; i < rowItems.length; i++) {
          var item = rowItems[i];
          if (currentRows.length > 0 && currentUsed + item.height > maxRowsPx) {
            pages.push({ rows: currentRows, usedPx: currentUsed, hasSign: false });
            currentRows = [item];
            currentUsed = item.height;
          } else {
            currentRows.push(item);
            currentUsed += item.height;
          }
        }
        pages.push({ rows: currentRows, usedPx: currentUsed, hasSign: false });

        // 安排核章區塊於最後一頁；若空間不足，自動將最後一筆資料連同核章欄移至新頁避免核章落單
        var lastPage = pages[pages.length - 1];
        if (baseTopPx + lastPage.usedPx + signPx <= maxPagePx) {
          lastPage.hasSign = true;
        } else if (
          lastPage.rows.length > 1 &&
          baseTopPx + lastPage.rows[lastPage.rows.length - 1].height + signPx <= maxPagePx
        ) {
          var movedRow = lastPage.rows.pop();
          lastPage.usedPx -= movedRow.height;
          pages.push({ rows: [movedRow], usedPx: movedRow.height, hasSign: true });
        } else {
          pages.push({ rows: [], usedPx: 0, hasSign: true });
        }

        var totalPages = pages.length;
        var outHtml = '';

        for (var p = 0; p < totalPages; p++) {
          var pageObj = pages[p];
          var pageLabel = '第 ' + (p + 1) + ' 頁／共 ' + totalPages + ' 頁';
          var pageHeader = headerTemplateHtml.replace('第 1 頁／共 1 頁', pageLabel);
          var rowsMarkup = pageObj.rows
            .map(function (r) {
              return r.html;
            })
            .join('');

          var tableMarkup =
            pageObj.rows.length > 0
              ? '<table class="report-table">' +
                colgroupHtml +
                theadHtml +
                '<tbody>' +
                rowsMarkup +
                '</tbody></table>'
              : '';

          outHtml +=
            '<section class="print-page">' +
            pageHeader +
            tableMarkup +
            (pageObj.hasSign ? signHtml : '') +
            '</section>';
        }

        pagesRoot.innerHTML = outHtml;
        if (sandbox && sandbox.parentNode) {
          sandbox.parentNode.removeChild(sandbox);
        }

        var infoEl = document.getElementById('toolbar-info');
        if (infoEl) {
          infoEl.innerHTML =
            '🖨️ 報表列印預覽（共 <strong>' +
            totalPages +
            '</strong> 頁｜紙張設定：<strong>A4 橫向</strong>，每頁均含完整標題與表頭）';
        }

        setTimeout(function () {
          window.print();
        }, 250);
      }

      if (document.readyState === 'complete') {
        paginateAndPrint();
      } else {
        window.onload = paginateAndPrint;
      }
    })();
  </script>
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=1200,height=820');
  if (!printWin) {
    if (typeof onPopupBlocked === 'function') onPopupBlocked();
    return false;
  }

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
  return true;
}