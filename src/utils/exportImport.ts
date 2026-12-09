import * as XLSX from 'xlsx';
import {
  AISLE_LABELS,
  APPETITE_LABELS,
  CATEGORY_LABELS,
  CUISINE_LABELS,
  CUISINE_SHORT_LABELS,
  MEAT_PROTEIN_LABELS,
} from '../data/taiwanRecipes';
import {
  AisleCategory,
  AppBackupPayload,
  CuisineType,
  DishCategory,
  GeneratedMeal,
  IngredientItem,
  MeatProteinType,
  PrepStep,
  Recipe,
  SavedMealPlan,
  ShoppingListItem,
} from '../types/recipe';
import { formatAmount, getYouTubeUrl } from './mealPlanner';
import { normalizeDishNameForYouTube } from './youtubeQuery';

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Export full app state to a readable JSON backup file
 */
export function exportBackupJson(payload: AppBackupPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  triggerDownload(blob, `日日開煮_備份_${getTodayDateString()}.json`);
}

export interface JsonImportResult {
  success: boolean;
  message: string;
  data?: Partial<AppBackupPayload>;
}

/**
 * Parse and validate an imported JSON backup file
 */
export async function importBackupJson(file: File): Promise<JsonImportResult> {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text) as Partial<AppBackupPayload>;

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, message: '檔案格式不正確，請匯入有效的 JSON 備份檔。' };
    }

    const hasValidField =
      Array.isArray(parsed.favoriteIds) ||
      Array.isArray(parsed.customRecipes) ||
      Array.isArray(parsed.savedPlans) ||
      Array.isArray(parsed.manualShoppingItems) ||
      Boolean(parsed.currentMeal);

    if (!hasValidField) {
      return { success: false, message: 'JSON 內容缺少可辨識的食譜、收藏或採買資料。' };
    }

    const favCount = Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds.length : 0;
    const customCount = Array.isArray(parsed.customRecipes) ? parsed.customRecipes.length : 0;
    const planCount = Array.isArray(parsed.savedPlans) ? parsed.savedPlans.length : 0;

    return {
      success: true,
      message: `已成功匯入 JSON：${favCount} 筆收藏、${customCount} 道自訂食譜、${planCount} 份已存套餐。`,
      data: parsed,
    };
  } catch {
    return { success: false, message: '無法解析 JSON 檔案，請確認檔案未損毀且為 UTF-8 編碼。' };
  }
}

/**
 * Export Shopping List, Current Meal, Favorite/Custom Recipes, and Saved Plans into a multi-sheet .xlsx Excel workbook
 */
export function exportToExcel(params: {
  allRecipes: Recipe[];
  favoriteIds: string[];
  currentMeal: GeneratedMeal | null;
  shoppingList: ShoppingListItem[];
  savedPlans: SavedMealPlan[];
}): void {
  const { allRecipes, favoriteIds, currentMeal, shoppingList, savedPlans } = params;
  const wb = XLSX.utils.book_new();
  const recipeMap = new Map(allRecipes.map((r) => [r.id, r]));

  // Sheet 1: 採買清單
  const shoppingRows = shoppingList.map((item) => ({
    採買分類: AISLE_LABELS[item.aisle] || '其他',
    食材名稱: item.name,
    數量: Number(formatAmount(item.amount)),
    單位: item.unit,
    使用菜色: item.fromDishes.join('、') || '手動新增',
    常備調味: item.isPantryStaple ? '是' : '否',
    已購買: item.checked ? '已買' : '未買',
  }));
  const wsShopping = XLSX.utils.json_to_sheet(
    shoppingRows.length > 0
      ? shoppingRows
      : [{ 採買分類: '', 食材名稱: '目前尚未產生採買清單', 數量: 0, 單位: '', 使用菜色: '', 常備調味: '否', 已購買: '未買' }]
  );
  wsShopping['!cols'] = [
    { wch: 16 },
    { wch: 20 },
    { wch: 10 },
    { wch: 8 },
    { wch: 28 },
    { wch: 10 },
    { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, wsShopping, '採買清單');

  // Sheet 2: 今日菜單
  const currentDishes = currentMeal
    ? currentMeal.dishIds.map((id) => recipeMap.get(id)).filter((r): r is Recipe => Boolean(r))
    : [];
  const mealRows = currentDishes.map((dish, idx) => ({
    順序: idx + 1,
    分類: CATEGORY_LABELS[dish.category],
    風格: CUISINE_SHORT_LABELS[dish.cuisine],
    菜名: dish.name,
    難度: dish.difficulty,
    預估時間_分: dish.cookTimeMin,
    使用鍋具: dish.cookware,
    主要食材: dish.keyIngredients.join('、'),
    YouTube頻道: dish.youtube.channel,
    YouTube教學連結: getYouTubeUrl(dish),
    新手小撇步: dish.beginnerTip,
  }));
  const wsMeal = XLSX.utils.json_to_sheet(
    mealRows.length > 0
      ? mealRows
      : [{ 順序: 1, 分類: '', 風格: '', 菜名: '尚未產生今日菜單', 難度: '', 預估時間_分: 0, 使用鍋具: '', 主要食材: '', YouTube頻道: '', YouTube教學連結: '', 新手小撇步: '' }]
  );
  wsMeal['!cols'] = [
    { wch: 6 },
    { wch: 8 },
    { wch: 8 },
    { wch: 24 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 24 },
    { wch: 18 },
    { wch: 42 },
    { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(wb, wsMeal, '今日菜單');

  // Sheet 3: 收藏與自訂食譜 (Also serves as round-trip Excel import format!)
  const favoriteSet = new Set(favoriteIds);
  const exportedRecipes = allRecipes.filter((r) => favoriteSet.has(r.id) || r.isCustom);
  const recipesToSheet = exportedRecipes.length > 0 ? exportedRecipes : allRecipes.slice(0, 6);

  const recipeRows = recipesToSheet.map((r) => ({
    食譜編號: r.id,
    菜名: r.name,
    料理風格: CUISINE_SHORT_LABELS[r.cuisine],
    分類: CATEGORY_LABELS[r.category],
    主菜肉類: r.primaryProtein ? MEAT_PROTEIN_LABELS[r.primaryProtein] : '',
    難度: r.difficulty,
    時間_分: r.cookTimeMin,
    鍋具: r.cookware,
    簡介: r.summary,
    食材清單: r.ingredients.map((i) => `${i.name}:${i.amount}:${i.unit}`).join('; '),
    備料步驟: (r.prepSteps || []).map((p) => p.text).join(' | '),
    做法步驟: r.steps.join(' | '),
    新手小撇步: r.beginnerTip,
    YouTube頻道: r.youtube.channel,
    YouTube連結或關鍵字: r.youtube.customUrl || r.youtube.searchQuery,
    已收藏: favoriteSet.has(r.id) ? '是' : '否',
  }));
  const wsRecipes = XLSX.utils.json_to_sheet(recipeRows);
  wsRecipes['!cols'] = [
    { wch: 14 },
    { wch: 22 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 12 },
    { wch: 10 },
    { wch: 14 },
    { wch: 30 },
    { wch: 44 },
    { wch: 44 },
    { wch: 52 },
    { wch: 34 },
    { wch: 16 },
    { wch: 30 },
    { wch: 8 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRecipes, '收藏與自訂食譜');

  // Sheet 4: 已存套餐紀錄
  const planRows = savedPlans.map((p) => ({
    套餐名稱: p.title,
    建立日期: p.createdAt.slice(0, 10),
    人數: p.people,
    食量: APPETITE_LABELS[p.appetite],
    風格: CUISINE_LABELS[p.cuisine],
    配置: p.comboLabel,
    包含菜色: p.dishIds.map((id) => recipeMap.get(id)?.name || id).join('、'),
  }));
  if (planRows.length > 0) {
    const wsPlans = XLSX.utils.json_to_sheet(planRows);
    wsPlans['!cols'] = [{ wch: 22 }, { wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, wsPlans, '已存套餐紀錄');
  }

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, `日日開煮_食譜與採買清單_${getTodayDateString()}.xlsx`);
}

/**
 * Export a blank, ready-to-fill Excel template for users who want to batch-add custom recipes or shopping items
 */
export function downloadExcelTemplate(): void {
  const wb = XLSX.utils.book_new();

  const sampleRecipes = [
    {
      食譜編號: 'custom-example-1',
      菜名: '蒜香嫩煎雞腿排（範例）',
      料理風格: '中式',
      分類: '肉類主菜',
      主菜肉類: '雞肉',
      難度: '新手零失敗',
      時間_分: 15,
      鍋具: '平底鍋',
      簡介: '外皮酥脆多汁的家常雞腿排，零技巧也能輕鬆煎出金黃色澤。',
      食材清單: '去骨雞腿排:300:克; 蒜頭:4:瓣; 鹽:0.5:小匙; 黑胡椒:0.5:小匙',
      備料步驟: '去骨雞腿排擦乾水分並劃刀斷筋 | 蒜頭拍扁去皮切片',
      做法步驟: '雞皮朝下免放油中小火煎 6 分鐘逼出雞油 | 翻面煎熟並下蒜片爆香 | 撒鹽與黑胡椒切塊上桌',
      新手小撇步: '下鍋前用廚房紙巾把表面水分擦乾，煎起來最不會噴油且外皮酥脆。',
      YouTube頻道: 'YouTube 中文做法',
      YouTube連結或關鍵字: '香煎雞腿排 做法',
      已收藏: '是',
    },
  ];
  const wsRecipes = XLSX.utils.json_to_sheet(sampleRecipes);
  wsRecipes['!cols'] = [
    { wch: 18 },
    { wch: 22 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 12 },
    { wch: 10 },
    { wch: 12 },
    { wch: 30 },
    { wch: 42 },
    { wch: 44 },
    { wch: 52 },
    { wch: 34 },
    { wch: 16 },
    { wch: 28 },
    { wch: 8 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRecipes, '收藏與自訂食譜');

  const sampleShopping = [
    {
      採買分類: '新鮮蔬果與菇類',
      食材名稱: '高麗菜',
      數量: 1,
      單位: '顆',
      使用菜色: '手動新增',
      常備調味: '否',
      已購買: '未買',
    },
  ];
  const wsShopping = XLSX.utils.json_to_sheet(sampleShopping);
  wsShopping['!cols'] = [{ wch: 16 }, { wch: 18 }, { wch: 8 }, { wch: 8 }, { wch: 18 }, { wch: 10 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsShopping, '採買清單');

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, `日日開煮_Excel匯入範本.xlsx`);
}

function parseCuisine(raw: string): CuisineType {
  const s = String(raw || '').trim();
  if (s.includes('日') || s.toLowerCase() === 'japanese') return 'japanese';
  if (s.includes('西') || s.toLowerCase() === 'western') return 'western';
  return 'chinese';
}

function parseCategory(raw: string): DishCategory {
  const s = String(raw || '').trim();
  if (s.includes('湯') || s.toLowerCase() === 'soup') return 'soup';
  if (s.includes('配') || (s.includes('菜') && !s.includes('主')) || s.toLowerCase() === 'side') return 'side';
  return 'main';
}

function parseMeatProtein(raw: string, nameAndIngredients: string): MeatProteinType {
  const combined = `${String(raw || '')} ${nameAndIngredients}`;
  if (/牛/.test(combined)) return 'beef';
  if (/鴨/.test(combined)) return 'duck';
  if (/羊/.test(combined)) return 'lamb';
  if (/豬|排骨|五花|梅花|里肌|培根|火腿|肉燥|控肉|松阪/.test(combined)) return 'pork';
  return 'chicken';
}

function parseAisle(raw: string): AisleCategory {
  const s = String(raw || '').trim();
  if (s.includes('肉') || s.includes('海鮮')) return 'meat_seafood';
  if (s.includes('蔬') || s.includes('菇') || s.includes('菜')) return 'produce';
  if (s.includes('蛋') || s.includes('豆') || s.includes('乳')) return 'egg_tofu_dairy';
  if (s.includes('醬') || s.includes('調味')) return 'seasoning';
  return 'pantry_staple';
}

function guessAisleByName(name: string): AisleCategory {
  if (/肉|雞|豬|牛|魚|蝦|蛤|丸|鮭|鯛/.test(name)) return 'meat_seafood';
  if (/蛋|豆腐|奶|起司|奶油/.test(name)) return 'egg_tofu_dairy';
  if (/醬|鹽|糖|醋|油|酒|味醂|味噌|胡椒|香料|沙茶/.test(name)) return 'seasoning';
  if (/菜|蔥|蒜|薑|菇|茄|薯|蘿蔔|洋蔥|瓜|筍|芹|九層塔|檸檬/.test(name)) return 'produce';
  return 'pantry_staple';
}

function parseIngredientsString(raw: string): IngredientItem[] {
  const text = String(raw || '').trim();
  if (!text) return [];

  return text
    .split(/[;；\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((entry) => {
      const cols = entry.split(/[:：]/).map((c) => c.trim());
      const name = cols[0] || entry;
      const amount = Number(cols[1]) > 0 ? Number(cols[1]) : 1;
      const unit = cols[2] || '份';
      const aisle = guessAisleByName(name);
      return {
        name,
        amount,
        unit,
        aisle,
        isPantryStaple: aisle === 'seasoning',
      };
    });
}

export interface ExcelImportResult {
  success: boolean;
  message: string;
  importedCustomRecipes: Recipe[];
  importedFavoriteIds: string[];
  importedManualShopping: ShoppingListItem[];
}

/**
 * Import recipes, favorites, and manual shopping items from an .xlsx / .xls workbook
 */
export async function importFromExcel(file: File, existingBuiltinIds: Set<string>): Promise<ExcelImportResult> {
  try {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array' });

    const importedCustomRecipes: Recipe[] = [];
    const importedFavoriteIds: string[] = [];
    const importedManualShopping: ShoppingListItem[] = [];

    // Parse 收藏與自訂食譜 sheet (or first sheet if it has 菜名 column)
    const recipeSheetName =
      wb.SheetNames.find((n) => n.includes('食譜')) ||
      wb.SheetNames.find((n) => {
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[n]);
        return rows.length > 0 && '菜名' in rows[0];
      });

    if (recipeSheetName) {
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[recipeSheetName]);
      rows.forEach((row, idx) => {
        const name = String(row['菜名'] || '').trim();
        if (!name || name === '尚未產生今日菜單') return;

        const rawId = String(row['食譜編號'] || '').trim();
        const isFav = String(row['已收藏'] || '').trim() !== '否';

        if (rawId && existingBuiltinIds.has(rawId)) {
          if (isFav) importedFavoriteIds.push(rawId);
          return;
        }

        const id = rawId || `custom-xlsx-${Date.now()}-${idx}`;
        const ingredients = parseIngredientsString(String(row['食材清單'] || ''));
        const category = parseCategory(String(row['分類'] || '主菜'));
        const channelName = String(row['YouTube頻道'] || '中文料理教學頻道').trim();

        const rawPrepLines = String(row['備料步驟'] || '')
          .split(/[|｜\n]+/)
          .map((s) => s.trim())
          .filter(Boolean);

        const prepSteps: PrepStep[] =
          rawPrepLines.length > 0
            ? rawPrepLines.map((line) => ({
                text: line,
                videoLabel: line.length > 14 ? `${line.slice(0, 14)}…` : line,
                videoChannel: '中文備料教學',
                videoQuery: `${line.slice(0, 18)} 教學`,
              }))
            : [
                {
                  text: `${ingredients[0]?.name || name}洗淨並切妥備用。`,
                  videoLabel: `${ingredients[0]?.name || name}備料教學`,
                  videoChannel: '中文備料教學',
                  videoQuery: `${ingredients[0]?.name || name} 處理 切法 教學`,
                },
              ];

        const steps = String(row['做法步驟'] || '')
          .split(/[|｜\n]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        const ytRaw = String(row['YouTube連結或關鍵字'] || row['YouTube教學連結'] || '').trim();
        const isUrl = /^https?:\/\//i.test(ytRaw);
        const defaultQuery = normalizeDishNameForYouTube(name);

        const customRecipe: Recipe = {
          id,
          name,
          cuisine: parseCuisine(String(row['料理風格'] || row['風格'] || '中式')),
          category,
          primaryProtein:
            category === 'main'
              ? parseMeatProtein(
                  String(row['主菜肉類'] || ''),
                  `${name} ${ingredients.map((i) => i.name).join(' ')}`
                )
              : undefined,
          difficulty: String(row['難度'] || '').includes('入門') ? '入門簡單' : '新手零失敗',
          cookTimeMin: Math.max(5, Number(row['時間_分'] || row['預估時間_分'] || 15) || 15),
          cookware: String(row['鍋具'] || row['使用鍋具'] || '平底鍋').trim(),
          summary: String(row['簡介'] || '由 Excel 匯入的自訂家常食譜。').trim(),
          keyIngredients: ingredients.slice(0, 4).map((i) => i.name),
          ingredients:
            ingredients.length > 0
              ? ingredients
              : [{ name: name, amount: 1, unit: '份', aisle: 'produce' }],
          prepSteps,
          steps: steps.length > 0 ? steps : ['備妥所需食材並洗淨切塊。', '依個人口味烹調至熟透即可上桌。'],
          beginnerTip: String(row['新手小撇步'] || '可依家中人數自由調整調味比例。').trim(),
          youtube: {
            channel: channelName || 'YouTube 中文做法',
            title: `${name}｜中文教學影片`,
            searchQuery: isUrl ? defaultQuery : ytRaw || defaultQuery,
            customUrl: isUrl ? ytRaw : undefined,
          },
          isCustom: true,
        };

        importedCustomRecipes.push(customRecipe);
        if (isFav) importedFavoriteIds.push(id);
      });
    }

    // Parse 採買清單 sheet for manual items
    const shoppingSheetName = wb.SheetNames.find((n) => n.includes('採買'));
    if (shoppingSheetName) {
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[shoppingSheetName]);
      rows.forEach((row, idx) => {
        const name = String(row['食材名稱'] || '').trim();
        if (!name || name === '目前尚未產生採買清單') return;
        const from = String(row['使用菜色'] || '').trim();
        // Import all rows if user only uploaded a shopping list sheet, or manual rows
        if (!recipeSheetName || from === '手動新增' || from === '') {
          const unit = String(row['單位'] || '份').trim();
          const amount = Number(row['數量']) > 0 ? Number(row['數量']) : 1;
          importedManualShopping.push({
            id: `manual-xlsx-${Date.now()}-${idx}-${name}`,
            name,
            amount,
            unit,
            aisle: parseAisle(String(row['採買分類'] || '')),
            checked: String(row['已購買'] || '').includes('已'),
            isPantryStaple: String(row['常備調味'] || '') === '是',
            fromDishes: [from || 'Excel 匯入'],
            isManual: true,
          });
        }
      });
    }

    if (
      importedCustomRecipes.length === 0 &&
      importedFavoriteIds.length === 0 &&
      importedManualShopping.length === 0
    ) {
      return {
        success: false,
        message: '未在 Excel 中找到可匯入的「收藏與自訂食譜」或「採買清單」工作表資料，建議先下載範本參考欄位名稱。',
        importedCustomRecipes: [],
        importedFavoriteIds: [],
        importedManualShopping: [],
      };
    }

    return {
      success: true,
      message: `Excel 匯入完成：新增 ${importedCustomRecipes.length} 道自訂食譜、更新 ${importedFavoriteIds.length} 筆收藏、匯入 ${importedManualShopping.length} 項採買項目。`,
      importedCustomRecipes,
      importedFavoriteIds,
      importedManualShopping,
    };
  } catch {
    return {
      success: false,
      message: '無法讀取 Excel 檔案，請確認副檔名為 .xlsx 或 .xls 且檔案未加密。',
      importedCustomRecipes: [],
      importedFavoriteIds: [],
      importedManualShopping: [],
    };
  }
}
