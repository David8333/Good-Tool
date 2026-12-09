import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  FolderSync,
  RefreshCw,
  ShoppingBasket,
  UtensilsCrossed,
} from 'lucide-react';
import { AddRecipeModal } from './components/AddRecipeModal';
import { DataTransferTab } from './components/DataTransferTab';
import { FavoritesTab } from './components/FavoritesTab';
import { PlannerTab } from './components/PlannerTab';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { ShoppingTab } from './components/ShoppingTab';
import { APPETITE_LABELS, DEFAULT_TAIWAN_RECIPES } from './data/taiwanRecipes';
import {
  ActiveTab,
  AisleCategory,
  AppBackupPayload,
  GeneratedMeal,
  MealPlanConfig,
  Recipe,
  SavedMealPlan,
  ShoppingListItem,
} from './types/recipe';
import {
  downloadExcelTemplate,
  exportBackupJson,
  exportToExcel,
  importBackupJson,
  importFromExcel,
} from './utils/exportImport';
import {
  buildShoppingList,
  generateMealPlan,
  getRecommendedCombo,
  swapSingleDish,
} from './utils/mealPlanner';

const STORAGE_KEY = 'everyday-cooking-tw-v1';

const DEFAULT_CONFIG: MealPlanConfig = {
  cuisine: 'all',
  people: 2,
  appetite: 'normal',
  mainCount: 1,
  sideCount: 2,
  soupCount: 1,
  customCounts: false,
  preferredIngredients: [],
};

interface PersistedState {
  config: MealPlanConfig;
  favoriteIds: string[];
  customRecipes: Recipe[];
  savedPlans: SavedMealPlan[];
  currentMeal: GeneratedMeal | null;
  checkedShoppingKeys: Record<string, boolean>;
  manualShoppingItems: ShoppingListItem[];
  hidePantryStaples: boolean;
}

function normalizeCustomRecipes(list: unknown): Recipe[] {
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const r = item as Recipe;
    return {
      ...r,
      prepSteps: Array.isArray(r.prepSteps) ? r.prepSteps : [],
    };
  });
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const config: MealPlanConfig = {
        ...DEFAULT_CONFIG,
        ...(parsed.config || {}),
        preferredIngredients: Array.isArray(parsed.config?.preferredIngredients)
          ? parsed.config.preferredIngredients
          : [],
      };
      const customRecipes = normalizeCustomRecipes(parsed.customRecipes);
      const allRecipes = [...customRecipes, ...DEFAULT_TAIWAN_RECIPES];
      const currentMeal =
        parsed.currentMeal && Array.isArray(parsed.currentMeal.dishIds)
          ? parsed.currentMeal
          : generateMealPlan(allRecipes, config);

      return {
        config,
        favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : ['cn-main-1', 'jp-main-1'],
        customRecipes,
        savedPlans: Array.isArray(parsed.savedPlans) ? parsed.savedPlans : [],
        currentMeal,
        checkedShoppingKeys:
          parsed.checkedShoppingKeys && typeof parsed.checkedShoppingKeys === 'object'
            ? parsed.checkedShoppingKeys
            : {},
        manualShoppingItems: Array.isArray(parsed.manualShoppingItems)
          ? parsed.manualShoppingItems
          : [],
        hidePantryStaples: Boolean(parsed.hidePantryStaples),
      };
    }
  } catch {
    // Ignore corrupted storage and initialize cleanly
  }

  return {
    config: DEFAULT_CONFIG,
    favoriteIds: ['cn-main-1', 'jp-main-1'],
    customRecipes: [],
    savedPlans: [],
    currentMeal: generateMealPlan(DEFAULT_TAIWAN_RECIPES, DEFAULT_CONFIG),
    checkedShoppingKeys: {},
    manualShoppingItems: [],
    hidePantryStaples: false,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('planner');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota full or disabled
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const allRecipes = useMemo(
    () => [...state.customRecipes, ...DEFAULT_TAIWAN_RECIPES],
    [state.customRecipes]
  );

  const recipeMap = useMemo(
    () => new Map(allRecipes.map((r) => [r.id, r])),
    [allRecipes]
  );

  const favoriteSet = useMemo(() => new Set(state.favoriteIds), [state.favoriteIds]);

  const currentDishes = useMemo(() => {
    if (!state.currentMeal) return [];
    return state.currentMeal.dishIds
      .map((id) => recipeMap.get(id))
      .filter((r): r is Recipe => Boolean(r));
  }, [state.currentMeal, recipeMap]);

  const activeMultiplier = useMemo(() => {
    if (state.currentMeal) return state.currentMeal.portionMultiplier;
    return getRecommendedCombo(state.config.people, state.config.appetite).portionMultiplier;
  }, [state.currentMeal, state.config.people, state.config.appetite]);

  const shoppingList = useMemo(
    () =>
      buildShoppingList(
        currentDishes,
        activeMultiplier,
        state.checkedShoppingKeys,
        state.manualShoppingItems
      ),
    [currentDishes, activeMultiplier, state.checkedShoppingKeys, state.manualShoppingItems]
  );

  const remainingToBuy = useMemo(() => {
    const visible = state.hidePantryStaples
      ? shoppingList.filter((i) => !i.isPantryStaple || i.isManual)
      : shoppingList;
    return visible.filter((i) => !i.checked).length;
  }, [shoppingList, state.hidePantryStaples]);

  // Handlers
  const handleChangeConfig = (nextConfig: MealPlanConfig) => {
    setState((prev) => ({ ...prev, config: nextConfig }));
  };

  const handleGenerateMeal = () => {
    setState((prev) => {
      const nextMeal = generateMealPlan(
        [...prev.customRecipes, ...DEFAULT_TAIWAN_RECIPES],
        prev.config,
        prev.currentMeal?.dishIds || []
      );
      return {
        ...prev,
        currentMeal: nextMeal,
        checkedShoppingKeys: {},
      };
    });
    if (activeTab !== 'planner') {
      setActiveTab('planner');
    }
    showToast('已重新隨機搭配今日菜單與採買清單');
  };

  const handleSwapDish = (targetId: string) => {
    setState((prev) => {
      if (!prev.currentMeal) return prev;
      const nextIds = swapSingleDish(
        [...prev.customRecipes, ...DEFAULT_TAIWAN_RECIPES],
        prev.currentMeal.dishIds,
        targetId,
        prev.config.cuisine,
        prev.config.preferredIngredients
      );
      return {
        ...prev,
        currentMeal: {
          ...prev.currentMeal,
          dishIds: nextIds,
          generatedAt: new Date().toISOString(),
        },
      };
    });
    showToast('已為您更換一道新菜色');
  };

  const handleToggleFavorite = (recipeId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(recipeId);
      const nextFavs = exists
        ? prev.favoriteIds.filter((id) => id !== recipeId)
        : [recipeId, ...prev.favoriteIds];
      return { ...prev, favoriteIds: nextFavs };
    });
  };

  const handleSaveCurrentPlan = (title: string) => {
    if (!state.currentMeal || currentDishes.length === 0) return;
    const newPlan: SavedMealPlan = {
      id: `plan-${Date.now()}`,
      title,
      createdAt: new Date().toISOString(),
      people: state.currentMeal.people,
      appetite: state.currentMeal.appetite,
      cuisine: state.currentMeal.cuisine,
      comboLabel: state.currentMeal.comboLabel,
      dishIds: [...state.currentMeal.dishIds],
    };
    setState((prev) => ({
      ...prev,
      savedPlans: [newPlan, ...prev.savedPlans],
    }));
    showToast('已儲存這套菜單到「食譜收藏」');
  };

  const handleApplySavedPlan = (plan: SavedMealPlan) => {
    const rec = getRecommendedCombo(plan.people, plan.appetite);
    setState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        people: plan.people,
        appetite: plan.appetite,
        cuisine: plan.cuisine,
      },
      currentMeal: {
        generatedAt: new Date().toISOString(),
        people: plan.people,
        appetite: plan.appetite,
        cuisine: plan.cuisine,
        portionMultiplier: rec.portionMultiplier,
        comboLabel: plan.comboLabel,
        dishIds: [...plan.dishIds],
      },
      checkedShoppingKeys: {},
    }));
    setActiveTab('planner');
    showToast(`已套用「${plan.title}」並更新採買清單`);
  };

  const handleDeleteSavedPlan = (planId: string) => {
    setState((prev) => ({
      ...prev,
      savedPlans: prev.savedPlans.filter((p) => p.id !== planId),
    }));
    showToast('已刪除儲存的套餐');
  };

  const handleAddCustomRecipe = (recipe: Recipe) => {
    setState((prev) => ({
      ...prev,
      customRecipes: [recipe, ...prev.customRecipes],
      favoriteIds: [recipe.id, ...prev.favoriteIds],
    }));
    showToast(`已新增並收藏「${recipe.name}」`);
  };

  const handleDeleteCustomRecipe = (id: string) => {
    setState((prev) => ({
      ...prev,
      customRecipes: prev.customRecipes.filter((r) => r.id !== id),
      favoriteIds: prev.favoriteIds.filter((f) => f !== id),
    }));
    showToast('已刪除自訂食譜');
  };

  const handleToggleShoppingItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      checkedShoppingKeys: {
        ...prev.checkedShoppingKeys,
        [id]: !prev.checkedShoppingKeys[id],
      },
    }));
  };

  const handleAddManualShoppingItem = (item: {
    name: string;
    amount: number;
    unit: string;
    aisle: AisleCategory;
  }) => {
    const manualItem: ShoppingListItem = {
      id: `manual-${Date.now()}-${item.name}`,
      name: item.name,
      amount: item.amount,
      unit: item.unit,
      aisle: item.aisle,
      checked: false,
      isPantryStaple: item.aisle === 'seasoning',
      fromDishes: ['手動新增'],
      isManual: true,
    };
    setState((prev) => ({
      ...prev,
      manualShoppingItems: [...prev.manualShoppingItems, manualItem],
    }));
    showToast(`已將「${item.name}」加入採買清單`);
  };

  const handleRemoveManualShoppingItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      manualShoppingItems: prev.manualShoppingItems.filter((i) => i.id !== id),
    }));
  };

  const handleClearCheckedShopping = () => {
    setState((prev) => ({
      ...prev,
      checkedShoppingKeys: {},
      manualShoppingItems: prev.manualShoppingItems.map((i) => ({ ...i, checked: false })),
    }));
  };

  const handleExportJson = () => {
    const payload: AppBackupPayload = {
      version: '1.0.0',
      appName: '日日開煮',
      exportedAt: new Date().toISOString(),
      favoriteIds: state.favoriteIds,
      customRecipes: state.customRecipes,
      savedPlans: state.savedPlans,
      currentMeal: state.currentMeal,
      config: state.config,
      checkedShoppingKeys: state.checkedShoppingKeys,
      manualShoppingItems: state.manualShoppingItems,
    };
    exportBackupJson(payload);
    showToast('已下載 JSON 備份檔案');
  };

  const handleImportJson = async (file: File, mode: 'merge' | 'replace') => {
    const res = await importBackupJson(file);
    if (!res.success || !res.data) {
      return { success: false, message: res.message };
    }
    const d = res.data;

    setState((prev) => {
      if (mode === 'replace') {
        const nextCustom = normalizeCustomRecipes(d.customRecipes);
        const nextConfig = d.config ? { ...DEFAULT_CONFIG, ...d.config } : prev.config;
        return {
          config: nextConfig,
          favoriteIds: Array.isArray(d.favoriteIds) ? d.favoriteIds : [],
          customRecipes: nextCustom,
          savedPlans: Array.isArray(d.savedPlans) ? d.savedPlans : [],
          currentMeal: d.currentMeal || prev.currentMeal,
          checkedShoppingKeys: d.checkedShoppingKeys || {},
          manualShoppingItems: Array.isArray(d.manualShoppingItems) ? d.manualShoppingItems : [],
          hidePantryStaples: prev.hidePantryStaples,
        };
      }

      // Merge mode
      const mergedFavs = Array.from(
        new Set([...(Array.isArray(d.favoriteIds) ? d.favoriteIds : []), ...prev.favoriteIds])
      );
      const existingCustomIds = new Set(prev.customRecipes.map((r) => r.id));
      const newCustoms = normalizeCustomRecipes(d.customRecipes).filter(
        (r) => !existingCustomIds.has(r.id)
      );
      const existingPlanIds = new Set(prev.savedPlans.map((p) => p.id));
      const newPlans = (Array.isArray(d.savedPlans) ? d.savedPlans : []).filter(
        (p) => !existingPlanIds.has(p.id)
      );
      const existingManualIds = new Set(prev.manualShoppingItems.map((m) => m.id));
      const newManuals = (Array.isArray(d.manualShoppingItems) ? d.manualShoppingItems : []).filter(
        (m) => !existingManualIds.has(m.id)
      );

      return {
        ...prev,
        favoriteIds: mergedFavs,
        customRecipes: [...newCustoms, ...prev.customRecipes],
        savedPlans: [...newPlans, ...prev.savedPlans],
        manualShoppingItems: [...prev.manualShoppingItems, ...newManuals],
        currentMeal: d.currentMeal || prev.currentMeal,
      };
    });

    showToast('JSON 資料匯入完成');
    return { success: true, message: res.message };
  };

  const handleExportExcel = () => {
    exportToExcel({
      allRecipes,
      favoriteIds: state.favoriteIds,
      currentMeal: state.currentMeal,
      shoppingList,
      savedPlans: state.savedPlans,
    });
    showToast('已下載 Excel（.xlsx）活頁簿');
  };

  const handleImportExcel = async (file: File) => {
    const builtinIds = new Set(DEFAULT_TAIWAN_RECIPES.map((r) => r.id));
    const res = await importFromExcel(file, builtinIds);
    if (!res.success) {
      return { success: false, message: res.message };
    }

    setState((prev) => {
      const existingCustomIds = new Set(prev.customRecipes.map((r) => r.id));
      const addedCustoms = res.importedCustomRecipes.filter((r) => !existingCustomIds.has(r.id));
      const mergedFavs = Array.from(new Set([...res.importedFavoriteIds, ...prev.favoriteIds]));

      return {
        ...prev,
        customRecipes: [...addedCustoms, ...prev.customRecipes],
        favoriteIds: mergedFavs,
        manualShoppingItems: [...prev.manualShoppingItems, ...res.importedManualShopping],
      };
    });

    showToast('Excel 資料匯入完成');
    return { success: true, message: res.message };
  };

  const handleResetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const freshMeal = generateMealPlan(DEFAULT_TAIWAN_RECIPES, DEFAULT_CONFIG);
    setState({
      config: DEFAULT_CONFIG,
      favoriteIds: ['cn-main-1', 'jp-main-1'],
      customRecipes: [],
      savedPlans: [],
      currentMeal: freshMeal,
      checkedShoppingKeys: {},
      manualShoppingItems: [],
      hidePantryStaples: false,
    });
    showToast('已重置為預設資料');
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof UtensilsCrossed; count?: number }[] = [
    { id: 'planner', label: '今日菜單', icon: UtensilsCrossed },
    {
      id: 'shopping',
      label: '採買清單',
      icon: ShoppingBasket,
      count: remainingToBuy > 0 ? remainingToBuy : undefined,
    },
    { id: 'favorites', label: '食譜收藏', icon: Bookmark },
    { id: 'data', label: '匯出匯入', icon: FolderSync },
  ];

  const activePeopleLabel = state.currentMeal
    ? `${state.currentMeal.people} 人份（${APPETITE_LABELS[state.currentMeal.appetite]}）`
    : `${state.config.people} 人份（${APPETITE_LABELS[state.config.appetite]}）`;

  const isSelectedInCurrentMeal = Boolean(
    selectedRecipe && state.currentMeal?.dishIds.includes(selectedRecipe.id)
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] text-[#18181B] flex flex-col">
      {/* Top Bar Contract: Single row, 3 clean zones on Desktop; compact 52px header on Mobile */}
      <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-13 md:h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Brand Wordmark (single text element, no badges or subtitles) */}
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className="text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 hover:text-[#1F5E4B] transition-colors"
          >
            日日開煮
          </button>

          {/* Zone 2: Clean single-line text navigation tabs (Desktop & Tablet) */}
          <nav
            aria-label="主導覽分頁"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-5 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#1F5E4B]' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="ml-1.5 text-xs font-mono text-zinc-400 tabular-nums">
                      ({item.count})
                    </span>
                  )}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1F5E4B] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleGenerateMeal}
              className="inline-flex items-center gap-1.5 px-3.5 md:px-4 py-2 min-h-[38px] md:min-h-[40px] rounded-xl bg-[#1F5E4B] text-white text-xs md:text-sm font-medium hover:bg-[#194d3d] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              隨機產生菜單
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-24 md:pb-14">
        {activeTab === 'planner' && (
          <PlannerTab
            config={state.config}
            currentMeal={state.currentMeal}
            currentDishes={currentDishes}
            favoriteIds={favoriteSet}
            onChangeConfig={handleChangeConfig}
            onGenerate={handleGenerateMeal}
            onSwapDish={handleSwapDish}
            onToggleFavorite={handleToggleFavorite}
            onSelectRecipe={setSelectedRecipe}
            onSaveCurrentPlan={handleSaveCurrentPlan}
            onGoToShopping={() => setActiveTab('shopping')}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingTab
            currentMeal={state.currentMeal}
            items={shoppingList}
            hidePantryStaples={state.hidePantryStaples}
            onToggleHidePantry={() =>
              setState((prev) => ({ ...prev, hidePantryStaples: !prev.hidePantryStaples }))
            }
            onToggleItem={handleToggleShoppingItem}
            onAddManualItem={handleAddManualShoppingItem}
            onRemoveManualItem={handleRemoveManualShoppingItem}
            onClearChecked={handleClearCheckedShopping}
            onExportExcel={handleExportExcel}
            onGoToPlanner={() => setActiveTab('planner')}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesTab
            allRecipes={allRecipes}
            favoriteIds={favoriteSet}
            savedPlans={state.savedPlans}
            onToggleFavorite={handleToggleFavorite}
            onSelectRecipe={setSelectedRecipe}
            onDeleteCustomRecipe={handleDeleteCustomRecipe}
            onApplySavedPlan={handleApplySavedPlan}
            onDeleteSavedPlan={handleDeleteSavedPlan}
            onOpenAddRecipe={() => setShowAddRecipe(true)}
          />
        )}

        {activeTab === 'data' && (
          <DataTransferTab
            stats={{
              totalRecipes: allRecipes.length,
              favoriteCount: state.favoriteIds.length,
              customRecipeCount: state.customRecipes.length,
              savedPlanCount: state.savedPlans.length,
              shoppingItemCount: shoppingList.length,
            }}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onExportExcel={handleExportExcel}
            onDownloadExcelTemplate={downloadExcelTemplate}
            onImportExcel={handleImportExcel}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-zinc-200 bg-white/60">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-zinc-500">
          <span>日日開煮 · 台灣家常新手隨機配餐與自動採買工具</span>
          <span>支援手機、平板與電腦操作 · 可隨時匯出 JSON / Excel 備份</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (Thumb Zone Ergonomics, <= 15% cap with top bar) */}
      <nav
        aria-label="行動裝置底部分頁"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 pb-safe"
      >
        <div className="grid grid-cols-4 h-15 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative h-full min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#1F5E4B]' : 'text-zinc-500'
                }`}
              >
                <span className="relative">
                  <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                  {item.count !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#1F5E4B] text-white text-[10px] font-mono leading-4 text-center tabular-nums">
                      {item.count > 99 ? '99+' : item.count}
                    </span>
                  )}
                </span>
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs md:text-sm font-medium shadow-lg text-center"
        >
          {toast}
        </div>
      )}

      {/* Recipe Detail Modal / Mobile Bottom Sheet */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        portionMultiplier={activeMultiplier}
        peopleLabel={activePeopleLabel}
        isFavorite={selectedRecipe ? favoriteSet.has(selectedRecipe.id) : false}
        canSwap={isSelectedInCurrentMeal}
        onClose={() => setSelectedRecipe(null)}
        onToggleFavorite={handleToggleFavorite}
        onSwapDish={handleSwapDish}
      />

      {/* Custom Recipe Modal */}
      <AddRecipeModal
        open={showAddRecipe}
        onClose={() => setShowAddRecipe(false)}
        onSave={handleAddCustomRecipe}
      />
    </div>
  );
}
