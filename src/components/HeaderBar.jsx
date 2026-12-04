import {
  ShieldCheck,
  Calendar,
  Lock,
  Settings,
  Edit2,
  LogOut,
  ClipboardList,
  ShieldAlert,
} from 'lucide-react';

export default function HeaderBar({
  activeTab,
  onTabChange,
  selectedYear,
  sortedYears = [],
  isYearLocked,
  onYearChange,
  isAdmin,
  onOpenAdmin,
  userName,
  userDept,
  onOpenDeptModal,
  onLogout,
}) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* 左側校名與系統標題 */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              長榮女中｜個資管理系統
            </h1>
            <p className="text-xs text-slate-500 hidden lg:block">
              跨年度個資盤點與風險評鑑平台
            </p>
          </div>
        </div>

        {/* 中央主功能分頁切換（桌面版） */}
        <nav className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => onTabChange('inventory')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'inventory'
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>個資盤點</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('risk')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'risk'
                ? 'bg-white text-amber-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>風險管理</span>
          </button>
        </nav>

        {/* 右側學年度、管理員與個人資訊 */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200">
            <Calendar className="w-4 h-4 text-brand-700 shrink-0" />
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="bg-transparent text-sm font-bold text-slate-800 focus:outline-none cursor-pointer pr-1"
            >
              {sortedYears.map((y) => (
                <option key={y} value={y}>
                  {y} 學年度
                </option>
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
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden xl:inline">年度管理</span>
            </button>
          )}

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="text-right hidden sm:block leading-tight">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-sm font-bold text-slate-800">{userName}</span>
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
                onClick={onOpenDeptModal}
                className="text-xs text-slate-500 hover:text-brand-700 flex items-center justify-end gap-1 ml-auto cursor-pointer"
                title="點擊修改姓名或所屬處室"
              >
                <span>{userDept || '未設定單位'}</span>
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="登出系統"
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 手機與平板版分頁切換列 */}
      <div className="md:hidden border-t border-slate-200 bg-slate-50 px-4 py-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onTabChange('inventory')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold cursor-pointer ${
            activeTab === 'inventory'
              ? 'bg-brand-700 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>個資盤點</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('risk')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold cursor-pointer ${
            activeTab === 'risk'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>風險管理</span>
        </button>
      </div>
    </header>
  );
}