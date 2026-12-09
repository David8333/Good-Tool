import React, { useEffect } from 'react';
import {
  Bookmark,
  Clock,
  ExternalLink,
  Lightbulb,
  PlayCircle,
  RefreshCw,
  Utensils,
  Video,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CUISINE_SHORT_LABELS,
  MEAT_PROTEIN_LABELS,
} from '../data/taiwanRecipes';
import { Recipe } from '../types/recipe';
import {
  formatAmount,
  getBaseDishYouTubeUrl,
  getChannelYouTubeUrl,
  getPrepStepYouTubeUrl,
  getYouTubeUrl,
  scaleAmount,
} from '../utils/mealPlanner';
import { POPULAR_CHINESE_CHANNELS_BY_CUISINE } from '../utils/youtubeQuery';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  portionMultiplier: number;
  peopleLabel: string;
  isFavorite: boolean;
  canSwap?: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onSwapDish?: (id: string) => void;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  portionMultiplier,
  peopleLabel,
  isFavorite,
  canSwap,
  onClose,
  onToggleFavorite,
  onSwapDish,
}) => {
  useEffect(() => {
    if (!recipe) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [recipe, onClose]);

  if (!recipe) return null;

  const youtubeUrl = getYouTubeUrl(recipe);
  const prepSteps = Array.isArray(recipe.prepSteps) ? recipe.prepSteps : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-zinc-950/45 backdrop-blur-[2px] p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-t-3xl md:rounded-2xl border border-zinc-200 overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-zinc-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 md:px-7 pt-4 md:pt-6 pb-4 border-b border-zinc-200">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 mb-1.5">
              <span>{CUISINE_SHORT_LABELS[recipe.cuisine]}</span>
              <span aria-hidden="true">·</span>
              <span>
                {CATEGORY_LABELS[recipe.category]}
                {recipe.primaryProtein ? `（${MEAT_PROTEIN_LABELS[recipe.primaryProtein]}）` : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{recipe.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {recipe.cookTimeMin} 分鐘
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Utensils className="w-3.5 h-3.5" />
                {recipe.cookware}
              </span>
            </div>
            <h2
              id="recipe-detail-title"
              className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-900"
            >
              {recipe.name}
            </h2>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">{recipe.summary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉食譜視窗"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 md:px-7 py-5 space-y-6">
          {/* Main Recipe Chinese YouTube Tutorial Block + Popular Channel Keyword Switches */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-zinc-500 mb-0.5">
                  {recipe.youtube.customUrl
                    ? `指定教學影片 · ${recipe.youtube.channel}`
                    : recipe.youtube.channel !== 'YouTube 中文做法'
                      ? `熱門中文頻道對應 · ${recipe.youtube.channel}（關聯置頂）`
                      : `依備料食材精準配對中文教學（關聯置頂）`}
                </div>
                <div className="text-sm font-medium text-zinc-900 truncate">
                  {recipe.youtube.customUrl
                    ? recipe.youtube.title
                    : `搜尋關鍵字：${recipe.youtube.searchQuery}`}
                </div>
              </div>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                <PlayCircle className="w-4 h-4 shrink-0" />
                觀看中文教學影片
                <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
              </a>
            </div>

            <div className="pt-2.5 border-t border-zinc-200/80 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
              <span className="text-zinc-500 shrink-0">熱門中文頻道關鍵字：</span>
              {POPULAR_CHINESE_CHANNELS_BY_CUISINE[recipe.cuisine].map((ch) => (
                <a
                  key={ch.keyword}
                  href={getChannelYouTubeUrl(recipe, ch.keyword)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:border-[#1F5E4B] hover:text-[#1F5E4B] transition-colors whitespace-nowrap"
                >
                  <span>{ch.label}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-55 shrink-0" />
                </a>
              ))}
              {recipe.youtube.channel !== 'YouTube 中文做法' && !recipe.youtube.customUrl && (
                <a
                  href={getBaseDishYouTubeUrl(recipe)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition-colors whitespace-nowrap"
                >
                  <span>不限頻道（純搜食材）</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-55 shrink-0" />
                </a>
              )}
            </div>
          </div>

          {/* Ingredients List */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="text-sm font-semibold text-zinc-900">準備食材</h3>
              <span className="text-xs text-zinc-500 tabular-nums">
                已自動換算：{peopleLabel}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 border-t border-b border-zinc-200 py-1">
              {recipe.ingredients.map((item, idx) => {
                const scaled = scaleAmount(item.amount, portionMultiplier, item.unit);
                return (
                  <div
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between py-2.5 sm:border-b sm:border-zinc-100 text-sm"
                  >
                    <span className="text-zinc-800">
                      {item.name}
                      {item.isPantryStaple && (
                        <span className="text-xs text-zinc-400 ml-1.5">常備調味</span>
                      )}
                    </span>
                    <span className="font-mono text-zinc-900 font-medium tabular-nums ml-3 shrink-0">
                      {formatAmount(scaled)} {item.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Prep Steps with Direct Corresponding Chinese Tutorial Videos */}
          {prepSteps.length > 0 && (
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 mb-3">
                <h3 className="text-sm font-semibold text-zinc-900">備料步驟與對應教學影片</h3>
                <span className="text-xs text-zinc-500">點擊各步驟可直接看中文示範</span>
              </div>
              <ol className="space-y-3">
                {prepSteps.map((prep, index) => (
                  <li
                    key={index}
                    className="p-3.5 rounded-xl bg-zinc-50/90 border border-zinc-200 space-y-2.5"
                  >
                    <div className="flex items-start gap-3 text-sm leading-relaxed text-zinc-800">
                      <span className="font-mono text-xs font-semibold text-zinc-700 bg-white border border-zinc-200 w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {index + 1}
                      </span>
                      <span className="min-w-0 break-words">{prep.text}</span>
                    </div>
                    <div className="sm:pl-9 space-y-1">
                      <a
                        href={getPrepStepYouTubeUrl(prep)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[38px] max-w-full px-3 py-1.5 rounded-lg bg-white border border-zinc-300 text-xs font-medium text-[#1F5E4B] hover:border-[#1F5E4B] hover:bg-[#1F5E4B]/[0.05] transition-colors leading-snug"
                      >
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        <span className="break-words">
                          備料影片：{prep.videoLabel}
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                      </a>
                      <div className="text-[11px] text-zinc-400 break-words">
                        對應關鍵字：{prep.videoQuery}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Beginner Cooking Steps */}
          <section>
            <h3 className="text-sm font-semibold text-zinc-900 mb-3">下鍋烹調步驟</h3>
            <ol className="space-y-3.5">
              {recipe.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3.5 text-sm leading-relaxed text-zinc-700">
                  <span className="font-mono text-xs font-semibold text-[#1F5E4B] bg-[#1F5E4B]/10 w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Beginner Tip */}
          <section className="p-4 rounded-xl bg-[#1F5E4B]/[0.06] border border-[#1F5E4B]/15">
            <div className="flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-[#1F5E4B] shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed text-zinc-800">
                <span className="font-semibold text-[#1F5E4B] mr-1.5">新手不失敗小撇步：</span>
                {recipe.beginnerTip}
              </div>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 md:px-7 py-3.5 sm:py-4 border-t border-zinc-200 bg-zinc-50/70 pb-safe">
          <button
            type="button"
            onClick={() => onToggleFavorite(recipe.id)}
            className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap ${
              isFavorite
                ? 'bg-[#1F5E4B] text-white border-[#1F5E4B] hover:bg-[#194d3d]'
                : 'bg-white text-zinc-800 border-zinc-300 hover:bg-zinc-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 shrink-0 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? '已收藏' : '收藏食譜'}
          </button>

          <div className="flex items-center gap-2">
            {canSwap && onSwapDish && (
              <button
                type="button"
                onClick={() => {
                  onSwapDish(recipe.id);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium bg-white text-zinc-700 border border-zinc-300 hover:bg-zinc-100 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                換一道
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors whitespace-nowrap"
            >
              關閉
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
