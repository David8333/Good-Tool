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

/**
 * Curated Chinese-speaking YouTube culinary tutorial channels (any nationality, Mandarin/Chinese voice)
 * matched to concrete beginner prep skills.
 */
export const PREP_VIDEO_SKILLS: Record<
  PrepSkillKey,
  { videoLabel: string; videoChannel: string; videoQuery: string }
> = {
  chicken_thigh_cut: {
    videoLabel: '雞腿排去筋切塊教學',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 去骨雞腿排 去筋 切塊 處理 教學 中文',
  },
  chicken_breast_slice: {
    videoLabel: '雞胸肉橫剖防柴切法',
    videoChannel: '克里斯餐桌',
    videoQuery: '克里斯餐桌 雞胸肉 切法 醃製 不柴 教學',
  },
  chicken_wing_prep: {
    videoLabel: '雞翅劃刀去腥備料',
    videoChannel: '詹姆士姆士流',
    videoQuery: '詹姆士 雞翅 處理 去腥 劃刀 教學',
  },
  chicken_blanch: {
    videoLabel: '雞肉冷水汆燙去血水',
    videoChannel: '菜單研究所',
    videoQuery: '雞肉 冷水汆燙 去腥 去血水 備料 教學',
  },
  pork_slice_marinate: {
    videoLabel: '豬肉片抓醃滑嫩技巧',
    videoChannel: '美食作家王剛',
    videoQuery: '王剛 豬肉 醃製 上漿 滑嫩 教學',
  },
  pork_belly_cut: {
    videoLabel: '五花肉切塊去腥備料',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 五花肉 處理 切塊 汆燙 教學',
  },
  pork_chop_tenderize: {
    videoLabel: '豬排斷筋拍鬆處理',
    videoChannel: 'MASAの料理ABC',
    videoQuery: 'MASA 豬排 斷筋 拍鬆 備料 教學 中文',
  },
  pork_ribs_blanch: {
    videoLabel: '排骨跑活水去腥教學',
    videoChannel: '詹姆士姆士流',
    videoQuery: '詹姆士 排骨 跑活水 汆燙 去血水 教學',
  },
  ground_meat_mix: {
    videoLabel: '絞肉打水摔出黏性',
    videoChannel: '小高姐的 Magic Ingredients',
    videoQuery: '小高姐 肉餡 打水 拌勻 技巧 教學',
  },
  beef_slice_grain: {
    videoLabel: '牛肉逆紋切絲醃嫩法',
    videoChannel: '美食作家王剛',
    videoQuery: '王剛 牛肉 逆紋切 醃製 嫩滑 教學',
  },
  beef_steak_prep: {
    videoLabel: '牛排回溫擦乾調味法',
    videoChannel: '克里斯餐桌',
    videoQuery: '克里斯餐桌 牛排 備料 回溫 擦乾 調味 教學',
  },
  beef_stew_blanch: {
    videoLabel: '牛腩牛肋條汆燙去腥',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 牛腩 牛肋條 處理 汆燙 教學',
  },
  duck_breast_score: {
    videoLabel: '鴨胸鴨肉劃皮去腥法',
    videoChannel: '菜單研究所',
    videoQuery: '鴨胸 鴨肉 皮劃格 備料 處理 教學 中文',
  },
  lamb_deodorize: {
    videoLabel: '羊肉片去羶味醃料法',
    videoChannel: '老東北美食',
    videoQuery: '老東北美食 羊肉 去羶味 醃製 處理 教學',
  },
  garlic_scallion_ginger: {
    videoLabel: '蔥薑蒜快速刀工備料',
    videoChannel: '料理123',
    videoQuery: '料理123 拍蒜頭 切蔥花 切薑絲 新手刀工 教學',
  },
  onion_slice: {
    videoLabel: '洋蔥切絲切丁不流淚',
    videoChannel: 'MASAの料理ABC',
    videoQuery: 'MASA 洋蔥 切絲 切丁 不流淚 教學 中文',
  },
  cabbage_tear: {
    videoLabel: '高麗菜手剝與去硬梗',
    videoChannel: '詹姆士姆士流',
    videoQuery: '詹姆士 高麗菜 手剝 洗淨 處理 教學',
  },
  leafy_greens_separate: {
    videoLabel: '葉菜類洗淨梗葉分切',
    videoChannel: '料理123',
    videoQuery: '料理123 青江菜 空心菜 清洗 梗葉分開 教學',
  },
  broccoli_wash: {
    videoLabel: '花椰菜去菜蟲分朵法',
    videoChannel: '楊桃美食網',
    videoQuery: '楊桃美食網 青花菜 花椰菜 清洗 去蟲 分朵 教學',
  },
  tomato_cut: {
    videoLabel: '牛番茄去蒂切塊與去皮',
    videoChannel: '菜單研究所',
    videoQuery: '菜單研究所 番茄 去皮 切滾刀塊 備料 教學',
  },
  potato_prep: {
    videoLabel: '馬鈴薯切塊泡水去澱粉',
    videoChannel: '曼食慢語',
    videoQuery: '曼食慢語 馬鈴薯 土豆 切塊 泡水 防氧化 教學',
  },
  daikon_prep: {
    videoLabel: '白蘿蔔厚削皮去苦法',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 白蘿蔔 削皮 不苦 切法 教學',
  },
  carrot_cut: {
    videoLabel: '紅蘿蔔滾刀塊與切絲',
    videoChannel: '料理123',
    videoQuery: '料理123 紅蘿蔔 滾刀塊 切絲 刀工 教學',
  },
  mushroom_clean: {
    videoLabel: '菇類免水洗去根撥散',
    videoChannel: 'MASAの料理ABC',
    videoQuery: 'MASA 鴻喜菇 金針菇 香菇 清洗 去根 教學 中文',
  },
  eggplant_prep: {
    videoLabel: '茄子切法護色不發黑',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 茄子 不變黑 切法 處理 教學',
  },
  cucumber_smash: {
    videoLabel: '小黃瓜拍碎殺青去生味',
    videoChannel: '詹姆士姆士流',
    videoQuery: '詹姆士 小黃瓜 拍碎 殺青 涼拌備料 教學',
  },
  tofu_firm_prep: {
    videoLabel: '板豆腐壓水切塊防碎',
    videoChannel: 'Amyの私人廚房',
    videoQuery: '板豆腐 瀝水 切塊 煎不碎 備料 教學 中文',
  },
  tofu_soft_unmold: {
    videoLabel: '嫩豆腐完整脫盒切丁',
    videoChannel: '料理123',
    videoQuery: '料理123 盒裝嫩豆腐 完整倒出 切丁 教學',
  },
  egg_whisk: {
    videoLabel: '滑嫩蛋液打法與比例',
    videoChannel: '詹姆士姆士流',
    videoQuery: '詹姆士 打蛋 滑蛋 蛋液比例 教學',
  },
  clam_desand: {
    videoLabel: '蛤蜊鹽水吐沙乾淨法',
    videoChannel: '菜單研究所',
    videoQuery: '菜單研究所 蛤蜊 吐沙 鹽水比例 教學',
  },
  shrimp_devein: {
    videoLabel: '白蝦去殼開背挑泥腸',
    videoChannel: '料理123',
    videoQuery: '料理123 蝦子 去殼 挑泥腸 開背 教學',
  },
  fish_fillet_prep: {
    videoLabel: '魚片解凍吸乾去腥法',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 冷凍魚片 解凍 去腥 備料 教學',
  },
  sauce_mix_chinese: {
    videoLabel: '台式萬用醬汁預調法',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 家常菜 醬汁比例 預先調醬 教學',
  },
  sauce_mix_japanese: {
    videoLabel: '日式照燒與高湯調醬法',
    videoChannel: 'MASAの料理ABC',
    videoQuery: 'MASA 日式醬汁 照燒 味醂醬油 黃金比例 教學 中文',
  },
  sauce_mix_western: {
    videoLabel: '西式香料油醋奶油備料',
    videoChannel: '克里斯餐桌',
    videoQuery: '克里斯餐桌 西式 香料 橄欖油 油醋 備料 教學',
  },
  bitter_melon_prep: {
    videoLabel: '苦瓜去白膜減苦處理',
    videoChannel: '阿慶師',
    videoQuery: '阿慶師 苦瓜 去籽 去白膜 減苦 教學',
  },
  loofah_prep: {
    videoLabel: '絲瓜削皮不發黑切法',
    videoChannel: '詹姆士姆士流',
    videoQuery: '詹姆士 絲瓜 削皮 切塊 不變黑 教學',
  },
  corn_soup_prep: {
    videoLabel: '濃湯洋蔥細丁與蛋液備料',
    videoChannel: '蘿潔塔的廚房',
    videoQuery: '蘿潔塔的廚房 玉米濃湯 洋蔥切丁 備料 教學',
  },
  pasta_boil_prep: {
    videoLabel: '義大利麵煮麵水鹽度秘訣',
    videoChannel: '克里斯餐桌',
    videoQuery: '克里斯餐桌 煮義大利麵 水鹽比例 備料 教學',
  },
  noodle_toast_prep: {
    videoLabel: '吐司麵包與常備副食備料',
    videoChannel: '曼食慢語',
    videoQuery: '曼食慢語 吐司 麵包 備料 切條 教學',
  },
};

export function makePrepStep(text: string, skill: PrepSkillKey): PrepStep {
  const meta = PREP_VIDEO_SKILLS[skill];
  return {
    text,
    videoLabel: meta.videoLabel,
    videoChannel: meta.videoChannel,
    videoQuery: meta.videoQuery,
  };
}
