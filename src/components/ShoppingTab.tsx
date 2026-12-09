import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AISLE_LABELS, AISLE_ORDER, APPETITE_LABELS } from '../data/taiwanRecipes';
import { AisleCategory, GeneratedMeal, ShoppingListItem } from '../types/recipe';
import { formatAmount } from '../utils/mealPlanner';

interface ShoppingTabProps {
  currentMeal: GeneratedMeal | null;
  items: ShoppingListItem[];
  hidePantryStaples: boolean;
  onToggleHidePantry: () => void;
  onToggleItem: (id: string) => void;
  onAddManualItem: (item: { name: string; amount: number; unit: string; aisle: AisleCategory }) => void;
  onRemoveManualItem: (id: string) => void;
  onClearChecked: () => void;
  onExportExcel: () => void;
  onGoToPlanner: () => void;
}

export const ShoppingTab: React.FC<ShoppingTabProps> = ({
  currentMeal,
  items,
  hidePantryStaples,
  onToggleHidePantry,
  onToggleItem,
  onAddManualItem,
  onRemoveManualItem,
  onClearChecked,
  onExportExcel,
  onGoToPlanner,
}) => {
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('1');
  const [newUnit, setNewUnit] = useState('份');
  const [newAisle, setNewAisle] = useState<AisleCategory>('produce');
  const [copied, setCopied] = useState(false);

  const visibleItems = hidePantryStaples
    ? items.filter((i) => !i.isPantryStaple || i.isManual)
    : items;

  const totalCount = visibleItems.length;
  const checkedCount = visibleItems.filter((i) => i.checked).length;
  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  const grouped = AISLE_ORDER.map((aisle) => ({
    aisle,
    label: AISLE_LABELS[aisle],
    items: visibleItems.filter((item) => item.aisle === aisle),
  })).filter((g) => g.items.length > 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddManualItem({
      name: trimmed,
      amount: Math.max(0.25, Number(newAmount) || 1),
      unit: newUnit.trim() || '份',
      aisle: newAisle,
    });
    setNewName('');
    setNewAmount('1');
    setNewUnit('份');
  };

  const handleCopyList = async () => {
    const lines: string[] = [];
    if (currentMeal) {
      lines.push(
        `【日日開煮採買清單】${currentMeal.people}人份（${APPETITE_LABELS[currentMeal.appetite]} / ${currentMeal.comboLabel}）`
      );
    } else {
      lines.push('【日日開煮採買清單】');
    }
    lines.push('');

    grouped.forEach((group) => {
      lines.push(`■ ${group.label}`);
      group.items.forEach((item) => {
        const mark = item.checked ? '[x]' : '[ ]';
        lines.push(`${mark} ${item.name} ${formatAmount(item.amount)}${item.unit}`);
      });
      lines.push('');
    });

    try {
      await navigator.clipboard.writeText(lines.join('\n').trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via textarea for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = lines.join('\n').trim();
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 md:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500">
              {currentMeal ? (
                <>
                  <span className="tabular-nums">{currentMeal.people} 人份</span>
                  <span aria-hidden="true">·</span>
                  <span>{APPETITE_LABELS[currentMeal.appetite]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentMeal.comboLabel}</span>
                </>
              ) : (
                <span>依今日菜單自動彙整相同食材並加總份量</span>
              )}
            </div>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-900 mt-1">
              超市與市場採買清單
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyList}
              disabled={visibleItems.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? '已複製文字' : '複製給 LINE'}
            </button>
            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white text-zinc-800 border border-zinc-300 text-sm font-medium hover:bg-zinc-50 transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#1F5E4B]" />
              匯出 Excel
            </button>
          </div>
        </div>

        {/* Progress & Controls Strip */}
        <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-md space-y-1.5">
            <div className="flex items-center justify-between text-xs text-zinc-600 tabular-nums">
              <span>採買進度</span>
              <span>
                已購 {checkedCount} / 共 {totalCount} 項（{progressPct}%）
              </span>
            </div>
            <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1F5E4B] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer min-h-[40px] select-none">
              <input
                type="checkbox"
                checked={hidePantryStaples}
                onChange={onToggleHidePantry}
                className="w-4 h-4 rounded accent-[#1F5E4B]"
              />
              隱藏家中常備調味（鹽、醬油、油等）
            </label>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onClearChecked}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 py-2 px-2.5 rounded-lg hover:bg-zinc-100 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                取消全部勾選
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Add Custom Item Bar */}
      <form
        onSubmit={handleAddSubmit}
        className="bg-white border border-zinc-200 rounded-2xl p-4 md:p-5"
      >
        <div className="text-xs font-medium text-zinc-700 mb-3">順手補買其他日用品或食材</div>
        <div className="grid grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="輸入品項（例如：白米、鮮奶、水果）"
            className="col-span-12 sm:col-span-5 h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
          />
          <input
            type="number"
            step="0.5"
            min="0.25"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="數量"
            className="col-span-4 sm:col-span-2 h-11 px-3 rounded-xl border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-[#1F5E4B]"
          />
          <input
            type="text"
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
            placeholder="單位"
            className="col-span-4 sm:col-span-1 h-11 px-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
          />
          <select
            value={newAisle}
            onChange={(e) => setNewAisle(e.target.value as AisleCategory)}
            className="col-span-4 sm:col-span-2 h-11 px-2.5 rounded-xl border border-zinc-300 text-xs bg-white focus:outline-none focus:border-[#1F5E4B]"
          >
            {AISLE_ORDER.map((a) => (
              <option key={a} value={a}>
                {AISLE_LABELS[a]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="col-span-12 sm:col-span-2 h-11 px-4 rounded-xl bg-[#1F5E4B] text-white text-sm font-medium hover:bg-[#194d3d] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            加入清單
          </button>
        </div>
      </form>

      {/* Grouped Supermarket Aisles */}
      {grouped.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-medium text-zinc-900">目前沒有需要顯示的採買項目</p>
          <p className="text-sm text-zinc-500">
            先到「今日菜單」隨機產生一組幾菜幾湯，系統就會自動換算並合併所有食材。
          </p>
          <button
            type="button"
            onClick={onGoToPlanner}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1F5E4B] text-white text-sm font-medium hover:bg-[#194d3d]"
          >
            前往產生今日菜單
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {grouped.map((group) => {
            const doneInGroup = group.items.filter((i) => i.checked).length;
            return (
              <section
                key={group.aisle}
                className="bg-white border border-zinc-200 rounded-2xl overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-900">{group.label}</h2>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {doneInGroup} / {group.items.length}
                  </span>
                </div>

                <ul className="divide-y divide-zinc-100">
                  {group.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-2 hover:bg-zinc-50/80 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleItem(item.id)}
                        className="flex items-center gap-3.5 flex-1 min-w-0 min-h-[48px] text-left"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? 'bg-[#1F5E4B] border-[#1F5E4B] text-white'
                              : 'bg-white border-zinc-300'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium truncate ${
                              item.checked ? 'line-through text-zinc-400' : 'text-zinc-900'
                            }`}
                          >
                            {item.name}
                          </div>
                          <div className="text-xs text-zinc-400 truncate mt-0.5">
                            {item.isManual
                              ? '手動新增'
                              : `用於：${item.fromDishes.join('、')}`}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono text-sm tabular-nums ${
                            item.checked ? 'text-zinc-400 line-through' : 'text-zinc-800 font-medium'
                          }`}
                        >
                          {formatAmount(item.amount)} {item.unit}
                        </span>
                        {item.isManual && (
                          <button
                            type="button"
                            onClick={() => onRemoveManualItem(item.id)}
                            aria-label={`刪除 ${item.name}`}
                            className="min-h-[40px] min-w-[36px] flex items-center justify-center text-zinc-400 hover:text-red-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
