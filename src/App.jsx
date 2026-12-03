import { useState, useEffect, useMemo, useCallback } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc,
  updateDoc, deleteDoc, query, where, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import {
  ShieldCheck, Calendar, Lock, Settings, Edit2, LogOut, ShieldAlert,
  FolderOpen, CheckCircle2, Clock, HeartPulse, BarChart3, ChevronDown,
  Search, Download, Plus, Inbox, Check, CheckCircle, Pencil, Trash2,
  Info, XCircle, AlertTriangle, UserCheck,
} from 'lucide-react';

import { auth, db, googleProvider } from './services/firebase';
import { ALLOWED_DOMAIN, ADMIN_EMAILS, DEPARTMENTS, DATA_CATEGORIES } from './config/constants';
import { exportInventoryToCsv } from './utils/exportCsv';
import LoginView from './components/LoginView';
import DeptBindModal from './components/DeptBindModal';
import ItemFormModal from './components/ItemFormModal';
import AdminModal from './components/AdminModal';
import ConfirmModal from './components/ConfirmModal';

const PRESET_CODES = new Set(DATA_CATEGORIES.map((c) => c.code));

export default function App() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [systemConfig, setSystemConfig] = useState({
    availableYears: ['115'],
    currentYear: '115',
    lockedYears: [],
  });
  const [selectedYear, setSelectedYear] = useState('115');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // 篩選狀態
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterSearch, setFilterSearch] = useState('');
  const [showProgress, setShowProgress] = useState(true);

  // Modal 與 Toast 狀態
  const [toasts, setToasts] = useState([]);
  const [deptModal, setDeptModal] = useState({ open: false, firstTime: false });
  const [itemModal, setItemModal] = useState({ open: false, item: null });
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const isAdmin = useMemo(
    () => Boolean(user && ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(user.email.toLowerCase())),
    [user]
  );
  const isYearLocked = (systemConfig.lockedYears || []).includes(selectedYear);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // 管理員撈全校；一般同仁嚴格只撈「createdBy == 自己信箱」
  const loadInventoryItems = useCallback(
    async (year, adminFlag, userEmail) => {
      if (!userEmail) return;
      setLoading(true);
      try {
        const invRef = collection(db, 'inventories');
        const q = adminFlag
          ? query(invRef, where('year', '==', year))
          : query(
              invRef,
              where('year', '==', year),
              where('createdBy', '==', userEmail)
            );

        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

        const deptOrder = DEPARTMENTS.map((d) => d.name);
        list.sort((a, b) => {
          const dDiff = deptOrder.indexOf(a.department) - deptOrder.indexOf(b.department);
          return dDiff !== 0
            ? dDiff
            : (a.assetCode || '').localeCompare(b.assetCode || '', undefined, { numeric: true });
        });
        setItems(list);
      } catch (err) {
        showToast(`讀取資料失敗：${err.message}`, 'error');
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setUserProfile(null);
        setItems([]);
        setAuthReady(true);
        return;
      }

      const rawEmail = fbUser.email || '';
      const lowerEmail = rawEmail.toLowerCase();
      const adminFlag = ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(lowerEmail);

      if (!lowerEmail.endsWith(ALLOWED_DOMAIN) && !adminFlag) {
        showToast(`僅限長榮女中校內信箱 (${ALLOWED_DOMAIN}) 登入！`, 'error');
        await signOut(auth);
        return;
      }

      const currentUser = {
        uid: fbUser.uid,
        email: rawEmail,
        displayName: fbUser.displayName || rawEmail.split('@')[0],
      };
      setUser(currentUser);

      try {
        const [cfgSnap, userSnap] = await Promise.all([
          getDoc(doc(db, 'system_settings', 'config')),
          getDoc(doc(db, 'users', currentUser.uid)),
        ]);

        let cfg = { availableYears: ['115'], currentYear: '115', lockedYears: [] };
        if (cfgSnap.exists()) {
          cfg = cfgSnap.data();
        } else if (adminFlag) {
          await setDoc(doc(db, 'system_settings', 'config'), cfg);
        }
        setSystemConfig(cfg);
        const activeYear = cfg.currentYear || cfg.availableYears?.[0] || '115';
        setSelectedYear(activeYear);

        const profile = userSnap.exists() ? userSnap.data() : null;
        setUserProfile(profile);
        setFilterDept(adminFlag ? 'ALL' : profile?.department || 'ALL');

        if (!profile?.department) {
          setDeptModal({ open: true, firstTime: true });
        } else {
          await loadInventoryItems(activeYear, adminFlag, currentUser.email);
        }
      } catch (err) {
        showToast(`初始化失敗：${err.message}`, 'error');
      } finally {
        setAuthReady(true);
      }
    });
  }, [loadInventoryItems, showToast]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        showToast(`登入失敗：${err.message}`, 'error');
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    showToast('已安全登出系統。', 'info');
  };

  const handleSaveDept = async (name, department) => {
    const profile = {
      email: user.email,
      name,
      department,
      role: isAdmin ? 'admin' : 'staff',
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'users', user.uid), profile, { merge: true });
      setUserProfile(profile);
      setDeptModal({ open: false, firstTime: false });
      if (!isAdmin) setFilterDept(department);
      await loadInventoryItems(selectedYear, isAdmin, user.email);
      showToast(`已設定所屬單位為「${department}」`, 'success');
    } catch (err) {
      showToast(`儲存失敗：${err.message}`, 'error');
    }
  };

  const handleYearChange = async (year) => {
    setSelectedYear(year);
    await loadInventoryItems(year, isAdmin, user?.email);
  };

  const handleSaveItem = async (id, formData) => {
    const safeDepartment = isAdmin
      ? formData.department
      : userProfile?.department || formData.department;

    const payload = {
      ...formData,
      department: safeDepartment,
      year: selectedYear,
      updatedBy: user.email,
    };

    try {
      if (id) {
        const target = items.find((i) => i.id === id);
        if (!isAdmin && target?.createdBy !== user.email) {
          return showToast('權限不足：您只能編輯自己建立的盤點項目！', 'error');
        }
        await updateDoc(doc(db, 'inventories', id), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'inventories'), {
          ...payload,
          createdBy: user.email,
          createdByName: userProfile?.name || user.displayName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setItemModal({ open: false, item: null });
      await loadInventoryItems(selectedYear, isAdmin, user.email);
      showToast(id ? '已更新盤點項目！' : '已新增盤點項目！', 'success');
    } catch (err) {
      showToast(`儲存失敗：${err.message}`, 'error');
    }
  };

  const handleQuickConfirm = async (item) => {
    if (!isAdmin && item.createdBy !== user.email) {
      return showToast('權限不足：您只能確認自己建立的項目！', 'error');
    }
    try {
      await updateDoc(doc(db, 'inventories', item.id), {
        reviewStatus: 'confirmed',
        updatedBy: user.email,
        updatedAt: serverTimestamp(),
      });
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, reviewStatus: 'confirmed' } : i))
      );
      showToast(`已完成確認：「${item.fileName}」`, 'success');
    } catch (err) {
      showToast(`更新失敗：${err.message}`, 'error');
    }
  };

  const handleDeleteItem = (item) => {
    if (!isAdmin && item.createdBy !== user.email) {
      return showToast('權限不足：您只能刪除自己建立的項目！', 'error');
    }
    setConfirmState({
      open: true,
      title: '刪除盤點項目',
      message: `確定要永久刪除「${item.fileName} (${item.assetCode})」嗎？若今年度停用，建議改用「編輯 ➔ 本年度已廢止停用」保留稽核軌跡。`,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        try {
          await deleteDoc(doc(db, 'inventories', item.id));
          setItems((prev) => prev.filter((i) => i.id !== item.id));
          showToast('已刪除該盤點項目。', 'info');
        } catch (err) {
          showToast(`刪除失敗：${err.message}`, 'error');
        }
      },
    });
  };

  const handleCreateYear = async (newYear, sourceYear) => {
    if (!newYear) return showToast('請輸入新學年度名稱！', 'warning');
    if ((systemConfig.availableYears || []).includes(newYear)) {
      return showToast(`${newYear} 學年度已經存在囉！`, 'warning');
    }
    try {
      let clonedCount = 0;
      if (sourceYear !== 'NONE') {
        const snap = await getDocs(
          query(collection(db, 'inventories'), where('year', '==', sourceYear))
        );
        const activeDocs = snap.docs.filter((d) => d.data().reviewStatus !== 'deprecated');
        for (let i = 0; i < activeDocs.length; i += 450) {
          const batch = writeBatch(db);
          activeDocs.slice(i, i + 450).forEach((srcDoc) => {
            const srcData = srcDoc.data();
            batch.set(doc(collection(db, 'inventories')), {
              ...srcData,
              createdBy: srcData.createdBy || user.email,
              year: newYear,
              reviewStatus: 'pending',
              clonedFromYear: sourceYear,
              updatedBy: user.email,
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }
        clonedCount = activeDocs.length;
      }

      const nextCfg = {
        ...systemConfig,
        availableYears: [...(systemConfig.availableYears || []), newYear],
        currentYear: newYear,
      };
      await setDoc(doc(db, 'system_settings', 'config'), nextCfg, { merge: true });
      setSystemConfig(nextCfg);
      setSelectedYear(newYear);
      setAdminModalOpen(false);
      await loadInventoryItems(newYear, isAdmin, user.email);
      showToast(
        sourceYear !== 'NONE'
          ? `已建立 ${newYear} 學年度並繼承 ${clonedCount} 筆資料！`
          : `已建立空白的 ${newYear} 學年度！`,
        'success'
      );
    } catch (err) {
      showToast(`建立失敗：${err.message}`, 'error');
    }
  };

  const updateConfig = async (nextCfg) => {
    try {
      await setDoc(doc(db, 'system_settings', 'config'), nextCfg, { merge: true });
      setSystemConfig(nextCfg);
      showToast('已更新學年度設定！', 'success');
    } catch (err) {
      showToast(`更新失敗：${err.message}`, 'error');
    }
  };

  const scopedItems = useMemo(() => {
    if (isAdmin) return items;
    return filterDept === 'ALL'
      ? items
      : items.filter((i) => i.department === filterDept);
  }, [items, isAdmin, filterDept]);

  const activeItems = useMemo(
    () => scopedItems.filter((i) => i.reviewStatus !== 'deprecated'),
    [scopedItems]
  );
  const confirmedCount = useMemo(
    () => activeItems.filter((i) => i.reviewStatus === 'confirmed').length,
    [activeItems]
  );
  const progressPct = activeItems.length
    ? Math.round((confirmedCount / activeItems.length) * 100)
    : 0;

  const allSchoolActiveItems = useMemo(
    () => items.filter((i) => i.reviewStatus !== 'deprecated'),
    [items]
  );

  const filteredItems = useMemo(() => {
    const kw = filterSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (!isAdmin && item.createdBy !== user?.email) return false;
      if (filterDept !== 'ALL' && item.department !== filterDept) return false;
      if (filterStatus !== 'ALL' && item.reviewStatus !== filterStatus) return false;
      if (kw) {
        const text = [
          item.assetCode,
          item.department,
          item.unitSection,
          item.fileName,
          item.purpose,
          item.sourceMethod,
          item.legalBasis,
          item.storageLocation,
          item.internalTransferDetail,
          item.externalTransferDetail,
          item.createdBy,
          item.createdByName,
          ...(item.dataCategories || []),
          ...(item.utilizationMethods || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(kw)) return false;
      }
      return true;
    });
  }, [items, isAdmin, user, filterDept, filterStatus, filterSearch]);

  const sortedYears = useMemo(
    () =>
      [...(systemConfig.availableYears || ['115'])].sort((a, b) =>
        b.localeCompare(a, undefined, { numeric: true })
      ),
    [systemConfig.availableYears]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        正在驗證登入狀態...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Toast 通知 */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-md pointer-events-none">
        {toasts.map((t) => {
          const styles = {
            success: 'bg-emerald-700 text-white border-emerald-800',
            error: 'bg-rose-600 text-white border-rose-700',
            warning: 'bg-amber-600 text-white border-amber-700',
            info: 'bg-slate-800 text-white border-slate-900',
          };
          const Icon =
            { success: CheckCircle, error: XCircle, warning: AlertTriangle, info: Info }[t.type] ||
            Info;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${styles[t.type]}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.message}</span>
            </div>
          );
        })}
      </div>

      {!user ? (
        <LoginView onLogin={handleLogin} />
      ) : (
        <>
          {/* 頂部導覽列 */}
          <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-brand-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                    長榮女中｜個資盤點系統
                  </h1>
                  <p className="text-[11px] text-slate-500 hidden sm:block">
                    跨年度個人資料檔案清冊管理平台
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200">
                  <Calendar className="w-4 h-4 text-brand-700 shrink-0" />
                  <select
                    value={selectedYear}
                    onChange={(e) => handleYearChange(e.target.value)}
                    className="bg-transparent text-sm font-bold text-slate-800 focus:outline-none cursor-pointer pr-1"
                  >
                    {sortedYears.map((y) => (
                      <option key={y} value={y}>{y} 學年度</option>
                    ))}
                  </select>
                  {isYearLocked && (
                    <span className="text-[11px] font-semibold bg-slate-700 text-white px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Lock className="w-3 h-3" /> 已封存
                    </span>
                  )}
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setAdminModalOpen(true)}
                    className="flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="hidden md:inline">年度與系統管理</span>
                  </button>
                )}

                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="text-right hidden sm:block leading-tight">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-sm font-semibold text-slate-800">
                        {userProfile?.name || user.displayName}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isAdmin ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isAdmin ? '管理員' : '個人填報'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeptModal({ open: true, firstTime: false })}
                      className="text-xs text-slate-500 hover:text-brand-700 flex items-center justify-end gap-1 ml-auto cursor-pointer"
                    >
                      <span>{userProfile?.department || '未設定單位'}</span>
                      <Edit2 className="w-3 h-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="登出系統"
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* 主內容區 */}
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
            <div className="bg-rose-50/90 border border-rose-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-rose-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  <strong>資安宣導：</strong>本清冊僅記錄個資檔案之「項目名稱與保管方式」，
                  <strong>嚴禁填寫真實學生或教職員之姓名、身分證字號、電話等個人資料</strong>。
                </span>
              </div>
              {!isAdmin && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-white/80 text-brand-800 border border-brand-200 px-2.5 py-0.5 rounded-full">
                  <UserCheck className="w-3.5 h-3.5 text-brand-700" />
                  權限隔離：僅顯示您本人建立之資料
                </span>
              )}
            </div>

            {/* 統計卡片 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {isAdmin ? '全校盤點項目' : '我的盤點項目'}
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{activeItems.length}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                  <FolderOpen className="w-5 h-5" />
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">已完成確認</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-2xl font-bold text-emerald-600">{confirmedCount}</p>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {progressPct}%
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">待確認項目</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {activeItems.filter((i) => i.reviewStatus === 'pending').length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">含特種敏感個資</p>
                  <p className="text-2xl font-bold text-rose-600 mt-1">
                    {activeItems.filter((i) => i.hasSensitiveData).length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <HeartPulse className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* 管理員：各處室／單位進度總覽（11 單位） */}
            {isAdmin && (
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div
                  onClick={() => setShowProgress((p) => !p)}
                  className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                    <BarChart3 className="w-4 h-4 text-brand-700" />
                    <span>全校各處室／單位盤點進度總覽（管理員專用）</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${showProgress ? '' : 'rotate-180'}`}
                  />
                </div>
                {showProgress && (
                  <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {DEPARTMENTS.map((d) => {
                      const dItems = allSchoolActiveItems.filter((i) => i.department === d.name);
                      const dConf = dItems.filter((i) => i.reviewStatus === 'confirmed').length;
                      const dPct = dItems.length ? Math.round((dConf / dItems.length) * 100) : 0;
                      const barColor = !dItems.length
                        ? 'bg-slate-200'
                        : dPct === 100
                        ? 'bg-emerald-500'
                        : 'bg-amber-500';
                      return (
                        <button
                          key={d.name}
                          type="button"
                          onClick={() => setFilterDept(d.name)}
                          className="text-left p-3 rounded-lg border border-slate-200 hover:border-brand-500 hover:bg-brand-50/30 transition-all bg-white cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                            <span>{d.name}</span>
                            <span className={dItems.length && dPct === 100 ? 'text-emerald-600' : 'text-slate-500'}>
                              {dConf}/{dItems.length}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                            <div className={`h-full ${barColor}`} style={{ width: `${dPct}%` }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 工具列 */}
            <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="min-w-[160px] bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {isAdmin ? (
                    <>
                      <option value="ALL">全校各單位 (全部)</option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d.name} value={d.name}>{d.name}</option>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value={userProfile?.department || ''}>
                        {userProfile?.department}（僅我建立）
                      </option>
                      <option value="ALL">我建立的全部項目（跨單位調動）</option>
                    </>
                  )}
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="min-w-[130px] bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="ALL">全部狀態</option>
                  <option value="pending">⏳ 待本年度確認</option>
                  <option value="confirmed">✅ 已確認完成</option>
                  <option value="deprecated">🗑️ 已廢止停用</option>
                </select>

                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    placeholder="搜尋檔案名稱、編號、法規依據或存放地點..."
                    className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (!filteredItems.length) return showToast('目前畫面上沒有可匯出的資料。', 'warning');
                    const exportLabel = isAdmin
                      ? filterDept === 'ALL' ? '全校' : filterDept
                      : `${userProfile?.department || '個人'}_${user.displayName}`;
                    exportInventoryToCsv(filteredItems, selectedYear, exportLabel);
                    showToast(`已匯出 ${filteredItems.length} 筆盤點資料！`, 'success');
                  }}
                  className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>匯出 Excel (CSV)</span>
                </button>

                {(!isYearLocked || isAdmin) && (
                  <button
                    type="button"
                    onClick={() => setItemModal({ open: true, item: null })}
                    className="flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>新增個資項目</span>
                  </button>
                )}
              </div>
            </div>

            {/* 盤點清冊表格 */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                      <th className="py-3.5 px-4 w-28">狀態 / 編號</th>
                      <th className="py-3.5 px-4 w-36">保管單位</th>
                      <th className="py-3.5 px-4 min-w-[240px]">檔案名稱、來源與法規依據</th>
                      <th className="py-3.5 px-4 min-w-[190px]">個人資料類別</th>
                      <th className="py-3.5 px-4 min-w-[240px]">保存、傳送與利用揭露</th>
                      <th className="py-3.5 px-4 text-right w-40">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {!loading &&
                      filteredItems.map((item) => {
                        const readonly = isYearLocked && !isAdmin;
                        const formats = Array.isArray(item.storageFormat)
                          ? item.storageFormat.join('、')
                          : item.storageFormat || '';
                        const utilText =
                          Array.isArray(item.utilizationMethods) && item.utilizationMethods.length > 0
                            ? item.utilizationMethods.join('；')
                            : '僅供校內原目的業務使用';
                        const isDerived = item.sourceType === 'derived';

                        return (
                          <tr
                            key={item.id}
                            className={`${
                              item.reviewStatus === 'deprecated'
                                ? 'opacity-60 bg-slate-50/70'
                                : 'hover:bg-slate-50/80'
                            } align-top`}
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {item.reviewStatus === 'confirmed' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                                  <Check className="w-3 h-3" /> 已確認
                                </span>
                              )}
                              {item.reviewStatus === 'pending' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                                  <Clock className="w-3 h-3" /> 待確認
                                </span>
                              )}
                              {item.reviewStatus === 'deprecated' && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-600">
                                  已廢止
                                </span>
                              )}
                              <div className="font-mono text-xs font-bold text-slate-600 mt-1.5">
                                {item.assetCode}
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-800">{item.department}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{item.unitSection}</div>
                              {isAdmin && item.createdBy && (
                                <div className="text-[11px] text-brand-700 mt-1 font-mono bg-brand-50 inline-block px-1.5 py-0.5 rounded">
                                  {item.createdByName || item.createdBy.split('@')[0]}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 space-y-1">
                              <div className="font-bold text-slate-900 leading-snug">
                                {item.fileName}
                                {item.hasSensitiveData && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 ml-1">
                                    ★特種個資
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-brand-700 font-medium">{item.purpose}</div>
                              {item.sourceMethod && (
                                <div className="text-xs text-slate-600 flex items-start gap-1.5 pt-0.5">
                                  <span
                                    className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      isDerived
                                        ? 'bg-indigo-100 text-indigo-800'
                                        : 'bg-teal-100 text-teal-800'
                                    }`}
                                  >
                                    {isDerived ? '衍生' : '原始'}
                                  </span>
                                  <span>{item.sourceMethod}</span>
                                </div>
                              )}
                              {item.legalBasis && (
                                <div className="text-[11px] text-slate-500">
                                  <span className="font-semibold text-slate-600">依據：</span>
                                  {item.legalBasis}
                                </div>
                              )}
                              {item.notes && (
                                <div className="text-[11px] text-slate-500 mt-1 bg-slate-100/80 px-2 py-1 rounded">
                                  備註：{item.notes}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap">
                                {(item.dataCategories || []).map((c) => {
                                  const isCustom = !PRESET_CODES.has(c);
                                  return (
                                    <span
                                      key={c}
                                      className={`inline-block text-[11px] font-medium px-1.5 py-0.5 rounded mr-1 mb-1 ${
                                        c.startsWith('C111')
                                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                          : isCustom
                                          ? 'bg-teal-50 text-brand-800 border border-teal-200'
                                          : 'bg-slate-100 text-slate-700'
                                      }`}
                                    >
                                      {c}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-xs text-slate-600 space-y-1">
                              <div className="flex flex-wrap gap-1 mb-1">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                                    item.hasInternalTransfer
                                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  內部傳送：{item.hasInternalTransfer ? item.internalTransferDetail || '有' : '無'}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                                    item.hasExternalTransfer
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  外部傳送：{item.hasExternalTransfer ? item.externalTransferDetail || '有' : '無'}
                                </span>
                              </div>
                              <div>
                                <span className="font-semibold text-slate-700">利用揭露：</span>
                                {utilText}
                              </div>
                              <div>
                                <span className="font-semibold text-slate-700">媒體：</span>
                                {formats} <span className="text-slate-400">({item.dataCount || '-'})</span>
                              </div>
                              <div>
                                <span className="font-semibold text-slate-700">地點：</span>
                                {item.storageLocation}
                              </div>
                              <div>
                                <span className="font-semibold text-slate-700">年限：</span>
                                {item.retentionPeriod} ｜{' '}
                                <span className="font-semibold text-slate-700">銷毀：</span>
                                {item.disposalMethod}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              {readonly ? (
                                <span className="text-xs text-slate-400">已封存唯讀</span>
                              ) : (
                                <div className="flex flex-col items-end gap-1.5">
                                  {item.reviewStatus === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={() => handleQuickConfirm(item)}
                                      className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-sm cursor-pointer"
                                    >
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      <span>確認無異動</span>
                                    </button>
                                  )}
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => setItemModal({ open: true, item })}
                                      title="編輯項目"
                                      className="p-1.5 text-slate-500 hover:text-brand-700 hover:bg-brand-50 rounded-lg cursor-pointer"
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteItem(item)}
                                      title="刪除項目"
                                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

              {loading && (
                <div className="py-16 text-center text-slate-500">
                  <div className="inline-block w-8 h-8 border-4 border-brand-200 border-t-brand-700 rounded-full animate-spin mb-3" />
                  <p className="text-sm font-medium">正在從雲端資料庫讀取盤點清冊...</p>
                </div>
              )}

              {!loading && filteredItems.length === 0 && (
                <div className="py-16 px-4 text-center">
                  <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                    <Inbox className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-700">目前沒有您建立的盤點項目</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    您可以點擊右上角「新增個資項目」開始填報，系統僅會顯示您個人新增的紀錄。
                  </p>
                </div>
              )}
            </div>
          </main>

          <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200/70 bg-white mt-auto">
            臺南市私立長榮女子高級中學｜校園個資盤點管理系統 (PIMS) • 資料託管於台灣境內機房 (asia-east1)
          </footer>
        </>
      )}

      {/* 各項彈窗元件 */}
      <DeptBindModal
        isOpen={deptModal.open}
        isFirstTime={deptModal.firstTime}
        initialName={userProfile?.name || user?.displayName}
        initialDept={userProfile?.department}
        onSave={handleSaveDept}
        onClose={() => setDeptModal({ open: false, firstTime: false })}
      />

      <ItemFormModal
        isOpen={itemModal.open}
        editingItem={itemModal.item}
        selectedYear={selectedYear}
        isAdmin={isAdmin}
        defaultDept={
          isAdmin
            ? filterDept !== 'ALL'
              ? filterDept
              : userProfile?.department
            : userProfile?.department
        }
        existingItems={items}
        onSave={handleSaveItem}
        onClose={() => setItemModal({ open: false, item: null })}
        showToast={showToast}
      />

      <AdminModal
        isOpen={adminModalOpen}
        systemConfig={systemConfig}
        onCreateYear={handleCreateYear}
        onToggleLock={(y) => {
          const locked = systemConfig.lockedYears || [];
          const nextLocked = locked.includes(y)
            ? locked.filter((item) => item !== y)
            : [...locked, y];
          updateConfig({ ...systemConfig, lockedYears: nextLocked });
        }}
        onSetDefaultYear={(y) => updateConfig({ ...systemConfig, currentYear: y })}
        onClose={() => setAdminModalOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
