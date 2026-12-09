import { PrepStep } from '../types/recipe';

export type PrepSkillKey =
  | 'chicken_thigh_cut'
  | 'chicken_breast_slice'
  | 'chicken_wing_prep'
  | 'chicken_blanch'
  | 'pork_slice_marinate'
  | 'pork_belly_cut'
  | 'pork_chop_tenderize'
  | 'pork_ribs_blanch'
  | 'ground_meat_mix'
  | 'beef_slice_grain'
  | 'beef_steak_prep'
  | 'beef_stew_blanch'
  | 'duck_breast_score'
  | 'lamb_deodorize'
  | 'garlic_scallion_ginger'
  | 'onion_slice'
  | 'cabbage_tear'
  | 'leafy_greens_separate'
  | 'broccoli_wash'
  | 'tomato_cut'
  | 'potato_prep'
  | 'daikon_prep'
  | 'carrot_cut'
  | 'mushroom_clean'
  | 'eggplant_prep'
  | 'cucumber_smash'
  | 'tofu_firm_prep'
  | 'tofu_soft_unmold'
  | 'egg_whisk'
  | 'clam_desand'
  | 'shrimp_devein'
  | 'fish_fillet_prep'
  | 'sauce_mix_chinese'
  | 'sauce_mix_japanese'
  | 'sauce_mix_western'
  | 'bitter_melon_prep'
  | 'loofah_prep'
  | 'corn_soup_prep'
  | 'pasta_boil_prep'
  | 'noodle_toast_prep';

export const PREP_VIDEO_SKILLS: Record<
  PrepSkillKey,
  { videoLabel: string; videoChannel: string; videoQuery: string }
> = {
  chicken_thigh_cut: {
    videoLabel: '去骨雞腿排去筋切塊',
    videoChannel: '阿慶師 / 料理123',
    videoQuery: '去骨雞腿排 去筋 切法 教學',
  },
  chicken_breast_slice: {
    videoLabel: '雞胸肉防柴切法與抓醃',
    videoChannel: '克里斯餐桌 / MASA',
    videoQuery: '雞胸肉 切法 醃製 不柴 教學',
  },
  chicken_wing_prep: {
    videoLabel: '雞翅劃刀去腥處理',
    videoChannel: '詹姆士 / 阿慶師',
    videoQuery: '雞翅 處理 劃刀 去腥 教學',
  },
  chicken_blanch: {
    videoLabel: '雞肉冷水汆燙去血水',
    videoChannel: '菜單研究所 / 阿慶師',
    videoQuery: '雞肉 跑活水 冷水汆燙 去腥 教學',
  },
  pork_slice_marinate: {
    videoLabel: '豬肉片抓醃滑嫩技巧',
    videoChannel: '王剛 / 阿慶師',
    videoQuery: '豬肉片 醃製 滑嫩 不柴 教學',
  },
  pork_belly_cut: {
    videoLabel: '五花肉切塊去腥備料',
    videoChannel: '阿慶師 / 詹姆士',
    videoQuery: '五花肉 處理 汆燙 切塊 教學',
  },
  pork_chop_tenderize: {
    videoLabel: '豬排斷筋拍鬆處理',
    videoChannel: 'MASA / 阿慶師',
    videoQuery: '豬排 斷筋 拍鬆 醃製 教學',
  },
  pork_ribs_blanch: {
    videoLabel: '排骨跑活水去腥教學',
    videoChannel: '詹姆士 / 阿慶師',
    videoQuery: '排骨 跑活水 去血水 去腥 教學',
  },
  ground_meat_mix: {
    videoLabel: '絞肉打水摔出黏性',
    videoChannel: '小高姐 / 料理123',
    videoQuery: '豬絞肉 打水 拌肉餡 技巧 教學',
  },
  beef_slice_grain: {
    videoLabel: '牛肉逆紋切法與醃嫩',
    videoChannel: '王剛 / 詹姆士',
    videoQuery: '牛肉 逆紋切 醃牛肉 滑嫩 教學',
  },
  beef_steak_prep: {
    videoLabel: '牛排回溫擦乾調味法',
    videoChannel: '克里斯餐桌',
    videoQuery: '煎牛排 回溫 擦乾 調味 教學',
  },
  beef_stew_blanch: {
    videoLabel: '牛腩牛肋條汆燙去腥',
    videoChannel: '阿慶師 / 詹姆士',
    videoQuery: '牛腩 汆燙 去血水 去腥 教學',
  },
  duck_breast_score: {
    videoLabel: '鴨胸鴨肉劃皮去腥法',
    videoChannel: '克里斯餐桌 / 菜單研究所',
    videoQuery: '鴨胸 處理 劃格 去腥 教學',
  },
  lamb_deodorize: {
    videoLabel: '羊肉去羶味醃料法',
    videoChannel: '老東北美食 / 料理123',
    videoQuery: '羊肉 去羶味 醃製 教學',
  },
  garlic_scallion_ginger: {
    videoLabel: '辛香料基礎刀工備料',
    videoChannel: '料理123',
    videoQuery: '拍蒜頭 切蔥花 切薑 刀工 教學',
  },
  onion_slice: {
    videoLabel: '洋蔥切絲切丁不流淚',
    videoChannel: 'MASA / 料理123',
    videoQuery: '洋蔥 切絲 切丁 不流淚 教學',
  },
  cabbage_tear: {
    videoLabel: '高麗菜手剝與去硬梗',
    videoChannel: '詹姆士 / 阿慶師',
    videoQuery: '高麗菜 切法 清洗 去梗 教學',
  },
  leafy_greens_separate: {
    videoLabel: '葉菜清洗梗葉分切',
    videoChannel: '料理123 / 楊桃美食網',
    videoQuery: '葉菜 清洗 切法 梗葉分開 教學',
  },
  broccoli_wash: {
    videoLabel: '花椰菜清洗去蟲分朵',
    videoChannel: '楊桃美食網 / 料理123',
    videoQuery: '花椰菜 清洗 去菜蟲 切法 教學',
  },
  tomato_cut: {
    videoLabel: '番茄去蒂切塊與切丁',
    videoChannel: '菜單研究所 / MASA',
    videoQuery: '番茄 切塊 去皮 備料 教學',
  },
  potato_prep: {
    videoLabel: '馬鈴薯切塊泡水防氧化',
    videoChannel: '曼食慢語 / 料理123',
    videoQuery: '馬鈴薯 切法 泡水 防氧化 教學',
  },
  daikon_prep: {
    videoLabel: '白蘿蔔厚削皮去苦法',
    videoChannel: '阿慶師 / MASA',
    videoQuery: '白蘿蔔 削皮 不苦 切法 教學',
  },
  carrot_cut: {
    videoLabel: '紅蘿蔔滾刀塊與切絲',
    videoChannel: '料理123',
    videoQuery: '紅蘿蔔 滾刀塊 切絲 刀工 教學',
  },
  mushroom_clean: {
    videoLabel: '菇類免水洗去根處理',
    videoChannel: 'MASA / 料理123',
    videoQuery: '菇類 清洗 去根 處理 教學',
  },
  eggplant_prep: {
    videoLabel: '茄子切法護色不發黑',
    videoChannel: '阿慶師 / 詹姆士',
    videoQuery: '茄子 不變黑 切法 處理 教學',
  },
  cucumber_smash: {
    videoLabel: '小黃瓜拍碎殺青處理',
    videoChannel: '詹姆士 / 阿慶師',
    videoQuery: '小黃瓜 殺青 拍黃瓜 處理 教學',
  },
  tofu_firm_prep: {
    videoLabel: '板豆腐壓水切塊防碎',
    videoChannel: '阿慶師 / 料理123',
    videoQuery: '板豆腐 煎不碎 處理 技巧 教學',
  },
  tofu_soft_unmold: {
    videoLabel: '嫩豆腐完整脫盒切丁',
    videoChannel: '料理123',
    videoQuery: '盒裝豆腐 完整倒出 切丁 教學',
  },
  egg_whisk: {
    videoLabel: '滑嫩蛋液打法與比例',
    videoChannel: '詹姆士 / 菜單研究所',
    videoQuery: '滑蛋 打蛋 技巧 教學',
  },
  clam_desand: {
    videoLabel: '蛤蜊鹽水吐沙乾淨法',
    videoChannel: '菜單研究所 / 料理123',
    videoQuery: '蛤蜊 吐沙 鹽水比例 教學',
  },
  shrimp_devein: {
    videoLabel: '白蝦去殼開背挑泥腸',
    videoChannel: '料理123 / 阿慶師',
    videoQuery: '蝦子 開背 去泥腸 去殼 教學',
  },
  fish_fillet_prep: {
    videoLabel: '魚片解凍吸乾去腥法',
    videoChannel: '阿慶師 / 料理123',
    videoQuery: '冷凍魚片 解凍 去腥 教學',
  },
  sauce_mix_chinese: {
    videoLabel: '台式家常調醬比例法',
    videoChannel: '阿慶師 / 詹姆士',
    videoQuery: '台式家常菜 調醬 比例 教學',
  },
  sauce_mix_japanese: {
    videoLabel: '日式照燒與高湯調醬法',
    videoChannel: 'MASA',
    videoQuery: '日式照燒醬 黃金比例 調法 教學',
  },
  sauce_mix_western: {
    videoLabel: '西式油醋與香料調味法',
    videoChannel: '克里斯餐桌',
    videoQuery: '油醋醬 沙拉醬 黃金比例 做法',
  },
  bitter_melon_prep: {
    videoLabel: '苦瓜去白膜減苦處理',
    videoChannel: '阿慶師',
    videoQuery: '苦瓜 去苦 去白膜 處理 教學',
  },
  loofah_prep: {
    videoLabel: '絲瓜削皮不發黑切法',
    videoChannel: '詹姆士 / 阿慶師',
    videoQuery: '絲瓜 削皮 切法 不變黑 教學',
  },
  corn_soup_prep: {
    videoLabel: '濃湯洋蔥切丁炒香備料',
    videoChannel: '克里斯餐桌 / 蘿潔塔',
    videoQuery: '洋蔥切丁 炒洋蔥 濃湯 技巧 教學',
  },
  pasta_boil_prep: {
    videoLabel: '義大利麵煮麵水鹽度秘訣',
    videoChannel: '克里斯餐桌',
    videoQuery: '煮義大利麵 鹽水比例 時間 教學',
  },
  noodle_toast_prep: {
    videoLabel: '吐司麵包切條與處理',
    videoChannel: '曼食慢語 / 料理123',
    videoQuery: '吐司料理 切條 香蒜吐司 做法',
  },
};

interface IngredientPrepRule {
  pattern: RegExp;
  label: string;
  query: string;
  channel: string;
}

/**
 * Ingredient-first prep video resolver: inspects the exact ingredient(s) written in a recipe's
 * prep step text so the linked tutorial video ALWAYS matches what the user is actually prepping
 * (zero stray ingredients like searching 青江菜 for 空心菜 or 鴻喜菇 for 杏鮑菇).
 */
const SPECIFIC_PREP_RULES: IngredientPrepRule[] = [
  // 1. Specific Meats & Cuts
  { pattern: /松阪豬/, label: '松阪豬逆紋切片與處理', query: '松阪豬 切法 處理 教學', channel: '阿慶師 / 料理123' },
  { pattern: /雞腿排|去骨雞腿|雞腿肉|雞腿塊/, label: '去骨雞腿排去筋切塊', query: '去骨雞腿排 去筋 切法 教學', channel: '阿慶師 / 料理123' },
  { pattern: /雞胸/, label: '雞胸肉切法與抓醃防柴', query: '雞胸肉 切法 醃製 不柴 教學', channel: '克里斯餐桌 / MASA' },
  { pattern: /雞翅/, label: '雞翅劃刀去腥處理', query: '雞翅 處理 劃刀 去腥 教學', channel: '詹姆士 / 阿慶師' },
  { pattern: /排骨|豬軟骨/, label: '排骨跑活水去腥處理', query: '排骨 跑活水 去血水 去腥 教學', channel: '詹姆士 / 阿慶師' },
  { pattern: /豬里肌絲|肉絲/, label: '豬肉絲抓醃滑嫩技巧', query: '豬肉絲 醃製 滑嫩 教學', channel: '王剛 / 阿慶師' },
  { pattern: /大里肌|豬排|豬里肌/, label: '豬排斷筋拍鬆醃製法', query: '豬排 斷筋 拍鬆 醃製 教學', channel: 'MASA / 阿慶師' },
  { pattern: /五花肉/, label: '五花肉切法與去腥備料', query: '五花肉 處理 切法 去腥 教學', channel: '阿慶師 / 詹姆士' },
  { pattern: /豬絞肉|牛絞肉|雞絞肉|絞肉/, label: '絞肉打水摔出黏性技巧', query: '絞肉 打水 拌肉餡 技巧 教學', channel: '小高姐 / 料理123' },
  { pattern: /梅花豬|豬梅花|豬肉片|豬肉/, label: '豬肉抓醃滑嫩技巧', query: '豬肉 醃製 滑嫩 不柴 教學', channel: '王剛 / 阿慶師' },
  { pattern: /牛排|板腱|沙朗/, label: '牛排回溫擦乾與調味', query: '煎牛排 回溫 擦乾 調味 教學', channel: '克里斯餐桌' },
  { pattern: /牛肋條/, label: '牛肋條去筋膜切塊處理', query: '牛肋條 處理 切法 汆燙 教學', channel: '阿慶師 / 克里斯餐桌' },
  { pattern: /牛腩/, label: '牛腩汆燙去血水去腥', query: '牛腩 汆燙 去血水 去腥 教學', channel: '阿慶師 / 詹姆士' },
  { pattern: /牛肉|牛五花|牛梅花|牛柳/, label: '牛肉逆紋切法與醃嫩', query: '牛肉 逆紋切 醃牛肉 滑嫩 教學', channel: '王剛 / 詹姆士' },
  { pattern: /鴨胸|鴨肉/, label: '鴨胸劃皮與鴨肉去腥法', query: '鴨胸 處理 劃格 去腥 教學', channel: '克里斯餐桌 / 菜單研究所' },
  { pattern: /羊肉|羊排|羊五花/, label: '羊肉去羶味醃料處理', query: '羊肉 去羶味 醃製 教學', channel: '老東北美食 / 料理123' },
  { pattern: /培根|德式香腸|香腸/, label: '培根香腸切法與防捲劃刀', query: '德式香腸 培根 切法 劃刀 教學', channel: '料理123 / MASA' },
  { pattern: /雞肉|雞丁|雞柳/, label: '雞肉去腥抓醃備料', query: '雞肉 醃製 滑嫩 去腥 教學', channel: '阿慶師 / 料理123' },

  // 2. Seafood
  { pattern: /蛤蜊/, label: '蛤蜊鹽水吐沙乾淨法', query: '蛤蜊 吐沙 鹽水比例 教學', channel: '菜單研究所 / 料理123' },
  { pattern: /白蝦|鮮蝦|蝦仁|草蝦/, label: '蝦子去殼開背挑泥腸', query: '蝦子 開背 去泥腸 去殼 教學', channel: '料理123 / 阿慶師' },
  { pattern: /鮭魚/, label: '鮭魚擦乾去腥煎法備料', query: '鮭魚 去腥 處理 煎鮭魚 教學', channel: 'MASA / 阿慶師' },
  { pattern: /鯖魚/, label: '鯖魚去腥劃刀備料', query: '鯖魚 處理 去腥 煎鯖魚 教學', channel: 'MASA / 料理123' },
  { pattern: /虱目魚/, label: '虱目魚肚去腥擦乾處理', query: '虱目魚肚 去腥 處理 教學', channel: '阿慶師 / 料理123' },
  { pattern: /鯛魚|魚片/, label: '冷凍魚片解凍吸乾去腥', query: '冷凍魚片 解凍 去腥 教學', channel: '阿慶師 / 料理123' },

  // 3. Tofu / Soy / Egg
  { pattern: /豆腐乳|腐乳/, label: '豆腐乳壓泥調腐乳醬', query: '豆腐乳 調醬 做法 教學', channel: '阿慶師 / 料理123' },
  { pattern: /豆干/, label: '豆干橫剖切條備料', query: '豆干 切絲 切條 處理 教學', channel: '阿慶師 / 料理123' },
  { pattern: /豆包|豆皮|油豆腐/, label: '豆包豆皮切塊去油備料', query: '豆包 豆皮 油豆腐 處理 教學', channel: '料理123' },
  { pattern: /蛋豆腐|雞蛋豆腐/, label: '雞蛋豆腐切塊煎不碎', query: '雞蛋豆腐 切法 煎不碎 教學', channel: '阿慶師 / 料理123' },
  { pattern: /嫩豆腐|盒裝豆腐/, label: '嫩豆腐完整倒出切丁', query: '盒裝豆腐 完整倒出 切丁 教學', channel: '料理123' },
  { pattern: /板豆腐/, label: '板豆腐壓水切塊防碎', query: '板豆腐 煎不碎 處理 技巧 教學', channel: '阿慶師 / 料理123' },
  { pattern: /豆腐切細絲|與豆腐切細絲/, label: '豆腐切細絲刀工技巧', query: '豆腐 切絲 刀工 教學', channel: '阿慶師 / 料理123' },
  { pattern: /牛番茄與起司/, label: '牛番茄切片與沙拉排盤', query: '牛番茄 切片 沙拉 備料 教學', channel: '克里斯餐桌 / 料理123' },
  { pattern: /豆腐/, label: '豆腐切塊不碎處理法', query: '豆腐 切塊 處理 技巧 教學', channel: '料理123' },
  { pattern: /鹹蛋|皮蛋/, label: '鹹蛋皮蛋切丁防沾刀', query: '鹹蛋 皮蛋 切法 不沾刀 教學', channel: '料理123' },
  { pattern: /雞蛋|蛋液|打散|水煮蛋/, label: '滑嫩蛋液打法與比例', query: '滑蛋 打蛋 技巧 教學', channel: '詹姆士 / 菜單研究所' },

  // 4. Specific Mushrooms
  { pattern: /乾香菇|香菇/, label: '香菇泡發清洗切法', query: '乾香菇 泡發 清洗 切法 教學', channel: '阿慶師 / 料理123' },
  { pattern: /杏鮑菇/, label: '杏鮑菇滾刀塊與切片法', query: '杏鮑菇 切法 處理 教學', channel: '料理123 / 阿慶師' },
  { pattern: /金針菇/, label: '金針菇去根清洗分撮法', query: '金針菇 去根 清洗 處理 教學', channel: 'MASA / 料理123' },
  { pattern: /鴻喜菇|雪白菇|舞菇|蘑菇|洋菇|菇/, label: '菇類免水洗去根撥散', query: '鴻喜菇 蘑菇 清洗 去根 處理 教學', channel: 'MASA / 料理123' },

  // 5. Specific Leafy Greens & Brassicas
  { pattern: /空心菜/, label: '空心菜清洗梗葉分切', query: '空心菜 清洗 切法 教學', channel: '阿慶師 / 料理123' },
  { pattern: /青江菜/, label: '青江菜清洗去泥梗葉分切', query: '青江菜 清洗 切法 教學', channel: '料理123 / 楊桃美食網' },
  { pattern: /地瓜葉/, label: '地瓜葉挑嫩葉去老梗', query: '地瓜葉 挑菜 清洗 教學', channel: '料理123 / 阿慶師' },
  { pattern: /菠菜/, label: '菠菜去根清洗去澀切段', query: '菠菜 清洗 切法 去澀 教學', channel: '料理123' },
  { pattern: /大陸妹|A菜|萵苣|生菜|美生菜/, label: '萵苣生菜清洗瀝乾手剝', query: '大陸妹 A菜 生菜 清洗 處理 教學', channel: '料理123 / 楊桃美食網' },
  { pattern: /小白菜|油菜|小松菜|皇宮菜|龍鬚菜|芥藍菜/, label: '葉菜挑梗清洗切段法', query: '青菜 挑菜 清洗 切法 教學', channel: '料理123 / 楊桃美食網' },
  { pattern: /酸菜/, label: '酸菜清洗切絲去鹹度', query: '酸菜 清洗 處理 去鹹 教學', channel: '阿慶師 / 料理123' },
  { pattern: /大白菜|白菜/, label: '大白菜梗葉分切清洗', query: '大白菜 清洗 切法 梗葉分開 教學', channel: '詹姆士 / 料理123' },
  { pattern: /高麗菜/, label: '高麗菜手剝去硬梗清洗', query: '高麗菜 切法 清洗 去梗 教學', channel: '詹姆士 / 阿慶師' },
  { pattern: /白花椰菜/, label: '白花椰菜清洗分朵切法', query: '白花椰菜 清洗 切法 教學', channel: '楊桃美食網 / 料理123' },
  { pattern: /青花菜/, label: '青花菜清洗去菜蟲切法', query: '青花菜 清洗 去菜蟲 切法 教學', channel: '楊桃美食網 / 料理123' },
  { pattern: /花椰菜/, label: '花椰菜去菜蟲清洗分朵', query: '花椰菜 清洗 去菜蟲 切法 教學', channel: '楊桃美食網 / 料理123' },

  // 6. Specific Vegetables, Gourds & Roots
  { pattern: /青椒|甜椒|彩椒/, label: '青椒甜椒去籽切絲塊', query: '青椒 甜椒 去籽 切絲 教學', channel: '料理123' },
  { pattern: /四季豆|長豆|菜豆/, label: '四季豆撕老絲折段處理', query: '四季豆 去絲 處理 切法 教學', channel: '料理123 / 阿慶師' },
  { pattern: /秋葵/, label: '秋葵抹鹽搓絨毛去蒂', query: '秋葵 清洗 去絨毛 處理 教學', channel: '料理123' },
  { pattern: /豆芽菜|韭菜/, label: '豆芽菜與韭菜清洗挑切', query: '豆芽菜 韭菜 清洗 切法 教學', channel: '料理123' },
  { pattern: /芹菜/, label: '芹菜去葉撕老筋切段', query: '芹菜 處理 去筋 切法 教學', channel: '料理123' },
  { pattern: /茭白筍|竹筍/, label: '筍類去殼切滾刀塊處理', query: '茭白筍 竹筍 處理 切法 教學', channel: '阿慶師 / 料理123' },
  { pattern: /玉米筍/, label: '玉米筍去鬚斜切備料', query: '玉米筍 處理 切法 教學', channel: '料理123' },
  { pattern: /櫛瓜/, label: '櫛瓜清洗切厚片防出水', query: '櫛瓜 切法 處理 教學', channel: '克里斯餐桌 / MASA' },
  { pattern: /苦瓜/, label: '苦瓜去籽刮白膜減苦', query: '苦瓜 去苦 去白膜 處理 教學', channel: '阿慶師' },
  { pattern: /絲瓜/, label: '絲瓜削皮不發黑切法', query: '絲瓜 削皮 切法 不變黑 教學', channel: '詹姆士 / 阿慶師' },
  { pattern: /冬瓜|胡瓜|蒲仔/, label: '瓜類削皮去籽切塊法', query: '冬瓜 胡瓜 削皮 切法 教學', channel: '阿慶師 / 料理123' },
  { pattern: /南瓜/, label: '南瓜去籽安全切塊法', query: '南瓜 切法 去籽 處理 教學', channel: '料理123 / 楊桃美食網' },
  { pattern: /山藥/, label: '山藥削皮防手癢切法', query: '山藥 削皮 不手癢 處理 教學', channel: '料理123' },
  { pattern: /蓮藕/, label: '蓮藕去皮切薄片防發黑', query: '蓮藕 削皮 切法 不變黑 教學', channel: '阿慶師 / 料理123' },
  { pattern: /牛蒡/, label: '牛蒡刮皮切絲泡水防黑', query: '牛蒡 去皮 切絲 不變黑 教學', channel: 'MASA / 料理123' },
  { pattern: /馬鈴薯/, label: '馬鈴薯切塊泡水去澱粉', query: '馬鈴薯 切法 泡水 防氧化 教學', channel: '曼食慢語 / 料理123' },
  { pattern: /白蘿蔔/, label: '白蘿蔔厚削皮去苦切塊', query: '白蘿蔔 削皮 不苦 切法 教學', channel: '阿慶師 / MASA' },
  { pattern: /紅蘿蔔|胡蘿蔔/, label: '紅蘿蔔滾刀塊與切絲法', query: '紅蘿蔔 滾刀塊 切絲 刀工 教學', channel: '料理123' },
  { pattern: /茄子/, label: '茄子切法護色不發黑', query: '茄子 不變黑 切法 處理 教學', channel: '阿慶師 / 詹姆士' },
  { pattern: /小黃瓜/, label: '小黃瓜拍碎殺青處理', query: '小黃瓜 殺青 拍黃瓜 處理 教學', channel: '詹姆士 / 阿慶師' },
  { pattern: /牛番茄|小番茄|番茄/, label: '番茄去蒂切塊切丁備料', query: '番茄 切塊 切丁 去皮 教學', channel: '菜單研究所 / MASA' },
  { pattern: /洋蔥/, label: '洋蔥切絲切丁不流淚', query: '洋蔥 切絲 切丁 不流淚 教學', channel: 'MASA / 料理123' },

  // 7. Pantry, Noodles & Preserves
  { pattern: /義大利麵|筆管麵|斜管麵|蝴蝶麵|通心粉/, label: '義大利麵煮麵鹽水比例', query: '煮義大利麵 鹽水比例 時間 教學', channel: '克里斯餐桌' },
  { pattern: /吐司|麵包/, label: '吐司麵包切條與處理', query: '吐司料理 切條 香蒜吐司 做法', channel: '曼食慢語 / 料理123' },
  { pattern: /蘿蔔糕/, label: '蘿蔔糕切片煎酥不沾鍋', query: '蘿蔔糕 煎酥 不沾鍋 技巧 教學', channel: '阿慶師 / 料理123' },
  { pattern: /玉米粒/, label: '玉米粒瀝乾與香煎處理', query: '玉米粒 瀝乾 料理 處理 教學', channel: '料理123 / MASA' },
  { pattern: /菜脯|脆瓜|花瓜|榨菜|破布子/, label: '醃漬配料切丁去鹹處理', query: '菜脯 榨菜 脆瓜 處理 去鹹 教學', channel: '阿慶師 / 料理123' },
  { pattern: /海帶芽|紫菜|昆布|黑木耳|木耳/, label: '乾貨泡發清洗切絲處理', query: '黑木耳 海帶芽 泡發 清洗 教學', channel: '料理123' },
  { pattern: /酪梨|蘋果/, label: '水果去核切片防氧化', query: '酪梨 蘋果 切法 防氧化 教學', channel: '料理123' },
  { pattern: /檸檬/, label: '檸檬切角去籽擠汁法', query: '檸檬 切法 去籽 擠汁 教學', channel: '料理123' },

  // 8. Exact Aromatics & Sauces (NEVER add missing 蔥/薑/蒜!)
  { pattern: /蔥絲/, label: '切細蔥絲泡冰水捲曲', query: '切蔥絲 泡水 捲曲 教學', channel: '阿慶師 / 料理123' },
  { pattern: /照燒醬|壽喜燒醬|味醂|柴魚高湯|和風醬/, label: '日式醬汁黃金比例調法', query: '日式照燒醬 黃金比例 調法 教學', channel: 'MASA' },
  { pattern: /油醋|芥末醬|白醬|優格醬/, label: '西式油醋與淋醬調配法', query: '油醋醬 蜂蜜芥末醬 黃金比例 做法', channel: '克里斯餐桌' },
  { pattern: /調勻|勾芡|醬汁/, label: '家常預調醬汁與勾芡比例', query: '家常菜 調醬 勾芡 比例 教學', channel: '阿慶師 / 詹姆士' },
];

function buildExactAromaticsPrep(text: string): { label: string; query: string; channel: string } | null {
  const hasScallion = /蔥/.test(text);
  const hasGinger = /薑/.test(text);
  const hasGarlic = /蒜/.test(text);
  const hasBasil = /九層塔/.test(text);

  if (!hasScallion && !hasGinger && !hasGarlic && !hasBasil) return null;

  const labelParts: string[] = [];
  const queryParts: string[] = [];

  if (hasGarlic) {
    labelParts.push(/末/.test(text) ? '切蒜末' : /片/.test(text) ? '切蒜片' : '拍蒜頭');
    queryParts.push(/末/.test(text) ? '拍蒜頭 切蒜末' : '拍蒜頭 切蒜片');
  }
  if (hasScallion) {
    labelParts.push(/蔥花/.test(text) ? '切蔥花' : '切蔥段');
    queryParts.push(/蔥花/.test(text) ? '切蔥花' : '切蔥段');
  }
  if (hasGinger) {
    labelParts.push(/絲/.test(text) ? '切薑絲' : /末|泥/.test(text) ? '切薑末' : '切薑片');
    queryParts.push(/絲/.test(text) ? '切薑絲' : '切薑片');
  }
  if (hasBasil && labelParts.length < 2) {
    labelParts.push('九層塔挑葉');
    queryParts.push('九層塔 清洗 處理');
  }

  return {
    label: `${labelParts.slice(0, 2).join('與')}備料`,
    query: `${queryParts.slice(0, 2).join(' ')} 刀工 教學`,
    channel: '料理123 / 阿慶師',
  };
}

export function makePrepStep(text: string, skill: PrepSkillKey): PrepStep {
  // 1. Try exact ingredient match directly from the prep step text so the video 100% matches
  for (const rule of SPECIFIC_PREP_RULES) {
    if (rule.pattern.test(text)) {
      return {
        text,
        videoLabel: rule.label,
        videoChannel: rule.channel,
        videoQuery: rule.query,
      };
    }
  }

  // 2. Try exact aromatics match (only includes 蔥 / 薑 / 蒜 that actually appear in text)
  const aromaticMatch = buildExactAromaticsPrep(text);
  if (aromaticMatch) {
    return {
      text,
      videoLabel: aromaticMatch.label,
      videoChannel: aromaticMatch.channel,
      videoQuery: aromaticMatch.query,
    };
  }

  // 3. Fallback to the curated skill preset
  const meta = PREP_VIDEO_SKILLS[skill];
  return {
    text,
    videoLabel: meta.videoLabel,
    videoChannel: meta.videoChannel,
    videoQuery: meta.videoQuery,
  };
}
