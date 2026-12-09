import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Heart,
  Minus,
  PlayCircle,
  Plus,
  RefreshCw,
  ShoppingBasket,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react';
import {
  APPETITE_LABELS,
  CATEGORY_LABELS,
  COMMON_TAIWAN_INGREDIENTS,
  CUISINE_IMAGES,
  CUISINE_LABELS,
  CUISINE_SHORT_LABELS,
  HERO_IMAGE,
  MEAT_PROTEIN_LABELS,
} from '../data/taiwanRecipes';
import {
  AppetiteLevel,
  CuisineFilter,
  DishCategory,
  GeneratedMeal,
  MealPlanConfig,
  Recipe,
} from '../types/recipe';
import {
  formatComboLabel,
  getPrepStepYouTubeUrl,
  getRecommendedCombo,
  getYouTubeUrl,
} from '../utils/mealPlanner';

interface PlannerTabProps {
  config: MealPlanConfig;
  currentMeal: GeneratedMeal | null;
  currentDishes: Recipe[];
  favoriteIds: Set<string>;
  onChangeConfig: (next: MealPlanConfig) => void;
  onGenerate: () => void;
  onSwapDish: (dishId: string) => void;
  onToggleFavorite: (dishId: string) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onSaveCurrentPlan: (title: string) => void;
  onGoToShopping: () => void;
}

const CUISINE_OPTIONS: CuisineFilter[] = ['all', 'chinese', 'japanese', 'western'];
const APPETITE_OPTIONS: AppetiteLevel[] = ['light', 'normal', 'hearty'];

export const PlannerTab: React.FC<PlannerTabProps> = ({
  config,
  currentMeal,
  currentDishes,
  favoriteIds,
  onChangeConfig,
  onGenerate,
  onSwapDish,
  onToggleFavorite,
  onSelectRecipe,
  onSaveCurrentPlan,
  onGoToShopping,
}) => {
  const [showIngredientsDrawer, setShowIngredientsDrawer] = useState(false);
  const [showCustomCounts, setShowCustomCounts] = useState(config.customCounts);
  const [justSavedPlan, setJustSavedPlan] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const recommended = getRecommendedCombo(config.people, config.appetite);
  const activeMainCount = config.customCounts ? config.mainCount : recommended.mainCount;
  const activeSideCount = config.customCounts ? config.sideCount : recommended.sideCount;
  const activeSoupCount = config.customCounts ? config.soupCount : recommended.soupCount;
  const activeComboLabel = formatComboLabel(activeMainCount, activeSideCount, activeSoupCount);

  const activeVisualImage =
    config.cuisine === 'all' ? HERO_IMAGE : CUISINE_IMAGES[config.cuisine];

  const handlePeopleChange = (nextPeople: number) => {
    const clamped = Math.max(1, Math.min(8, nextPeople));
    const rec = getRecommendedCombo(clamped, config.appetite);
    onChangeConfig({
      ...config,
      people: clamped,
      mainCount: config.customCounts ? config.mainCount : rec.mainCount,
      sideCount: config.customCounts ? config.sideCount : rec.sideCount,
      soupCount: config.customCounts ? config.soupCount : rec.soupCount,
    });
  };

  const handleAppetiteChange = (nextAppetite: AppetiteLevel) => {
    const rec = getRecommendedCombo(config.people, nextAppetite);
    onChangeConfig({
      ...config,
      appetite: nextAppetite,
      mainCount: config.customCounts ? config.mainCount : rec.mainCount,
      sideCount: config.customCounts ? config.sideCount : rec.sideCount,
      soupCount: config.customCounts ? config.soupCount : rec.soupCount,
    });
  };

  const handleToggleCustomCounts = () => {
    const nextState = !showCustomCounts;
    setShowCustomCounts(nextState);
    if (!nextState) {
      onChangeConfig({
        ...config,
        customCounts: false,
        mainCount: recommended.mainCount,
        sideCount: recommended.sideCount,
        soupCount: recommended.soupCount,
      });
    } else {
      onChangeConfig({
        ...config,
        customCounts: true,
        mainCount: activeMainCount,
        sideCount: activeSideCount,
        soupCount: activeSoupCount,
      });
    }
  };

  const adjustCount = (field: 'mainCount' | 'sideCount' | 'soupCount', delta: number) => {
    const limits = { mainCount: [0, 4], sideCount: [0, 4], soupCount: [0, 2] };
    const [min, max] = limits[field];
    const current = field === 'mainCount' ? activeMainCount : field === 'sideCount' ? activeSideCount : activeSoupCount;
    const nextVal = Math.max(min, Math.min(max, current + delta));
    onChangeConfig({
      ...config,
      customCounts: true,
      mainCount: field === 'mainCount' ? nextVal : activeMainCount,
      sideCount: field === 'sideCount' ? nextVal : activeSideCount,
      soupCount: field === 'soupCount' ? nextVal : activeSoupCount,
    });
  };

  const togglePreferredIngredient = (ingredient: string) => {
    const exists = config.preferredIngredients.includes(ingredient);
    onChangeConfig({
      ...config,
      preferredIngredients: exists
        ? config.preferredIngredients.filter((item) => item !== ingredient)
        : [...config.preferredIngredients, ingredient],
    });
  };

  const handleSavePlanClick = () => {
    if (!currentMeal || currentDishes.length === 0) return;
    const today = new Date();
    const label = `${today.getMonth() + 1}/${today.getDate()} ${CUISINE_LABELS[currentMeal.cuisine]} ${currentMeal.comboLabel}`;
    onSaveCurrentPlan(label);
    setJustSavedPlan(true);
    setTimeout(() => setJustSavedPlan(false), 2200);
  };

  const totalCookTime = currentDishes.reduce((sum, d) => sum + d.cookTimeMin, 0);
  const rawGroupedDishes: { category: DishCategory; title: string; items: Recipe[] }[] = [
    { category: 'main', title: '主菜', items: currentDishes.filter((d) => d.category === 'main') },
    { category: 'side', title: '配菜', items: currentDishes.filter((d) => d.category === 'side') },
    { category: 'soup', title: '湯品', items: currentDishes.filter((d) => d.category === 'soup') },
  ];
  const groupedDishes = rawGroupedDishes.filter((g) => g.items.length > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Column: Meal Generator Controls */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 md:p-6 space-y-6">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
              今天想煮什麼？
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              內建 360 道台灣常見食材新手食譜（中、日、西式各 120 道），主菜皆為肉類，每步備料附中文教學影片。
            </p>
          </div>

          {/* 1. Cuisine Filter */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-zinc-700">料理風格</label>
            <div className="grid grid-cols-2 gap-2">
              {CUISINE_OPTIONS.map((c) => {
                const active = config.cuisine === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setHeroImgError(false);
                      onChangeConfig({ ...config, cuisine: c });
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1F5E4B] text-white border-[#1F5E4B]'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400 hover:text-zinc-900'
                    }`}
                  >
                    {CUISINE_LABELS[c]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. People Count */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-700">用餐人數</label>
              <span className="text-xs text-zinc-500 tabular-nums">
                食材份量自動換算 {recommended.portionMultiplier}x
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl border border-zinc-200 bg-zinc-50">
              <button
                type="button"
                onClick={() => handlePeopleChange(config.people - 1)}
                disabled={config.people <= 1}
                aria-label="減少人數"
                className="min-h-[40px] min-w-[44px] flex items-center justify-center rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <div className="text-center">
                <span className="text-lg font-semibold text-zinc-900 tabular-nums">
                  {config.people}
                </span>
                <span className="text-sm text-zinc-600 ml-1">人</span>
              </div>
              <button
                type="button"
                onClick={() => handlePeopleChange(config.people + 1)}
                disabled={config.people >= 8}
                aria-label="增加人數"
                className="min-h-[40px] min-w-[44px] flex items-center justify-center rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. Appetite Level */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-zinc-700">食量評估</label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-100 rounded-xl">
              {APPETITE_OPTIONS.map((level) => {
                const active = config.appetite === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleAppetiteChange(level)}
                    className={`min-h-[40px] px-2 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {APPETITE_LABELS[level]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Auto Combo Preview & Optional Override */}
          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs text-zinc-500">建議配置</div>
                <div className="text-base font-semibold text-zinc-900 tabular-nums mt-0.5">
                  {activeComboLabel}
                  <span className="text-xs font-normal text-zinc-500 ml-2">
                    ({activeMainCount} 主菜 · {activeSideCount} 配菜 · {activeSoupCount} 湯)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleCustomCounts}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 py-2 px-2.5 rounded-lg hover:bg-zinc-100 transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {showCustomCounts ? '恢復自動' : '微調菜數'}
              </button>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">{recommended.description}</p>

            {showCustomCounts && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { label: '主菜', field: 'mainCount' as const, val: activeMainCount },
                  { label: '配菜', field: 'sideCount' as const, val: activeSideCount },
                  { label: '湯品', field: 'soupCount' as const, val: activeSoupCount },
                ].map((item) => (
                  <div
                    key={item.field}
                    className="flex flex-col items-center p-2 rounded-xl border border-zinc-200 bg-zinc-50"
                  >
                    <span className="text-xs text-zinc-500 mb-1.5">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustCount(item.field, -1)}
                        aria-label={`減少${item.label}`}
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-semibold tabular-nums w-4 text-center">
                        {item.val}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(item.field, 1)}
                        aria-label={`增加${item.label}`}
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 5. Fridge Ingredients Selector (Taiwan Common Ingredients) */}
          <div className="pt-4 border-t border-zinc-200">
            <button
              type="button"
              onClick={() => setShowIngredientsDrawer((prev) => !prev)}
              className="w-full flex items-center justify-between text-left py-1 min-h-[40px]"
            >
              <div>
                <div className="text-xs font-medium text-zinc-800">
                  冰箱現有台灣食材（選填）
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  {config.preferredIngredients.length > 0
                    ? `已選 ${config.preferredIngredients.length} 項：${config.preferredIngredients.slice(0, 3).join('、')}${config.preferredIngredients.length > 3 ? '…' : ''}`
                    : '點選想消耗的食材，系統會優先配對食譜'}
                </div>
              </div>
              {showIngredientsDrawer ? (
                <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
              )}
            </button>

            {showIngredientsDrawer && (
              <div className="mt-3 space-y-3.5">
                {COMMON_TAIWAN_INGREDIENTS.map((group) => (
                  <div key={group.group}>
                    <div className="text-[11px] font-medium text-zinc-500 mb-1.5">
                      {group.group}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((ing) => {
                        const selected = config.preferredIngredients.includes(ing);
                        return (
                          <button
                            key={ing}
                            type="button"
                            onClick={() => togglePreferredIngredient(ing)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                              selected
                                ? 'bg-[#1F5E4B] text-white border-[#1F5E4B]'
                                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                            }`}
                          >
                            {ing}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {config.preferredIngredients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeConfig({ ...config, preferredIngredients: [] })}
                    className="text-xs text-zinc-500 hover:text-zinc-900 underline"
                  >
                    清除已選食材
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Primary Generate CTA */}
          <button
            type="button"
            onClick={onGenerate}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#1F5E4B] text-white text-sm font-medium hover:bg-[#194d3d] active:scale-[0.99] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            隨機產生 {activeComboLabel}
          </button>
        </div>
      </aside>

      {/* Right Column: Visual Header & Generated Menu */}
      <section className="lg:col-span-8 space-y-6">
        {/* Clean Editorial Header Card with Generated Studio Photography */}
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 relative min-h-[180px] md:min-h-[210px] bg-zinc-100">
              {!heroImgError ? (
                <img
                  src={activeVisualImage}
                  alt={`${CUISINE_LABELS[config.cuisine]}台灣家常餐桌參考`}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover absolute inset-0"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-zinc-500 bg-zinc-100">
                  <Utensils className="w-7 h-7 mb-2 opacity-60" />
                  <span className="text-xs">{CUISINE_LABELS[config.cuisine]}</span>
                </div>
              )}
            </div>

            <div className="md:col-span-7 p-5 md:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                  <span>{currentMeal ? CUISINE_LABELS[currentMeal.cuisine] : CUISINE_LABELS[config.cuisine]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{currentMeal?.people ?? config.people} 人份</span>
                  <span aria-hidden="true">·</span>
                  <span>{APPETITE_LABELS[currentMeal?.appetite ?? config.appetite]}</span>
                  {totalCookTime > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">全餐約 {totalCookTime} 分鐘</span>
                    </>
                  )}
                </div>
                <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-900 mt-1.5">
                  今日開煮：{currentMeal?.comboLabel ?? activeComboLabel}
                </h2>
                <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                  精選台灣全聯與傳統市場常見食材，主菜全為肉類料理，並附上中文料理頻道做法與備料教學影片。
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onGoToShopping}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap"
                >
                  <ShoppingBasket className="w-4 h-4 shrink-0" />
                  查看自動採買清單
                </button>
                <button
                  type="button"
                  onClick={handleSavePlanClick}
                  disabled={currentDishes.length === 0}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white text-zinc-800 border border-zinc-300 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  {justSavedPlan ? (
                    <>
                      <Check className="w-4 h-4 shrink-0 text-[#1F5E4B]" />
                      已存到收藏套餐
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4 shrink-0" />
                      儲存這套菜單
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dish Sections by Category */}
        {currentDishes.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-3">
            <p className="text-base font-medium text-zinc-900">目前尚未選取任何菜色</p>
            <p className="text-sm text-zinc-500">請調整左側的菜湯數量，或點選下方按鈕立即隨機配餐。</p>
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1F5E4B] text-white text-sm font-medium hover:bg-[#194d3d]"
            >
              <RefreshCw className="w-4 h-4" />
              立即隨機產生菜單
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedDishes.map((group) => (
              <div key={group.category} className="space-y-3">
                <div className="flex items-baseline justify-between px-1">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    {group.title}
                    <span className="text-zinc-400 font-normal ml-2 tabular-nums">
                      {group.items.length} 道
                    </span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {group.items.map((dish) => {
                    const isFav = favoriteIds.has(dish.id);
                    const ytUrl = getYouTubeUrl(dish);
                    const matchedPrefs = config.preferredIngredients.filter((p) =>
                      [dish.name, ...dish.keyIngredients, ...dish.ingredients.map((i) => i.name)]
                        .join(' ')
                        .includes(p)
                    );

                    return (
                      <article
                        key={dish.id}
                        className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 hover:border-zinc-300 transition-colors overflow-hidden"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="min-w-0 flex-1 space-y-2">
                            {/* Clean Unboxed Metadata */}
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500">
                              <span>{CUISINE_SHORT_LABELS[dish.cuisine]}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {CATEGORY_LABELS[dish.category]}
                                {dish.category === 'main' && dish.primaryProtein
                                  ? `（${MEAT_PROTEIN_LABELS[dish.primaryProtein]}）`
                                  : ''}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{dish.difficulty}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                                {dish.cookTimeMin} 分鐘
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{dish.cookware}</span>
                              {matchedPrefs.length > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#1F5E4B] font-medium">
                                    符合冰箱食材：{matchedPrefs.join('、')}
                                  </span>
                                </>
                              )}
                            </div>

                            {/* Dish Title */}
                            <button
                              type="button"
                              onClick={() => onSelectRecipe(dish)}
                              className="text-left group block max-w-full"
                            >
                              <h4 className="text-base md:text-lg font-semibold text-zinc-900 group-hover:text-[#1F5E4B] transition-colors break-words">
                                {dish.name}
                              </h4>
                            </button>

                            <p className="text-sm text-zinc-600 leading-relaxed break-words">
                              {dish.summary}
                            </p>

                            {/* Key Ingredients Plain Text */}
                            <div className="text-xs text-zinc-500 pt-0.5 break-words">
                              主要食材：{dish.keyIngredients.join('、')}
                            </div>

                            {/* Direct Chinese Prep Tutorial Links */}
                            {dish.prepSteps && dish.prepSteps.length > 0 && (
                              <div className="pt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                                <span className="text-zinc-500 font-medium shrink-0">備料影片：</span>
                                {dish.prepSteps.map((prep, pIdx) => (
                                  <a
                                    key={pIdx}
                                    href={getPrepStepYouTubeUrl(prep)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[#1F5E4B] hover:underline max-w-full"
                                    title={`${prep.text}（${prep.videoChannel}）`}
                                  >
                                    <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span className="break-words">{prep.videoLabel}</span>
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Responsive Actions: stacked cleanly on mobile, right-aligned on tablet/desktop */}
                          <div className="w-full sm:w-auto flex flex-col gap-2 sm:items-end pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100 shrink-0">
                            <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleFavorite(dish.id)}
                                  aria-label={isFav ? '取消收藏' : '加入收藏'}
                                  title={isFav ? '已收藏' : '收藏食譜'}
                                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors ${
                                    isFav
                                      ? 'bg-[#1F5E4B]/10 border-[#1F5E4B]/30 text-[#1F5E4B]'
                                      : 'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:border-zinc-300'
                                  }`}
                                >
                                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSwapDish(dish.id)}
                                  aria-label="單獨更換這道菜"
                                  title="換一道同類菜色"
                                  className="min-h-[44px] px-3 flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors whitespace-nowrap"
                                >
                                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                                  換這道
                                </button>
                              </div>

                              {/* Mobile Primary Detail CTA right on row 1 */}
                              <button
                                type="button"
                                onClick={() => onSelectRecipe(dish)}
                                className="sm:hidden flex-1 min-h-[44px] px-3.5 rounded-xl text-xs font-medium text-[#1F5E4B] bg-[#1F5E4B]/10 hover:bg-[#1F5E4B]/15 transition-colors inline-flex items-center justify-center whitespace-nowrap"
                              >
                                備料與步驟
                              </button>
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
                              <a
                                href={ytUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 sm:flex-initial min-w-0 max-w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[40px] px-3 rounded-xl text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors"
                              >
                                <PlayCircle className="w-3.5 h-3.5 text-zinc-800 shrink-0" />
                                <span className="truncate">
                                  {dish.youtube.channel &&
                                  dish.youtube.channel !== 'YouTube 中文做法'
                                    ? `${dish.youtube.channel} 教學`
                                    : 'YouTube 中文做法'}
                                </span>
                                <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                              </a>
                              <button
                                type="button"
                                onClick={() => onSelectRecipe(dish)}
                                className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-3.5 rounded-xl text-xs font-medium text-[#1F5E4B] bg-[#1F5E4B]/10 hover:bg-[#1F5E4B]/15 transition-colors whitespace-nowrap shrink-0"
                              >
                                備料與步驟
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
