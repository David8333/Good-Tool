export type CuisineType = 'chinese' | 'japanese' | 'western';
export type CuisineFilter = 'all' | CuisineType;
export type DishCategory = 'main' | 'side' | 'soup';
export type AppetiteLevel = 'light' | 'normal' | 'hearty';
export type DifficultyLevel = '新手零失敗' | '入門簡單';
export type MeatProteinType = 'chicken' | 'pork' | 'beef' | 'duck' | 'lamb';

export type AisleCategory =
  | 'meat_seafood'
  | 'produce'
  | 'egg_tofu_dairy'
  | 'pantry_staple'
  | 'seasoning';

export interface IngredientItem {
  name: string;
  /** Base quantity for 2 standard servings */
  amount: number;
  unit: string;
  aisle: AisleCategory;
  isPantryStaple?: boolean;
}

export interface PrepStep {
  text: string;
  videoLabel: string;
  videoChannel: string;
  videoQuery: string;
  customUrl?: string;
}

export interface YouTubeRef {
  channel: string;
  title: string;
  searchQuery: string;
  /** Optional direct video URL for custom user recipes */
  customUrl?: string;
}

export interface Recipe {
  id: string;
  name: string;
  cuisine: CuisineType;
  category: DishCategory;
  difficulty: DifficultyLevel;
  cookTimeMin: number;
  cookware: string;
  summary: string;
  /** All main dishes strictly use meat proteins (chicken/pork/beef/duck/lamb) */
  primaryProtein?: MeatProteinType;
  keyIngredients: string[];
  ingredients: IngredientItem[];
  prepSteps: PrepStep[];
  steps: string[];
  beginnerTip: string;
  youtube: YouTubeRef;
  isCustom?: boolean;
}

export interface MealPlanConfig {
  cuisine: CuisineFilter;
  people: number;
  appetite: AppetiteLevel;
  mainCount: number;
  sideCount: number;
  soupCount: number;
  customCounts: boolean;
  preferredIngredients: string[];
}

export interface GeneratedMeal {
  generatedAt: string;
  people: number;
  appetite: AppetiteLevel;
  cuisine: CuisineFilter;
  portionMultiplier: number;
  comboLabel: string;
  dishIds: string[];
}

export interface SavedMealPlan {
  id: string;
  title: string;
  createdAt: string;
  people: number;
  appetite: AppetiteLevel;
  cuisine: CuisineFilter;
  comboLabel: string;
  dishIds: string[];
  note?: string;
}

export interface ShoppingListItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  aisle: AisleCategory;
  checked: boolean;
  isPantryStaple?: boolean;
  fromDishes: string[];
  isManual?: boolean;
}

export type ActiveTab = 'planner' | 'shopping' | 'favorites' | 'data';

export interface AppBackupPayload {
  version: string;
  appName: string;
  exportedAt: string;
  favoriteIds: string[];
  customRecipes: Recipe[];
  savedPlans: SavedMealPlan[];
  currentMeal: GeneratedMeal | null;
  config: MealPlanConfig;
  checkedShoppingKeys: Record<string, boolean>;
  manualShoppingItems: ShoppingListItem[];
}
