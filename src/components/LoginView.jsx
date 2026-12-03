import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { ALLOWED_DOMAIN } from '../config/constants';

export default function LoginView({ onLogin }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-teal-50/40 to-slate-100">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden">
        <div className="bg-brand-800 px-8 py-7 text-white relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-36 h-36 bg-brand-700/60 rounded-full blur-xl" />
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20 shrink-0">
              <ShieldCheck className="w-7 h-7 text-teal-200" />
            </div>
            <div>
              <p className="text-teal-200 text-xs font-medium tracking-wider">
                臺南市私立長榮女子高級中學
              </p>
              <h1 className="text-xl font-bold tracking-tight mt-0.5">
                校園個人資料盤點管理系統
              </h1>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 items-start">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-sm text-rose-900 leading-relaxed">
              <p className="font-bold text-rose-700 mb-0.5">
                資安提醒：嚴禁輸入任何真實個人資料
              </p>
              <p className="text-rose-800/90 text-xs">
                本系統僅盤點「檔案名稱與保管方式」，請勿於任何欄位填寫真實學生或教職員之姓名、身分證字號、電話等敏感資訊。
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onLogin}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-semibold py-3.5 px-5 rounded-xl border-2 border-slate-200 hover:border-brand-500 transition-all shadow-sm cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>使用長榮女中 Google 帳號登入</span>
            </button>

            <p className="text-center text-xs text-slate-500">
              僅限校內信箱{' '}
              <span className="font-mono font-semibold text-brand-700">
                {ALLOWED_DOMAIN}
              </span>{' '}
              登入使用
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}