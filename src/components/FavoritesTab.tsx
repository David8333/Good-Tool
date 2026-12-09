import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Heart,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  Video,
} from 'lucide-react';
import {
  APPETITE_LABELS,
  CATEGORY_LABELS,
  CUISINE_LABELS,
  CUISINE_SHORT_LABELS,
  MEAT_PROTEIN_LABELS,
} from '../data/taiwanRecipes';
import { CuisineFilter, DishCategory, MeatProteinType, Recipe, SavedMealPlan } from '../types/recipe';
import { getYouTubeUrl } from '../utils/mealPlanner';

interface FavoritesTabProps {
  allRecipes: Recipe[];
  favoriteIds: Set<string>;
  savedPlans: SavedMealPlan[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onDeleteCustomRecipe: (id: string) => void;
  onApplySavedPlan: (plan: SavedMealPlan) => void;
  onDeleteSavedPlan: (planId: string) => void;
  onOpenAddRecipe: () => void;
}

type SubView = 'favorites' | 'plans' | 'library';
const PAGE_SIZE = 24;

export const FavoritesTab: React.FC<FavoritesTabProps> = ({
  allRecipes,
  favoriteIds,
  savedPlans,
  onToggleFavorite,
  onSelectRecipe,
  onDeleteCustomRecipe,
  onApplySavedPlan,
  onDeleteSavedPlan,
  onOpenAddRecipe,
}) => {
  const [subView, setSubView] = useState<SubView>('favorites');
  const [query, setQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState<CuisineFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | DishCategory>('all');
  const [proteinFilter, setProteinFilter] = useState<'all' | MeatProteinType>('all');
  const [page, setPage] = useState(1);

  const recipeMap = useMemo(() => new Map(allRecipes.map((r) => [r.id, r])), [allRecipes]);

  const cuisineCounts = useMemo(() => {
    const counts = { chinese: 0, japanese: 0, western: 0 };
    allRecipes.forEach((r) => {
      counts[r.cuisine] += 1;
    });
    return counts;
  }, [allRecipes]);

  const filteredRecipes = useMemo(() => {
    const base =
      subView === 'favorites'
        ? allRecipes.filter((r) => favoriteIds.has(r.id))
        : allRecipes;

    const q = query.trim().toLowerCase();
    return base.filter((r) => {
      if (cuisineFilter !== 'all' && r.cuisine !== cuisineFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (proteinFilter !== 'all' && r.primaryProtein !== proteinFilter) return false;
      if (!q) return true;
      const hay = [
        r.name,
        r.summary,
        r.cookware,
        r.youtube.channel,
        ...r.keyIngredients,
        ...r.ingredients.map((i) => i.name),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allRecipes, favoriteIds, subView, query, cuisineFilter, categoryFilter, proteinFilter]);

  // Reset pagination whenever filters or subview change
  useEffect(() => {
    setPage(1);
  }, [subView, query, cuisineFilter, categoryFilter, proteinFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecipes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRecipes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRecipes.slice(start, start + PAGE_SIZE);
  }, [filteredRecipes, safePage]);

  return (
    <div className="space-y-6">
      {/* Header + Sub-navigation */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 md:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-900">
              收藏食譜與完整新手資料庫
            </h1>
            <p className="text-sm text-zinc-500 mt-1 tabular-nums">
              共收錄 {allRecipes.length} 道料理（中式 {cuisineCounts.chinese} · 日式 {cuisineCounts.japanese} · 西式 {cuisineCounts.western}），主菜全為肉類並附中文備料影片。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddRecipe}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1F5E4B] text-white text-sm font-medium hover:bg-[#194d3d] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            新增私房食譜
          </button>
        </div>

        {/* Segmented Sub-view Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-zinc-200">
          <div className="flex w-full md:w-auto max-w-full p-1 bg-zinc-100 rounded-xl overflow-x-auto no-scrollbar">
            {[
              { id: 'favorites' as const, label: `已收藏食譜 (${favoriteIds.size})` },
              { id: 'plans' as const, label: `已存套餐 (${savedPlans.length})` },
              { id: 'library' as const, label: `全部新手食譜 (${allRecipes.length})` },
            ].map((tab) => {
              const active = subView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubView(tab.id)}
                  className={`flex-1 md:flex-initial px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap tabular-nums text-center ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {subView !== 'plans' && (
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋菜名、肉類、食材或頻道"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm focus:bg-white focus:outline-none focus:border-[#1F5E4B]"
              />
            </div>
          )}
        </div>

        {/* Cuisine, Category & Meat Filter Bar */}
        {subView !== 'plans' && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-zinc-500 mr-1">風格：</span>
              {(['all', 'chinese', 'japanese', 'western'] as CuisineFilter[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCuisineFilter(c)}
                  className={`px-2.5 py-1.5 min-h-[34px] rounded-lg font-medium transition-colors whitespace-nowrap ${
                    cuisineFilter === c
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  {CUISINE_LABELS[c]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-zinc-500 mr-1">分類：</span>
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'main', label: '肉類主菜' },
                  { id: 'side', label: '配菜' },
                  { id: 'soup', label: '湯品' },
                ] as { id: 'all' | DishCategory; label: string }[]
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat.id);
                    if (cat.id === 'side' || cat.id === 'soup') {
                      setProteinFilter('all');
                    }
                  }}
                  className={`px-2.5 py-1.5 min-h-[34px] rounded-lg font-medium transition-colors whitespace-nowrap ${
                    categoryFilter === cat.id
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {(categoryFilter === 'all' || categoryFilter === 'main') && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-zinc-500 mr-1">主菜肉類：</span>
                {(
                  [
                    { id: 'all', label: '不限' },
                    { id: 'chicken', label: '雞肉' },
                    { id: 'pork', label: '豬肉' },
                    { id: 'beef', label: '牛肉' },
                    { id: 'duck', label: '鴨肉' },
                    { id: 'lamb', label: '羊肉' },
                  ] as { id: 'all' | MeatProteinType; label: string }[]
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProteinFilter(p.id)}
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-lg font-medium transition-colors whitespace-nowrap ${
                      proteinFilter === p.id
                        ? 'bg-[#1F5E4B] text-white'
                        : 'text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SubView: Saved Meal Plans */}
      {subView === 'plans' ? (
        savedPlans.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-2">
            <p className="text-base font-medium text-zinc-900">還沒有儲存過整套菜單</p>
            <p className="text-sm text-zinc-500">
              在「今日菜單」遇到喜歡的幾菜幾湯組合時，按一下「儲存這套菜單」就會記錄在這裡，下次直接一鍵套用。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedPlans.map((plan) => {
              const dishes = plan.dishIds
                .map((id) => recipeMap.get(id))
                .filter((r): r is Recipe => Boolean(r));
              return (
                <article
                  key={plan.id}
                  className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <span className="tabular-nums">
                        {plan.createdAt.slice(0, 10)} · {plan.people} 人份 · {APPETITE_LABELS[plan.appetite]} · {plan.comboLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedPlan(plan.id)}
                        aria-label="刪除套餐"
                        className="min-h-[36px] min-w-[36px] -mr-2 flex items-center justify-center text-zinc-400 hover:text-red-600 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-base font-semibold text-zinc-900 mt-1">{plan.title}</h3>
                    <ul className="mt-3 space-y-1.5 border-t border-zinc-100 pt-3">
                      {dishes.map((d) => (
                        <li key={d.id} className="flex items-center justify-between text-sm">
                          <button
                            type="button"
                            onClick={() => onSelectRecipe(d)}
                            className="text-zinc-800 hover:text-[#1F5E4B] text-left truncate"
                          >
                            {d.name}
                          </button>
                          <span className="text-xs text-zinc-400 ml-2 shrink-0">
                            {CATEGORY_LABELS[d.category]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onApplySavedPlan(plan)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    套用到今日菜單與採買清單
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              );
            })}
          </div>
        )
      ) : filteredRecipes.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-medium text-zinc-900">
            {subView === 'favorites' && favoriteIds.size === 0
              ? '目前還沒有收藏的食譜'
              : '找不到符合條件的食譜'}
          </p>
          <p className="text-sm text-zinc-500">
            {subView === 'favorites' && favoriteIds.size === 0
              ? `點選任何食譜卡片上的愛心即可收藏，或直接瀏覽完整 ${allRecipes.length} 道台灣新手食譜。`
              : '試著清除搜尋關鍵字或調整料理風格與分類篩選。'}
          </p>
          {subView === 'favorites' && favoriteIds.size === 0 && (
            <button
              type="button"
              onClick={() => setSubView('library')}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
            >
              瀏覽全部 {allRecipes.length} 道新手食譜
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Result Count & Page Status */}
          <div className="flex items-center justify-between px-1 text-xs text-zinc-500 tabular-nums">
            <span>
              符合條件共 {filteredRecipes.length} 道（顯示第 {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredRecipes.length)} 道）
            </span>
            {totalPages > 1 && (
              <span>
                第 {safePage} / {totalPages} 頁
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pagedRecipes.map((recipe) => {
              const isFav = favoriteIds.has(recipe.id);
              const ytUrl = getYouTubeUrl(recipe);
              const prepCount = Array.isArray(recipe.prepSteps) ? recipe.prepSteps.length : 0;
              return (
                <article
                  key={recipe.id}
                  className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 transition-colors overflow-hidden"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-zinc-500 min-w-0">
                        <span>{CUISINE_SHORT_LABELS[recipe.cuisine]}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {CATEGORY_LABELS[recipe.category]}
                          {recipe.primaryProtein ? `(${MEAT_PROTEIN_LABELS[recipe.primaryProtein]})` : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3 shrink-0" />
                          {recipe.cookTimeMin}分
                        </span>
                        {recipe.isCustom && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1F5E4B] font-medium">自訂</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-1 -mt-1.5 -mr-1.5 shrink-0">
                        {recipe.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomRecipe(recipe.id)}
                            aria-label={`刪除自訂食譜 ${recipe.name}`}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(recipe.id)}
                          aria-label={isFav ? '取消收藏' : '加入收藏'}
                          className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg transition-colors ${
                            isFav
                              ? 'text-[#1F5E4B] bg-[#1F5E4B]/10'
                              : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe)}
                      className="text-left block group max-w-full"
                    >
                      <h3 className="text-base font-semibold text-zinc-900 group-hover:text-[#1F5E4B] transition-colors break-words">
                        {recipe.name}
                      </h3>
                    </button>

                    <p className="text-sm text-zinc-600 line-clamp-2 leading-relaxed break-words">
                      {recipe.summary}
                    </p>
                    <div className="text-xs text-zinc-500 pt-0.5 truncate">
                      食材：{recipe.keyIngredients.join('、')}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 min-w-0">
                    <a
                      href={ytUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 py-2"
                    >
                      <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{recipe.youtube.channel}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-medium text-[#1F5E4B] bg-[#1F5E4B]/10 hover:bg-[#1F5E4B]/15 transition-colors whitespace-nowrap shrink-0"
                    >
                      {prepCount > 0 && <Video className="w-3 h-3 shrink-0" />}
                      備料與步驟
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Clean Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[44px] rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                上一頁
              </button>
              <span className="px-3 text-xs font-mono text-zinc-600 tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[44px] rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap"
              >
                下一頁
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
