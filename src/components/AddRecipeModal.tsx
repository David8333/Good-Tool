import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { AISLE_LABELS, AISLE_ORDER, MEAT_PROTEIN_LABELS } from '../data/taiwanRecipes';
import {
  AisleCategory,
  CuisineType,
  DifficultyLevel,
  DishCategory,
  IngredientItem,
  MeatProteinType,
  PrepStep,
  Recipe,
} from '../types/recipe';
import { normalizeDishNameForYouTube } from '../utils/youtubeQuery';

interface AddRecipeModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (recipe: Recipe) => void;
}

const MEAT_OPTIONS: MeatProteinType[] = ['chicken', 'pork', 'beef', 'duck', 'lamb'];

export const AddRecipeModal: React.FC<AddRecipeModalProps> = ({ open, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState<CuisineType>('chinese');
  const [category, setCategory] = useState<DishCategory>('main');
  const [primaryProtein, setPrimaryProtein] = useState<MeatProteinType>('chicken');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('新手零失敗');
  const [cookTimeMin, setCookTimeMin] = useState(15);
  const [cookware, setCookware] = useState('平底鍋');
  const [summary, setSummary] = useState('');
  const [beginnerTip, setBeginnerTip] = useState('');
  const [ytChannel, setYtChannel] = useState('');
  const [ytUrlOrQuery, setYtUrlOrQuery] = useState('');
  const [ingredients, setIngredients] = useState<IngredientItem[]>([
    { name: '', amount: 1, unit: '份', aisle: 'produce', isPantryStaple: false },
  ]);
  const [prepStepsText, setPrepStepsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const updateIngredient = (idx: number, patch: Partial<IngredientItem>) => {
    setIngredients((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addIngredientRow = () => {
    setIngredients((prev) => [
      ...prev,
      { name: '', amount: 1, unit: '份', aisle: 'produce', isPantryStaple: false },
    ]);
  };

  const removeIngredientRow = (idx: number) => {
    setIngredients((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('請輸入菜色名稱');
      return;
    }

    const validIngredients = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        ...i,
        name: i.name.trim(),
        unit: i.unit.trim() || '份',
        amount: Number(i.amount) > 0 ? Number(i.amount) : 1,
        isPantryStaple: i.aisle === 'seasoning',
      }));

    if (validIngredients.length === 0) {
      setError('請至少輸入一項食材');
      return;
    }

    const prepLines = prepStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const prepSteps: PrepStep[] =
      prepLines.length > 0
        ? prepLines.map((line) => ({
            text: line,
            videoLabel: line.length > 14 ? `${line.slice(0, 14)}…` : line,
            videoChannel: ytChannel.trim() || '中文備料教學',
            videoQuery: `${line.slice(0, 18)} 教學`,
          }))
        : [
            {
              text: `${validIngredients[0].name}洗淨並依食譜切成適當大小。`,
              videoLabel: `${validIngredients[0].name}前處理備料`,
              videoChannel: ytChannel.trim() || '中文備料教學',
              videoQuery: `${validIngredients[0].name} 處理 切法 教學`,
            },
          ];

    const steps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const ytTrim = ytUrlOrQuery.trim();
    const isUrl = /^https?:\/\//i.test(ytTrim);
    const defaultQuery = normalizeDishNameForYouTube(trimmedName);

    const newRecipe: Recipe = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      cuisine,
      category,
      primaryProtein: category === 'main' ? primaryProtein : undefined,
      difficulty,
      cookTimeMin: Math.max(3, Number(cookTimeMin) || 15),
      cookware: cookware.trim() || '平底鍋',
      summary: summary.trim() || '自訂家常食譜，依人數自動換算採買份量。',
      keyIngredients: validIngredients.slice(0, 4).map((i) => i.name),
      ingredients: validIngredients,
      prepSteps,
      steps: steps.length > 0 ? steps : ['備妥所需食材並洗淨。', '依序下鍋烹調至熟透即可上桌。'],
      beginnerTip: beginnerTip.trim() || '可依家中口味彈性微調鹹淡。',
      youtube: {
        channel: ytChannel.trim() || 'YouTube 中文做法',
        title: `${trimmedName}｜中文教學影片`,
        searchQuery: isUrl ? defaultQuery : ytTrim || defaultQuery,
        customUrl: isUrl ? ytTrim : undefined,
      },
      isCustom: true,
    };

    onSave(newRecipe);
    setName('');
    setSummary('');
    setBeginnerTip('');
    setYtChannel('');
    setYtUrlOrQuery('');
    setPrepStepsText('');
    setStepsText('');
    setIngredients([{ name: '', amount: 1, unit: '份', aisle: 'produce', isPantryStaple: false }]);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-zinc-950/45 backdrop-blur-[2px] p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-recipe-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-t-3xl md:rounded-2xl border border-zinc-200 overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 md:px-7 py-4 border-b border-zinc-200">
          <div>
            <h2 id="add-recipe-title" className="text-lg font-semibold text-zinc-900">
              新增自訂私房食譜
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              份量請以「2 人標準份」填寫，系統會自動依人數換算並支援 JSON / Excel 匯出
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 md:px-7 py-5 space-y-5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">菜名 *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：阿嬤的滷肉燥、氣炸椒鹽杏鮑菇"
                className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">料理風格</label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value as CuisineType)}
                className="w-full h-11 px-3 rounded-xl border border-zinc-300 text-sm bg-white focus:outline-none focus:border-[#1F5E4B]"
              >
                <option value="chinese">中式家常</option>
                <option value="japanese">日式定食</option>
                <option value="western">西式簡餐</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">餐點分類</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DishCategory)}
                className="w-full h-11 px-3 rounded-xl border border-zinc-300 text-sm bg-white focus:outline-none focus:border-[#1F5E4B]"
              >
                <option value="main">肉類主菜</option>
                <option value="side">配菜</option>
                <option value="soup">湯品</option>
              </select>
            </div>

            {category === 'main' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">主菜肉類 *</label>
                <div className="grid grid-cols-5 gap-2">
                  {MEAT_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPrimaryProtein(m)}
                      className={`min-h-[40px] rounded-xl text-xs font-medium border transition-colors ${
                        primaryProtein === m
                          ? 'bg-[#1F5E4B] text-white border-[#1F5E4B]'
                          : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400'
                      }`}
                    >
                      {MEAT_PROTEIN_LABELS[m]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">難度</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full h-11 px-3 rounded-xl border border-zinc-300 text-sm bg-white focus:outline-none focus:border-[#1F5E4B]"
              >
                <option value="新手零失敗">新手零失敗</option>
                <option value="入門簡單">入門簡單</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">時間（分鐘）</label>
                <input
                  type="number"
                  min={3}
                  max={180}
                  value={cookTimeMin}
                  onChange={(e) => setCookTimeMin(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-[#1F5E4B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">主要鍋具</label>
                <input
                  type="text"
                  value={cookware}
                  onChange={(e) => setCookware(e.target.value)}
                  placeholder="平底鍋"
                  className="w-full h-11 px-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-zinc-700">食材明細（以 2 人份計）*</label>
              <button
                type="button"
                onClick={addIngredientRow}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1F5E4B] hover:underline py-1"
              >
                <Plus className="w-3.5 h-3.5" />
                新增食材
              </button>
            </div>
            <div className="space-y-2.5">
              {ingredients.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center p-2.5 sm:p-0 rounded-xl sm:rounded-none bg-zinc-50 sm:bg-transparent border border-zinc-200 sm:border-0"
                >
                  <input
                    type="text"
                    placeholder="食材名稱"
                    value={item.name}
                    onChange={(e) => updateIngredient(idx, { name: e.target.value })}
                    className="col-span-10 sm:col-span-4 h-10 px-2.5 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-[#1F5E4B]"
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(idx)}
                    aria-label="移除這行食材"
                    className="col-span-2 sm:col-span-1 sm:order-last h-10 flex items-center justify-center text-zinc-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    step="0.25"
                    min="0.25"
                    placeholder="量"
                    value={item.amount}
                    onChange={(e) => updateIngredient(idx, { amount: Number(e.target.value) })}
                    className="col-span-3 sm:col-span-2 h-10 px-2 rounded-lg border border-zinc-300 bg-white text-sm tabular-nums focus:outline-none focus:border-[#1F5E4B]"
                  />
                  <input
                    type="text"
                    placeholder="單位"
                    value={item.unit}
                    onChange={(e) => updateIngredient(idx, { unit: e.target.value })}
                    className="col-span-3 sm:col-span-2 h-10 px-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-[#1F5E4B]"
                  />
                  <select
                    value={item.aisle}
                    onChange={(e) => updateIngredient(idx, { aisle: e.target.value as AisleCategory })}
                    className="col-span-6 sm:col-span-3 h-10 px-2 rounded-lg border border-zinc-300 text-xs bg-white focus:outline-none focus:border-[#1F5E4B]"
                  >
                    {AISLE_ORDER.map((a) => (
                      <option key={a} value={a}>
                        {AISLE_LABELS[a]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              備料步驟（每行一步，自動配對中文教學影片）
            </label>
            <textarea
              rows={3}
              value={prepStepsText}
              onChange={(e) => setPrepStepsText(e.target.value)}
              placeholder={'去骨雞腿排擦乾水分切一口大小\n蒜頭拍扁去皮、洋蔥逆紋切絲'}
              className="w-full p-3 rounded-xl border border-zinc-300 text-sm leading-relaxed focus:outline-none focus:border-[#1F5E4B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              料理步驟（每行輸入一個步驟）
            </label>
            <textarea
              rows={4}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={'1. 熱鍋少油，皮面朝下煎至金黃\n2. 爆香蒜頭與洋蔥...\n3. 淋上醬汁收乾即可起鍋'}
              className="w-full p-3 rounded-xl border border-zinc-300 text-sm leading-relaxed focus:outline-none focus:border-[#1F5E4B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                YouTube 教學連結或搜尋關鍵字（選填）
              </label>
              <input
                type="text"
                value={ytUrlOrQuery}
                onChange={(e) => setYtUrlOrQuery(e.target.value)}
                placeholder="貼上 https://youtu.be/... 或搜尋詞"
                className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                推薦頻道名稱（選填）
              </label>
              <input
                type="text"
                value={ytChannel}
                onChange={(e) => setYtChannel(e.target.value)}
                placeholder="例如：阿慶師、MASA"
                className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">新手小撇步（選填）</label>
            <input
              type="text"
              value={beginnerTip}
              onChange={(e) => setBeginnerTip(e.target.value)}
              placeholder="例如：起鍋前淋少許香油更提味"
              className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-[#1F5E4B]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-200 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-100"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium bg-[#1F5E4B] text-white hover:bg-[#194d3d] transition-colors"
            >
              儲存並加入收藏
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
