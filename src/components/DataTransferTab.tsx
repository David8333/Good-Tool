import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  AlertCircle,
} from 'lucide-react';

interface DataTransferTabProps {
  stats: {
    totalRecipes: number;
    favoriteCount: number;
    customRecipeCount: number;
    savedPlanCount: number;
    shoppingItemCount: number;
  };
  onExportJson: () => void;
  onImportJson: (file: File, mode: 'merge' | 'replace') => Promise<{ success: boolean; message: string }>;
  onExportExcel: () => void;
  onDownloadExcelTemplate: () => void;
  onImportExcel: (file: File) => Promise<{ success: boolean; message: string }>;
  onResetAllData: () => void;
}

export const DataTransferTab: React.FC<DataTransferTabProps> = ({
  stats,
  onExportJson,
  onImportJson,
  onExportExcel,
  onDownloadExcelTemplate,
  onImportExcel,
  onResetAllData,
}) => {
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  const [jsonImportMode, setJsonImportMode] = useState<'merge' | 'replace'>('merge');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleJsonFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onImportJson(file, jsonImportMode);
    setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
    e.target.value = '';
  };

  const handleExcelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onImportExcel(file);
    setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 md:p-6 space-y-5">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-900">
            資料備份、匯出與匯入
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            所有收藏、私房食譜與採買清單皆自動儲存在本機瀏覽器，並可隨時透過 JSON 或 Excel（.xlsx）在手機、平板與電腦之間自由轉移。
          </p>
        </div>

        {/* Clean Tabular Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-zinc-200">
          <div>
            <div className="text-xs text-zinc-500">已收藏食譜</div>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1">
              {stats.favoriteCount}
              <span className="text-xs font-normal text-zinc-400 ml-1">道</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">自訂私房食譜</div>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1">
              {stats.customRecipeCount}
              <span className="text-xs font-normal text-zinc-400 ml-1">道</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">已儲存套餐</div>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1">
              {stats.savedPlanCount}
              <span className="text-xs font-normal text-zinc-400 ml-1">組</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">目前採買項目</div>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1">
              {stats.shoppingItemCount}
              <span className="text-xs font-normal text-zinc-400 ml-1">項</span>
            </div>
          </div>
        </div>
      </div>

      {/* Operation Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-3 p-4 rounded-2xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-[#1F5E4B]/[0.06] border-[#1F5E4B]/20 text-[#1F5E4B]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{feedback.text}</span>
        </div>
      )}

      {/* Two-Column Transfer Cards: JSON & Excel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* JSON Card */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-zinc-900 font-semibold text-base">
              <FileJson className="w-5 h-5 text-[#1F5E4B]" />
              JSON 完整資料備份與還原
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">
              完整保存你的收藏清單、自訂食譜、已儲存套餐、目前菜單與採買勾選狀態，最適合跨裝置同步（例如電腦整理好傳到手機看）。
            </p>

            <div className="pt-2 space-y-2">
              <div className="text-xs font-medium text-zinc-700">JSON 匯入方式</div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setJsonImportMode('merge')}
                  className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors ${
                    jsonImportMode === 'merge'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  合併新增（保留現有）
                </button>
                <button
                  type="button"
                  onClick={() => setJsonImportMode('replace')}
                  className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors ${
                    jsonImportMode === 'replace'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  完整覆蓋還原
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-4 border-t border-zinc-100">
            <button
              type="button"
              onClick={onExportJson}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              匯出 JSON 備份
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white text-zinc-800 border border-zinc-300 text-sm font-medium hover:bg-zinc-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Upload className="w-4 h-4 shrink-0" />
              匯入 JSON 檔案
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleJsonFileChange}
              className="hidden"
            />
          </div>
        </section>

        {/* Excel Card */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-zinc-900 font-semibold text-base">
              <FileSpreadsheet className="w-5 h-5 text-[#1F5E4B]" />
              Excel（.xlsx）食譜與採買表
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">
              一鍵匯出包含「採買清單」、「今日菜單」、「收藏與自訂食譜」、「已存套餐紀錄」四個分頁的標準 Excel 活頁簿；也能在 Excel 批次編輯私房食譜後再匯入系統。
            </p>

            <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 space-y-1 leading-relaxed">
              <div className="font-medium text-zinc-800">Excel 批次匯入格式提示：</div>
              <div>
                食材欄位使用 <code className="font-mono text-zinc-900">名稱:數量:單位;</code>（例：<code className="font-mono text-zinc-900">雞蛋:3:顆; 番茄:2:顆</code>），步驟使用 <code className="font-mono text-zinc-900">|</code> 分隔。
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-zinc-100">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={onExportExcel}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1F5E4B] text-white text-sm font-medium hover:bg-[#194d3d] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                匯出 Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={() => excelInputRef.current?.click()}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white text-zinc-800 border border-zinc-300 text-sm font-medium hover:bg-zinc-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Upload className="w-4 h-4 shrink-0" />
                匯入 Excel (.xlsx)
              </button>
              <input
                ref={excelInputRef}
                type="file"
                accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                onChange={handleExcelFileChange}
                className="hidden"
              />
            </div>
            <button
              type="button"
              onClick={onDownloadExcelTemplate}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              下載空白 Excel 匯入範本（含範例格式）
            </button>
          </div>
        </section>
      </div>

      {/* Reset Local Data Section */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">重置本機儲存資料</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            清除目前瀏覽器中的收藏、自訂食譜與採買清單，恢復為內建 360 道台灣新手食譜預設狀態。
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-100 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            恢復預設狀態
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                setConfirmReset(false);
                setFeedback({ type: 'success', text: '已恢復為初始預設狀態，建議隨時匯出備份。' });
              }}
              className="px-4 py-2 min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700 whitespace-nowrap"
            >
              確定清除並重置
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-2 min-h-[44px] rounded-xl border border-zinc-300 text-xs font-medium text-zinc-600 hover:bg-zinc-100 whitespace-nowrap"
            >
              取消
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
