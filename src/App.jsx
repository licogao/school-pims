import { useState, useEffect, useMemo, useCallback } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ShieldAlert,
  UserCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
} from 'lucide-react';

import { auth, db, googleProvider } from './services/firebase';
import { ALLOWED_DOMAIN, ADMIN_EMAILS, DEPARTMENTS } from './config/constants';
import { exportInventoryToCsv } from './utils/exportCsv';
import { exportRiskAssessmentToCsv } from './utils/exportRiskCsv';

import LoginView from './components/LoginView';
import HeaderBar from './components/HeaderBar';
import StatsDashboard from './components/StatsDashboard';
import InventorySection from './components/InventorySection';
import DeptBindModal from './components/DeptBindModal';
import ItemFormModal from './components/ItemFormModal';
import AdminModal from './components/AdminModal';
import ConfirmModal from './components/ConfirmModal';
import ImportCsvModal from './components/ImportCsvModal';
import PrintReportModal from './components/PrintReportModal';
import RiskManagementView from './components/risk/RiskManagementView';
import RiskAssessModal from './components/risk/RiskAssessModal';

export default function App() {
  // 主分頁切換：'inventory' (個資盤點) | 'risk' (風險管理)
  const [activeTab, setActiveTab] = useState('inventory');

  // 使用者與系統設定狀態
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

  // 篩選條件
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterSearch, setFilterSearch] = useState('');

  // Modal 與 Toast 狀態
  const [toasts, setToasts] = useState([]);
  const [deptModal, setDeptModal] = useState({ open: false, firstTime: false });
  const [itemModal, setItemModal] = useState({ open: false, item: null, cloneSource: null });
  const [riskModalItem, setRiskModalItem] = useState(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [printModal, setPrintModal] = useState({ open: false, type: 'inventory', rows: [] });
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const isAdmin = useMemo(
    () =>
      Boolean(
        user && ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(user.email.toLowerCase())
      ),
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

  // 讀取盤點資料：管理員撈全校；一般同仁嚴格只撈「createdBy == 自己信箱」的資料
  const loadInventoryItems = useCallback(
    async (year, adminFlag, userEmail) => {
      if (!userEmail) return;
      setLoading(true);
      try {
        const invRef = collection(db, 'inventories');
        const q = adminFlag
          ? query(invRef, where('year', '==', year))
          : query(invRef, where('year', '==', year), where('createdBy', '==', userEmail));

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

  // 監聽 Firebase 登入狀態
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

  // 新增或更新個資盤點項目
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
      setItemModal({ open: false, item: null, cloneSource: null });
      await loadInventoryItems(selectedYear, isAdmin, user.email);
      showToast(id ? '已更新盤點項目！' : '已新增盤點項目！', 'success');
    } catch (err) {
      showToast(`儲存失敗：${err.message}`, 'error');
    }
  };

  // 儲存個資風險評鑑結果
  const handleSaveRiskAssessment = async (itemId, riskAssessment) => {
    const target = items.find((i) => i.id === itemId);
    if (!isAdmin && target?.createdBy !== user.email) {
      return showToast('權限不足：您只能評鑑自己建立的盤點項目！', 'error');
    }
    try {
      await updateDoc(doc(db, 'inventories', itemId), {
        riskAssessment,
        updatedBy: user.email,
        updatedAt: serverTimestamp(),
      });
      setItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, riskAssessment } : i))
      );
      setRiskModalItem(null);
      showToast(`已完成「${target?.fileName || '項目'}」的風險評鑑！`, 'success');
    } catch (err) {
      showToast(`風險評鑑儲存失敗：${err.message}`, 'error');
    }
  };

  // 一鍵確認本年度無異動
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

  // 刪除單筆盤點項目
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

  // 批次匯入舊資料（CSV 含盤點與風險評鑑）
  const handleBatchImport = async (docsList) => {
    if (!isAdmin || !docsList?.length) return;
    try {
      for (let i = 0; i < docsList.length; i += 450) {
        const batch = writeBatch(db);
        docsList.slice(i, i + 450).forEach((docData) => {
          batch.set(doc(collection(db, 'inventories')), {
            ...docData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }
      await loadInventoryItems(selectedYear, isAdmin, user.email);
      showToast(`已成功匯入 ${docsList.length} 筆舊資料至 ${selectedYear} 學年度！`, 'success');
    } catch (err) {
      showToast(`批次匯入失敗：${err.message}`, 'error');
      throw err;
    }
  };

  // 建立新學年度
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

  // 管理員刪除指定學年度
  const handleDeleteYear = (targetYear) => {
    const years = systemConfig.availableYears || [];
    if (years.length <= 1) {
      return showToast('系統至少需保留 1 個學年度，無法刪除！', 'warning');
    }
    if ((systemConfig.lockedYears || []).includes(targetYear)) {
      return showToast('已封存的學年度受保護，請先「解除封存」再刪除！', 'warning');
    }

    setConfirmState({
      open: true,
      title: `永久刪除「${targetYear} 學年度」`,
      message: `確定要刪除「${targetYear} 學年度」以及該年度底下的所有個資盤點與風險評鑑資料嗎？此操作無法復原！`,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        try {
          // 1. 批次刪除該學年度所有盤點文件（每批 450 筆符合 Firestore 上限）
          const snap = await getDocs(
            query(collection(db, 'inventories'), where('year', '==', targetYear))
          );
          const docsToDelete = snap.docs;
          for (let i = 0; i < docsToDelete.length; i += 450) {
            const batch = writeBatch(db);
            docsToDelete.slice(i, i + 450).forEach((d) => batch.delete(d.ref));
            await batch.commit();
          }

          // 2. 更新系統年度設定，若刪除的是預設年度則自動切換為最新剩餘年度
          const nextYears = years.filter((y) => y !== targetYear);
          const nextLocked = (systemConfig.lockedYears || []).filter((y) => y !== targetYear);
          const fallbackYear = [...nextYears].sort((a, b) =>
            b.localeCompare(a, undefined, { numeric: true })
          )[0];

          const nextCfg = {
            ...systemConfig,
            availableYears: nextYears,
            lockedYears: nextLocked,
            currentYear:
              systemConfig.currentYear === targetYear ? fallbackYear : systemConfig.currentYear,
          };
          await setDoc(doc(db, 'system_settings', 'config'), nextCfg, { merge: true });
          setSystemConfig(nextCfg);

          // 3. 若目前畫面正好停在被刪除的年度，自動切換並重載資料
          if (selectedYear === targetYear) {
            setSelectedYear(fallbackYear);
            await loadInventoryItems(fallbackYear, isAdmin, user.email);
          }

          showToast(
            `已刪除「${targetYear} 學年度」及 ${docsToDelete.length} 筆盤點資料。`,
            'info'
          );
        } catch (err) {
          showToast(`刪除學年度失敗：${err.message}`, 'error');
        }
      },
    });
  };

  // 更新系統學年度設定（封存鎖定／設為預設年度）
  const updateConfig = async (nextCfg) => {
    try {
      await setDoc(doc(db, 'system_settings', 'config'), nextCfg, { merge: true });
      setSystemConfig(nextCfg);
      showToast('已更新學年度設定！', 'success');
    } catch (err) {
      showToast(`更新失敗：${err.message}`, 'error');
    }
  };

  // 統計與篩選運算
  const scopedItems = useMemo(() => {
    if (isAdmin) return items;
    return filterDept === 'ALL' ? items : items.filter((i) => i.department === filterDept);
  }, [items, isAdmin, filterDept]);

  const activeItems = useMemo(
    () => scopedItems.filter((i) => i.reviewStatus !== 'deprecated'),
    [scopedItems]
  );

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

  const displayUserName = userProfile?.name || user?.displayName || '';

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
          <HeaderBar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            selectedYear={selectedYear}
            sortedYears={sortedYears}
            isYearLocked={isYearLocked}
            onYearChange={handleYearChange}
            isAdmin={isAdmin}
            onOpenAdmin={() => setAdminModalOpen(true)}
            userName={displayUserName}
            userDept={userProfile?.department}
            onOpenDeptModal={() => setDeptModal({ open: true, firstTime: false })}
            onLogout={handleLogout}
          />

          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
            {/* 頂部資安宣導條 */}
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

            {activeTab === 'inventory' ? (
              <>
                <StatsDashboard
                  isAdmin={isAdmin}
                  activeItems={activeItems}
                  allSchoolActiveItems={allSchoolActiveItems}
                  onSelectDept={setFilterDept}
                />

                <InventorySection
                  isAdmin={isAdmin}
                  isYearLocked={isYearLocked}
                  loading={loading}
                  userProfile={userProfile}
                  filterDept={filterDept}
                  onFilterDeptChange={setFilterDept}
                  filterStatus={filterStatus}
                  onFilterStatusChange={setFilterStatus}
                  filterSearch={filterSearch}
                  onFilterSearchChange={setFilterSearch}
                  filteredItems={filteredItems}
                  onExportCsv={() => {
                    if (!filteredItems.length) {
                      return showToast('目前畫面上沒有可匯出的資料。', 'warning');
                    }
                    const exportLabel = isAdmin
                      ? filterDept === 'ALL'
                        ? '全校'
                        : filterDept
                      : `${userProfile?.department || '個人'}_${displayUserName}`;
                    exportInventoryToCsv(filteredItems, selectedYear, exportLabel);
                    showToast(`已匯出 ${filteredItems.length} 筆盤點資料！`, 'success');
                  }}
                  onPrintReport={() => {
                    if (!filteredItems.length) {
                      return showToast('目前畫面上沒有可列印的盤點資料。', 'warning');
                    }
                    setPrintModal({ open: true, type: 'inventory', rows: filteredItems });
                  }}
                  onOpenImport={() => setImportModalOpen(true)}
                  onAddItem={() => setItemModal({ open: true, item: null, cloneSource: null })}
                  onQuickConfirm={handleQuickConfirm}
                  onCloneItem={(item) =>
                    setItemModal({ open: true, item: null, cloneSource: item })
                  }
                  onEditItem={(item) => setItemModal({ open: true, item, cloneSource: null })}
                  onDeleteItem={handleDeleteItem}
                />
              </>
            ) : (
              <RiskManagementView
                activeItems={activeItems}
                selectedYear={selectedYear}
                isAdmin={isAdmin}
                isYearLocked={isYearLocked}
                userProfile={userProfile}
                filterDept={filterDept}
                onFilterDeptChange={setFilterDept}
                onAssessItem={(item) => setRiskModalItem(item)}
                onExportRiskCsv={(rows) => {
                  if (!rows.length) {
                    return showToast('目前畫面上沒有可匯出的風險評鑑資料。', 'warning');
                  }
                  const scopeLabel = isAdmin
                    ? filterDept === 'ALL'
                      ? '全校'
                      : filterDept
                    : `${userProfile?.department || '個人'}_${displayUserName}`;
                  exportRiskAssessmentToCsv(rows, selectedYear, scopeLabel);
                  showToast(`已匯出 ${rows.length} 筆風險評鑑彙整表！`, 'success');
                }}
                onPrintRiskReport={(rows) => {
                  if (!rows.length) {
                    return showToast('目前畫面上沒有可列印的風險評鑑資料。', 'warning');
                  }
                  setPrintModal({ open: true, type: 'risk', rows });
                }}
              />
            )}
          </main>

          <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200/70 bg-white mt-auto">
            臺南市私立長榮女子高級中學｜校園個資盤點與風險管理系統 (PIMS) • 資料託管於台灣境內機房 (asia-east1)
          </footer>
        </>
      )}

      {/* 各項彈窗元件 */}
      <DeptBindModal
        isOpen={deptModal.open}
        isFirstTime={deptModal.firstTime}
        initialName={displayUserName}
        initialDept={userProfile?.department}
        onSave={handleSaveDept}
        onClose={() => setDeptModal({ open: false, firstTime: false })}
      />

      <ItemFormModal
        isOpen={itemModal.open}
        editingItem={itemModal.item}
        cloningItem={itemModal.cloneSource}
        selectedYear={selectedYear}
        isAdmin={isAdmin}
        defaultDept={
          isAdmin
            ? filterDept !== 'ALL'
              ? filterDept
              : userProfile?.department
            : userProfile?.department
        }
        currentUserInfo={{
          name: userProfile?.name || '',
          displayName: user?.displayName || '',
          email: user?.email || '',
        }}
        existingItems={items}
        onSave={handleSaveItem}
        onClose={() => setItemModal({ open: false, item: null, cloneSource: null })}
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
        onDeleteYear={handleDeleteYear}
        onClose={() => setAdminModalOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      <RiskAssessModal
        isOpen={Boolean(riskModalItem)}
        item={riskModalItem}
        onSave={handleSaveRiskAssessment}
        onClose={() => setRiskModalItem(null)}
        showToast={showToast}
      />

      <ImportCsvModal
        isOpen={importModalOpen}
        selectedYear={selectedYear}
        adminEmail={user?.email || ''}
        adminName={displayUserName}
        existingItems={items}
        onImport={handleBatchImport}
        onClose={() => setImportModalOpen(false)}
        showToast={showToast}
      />

      <PrintReportModal
        isOpen={printModal.open}
        reportType={printModal.type}
        rows={printModal.rows}
        selectedYear={selectedYear}
        isAdmin={isAdmin}
        defaultUnitTitle={
          isAdmin
            ? filterDept === 'ALL'
              ? '全校各處室彙整'
              : filterDept
            : userProfile?.department || '本處室'
        }
        onClose={() => setPrintModal((p) => ({ ...p, open: false }))}
        showToast={showToast}
      />
    </div>
  );
}