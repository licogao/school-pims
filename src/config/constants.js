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

// 10 個處室與檔案編號字首
export const DEPARTMENTS = [
  { name: "教務處", prefix: "ACA" },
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

// 蒐集之特定目的（法務部代號）
export const PURPOSE_OPTIONS = [
  "109 教育或訓練行政",
  "158 學生(員)資料管理",
  "002 人事管理",
  "069 契約、類似契約或其他法律關係事務",
  "090 消費者、客戶管理與服務",
  "136 資(通)訊與資料庫管理",
  "157 調查、統計與研究分析",
  "176 其他自然人基於正當性目的之蒐集處理利用",
  "其他業務特定目的",
];

// 法務部個資類別白話文對照表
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
  { code: "C111 健康紀錄", desc: "★敏感個資：體檢、病歷、特教鑑定等", sensitive: true },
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