<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import * as d3 from 'd3';
import {
  FileCheck2,
  Scale,
  ThumbsUp,
  ThumbsDown,
  Tv,
  SlidersHorizontal,
  Info,
  CheckCircle2,
  AlertCircle,
} from 'lucide-vue-next';
import { REFERENDUM_22 } from '../data/referendum';
import type { ArgumentCategory } from '../types/election';

const selectedCategory = ref<ArgumentCategory | 'all'>('all');
const turnoutPct = ref(58);
const agreeSharePct = ref(52);

const gaugeContainer = ref<HTMLDivElement | null>(null);

const categoryFilters: { id: ArgumentCategory | 'all'; label: string }[] = [
  { id: 'all', label: '全部來源（8）' },
  { id: 'official', label: '官方理由書與意見發表會' },
  { id: 'civic', label: '產經與公民團體' },
  { id: 'community', label: '網路社群討論（PTT・Dcard）' },
];

const proArguments = computed(() =>
  REFERENDUM_22.argumentsList.filter(
    (a) => a.side === 'pro' && (selectedCategory.value === 'all' || a.category === selectedCategory.value)
  )
);

const conArguments = computed(() =>
  REFERENDUM_22.argumentsList.filter(
    (a) => a.side === 'con' && (selectedCategory.value === 'all' || a.category === selectedCategory.value)
  )
);

const simulatedStats = computed(() => {
  const totalVoters = REFERENDUM_22.eligibleVoters;
  const threshold = REFERENDUM_22.passThreshold;
  const validVotes = Math.round(totalVoters * (turnoutPct.value / 100));
  const agreeVotes = Math.round(validVotes * (agreeSharePct.value / 100));
  const disagreeVotes = validVotes - agreeVotes;
  const condMoreAgree = agreeVotes > disagreeVotes;
  const condQuarterThreshold = agreeVotes >= threshold;
  const passed = condMoreAgree && condQuarterThreshold;
  const agreePctOfTotal = ((agreeVotes / totalVoters) * 100).toFixed(1);
  return {
    validVotes,
    agreeVotes,
    disagreeVotes,
    condMoreAgree,
    condQuarterThreshold,
    passed,
    agreePctOfTotal,
  };
});

function formatNum(n: number): string {
  return n.toLocaleString('zh-TW');
}

/**
 * 繪製全國性公投第 22 案雙重通過門檻互動儀表板 SVG。
 * @returns 無回傳值，直接更新 gaugeContainer 內之 SVG DOM。
 */
function renderThresholdGauge(): void {
  const container = gaugeContainer.value;
  if (!container) return;

  d3.select(container).selectAll('*').remove();

  const width = Math.max(container.clientWidth, 240);
  const isCompact = width < 420;
  const height = 116;
  const margin = {
    top: 26,
    right: isCompact ? 10 : 16,
    bottom: 28,
    left: isCompact ? 10 : 16,
  };
  const innerW = Math.max(width - margin.left - margin.right, 160);

  const total = REFERENDUM_22.eligibleVoters;
  const threshold = REFERENDUM_22.passThreshold;
  const { agreeVotes, disagreeVotes } = simulatedStats.value;

  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', '100%')
    .attr('height', height)
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('role', 'img')
    .attr(
      'aria-label',
      `公投第 22 案門檻示意圖：模擬同意票 ${formatNum(agreeVotes)} 票，不同意票 ${formatNum(disagreeVotes)} 票，法定 25% 門檻為 ${formatNum(threshold)} 票`
    );

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
  const x = d3.scaleLinear().domain([0, total]).range([0, innerW]);

  // Full eligible voters track
  g.append('rect')
    .attr('x', 0)
    .attr('y', 14)
    .attr('width', innerW)
    .attr('height', 30)
    .attr('rx', 6)
    .attr('fill', '#EAE2D3')
    .attr('stroke', '#D8CEBC');

  // Agree bar
  g.append('rect')
    .attr('x', 0)
    .attr('y', 14)
    .attr('width', Math.max(0, x(agreeVotes)))
    .attr('height', 30)
    .attr('rx', 6)
    .attr('fill', '#4A6B56');

  // Disagree bar stacked next to agree
  g.append('rect')
    .attr('x', x(agreeVotes))
    .attr('y', 14)
    .attr('width', Math.max(0, x(disagreeVotes)))
    .attr('height', 30)
    .attr('fill', '#9E614E')
    .attr('opacity', 0.85);

  // 25% Legal Threshold vertical marker line
  const threshX = x(threshold);
  g.append('line')
    .attr('x1', threshX)
    .attr('x2', threshX)
    .attr('y1', 4)
    .attr('y2', 54)
    .attr('stroke', '#2D2B28')
    .attr('stroke-width', 2)
    .attr('stroke-dasharray', '4,3');

  g.append('text')
    .attr('x', isCompact ? Math.max(0, threshX - 10) : threshX)
    .attr('y', -2)
    .attr('text-anchor', isCompact ? 'start' : 'middle')
    .attr('fill', '#2D2B28')
    .style('font-family', 'JetBrains Mono, monospace')
    .style('font-size', isCompact ? '10.5px' : '11px')
    .style('font-weight', '700')
    .text('25% 門檻 (500.1萬票)');

  // Scale ticks 0%, 25%, 50%, 75%, 100%
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  for (const t of ticks) {
    const tx = x(total * t);
    g.append('text')
      .attr('x', tx)
      .attr('y', 72)
      .attr('text-anchor', t === 0 ? 'start' : t === 1 ? 'end' : 'middle')
      .attr('fill', '#635E56')
      .style('font-family', 'JetBrains Mono, monospace')
      .style('font-size', isCompact ? '10px' : '11px')
      .text(`${Math.round(t * 100)}%`);
  }
}

let resizeObserver: ResizeObserver | null = null;
let lastGaugeWidth = 0;

onMounted(() => {
  lastGaugeWidth = gaugeContainer.value?.clientWidth ?? 0;
  renderThresholdGauge();
  resizeObserver = new ResizeObserver(() => {
    const nextWidth = gaugeContainer.value?.clientWidth ?? 0;
    if (nextWidth !== lastGaugeWidth) {
      lastGaugeWidth = nextWidth;
      renderThresholdGauge();
    }
  });
  if (gaugeContainer.value) {
    resizeObserver.observe(gaugeContainer.value);
  }
});

watch([turnoutPct, agreeSharePct], () => {
  renderThresholdGauge();
});

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (gaugeContainer.value) {
    d3.select(gaugeContainer.value).selectAll('*').remove();
  }
});
</script>

<template>
  <section id="referendum" class="border-b py-12 sm:py-16" style="border-color: var(--color-border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <!-- Heading -->
      <div class="mb-8">
        <p
          class="font-mono-tabular text-xs font-semibold uppercase tracking-widest"
          style="color: var(--color-accent-terracotta)"
        >
          NATIONAL REFERENDUM CASE NO. {{ REFERENDUM_22.caseNumber }}
        </p>
        <h2 class="font-serif-editorial mt-1 text-2xl font-bold sm:text-3xl">
          全國性公民投票案第 {{ REFERENDUM_22.caseNumber }} 案：基本資訊與正反觀點對照
        </h2>
        <p class="mt-2 max-w-3xl text-sm leading-relaxed" style="color: var(--color-text-secondary)">
          115 年 11 月 28 日僅舉辦此 1 案全國性公投（高雄市無地方性公投）。以下整理中選會官方主文、法定門檻與法律效力，並對等羅列官方意見發表會、產經公民團體及網路社群之同意與反對理由，所有論點均標註明確出處。
        </p>
      </div>

      <!-- Verbatim Main Text Pull-Quote Banner -->
      <div
        class="surface-card mb-6 rounded-2xl border-l-4 p-6 sm:p-8"
        style="border-left-color: var(--color-accent-charcoal)"
      >
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold"
            style="
              background-color: var(--color-bg-muted);
              border-color: var(--color-border-strong);
              color: var(--color-text-primary);
            "
          >
            <FileCheck2 class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
            公投案第 {{ REFERENDUM_22.caseNumber }} 案正式主文
          </span>
          <span
            class="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium"
            style="
              background-color: var(--color-bg-canvas);
              border-color: var(--color-border);
              color: var(--color-text-secondary);
            "
          >
            <span
              class="inline-block h-2.5 w-2.5 rounded-sm border"
              style="background-color: #FFFFFF; border-color: var(--color-border-strong)"
              aria-hidden="true"
            />
            選票顏色：{{ REFERENDUM_22.ballotColorName }}
          </span>
        </div>

        <blockquote class="font-serif-editorial text-xl font-bold leading-relaxed sm:text-2xl">
          「{{ REFERENDUM_22.mainText }}」
        </blockquote>

        <div
          class="mt-5 grid grid-cols-1 gap-4 border-t pt-4 text-sm sm:grid-cols-3"
          style="border-color: var(--color-border)"
        >
          <div>
            <p class="text-xs font-semibold" style="color: var(--color-text-muted)">提案機關與背景</p>
            <p class="mt-1 leading-relaxed" style="color: var(--color-text-primary)">
              {{ REFERENDUM_22.proposer }}
            </p>
          </div>
          <div>
            <p class="text-xs font-semibold" style="color: var(--color-text-muted)">
              全國投票權人總數（{{ REFERENDUM_22.eligibleVotersDate }}）
            </p>
            <p class="font-mono-tabular mt-1 text-lg font-bold" style="color: var(--color-text-primary)">
              {{ formatNum(REFERENDUM_22.eligibleVoters) }} 人
            </p>
          </div>
          <div>
            <p class="text-xs font-semibold" style="color: var(--color-text-muted)">
              四分之一法定同意門檻
            </p>
            <p class="font-mono-tabular mt-1 text-lg font-bold" style="color: var(--color-accent-terracotta)">
              至少 {{ formatNum(REFERENDUM_22.passThreshold) }} 票
            </p>
          </div>
        </div>
      </div>

      <!-- Two-Column: Threshold Simulator (D3) + Legal Effects -->
      <div class="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- D3 Interactive Threshold Simulator -->
        <div class="surface-card rounded-2xl p-4 sm:p-6 lg:col-span-7">
          <div class="mb-3 flex items-center gap-2">
            <SlidersHorizontal
              class="h-5 w-5"
              :stroke-width="1.75"
              style="color: var(--color-accent-terracotta)"
              aria-hidden="true"
            />
            <h3 class="font-serif-editorial text-lg font-bold">
              公投雙重通過門檻互動模擬器
            </h3>
          </div>
          <p class="text-xs leading-relaxed" style="color: var(--color-text-secondary)">
            拖曳滑桿模擬不同投票率與同意票占比，直觀理解《公民投票法》第 29 條「同意多於不同意」且「同意達 5,000,959 票（25%）」之雙重門檻（本工具僅供規則示意，不代表任何預測）。
          </p>

          <div ref="gaugeContainer" class="mt-4 w-full" />

          <!-- Legend -->
          <div class="mt-1 flex flex-wrap items-center gap-4 text-xs" style="color: var(--color-text-secondary)">
            <span class="inline-flex items-center gap-1.5">
              <span class="inline-block h-3 w-3 rounded-sm" style="background-color: #4A6B56" aria-hidden="true" />
              模擬同意票：{{ formatNum(simulatedStats.agreeVotes) }}（占總投票權人 {{ simulatedStats.agreePctOfTotal }}%）
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="inline-block h-3 w-3 rounded-sm" style="background-color: #9E614E" aria-hidden="true" />
              模擬不同意票：{{ formatNum(simulatedStats.disagreeVotes) }}
            </span>
          </div>

          <!-- Interactive Sliders -->
          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div class="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <label for="sim-turnout">假設有效投票率</label>
                <span class="font-mono-tabular" style="color: var(--color-accent-terracotta)">
                  {{ turnoutPct }}%（{{ formatNum(simulatedStats.validVotes) }} 票）
                </span>
              </div>
              <input
                id="sim-turnout"
                v-model.number="turnoutPct"
                type="range"
                min="20"
                max="85"
                step="1"
                class="civic-slider"
              />
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <label for="sim-agree">假設有效票中「同意」比例</label>
                <span class="font-mono-tabular" style="color: var(--color-accent-terracotta)">
                  {{ agreeSharePct }}%
                </span>
              </div>
              <input
                id="sim-agree"
                v-model.number="agreeSharePct"
                type="range"
                min="10"
                max="90"
                step="1"
                class="civic-slider"
              />
            </div>
          </div>

          <!-- Dual Condition Status Output -->
          <div
            class="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs"
            style="
              background-color: var(--color-bg-canvas);
              border-color: var(--color-border);
            "
            aria-live="polite"
          >
            <div class="flex flex-wrap gap-3">
              <span class="inline-flex items-center gap-1 font-medium">
                <CheckCircle2
                  v-if="simulatedStats.condMoreAgree"
                  class="h-4 w-4"
                  style="color: var(--color-pro-text)"
                  aria-hidden="true"
                />
                <AlertCircle
                  v-else
                  class="h-4 w-4"
                  style="color: var(--color-con-text)"
                  aria-hidden="true"
                />
                條件一：同意多於不同意（{{ simulatedStats.condMoreAgree ? '符合' : '未符合' }}）
              </span>
              <span class="inline-flex items-center gap-1 font-medium">
                <CheckCircle2
                  v-if="simulatedStats.condQuarterThreshold"
                  class="h-4 w-4"
                  style="color: var(--color-pro-text)"
                  aria-hidden="true"
                />
                <AlertCircle
                  v-else
                  class="h-4 w-4"
                  style="color: var(--color-con-text)"
                  aria-hidden="true"
                />
                條件二：同意達 25% 門檻（{{ simulatedStats.condQuarterThreshold ? '符合' : '未符合' }}）
              </span>
            </div>
            <span
              class="rounded-full px-2.5 py-0.5 font-bold"
              :style="
                simulatedStats.passed
                  ? { backgroundColor: 'var(--color-pro-bg)', color: 'var(--color-pro-text)' }
                  : { backgroundColor: 'var(--color-bg-muted)', color: 'var(--color-text-secondary)' }
              "
            >
              模擬判定：{{ simulatedStats.passed ? '通過' : '未通過' }}
            </span>
          </div>
        </div>

        <!-- Legal Effect & Procedural Note -->
        <div class="surface-card flex flex-col justify-between rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div>
            <div class="mb-3 flex items-center gap-2">
              <Scale
                class="h-5 w-5"
                :stroke-width="1.75"
                style="color: var(--color-accent-terracotta)"
                aria-hidden="true"
              />
              <h3 class="font-serif-editorial text-lg font-bold">
                {{ REFERENDUM_22.legalEffectTitle }}
              </h3>
            </div>
            <ul class="space-y-3 text-sm leading-relaxed" style="color: var(--color-text-primary)">
              <li
                v-for="(pt, idx) in REFERENDUM_22.legalEffectPoints"
                :key="idx"
                class="flex items-start gap-2.5"
              >
                <span
                  class="font-mono-tabular mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style="background-color: var(--color-bg-muted); color: var(--color-text-primary)"
                >
                  {{ idx + 1 }}
                </span>
                <span>{{ pt }}</span>
              </li>
            </ul>
          </div>

          <div
            class="mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed"
            style="
              background-color: var(--color-bg-accent-soft);
              border-color: var(--color-border);
              color: var(--color-text-secondary);
            "
          >
            <Info class="mt-0.5 h-4 w-4 shrink-0" :stroke-width="1.75" aria-hidden="true" />
            <span>{{ REFERENDUM_22.executiveOpinionNote }}</span>
          </div>
        </div>
      </div>

      <!-- Balanced Pro vs Con Section -->
      <div class="mb-8">
        <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 class="font-serif-editorial text-xl font-bold sm:text-2xl">
              同意與反對理由及網路社群討論對照
            </h3>
            <p class="mt-1 text-sm" style="color: var(--color-text-secondary)">
              正反雙方論點依相同版面權重並列，並標示官方公報、意見發表會、媒體或網路社群出處。
            </p>
          </div>

          <div class="flex flex-wrap gap-1.5" role="group" aria-label="公投觀點來源篩選">
            <button
              v-for="cat in categoryFilters"
              :key="cat.id"
              type="button"
              class="min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              :aria-pressed="selectedCategory === cat.id"
              :style="
                selectedCategory === cat.id
                  ? {
                      backgroundColor: 'var(--color-accent-charcoal)',
                      borderColor: 'var(--color-accent-charcoal)',
                      color: 'var(--color-on-charcoal)',
                    }
                  : {
                      backgroundColor: 'var(--color-bg-surface)',
                      borderColor: 'var(--color-border-strong)',
                      color: 'var(--color-text-primary)',
                    }
              "
              @click="selectedCategory = cat.id"
            >
              {{ cat.label }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- PRO Column -->
          <div class="space-y-4">
            <div
              class="flex items-center justify-between rounded-xl border px-4 py-3"
              style="
                background-color: var(--color-pro-bg);
                border-color: var(--color-pro-border);
                color: var(--color-pro-text);
              "
            >
              <span class="flex items-center gap-2 font-serif-editorial text-base font-bold">
                <ThumbsUp class="h-4 w-4" :stroke-width="2" aria-hidden="true" />
                支持「同意」方主要理由
              </span>
              <span class="font-mono-tabular text-xs font-semibold">
                {{ proArguments.length }} 項論點
              </span>
            </div>

            <article
              v-for="arg in proArguments"
              :key="arg.id"
              class="surface-card rounded-xl p-5"
            >
              <span
                class="inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                style="
                  background-color: var(--color-pro-bg);
                  border-color: var(--color-pro-border);
                  color: var(--color-pro-text);
                "
              >
                {{ arg.categoryLabel }}
              </span>
              <h4 class="font-serif-editorial mt-2.5 text-base font-bold leading-snug">
                {{ arg.title }}
              </h4>
              <p class="mt-2 text-sm leading-relaxed" style="color: var(--color-text-primary)">
                {{ arg.summary }}
              </p>
              <div
                class="mt-3.5 border-t pt-2.5 text-xs"
                style="border-color: var(--color-border); color: var(--color-text-muted)"
              >
                <p class="font-semibold" style="color: var(--color-text-secondary)">
                  觀點來源：{{ arg.sourceAttribution }}
                </p>
                <p class="mt-0.5">{{ arg.sourceDetails }}</p>
              </div>
            </article>
          </div>

          <!-- CON Column -->
          <div class="space-y-4">
            <div
              class="flex items-center justify-between rounded-xl border px-4 py-3"
              style="
                background-color: var(--color-con-bg);
                border-color: var(--color-con-border);
                color: var(--color-con-text);
              "
            >
              <span class="flex items-center gap-2 font-serif-editorial text-base font-bold">
                <ThumbsDown class="h-4 w-4" :stroke-width="2" aria-hidden="true" />
                支持「不同意」方主要理由
              </span>
              <span class="font-mono-tabular text-xs font-semibold">
                {{ conArguments.length }} 項論點
              </span>
            </div>

            <article
              v-for="arg in conArguments"
              :key="arg.id"
              class="surface-card rounded-xl p-5"
            >
              <span
                class="inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                style="
                  background-color: var(--color-con-bg);
                  border-color: var(--color-con-border);
                  color: var(--color-con-text);
                "
              >
                {{ arg.categoryLabel }}
              </span>
              <h4 class="font-serif-editorial mt-2.5 text-base font-bold leading-snug">
                {{ arg.title }}
              </h4>
              <p class="mt-2 text-sm leading-relaxed" style="color: var(--color-text-primary)">
                {{ arg.summary }}
              </p>
              <div
                class="mt-3.5 border-t pt-2.5 text-xs"
                style="border-color: var(--color-border); color: var(--color-text-muted)"
              >
                <p class="font-semibold" style="color: var(--color-text-secondary)">
                  觀點來源：{{ arg.sourceAttribution }}
                </p>
                <p class="mt-0.5">{{ arg.sourceDetails }}</p>
              </div>
            </article>
          </div>
        </div>
      </div>

      <!-- 5 Official Televised Debates: Mobile Cards (< md) + Desktop Table (>= md) -->
      <div class="surface-card rounded-2xl p-4 sm:p-6">
        <div class="mb-4 flex items-center gap-2">
          <Tv
            class="h-5 w-5 shrink-0"
            :stroke-width="1.75"
            style="color: var(--color-accent-terracotta)"
            aria-hidden="true"
          />
          <h3 class="font-serif-editorial text-lg font-bold">
            中選會 5 場全國性電視意見發表會正反代表名單
          </h3>
        </div>

        <!-- Mobile Stacked Cards -->
        <div class="space-y-3 md:hidden">
          <div
            v-for="d in REFERENDUM_22.debates"
            :key="`m-${d.round}`"
            class="rounded-xl border p-3.5 text-sm"
            style="
              background-color: var(--color-bg-canvas);
              border-color: var(--color-border);
            "
          >
            <div class="mb-2 flex items-center justify-between gap-2 border-b pb-2" style="border-color: var(--color-border)">
              <span class="font-mono-tabular text-xs font-bold">第 {{ d.round }} 場</span>
              <span class="font-mono-tabular text-xs" style="color: var(--color-text-muted)">
                {{ d.date }}
              </span>
            </div>
            <div class="space-y-1.5 text-xs">
              <p>
                <span class="font-semibold" style="color: var(--color-pro-text)">正方（同意）：</span>
                <span style="color: var(--color-text-primary)">{{ d.proSpeaker }}</span>
              </p>
              <p>
                <span class="font-semibold" style="color: var(--color-con-text)">反方（不同意）：</span>
                <span style="color: var(--color-text-primary)">{{ d.conSpeaker }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- Desktop & Tablet Table -->
        <div class="hidden overflow-x-auto md:block">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                class="border-b text-xs font-semibold uppercase"
                style="border-color: var(--color-border-strong); color: var(--color-text-muted)"
              >
                <th class="py-2.5 pr-4">場次</th>
                <th class="py-2.5 pr-4">舉辦日期</th>
                <th class="py-2.5 pr-4">正方代表（同意）</th>
                <th class="py-2.5">反方代表（不同意）</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="d in REFERENDUM_22.debates"
                :key="d.round"
                class="border-b"
                style="border-color: var(--color-border)"
              >
                <td class="font-mono-tabular py-3 pr-4 font-semibold">第 {{ d.round }} 場</td>
                <td class="font-mono-tabular py-3 pr-4" style="color: var(--color-text-secondary)">
                  {{ d.date }}
                </td>
                <td class="py-3 pr-4 font-medium" style="color: var(--color-pro-text)">
                  {{ d.proSpeaker }}
                </td>
                <td class="py-3 font-medium" style="color: var(--color-con-text)">
                  {{ d.conSpeaker }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
