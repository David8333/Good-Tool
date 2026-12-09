import {
  AisleCategory,
  CuisineType,
  DifficultyLevel,
  DishCategory,
  IngredientItem,
  MeatProteinType,
  Recipe,
} from '../types/recipe';
import { makePrepStep, PrepSkillKey } from './prepVideoLibrary';
import {
  getDisplayChannelForRecipe,
  normalizeDishNameForYouTube,
} from '../utils/youtubeQuery';

export type IngredientTuple = [
  name: string,
  amount: number,
  unit: string,
  aisle?: AisleCategory,
  isPantryStaple?: boolean
];

export type PrepTuple = [text: string, skill: PrepSkillKey];

export interface CompactMainRecipeSpec {
  id: string;
  name: string;
  protein: MeatProteinType;
  difficulty?: DifficultyLevel;
  cookTimeMin: number;
  cookware: string;
  summary: string;
  ingredients: IngredientTuple[];
  prep: PrepTuple[];
  steps: string[];
  tip: string;
  channel: string;
  ytQuery?: string;
}

export interface CompactSideOrSoupSpec {
  id: string;
  name: string;
  category: 'side' | 'soup';
  difficulty?: DifficultyLevel;
  cookTimeMin: number;
  cookware: string;
  summary: string;
  ingredients: IngredientTuple[];
  prep: PrepTuple[];
  steps: string[];
  tip: string;
  channel: string;
  ytQuery?: string;
}

function inferAisle(name: string): AisleCategory {
  if (/雞|豬|牛|鴨|羊|排骨|絞肉|肉片|五花|里肌|培根|火腿|香腸|臘腸|貢丸|魚|蝦|蛤|蚵|花枝|透抽|干貝|蟹|鮭|鯛|鯖|肉丸|德式/.test(name)) {
    return 'meat_seafood';
  }
  if (/蛋|豆腐|豆干|豆皮|豆包|鮮奶|牛奶|鮮奶油|優格|起司|奶油|乳酪/.test(name)) {
    return 'egg_tofu_dairy';
  }
  if (/醬|鹽|糖|醋|油|酒|味醂|味噌|胡椒|香料|沙茶|孜然|五香|咖哩|破布子|豆瓣|鰹魚|柴魚粉|高湯|蜂蜜|芥末|番茄醬|美乃滋|七味|花椒|八角|月桂|紅椒粉|迷迭香|百里香|奧勒岡|起司粉|帕瑪森|蠔油|烏醋|白醋|麻油|香油|辣油|豆豉|腐乳|蔥油/.test(name)) {
    return 'seasoning';
  }
  if (/飯|麵|冬粉|年糕|吐司|麵包|玉米粒|玉米醬|罐頭|海帶|紫菜|昆布|柴魚片|芝麻|花生|核桃|腰果|脆瓜|筍乾|菜脯|酸菜|泡菜|紅棗|枸杞|蓮子|薏仁|綠豆|燕麥|馬鈴薯泥粉|麵包粉|太白粉|地瓜粉|麵粉|玉米粉/.test(name)) {
    return 'pantry_staple';
  }
  return 'produce';
}

function expandIngredients(tuples: IngredientTuple[]): IngredientItem[] {
  return tuples.map(([name, amount, unit, explicitAisle, explicitPantry]) => {
    const aisle = explicitAisle ?? inferAisle(name);
    const isPantryStaple = explicitPantry ?? aisle === 'seasoning';
    return {
      name,
      amount,
      unit,
      aisle,
      isPantryStaple,
    };
  });
}

function extractKeyIngredients(items: IngredientItem[]): string[] {
  const nonSeasonings = items.filter((i) => !i.isPantryStaple).map((i) => i.name);
  const picked = nonSeasonings.length > 0 ? nonSeasonings : items.map((i) => i.name);
  return picked.slice(0, 4);
}

export function buildCuisineRecipes(
  cuisine: CuisineType,
  mains: CompactMainRecipeSpec[],
  sidesAndSoups: CompactSideOrSoupSpec[]
): Recipe[] {
  const mainRecipes: Recipe[] = mains.map((spec) => {
    const ingredients = expandIngredients(spec.ingredients);
    return {
      id: spec.id,
      name: spec.name,
      cuisine,
      category: 'main' as DishCategory,
      difficulty: spec.difficulty ?? '新手零失敗',
      cookTimeMin: spec.cookTimeMin,
      cookware: spec.cookware,
      summary: spec.summary,
      primaryProtein: spec.protein,
      keyIngredients: extractKeyIngredients(ingredients),
      ingredients,
      prepSteps: spec.prep.map(([text, skill]) => makePrepStep(text, skill)),
      steps: spec.steps,
      beginnerTip: spec.tip,
      youtube: {
        channel: getDisplayChannelForRecipe(spec.id),
        title: `${spec.name}｜中文教學影片`,
        searchQuery: spec.ytQuery ?? normalizeDishNameForYouTube(spec.name, spec.id),
      },
    };
  });

  const otherRecipes: Recipe[] = sidesAndSoups.map((spec) => {
    const ingredients = expandIngredients(spec.ingredients);
    return {
      id: spec.id,
      name: spec.name,
      cuisine,
      category: spec.category,
      difficulty: spec.difficulty ?? '新手零失敗',
      cookTimeMin: spec.cookTimeMin,
      cookware: spec.cookware,
      summary: spec.summary,
      keyIngredients: extractKeyIngredients(ingredients),
      ingredients,
      prepSteps: spec.prep.map(([text, skill]) => makePrepStep(text, skill)),
      steps: spec.steps,
      beginnerTip: spec.tip,
      youtube: {
        channel: getDisplayChannelForRecipe(spec.id),
        title: `${spec.name}｜中文教學影片`,
        searchQuery: spec.ytQuery ?? normalizeDishNameForYouTube(spec.name, spec.id),
      },
    };
  });

  return [...mainRecipes, ...otherRecipes];
}
