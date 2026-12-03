export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCRJQMUNqdiPINFjMuS6HEdzX1NZUypqMA",
  authDomain: "school-pims.firebaseapp.com",
  projectId: "school-pims",
  storageBucket: "school-pims.appspot.com",
  messagingSenderId: "1038790883841",
  appId: "1:1038790883841:web:d3a9ca276aef41be265e00",
};

export const ALLOWED_DOMAIN = "@ckgsh.tn.edu.tw";

export const ADMIN_EMAILS = [
  "kaojhih@ckgsh.tn.edu.tw",
];

// 11 個處室／單位與檔案編號字首（已補上資訊組）
export const DEPARTMENTS = [
  { name: "教務處", prefix: "ACA" },
  { name: "資訊組", prefix: "INF" },
  { name: "學務處", prefix: "STU" },
  { name: "總務處", prefix: "GEN" },
  { name: "實習處", prefix: "INT" },
  { name: "輔導室", prefix: "COU" },
  { name: "人事室", prefix: "PER" },
  { name: "會計室", prefix: "ACC" },
  { name: "圖書館", prefix: "LIB" },
  { name: "秘書室", prefix: "SEC" },
  { name: "校牧室", prefix: "CHA" },
];

// 蒐集之特定目的（法務部常用校園代號；未列出者可於表單選擇手動輸入）
export const PURPOSE_OPTIONS = [
  "109 教育或訓練行政",
  "158 學生(員)資料管理",
  "002 人事管理",
  "001 人身保險（如學生平安保險）",
  "069 契約、類似契約或其他法律關係事務",
  "090 消費者、客戶管理與服務",
  "114 衛生行政（如健康中心傳染病通報）",
  "136 資(通)訊與資料庫管理",
  "157 調查、統計與研究分析",
  "176 其他自然人基於正當性目的之蒐集處理利用",
];

// 蒐集依據（法規依據：涵蓋教育法規與私校適用之個資法第19條等；未列出者可手動輸入）
export const LEGAL_BASIS_OPTIONS = [
  "法律明文規定（如高級中等教育法、教師法、勞基法等｜個資法第19條第1項第1款）",
  "與當事人有契約或類似契約之關係（如入學註冊、聘僱、採購契約｜個資法第19條第1項第2款）",
  "經當事人或法定代理人同意（如同意書、報名表授權｜個資法第19條第1項第5款）",
  "當事人自行公開或其他已合法公開之個人資料（個資法第19條第1項第3款）",
  "為增進公共利益所必要（如校園安全維護、防疫通報｜個資法第19條第1項第6款）",
  "執行法定教育行政職務或受主管機關委託辦理（個資法第15條／第16條）",
];

// 「原始資料」之常見蒐集方法
export const COLLECTION_METHODS = [
  "當事人／家長親填紙本表單繳交",
  "當事人／家長透過線上表單或網站填報",
  "由主管機關／國中端／招生系統介接匯入",
  "依聘僱、採購或業務往來契約文件取得",
  "校園門禁刷卡、監視錄影或設備自動紀錄",
];

// 「衍生資料」之常見衍生方法
export const DERIVATION_METHODS = [
  "由既有學籍／成績／出缺勤資料統計運算產生",
  "由既有教職員／人事／薪資資料篩選彙整產生",
  "由校務系統或資料庫自動產製報表／清冊",
  "經校內會議、評審、考核或輔導紀錄彙整產出",
];

// 法務部個資類別白話文對照表（未列出者可於表單下方勾選自訂輸入）
export const DATA_CATEGORIES = [
  { code: "C001 辨識個人者", desc: "姓名、電話、地址、Email、相片等" },
  { code: "C002 辨識財務者", desc: "銀行帳號、薪轉帳戶、信用卡號等" },
  { code: "C003 政府資料中之辨識者", desc: "身分證字號、護照、居留證號等" },
  { code: "C011 個人描述", desc: "年齡、性別、出生年月日、國籍等" },
  { code: "C021 家庭情形", desc: "婚姻狀況、父母或配偶姓名等" },
  { code: "C023 家庭其他成員細節", desc: "緊急聯絡人、子女、受扶養人等" },
  { code: "C051 學校紀錄", desc: "學號、成績、出缺勤、獎懲紀錄等" },
  { code: "C052 資格或技術", desc: "學歷、證照、檢定資格等" },
  { code: "C061 現行受僱情形", desc: "職稱、到職日、任教科目等" },
  { code: "C068 薪資與預扣款", desc: "薪資、獎金、勞健保與扣繳等" },
  { code: "C073 安全細節", desc: "門禁紀錄、校園監視器錄影畫面等" },
  { code: "C111 健康紀錄", desc: "★敏感個資：體檢、病歷、特教鑑定等", sensitive: true },
];

// 資料利用／揭露方式預設選項
export const UTILIZATION_OPTIONS = [
  "僅供校內原目的業務使用（不對外揭露）",
  "依法令或主管機關規定申報（如教育部、國教署）",
  "提供委外廠商處理（如團保、畢冊、系統商）",
  "去識別化／遮罩後公開公告（如榜單、獲獎名單）",
  "經當事人或法定代理人同意後提供",
];

export const STORAGE_FORMATS = [
  "紙本",
  "電腦電子檔",
  "校務/雲端系統",
  "NAS/外接硬碟",
];

export const DATA_COUNT_OPTIONS = [
  "100筆以下",
  "101~1,000筆",
  "1,001~5,000筆",
  "5,001筆以上",
];
