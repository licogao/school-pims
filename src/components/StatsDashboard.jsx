import { useState, useMemo } from 'react';
import {
  FolderOpen,
  CheckCircle2,
  Clock,
  HeartPulse,
  BarChart3,
  ChevronDown,
} from 'lucide-react';
import { DEPARTMENTS } from '../config/constants';

export default function StatsDashboard({
  isAdmin,
  activeItems = [],
  allSchoolActiveItems = [],
  onSelectDept,
}) {
  const [showProgress, setShowProgress] = useState(true);

  const stats = useMemo(() => {
    const confirmed = activeItems.filter((i) => i.reviewStatus === 'confirmed').length;
    const pending = activeItems.filter((i) => i.reviewStatus === 'pending').length;
    const sensitive = activeItems.filter((i) => i.hasSensitiveData).length;
    const pct = activeItems.length ? Math.round((confirmed / activeItems.length) * 100) : 0;
    return { total: activeItems.length, confirmed, pending, sensitive, pct };
  }, [activeItems]);

  return (
    <div className="space-y-4">
      {/* 4 張主要統計卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              {isAdmin ? '全校盤點項目' : '我的盤點項目'}
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <FolderOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">已完成確認</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-3xl font-bold text-emerald-600">{stats.confirmed}</p>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {stats.pct}%
              </span>
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">待確認項目</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{stats.pending}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">含特種敏感個資</p>
            <p className="text-3xl font-bold text-rose-600 mt-1">{stats.sensitive}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <HeartPulse className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 管理員專用：各處室填報進度總覽 */}
      {isAdmin && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowProgress((p) => !p)}
            className="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <BarChart3 className="w-4 h-4 text-brand-700" />
              <span>全校各處室盤點進度總覽（管理員專用）</span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform ${
                showProgress ? '' : 'rotate-180'
              }`}
            />
          </button>

          {showProgress && (
            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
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
                    onClick={() => onSelectDept(d.name)}
                    className="text-left p-3 rounded-lg border border-slate-200 hover:border-brand-500 hover:bg-brand-50/30 transition-all bg-white cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                      <span>{d.name}</span>
                      <span
                        className={
                          dItems.length && dPct === 100 ? 'text-emerald-600' : 'text-slate-500'
                        }
                      >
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
    </div>
  );
}