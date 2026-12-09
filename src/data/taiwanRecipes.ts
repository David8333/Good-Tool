import {
  AisleCategory,
  AppetiteLevel,
  CuisineFilter,
  CuisineType,
  DishCategory,
  MeatProteinType,
  Recipe,
} from '../types/recipe';
import { CHINESE_RECIPES } from './recipesChinese';
import { JAPANESE_RECIPES } from './recipesJapanese';
import { WESTERN_RECIPES } from './recipesWestern';

export const CUISINE_LABELS: Record<CuisineFilter, string> = {
  all: '不限風格',
  chinese: '中式家常',
  japanese: '日式定食',
  western: '西式簡餐',
};

export const CUISINE_SHORT_LABELS: Record<CuisineType, string> = {
  chinese: '中式',
  japanese: '日式',
  western: '西式',
};

export const CATEGORY_LABELS: Record<DishCategory, string> = {
  main: '肉類主菜',
  side: '配菜',
  soup: '湯品',
};

export const MEAT_PROTEIN_LABELS: Record<MeatProteinType, string> = {
  chicken: '雞肉',
  pork: '豬肉',
  beef: '牛肉',
  duck: '鴨肉',
  lamb: '羊肉',
};

export const APPETITE_LABELS: Record<AppetiteLevel, string> = {
  light: '輕食小食量',
  normal: '一般標準',
  hearty: '大食量滿足',
};

export const AISLE_LABELS: Record<AisleCategory, string> = {
  meat_seafood: '生鮮肉品與海鮮',
  produce: '新鮮蔬果與菇類',
  egg_tofu_dairy: '蛋豆與乳製品',
  pantry_staple: '主食與乾貨',
  seasoning: '常備醬料與辛香料',
};

export const AISLE_ORDER: AisleCategory[] = [
  'meat_seafood',
  'produce',
  'egg_tofu_dairy',
  'pantry_staple',
  'seasoning',
];

export const HERO_IMAGE = '/src/assets/images/hero_kitchen_prep_1796814461624.jpg';

export const CUISINE_IMAGES: Record<CuisineType, string> = {
  chinese: '/src/assets/images/cuisine_chinese_home_1796814462632.jpg',
  japanese: '/src/assets/images/cuisine_japanese_home_1796814464820.jpg',
  western: '/src/assets/images/cuisine_western_home_1796814465207.jpg',
};

export const COMMON_TAIWAN_INGREDIENTS: { group: string; items: string[] }[] = [
  {
    group: '肉類主餐（全聯／市場常備）',
    items: [
      '去骨雞腿排',
      '雞胸肉',
      '二節雞翅',
      '梅花豬肉片',
      '豬五花肉片',
      '豬絞肉',
      '松阪豬',
      '豬小排骨',
      '培根片',
      '牛五花',
      '板腱',
      '去骨鴨胸肉',
      '羊肉片',
    ],
  },
  {
    group: '蛋豆海鮮與乳品（配菜／湯品）',
    items: ['雞蛋', '嫩豆腐', '板豆腐', '鮭魚', '鯛魚片', '白蝦', '蛤蜊', '鮮奶', '起司片'],
  },
  {
    group: '常見蔬菜與菇類',
    items: [
      '高麗菜',
      '青江菜',
      '空心菜',
      '花椰菜',
      '番茄',
      '洋蔥',
      '馬鈴薯',
      '白蘿蔔',
      '紅蘿蔔',
      '鴻喜菇',
      '金針菇',
      '杏鮑菇',
      '小黃瓜',
      '櫛瓜',
      '玉米粒',
    ],
  },
];

/**
 * 360 道台灣常見食材新手食譜：
 * 中式家常 120 道 + 日式定食 120 道 + 西式簡餐 120 道 = 360 道
 * 其中 150 道主菜 100% 皆為肉類料理（雞、豬、牛、鴨、羊）
 */
export const DEFAULT_TAIWAN_RECIPES: Recipe[] = [
  ...CHINESE_RECIPES,
  ...JAPANESE_RECIPES,
  ...WESTERN_RECIPES,
];
