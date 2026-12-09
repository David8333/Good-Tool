import {
  AppetiteLevel,
  CuisineFilter,
  DishCategory,
  GeneratedMeal,
  MealPlanConfig,
  PrepStep,
  Recipe,
  ShoppingListItem,
} from '../types/recipe';
import {
  buildYouTubeVideoSearchUrl,
  getBaseDishQuery,
  normalizeDishNameForYouTube,
} from './youtubeQuery';

export interface ComboRecommendation {
  mainCount: number;
  sideCount: number;
  soupCount: number;
  comboLabel: string;
  description: string;
  portionMultiplier: number;
}

/**
 * Calculates recommended Taiwanese home-cooking combo (幾菜幾湯)
 * and ingredient scaling multiplier based on people count & appetite level.
 * Base recipe quantities are calibrated for 2 standard servings (multiplier = 1.0).
 */
export function getRecommendedCombo(people: number, appetite: AppetiteLevel): ComboRecommendation {
  const safePeople = Math.max(1, Math.min(8, Math.round(people)));
  const appetiteFactor = appetite === 'light' ? 0.8 : appetite === 'hearty' ? 1.25 : 1.0;
  const rawMultiplier = (safePeople / 2) * appetiteFactor;
  const portionMultiplier = Math.max(0.5, Math.round(rawMultiplier * 10) / 10);

  let mainCount = 1;
  let sideCount = 1;
  let soupCount = 1;
  let description = '';

  if (safePeople === 1) {
    if (appetite === 'light') {
      mainCount = 1;
      sideCount = 0;
      soupCount = 1;
      description = '1 道主菜配 1 碗清爽熱湯，輕負擔且快速好洗碗。';
    } else if (appetite === 'normal') {
      mainCount = 1;
      sideCount = 1;
      soupCount = 1;
      description = '經典個人獨享餐：1 主菜 + 1 青菜 + 1 熱湯，營養均衡。';
    } else {
      mainCount = 1;
      sideCount = 2;
      soupCount = 1;
      description = '豐盛獨享配置，也可順手留一份隔天帶便當。';
    }
  } else if (safePeople === 2) {
    if (appetite === 'light') {
      mainCount = 1;
      sideCount = 1;
      soupCount = 1;
      description = '兩人剛好的兩菜一湯，不剩菜、30 分鐘內輕鬆開飯。';
    } else if (appetite === 'normal') {
      mainCount = 1;
      sideCount = 2;
      soupCount = 1;
      description = '雙人溫馨三菜一湯（1 主菜 + 2 配菜 + 1 湯），菜色豐富。';
    } else {
      mainCount = 2;
      sideCount = 1;
      soupCount = 1;
      description = '雙主菜滿足配置，大口吃肉配清菜與熱湯。';
    }
  } else if (safePeople === 3) {
    if (appetite === 'light') {
      mainCount = 1;
      sideCount = 2;
      soupCount = 1;
      description = '小家庭清爽三菜一湯，菜量加倍剛好吃完。';
    } else if (appetite === 'normal') {
      mainCount = 2;
      sideCount = 1;
      soupCount = 1;
      description = '三人標準三菜一湯（雙主菜 + 1 配菜 + 1 湯），兼顧蛋白質與蔬果。';
    } else {
      mainCount = 2;
      sideCount = 2;
      soupCount = 1;
      description = '豐盛四菜一湯，適合胃口好的家庭或朋友小聚。';
    }
  } else if (safePeople === 4) {
    if (appetite === 'light') {
      mainCount = 2;
      sideCount = 1;
      soupCount = 1;
      description = '四人精簡三菜一湯，份量依四人自動放大。';
    } else if (appetite === 'normal') {
      mainCount = 2;
      sideCount = 2;
      soupCount = 1;
      description = '台灣經典家庭四菜一湯（2 主菜 + 2 配菜 + 1 湯）。';
    } else {
      mainCount = 3;
      sideCount = 2;
      soupCount = 1;
      description = '澎湃五菜一湯，三道主菜讓全家大快朵頤。';
    }
  } else {
    // 5–8 people
    if (appetite === 'light') {
      mainCount = 2;
      sideCount = 2;
      soupCount = 1;
      description = `${safePeople} 人聚餐四菜一湯，食材份量已依人數自動加量。`;
    } else if (appetite === 'normal') {
      mainCount = 3;
      sideCount = 2;
      soupCount = 1;
      description = `${safePeople} 人團圓五菜一湯（3 主菜 + 2 配菜 + 1 湯），熱鬧好上桌。`;
    } else {
      mainCount = 3;
      sideCount = 3;
      soupCount = 1;
      description = `${safePeople} 人大胃王六菜一湯，豐盛滿桌不冷場。`;
    }
  }

  const totalDishes = mainCount + sideCount;
  const comboLabel = soupCount > 0 ? `${totalDishes}菜${soupCount}湯` : `${totalDishes}菜無湯`;

  return {
    mainCount,
    sideCount,
    soupCount,
    comboLabel,
    description,
    portionMultiplier,
  };
}

export function formatComboLabel(mainCount: number, sideCount: number, soupCount: number): string {
  const totalDishes = mainCount + sideCount;
  if (totalDishes === 0 && soupCount === 0) return '尚未設定菜數';
  if (soupCount === 0) return `${totalDishes}菜無湯`;
  if (totalDishes === 0) return `${soupCount}道湯品`;
  return `${totalDishes}菜${soupCount}湯`;
}

export function getYouTubeUrl(recipe: Recipe): string {
  if (recipe.youtube.customUrl && /^https?:\/\//i.test(recipe.youtube.customUrl.trim())) {
    return recipe.youtube.customUrl.trim();
  }
  const query =
    recipe.youtube.searchQuery?.trim() || normalizeDishNameForYouTube(recipe.name, recipe.id);
  return buildYouTubeVideoSearchUrl(query);
}

export function getBaseDishYouTubeUrl(recipe: Recipe): string {
  return buildYouTubeVideoSearchUrl(getBaseDishQuery(recipe.name, recipe.id));
}

export function getChannelYouTubeUrl(recipe: Recipe, channelKeyword: string): string {
  const base = getBaseDishQuery(recipe.name, recipe.id);
  return buildYouTubeVideoSearchUrl(`${channelKeyword} ${base}`);
}

export function getPrepStepYouTubeUrl(prep: PrepStep): string {
  if (prep.customUrl && /^https?:\/\//i.test(prep.customUrl.trim())) {
    return prep.customUrl.trim();
  }
  const query = prep.videoQuery?.trim() || `${prep.videoLabel} 教學`;
  return buildYouTubeVideoSearchUrl(query);
}

function ingredientMatchesPreference(recipe: Recipe, preferredIngredients: string[]): number {
  if (preferredIngredients.length === 0) return 0;
  let score = 0;
  const haystack = [
    recipe.name,
    ...recipe.keyIngredients,
    ...recipe.ingredients.map((i) => i.name),
  ].join(' ');

  for (const pref of preferredIngredients) {
    if (haystack.includes(pref)) {
      score += 3;
    }
  }
  return score;
}

function shuffleWithWeight<T>(items: { item: T; weight: number }[]): T[] {
  const pool = [...items];
  const result: T[] = [];
  while (pool.length > 0) {
    // Weighted random selection with strong preference for matching fridge ingredients
    const totalWeight = pool.reduce((sum, entry) => sum + Math.max(1, entry.weight), 0);
    let r = Math.random() * totalWeight;
    let pickedIndex = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= Math.max(1, pool[i].weight);
      if (r <= 0) {
        pickedIndex = i;
        break;
      }
    }
    result.push(pool[pickedIndex].item);
    pool.splice(pickedIndex, 1);
  }
  return result;
}

function pickDishesForCategory(
  allRecipes: Recipe[],
  category: DishCategory,
  count: number,
  cuisine: CuisineFilter,
  preferredIngredients: string[],
  excludeIds: Set<string>
): Recipe[] {
  if (count <= 0) return [];

  let candidates = allRecipes.filter(
    (r) => r.category === category && (cuisine === 'all' || r.cuisine === cuisine) && !excludeIds.has(r.id)
  );

  // If user asks for more dishes than available in one cuisine, gracefully top up from all cuisines
  if (candidates.length < count) {
    const fallback = allRecipes.filter(
      (r) => r.category === category && !excludeIds.has(r.id) && !candidates.some((c) => c.id === r.id)
    );
    candidates = [...candidates, ...fallback];
  }

  const weighted = candidates.map((recipe) => {
    const matchScore = ingredientMatchesPreference(recipe, preferredIngredients);
    const cuisineBonus = cuisine !== 'all' && recipe.cuisine === cuisine ? 4 : 1;
    return {
      item: recipe,
      weight: cuisineBonus + matchScore * 5,
    };
  });

  const ordered = shuffleWithWeight(weighted);

  // For main dishes, try to diversify primaryProtein (e.g., avoid two chicken mains if possible)
  if (category === 'main' && count > 1) {
    const picked: Recipe[] = [];
    const usedProteins = new Set<string>();

    for (const r of ordered) {
      if (picked.length >= count) break;
      if (!r.primaryProtein || !usedProteins.has(r.primaryProtein)) {
        picked.push(r);
        if (r.primaryProtein) usedProteins.add(r.primaryProtein);
      }
    }
    for (const r of ordered) {
      if (picked.length >= count) break;
      if (!picked.some((p) => p.id === r.id)) {
        picked.push(r);
      }
    }
    return picked;
  }

  return ordered.slice(0, count);
}

export function generateMealPlan(
  allRecipes: Recipe[],
  config: MealPlanConfig,
  previousDishIds: string[] = []
): GeneratedMeal {
  const recommended = getRecommendedCombo(config.people, config.appetite);
  const mainCount = config.customCounts ? config.mainCount : recommended.mainCount;
  const sideCount = config.customCounts ? config.sideCount : recommended.sideCount;
  const soupCount = config.customCounts ? config.soupCount : recommended.soupCount;

  // Softly avoid repeating exact previous dishes when enough candidates exist
  const softExclude = new Set<string>(previousDishIds);

  const pickWithFallback = (category: DishCategory, count: number) => {
    const strictCandidates = allRecipes.filter(
      (r) =>
        r.category === category &&
        (config.cuisine === 'all' || r.cuisine === config.cuisine) &&
        !softExclude.has(r.id)
    );
    const excludeSet = strictCandidates.length >= count ? softExclude : new Set<string>();
    return pickDishesForCategory(
      allRecipes,
      category,
      count,
      config.cuisine,
      config.preferredIngredients,
      excludeSet
    );
  };

  const mains = pickWithFallback('main', mainCount);
  const sides = pickWithFallback('side', sideCount);
  const soups = pickWithFallback('soup', soupCount);

  const dishIds = [...mains, ...sides, ...soups].map((r) => r.id);

  return {
    generatedAt: new Date().toISOString(),
    people: config.people,
    appetite: config.appetite,
    cuisine: config.cuisine,
    portionMultiplier: recommended.portionMultiplier,
    comboLabel: formatComboLabel(mains.length, sides.length, soups.length),
    dishIds,
  };
}

export function swapSingleDish(
  allRecipes: Recipe[],
  currentDishIds: string[],
  targetDishId: string,
  cuisine: CuisineFilter,
  preferredIngredients: string[]
): string[] {
  const targetRecipe = allRecipes.find((r) => r.id === targetDishId);
  if (!targetRecipe) return currentDishIds;

  const excludeSet = new Set(currentDishIds);
  const replacement = pickDishesForCategory(
    allRecipes,
    targetRecipe.category,
    1,
    cuisine,
    preferredIngredients,
    excludeSet
  )[0];

  if (!replacement) return currentDishIds;

  return currentDishIds.map((id) => (id === targetDishId ? replacement.id : id));
}

/**
 * Human-friendly Taiwanese cooking amount rounding
 */
export function scaleAmount(baseAmount: number, multiplier: number, unit: string): number {
  const raw = baseAmount * multiplier;
  if (unit === '克' || unit === 'ml') {
    if (raw < 30) return Math.max(5, Math.round(raw / 5) * 5);
    return Math.round(raw / 10) * 10;
  }
  if (unit === '顆' || unit === '片' || unit === '條' || unit === '支' || unit === '把' || unit === '朵' || unit === '瓣') {
    if (raw < 1) return Math.max(0.25, Math.round(raw * 4) / 4);
    return Math.round(raw * 2) / 2;
  }
  if (unit === '盒' || unit === '罐' || unit === '包' || unit === '小把' || unit === '小包') {
    return Math.max(0.5, Math.round(raw * 2) / 2);
  }
  // 大匙 / 小匙 etc.
  return Math.max(0.25, Math.round(raw * 4) / 4);
}

export function formatAmount(amount: number): string {
  if (Number.isInteger(amount)) return String(amount);
  const rounded = Math.round(amount * 100) / 100;
  return String(rounded);
}

export function buildShoppingList(
  dishes: Recipe[],
  multiplier: number,
  checkedMap: Record<string, boolean>,
  manualItems: ShoppingListItem[]
): ShoppingListItem[] {
  const merged = new Map<string, ShoppingListItem>();

  for (const dish of dishes) {
    for (const ing of dish.ingredients) {
      const key = `${ing.name.trim()}__${ing.unit.trim()}`;
      const scaled = scaleAmount(ing.amount, multiplier, ing.unit);
      const existing = merged.get(key);

      if (existing) {
        existing.amount = Math.round((existing.amount + scaled) * 100) / 100;
        if (!existing.fromDishes.includes(dish.name)) {
          existing.fromDishes.push(dish.name);
        }
        if (!ing.isPantryStaple) {
          existing.isPantryStaple = false;
        }
      } else {
        merged.set(key, {
          id: key,
          name: ing.name.trim(),
          amount: scaled,
          unit: ing.unit.trim(),
          aisle: ing.aisle,
          checked: Boolean(checkedMap[key]),
          isPantryStaple: ing.isPantryStaple,
          fromDishes: [dish.name],
        });
      }
    }
  }

  const autoItems = Array.from(merged.values());
  const combinedManual = manualItems.map((item) => ({
    ...item,
    checked: checkedMap[item.id] ?? item.checked,
  }));

  return [...autoItems, ...combinedManual];
}
