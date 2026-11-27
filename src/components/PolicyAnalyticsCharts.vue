<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import * as d3 from 'd3';
import { BarChart3, PieChart, MousePointerClick } from 'lucide-vue-next';
import { CANDIDATES, POLICY_TOPICS } from '../data/candidates';
import type { PolicyTopic, RaceId } from '../types/election';

const emit = defineEmits<{
  (e: 'filterByTopic', payload: { raceId: RaceId | 'all'; topic: PolicyTopic }): void;
}>();

type ScopeOption = 'all' | RaceId;

const selectedScope = ref<ScopeOption>('all');
const hoveredTopic = ref<{ topic: PolicyTopic; count: number; pct: number; names: string[] } | null>(
  null
);
const hoveredParty = ref<{ party: string; count: number; pct: number } | null>(null);

const barChartContainer = ref<HTMLDivElement | null>(null);
const partyChartContainer = ref<HTMLDivElement | null>(null);

const scopeTabs: { id: ScopeOption; label: string }[] = [
  { id: 'all', label: '全部 22 位候選人' },
  { id: 'mayor', label: '高雄市長（5）' },
  { id: 'councilor', label: '第 4 選區議員（12）' },
  { id: 'chief', label: '清翔里里長（5）' },
];

const scopedCandidates = computed(() => {
  if (selectedScope.value === 'all') return CANDIDATES;
  return CANDIDATES.filter((c) => c.raceId === selectedScope.value);
});

const topicDistribution = computed(() => {
  const list = scopedCandidates.value;
  const total = list.length || 1;
  return POLICY_TOPICS.map((topic) => {
    const matching = list.filter((c) => c.topics.includes(topic));
    return {
      topic,
      count: matching.length,
      pct: Math.round((matching.length / total) * 100),
      names: matching.map((c) => `${c.number} 號 ${c.name}`),
    };
  }).sort((a, b) => b.count - a.count);
});

const partyDistribution = computed(() => {
  const list = scopedCandidates.value;
  const total = list.length || 1;
  const map = new Map<string, number>();
  for (const c of list) {
    map.set(c.party, (map.get(c.party) ?? 0) + 1);
  }
  const palette: Record<string, string> = {
    無黨籍: '#6E6659',
    中國國民黨: '#4A5F78',
    民主進步黨: '#4D6B53',
    司法改革黨: '#8F5B3C',
  };
  return Array.from(map.entries())
    .map(([party, count]) => ({
      party,
      count,
      pct: Math.round((count / total) * 100),
      color: palette[party] ?? '#7A7265',
    }))
    .sort((a, b) => b.count - a.count);
});

/**
 * 繪製「政見涵蓋議題頻率分布」橫向長條圖。
 * @param animate - 是否啟用長條寬度展開過渡動畫；視窗縮放重繪時設為 false 以避免閃爍。
 * @returns 無回傳值，直接更新 barChartContainer 內之 SVG DOM。
 */
function renderTopicBarChart(animate = true): void {
  const container = barChartContainer.value;
  if (!container) return;

  d3.select(container).selectAll('*').remove();

  const data = topicDistribution.value;
  const totalCandidates = scopedCandidates.value.length || 1;
  const width = Math.max(container.clientWidth, 260);
  const isCompact = width < 420;
  const margin = {
    top: 8,
    right: isCompact ? 88 : 104,
    bottom: 16,
    left: isCompact ? 70 : 84,
  };
  const rowHeight = 40;
  const height = data.length * rowHeight + margin.top + margin.bottom;
  const innerWidth = Math.max(width - margin.left - margin.right, 90);

  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', '100%')
    .attr('height', height)
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('role', 'img')
    .attr('aria-label', '候選人公報政見涵蓋議題統計橫條圖');

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const x = d3.scaleLinear().domain([0, totalCandidates]).range([0, innerWidth]);
  const y = d3
    .scaleBand<PolicyTopic>()
    .domain(data.map((d) => d.topic))
    .range([0, data.length * rowHeight])
    .padding(0.28);

  const rows = g
    .selectAll('g.bar-row')
    .data(data)
    .enter()
    .append('g')
    .attr('class', 'bar-row')
    .style('cursor', 'pointer')
    .attr('tabindex', '0')
    .attr('role', 'button')
    .attr('aria-label', (d) => `${d.topic}：${d.count} 位候選人提及（${d.pct}%），點選可篩選政見`)
    .on('mouseenter', (_event, d) => {
      hoveredTopic.value = d;
    })
    .on('mouseleave', () => {
      hoveredTopic.value = null;
    })
    .on('click', (_event, d) => {
      emit('filterByTopic', { raceId: selectedScope.value, topic: d.topic });
    })
    .on('keydown', (event: KeyboardEvent, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        emit('filterByTopic', { raceId: selectedScope.value, topic: d.topic });
      }
    });

  // Track background
  rows
    .append('rect')
    .attr('x', 0)
    .attr('y', (d) => y(d.topic) ?? 0)
    .attr('width', innerWidth)
    .attr('height', y.bandwidth())
    .attr('rx', 6)
    .attr('fill', '#EAE2D3');

  // Value bar — explicitly invoke d3.transition() so Rollup preserves d3-transition in production builds
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldAnimate = animate && !reducedMotion;
  const bars = rows
    .append('rect')
    .attr('x', 0)
    .attr('y', (d) => y(d.topic) ?? 0)
    .attr('height', y.bandwidth())
    .attr('rx', 6)
    .attr('fill', (_d, i) => (i === 0 ? '#8F4F24' : '#35322E'))
    .attr('width', shouldAnimate ? 0 : (d) => x(d.count));

  if (shouldAnimate) {
    const barTransition = d3.transition().duration(420).ease(d3.easeCubicOut);
    bars.transition(barTransition).attr('width', (d) => x(d.count));
  }

  // Left topic label
  rows
    .append('text')
    .attr('x', -10)
    .attr('y', (d) => (y(d.topic) ?? 0) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('fill', '#2D2B28')
    .style('font-size', isCompact ? '12.5px' : '13.5px')
    .style('font-weight', '600')
    .text((d) => d.topic);

  // Right count & pct label
  rows
    .append('text')
    .attr('x', innerWidth + 8)
    .attr('y', (d) => (y(d.topic) ?? 0) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('fill', '#4F4B45')
    .style('font-family', 'JetBrains Mono, monospace')
    .style('font-size', isCompact ? '11.5px' : '12.5px')
    .style('font-weight', '600')
    .text((d) => `${d.count}人 (${d.pct}%)`);
}

function renderPartyDonutChart() {
  const container = partyChartContainer.value;
  if (!container) return;

  d3.select(container).selectAll('*').remove();

  const data = partyDistribution.value;
  const total = scopedCandidates.value.length;
  const size = Math.min(Math.max(container.clientWidth, 160), 168);
  const radius = size / 2 - 6;
  const innerRadius = radius * 0.58;

  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', size)
    .attr('height', size)
    .attr('role', 'img')
    .attr('aria-label', '候選人推薦政黨結構環形圖');

  const g = svg.append('g').attr('transform', `translate(${size / 2},${size / 2})`);

  const pie = d3
    .pie<(typeof data)[number]>()
    .value((d) => d.count)
    .sort(null)
    .padAngle(0.025);

  const arc = d3
    .arc<d3.PieArcDatum<(typeof data)[number]>>()
    .innerRadius(innerRadius)
    .outerRadius(radius)
    .cornerRadius(4);

  g.selectAll('path')
    .data(pie(data))
    .enter()
    .append('path')
    .attr('d', arc)
    .attr('fill', (d) => d.data.color)
    .attr('stroke', '#FBF8F1')
    .attr('stroke-width', 2)
    .style('cursor', 'pointer')
    .on('mouseenter', (_e, d) => {
      hoveredParty.value = { party: d.data.party, count: d.data.count, pct: d.data.pct };
    })
    .on('mouseleave', () => {
      hoveredParty.value = null;
    });

  g.append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '-0.15em')
    .attr('fill', '#2D2B28')
    .style('font-family', 'JetBrains Mono, monospace')
    .style('font-size', '26px')
    .style('font-weight', '700')
    .text(String(total));

  g.append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '1.4em')
    .attr('fill', '#635E56')
    .style('font-size', '12px')
    .text('位候選人');
}

/**
 * 統籌重繪政見議題長條圖與推薦政黨環形圖，並以獨立錯誤邊界隔離兩者渲染。
 * @param animate - 是否啟用長條圖初次／切換篩選過渡動畫。
 * @returns 無回傳值。
 */
function renderAllCharts(animate = true): void {
  try {
    renderTopicBarChart(animate);
  } catch (err) {
    console.error('[PolicyAnalyticsCharts] Failed to render topic bar chart:', err);
  }
  try {
    renderPartyDonutChart();
  } catch (err) {
    console.error('[PolicyAnalyticsCharts] Failed to render party donut chart:', err);
  }
}

let resizeObserver: ResizeObserver | null = null;
let lastBarWidth = 0;
let lastPartyWidth = 0;

onMounted(() => {
  lastBarWidth = barChartContainer.value?.clientWidth ?? 0;
  lastPartyWidth = partyChartContainer.value?.clientWidth ?? 0;
  renderAllCharts(true);

  resizeObserver = new ResizeObserver(() => {
    const nextBarWidth = barChartContainer.value?.clientWidth ?? 0;
    const nextPartyWidth = partyChartContainer.value?.clientWidth ?? 0;
    if (nextBarWidth !== lastBarWidth) {
      lastBarWidth = nextBarWidth;
      try {
        renderTopicBarChart(false);
      } catch (err) {
        console.error('[PolicyAnalyticsCharts] Failed to resize topic bar chart:', err);
      }
    }
    if (nextPartyWidth !== lastPartyWidth) {
      lastPartyWidth = nextPartyWidth;
      try {
        renderPartyDonutChart();
      } catch (err) {
        console.error('[PolicyAnalyticsCharts] Failed to resize party donut chart:', err);
      }
    }
  });

  if (barChartContainer.value) resizeObserver.observe(barChartContainer.value);
  if (partyChartContainer.value) resizeObserver.observe(partyChartContainer.value);
});

watch(selectedScope, () => {
  renderAllCharts(true);
});

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (barChartContainer.value) {
    d3.select(barChartContainer.value).selectAll('*').remove();
  }
  if (partyChartContainer.value) {
    d3.select(partyChartContainer.value).selectAll('*').remove();
  }
});
</script>

<template>
  <section id="analytics" class="border-b py-12 sm:py-16" style="border-color: var(--color-border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div class="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p
            class="font-mono-tabular text-xs font-semibold uppercase tracking-widest"
            style="color: var(--color-accent-terracotta)"
          >
            DATA VISUALIZATION
          </p>
          <h2 class="font-serif-editorial mt-1 text-2xl font-bold sm:text-3xl">
            公報政見議題與參選結構視覺化
          </h2>
          <p class="mt-2 max-w-2xl text-sm leading-relaxed" style="color: var(--color-text-secondary)">
            依據中選會 115 年官方選舉公報文本進行客觀主題歸納（無主觀評分與排名），點選任一議題長條可直接篩選涵蓋該面向的候選人。
          </p>
        </div>

        <!-- Scope Selector -->
        <div class="flex flex-wrap gap-2" role="group" aria-label="統計範圍切換">
          <button
            v-for="tab in scopeTabs"
            :key="tab.id"
            type="button"
            class="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm"
            :aria-pressed="selectedScope === tab.id"
            :style="
              selectedScope === tab.id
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
            @click="selectedScope = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Chart A: Policy Topics Horizontal Bar Chart -->
        <div class="surface-card rounded-2xl p-4 sm:p-6 lg:col-span-7">
          <div class="mb-4 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <BarChart3
                class="h-5 w-5"
                :stroke-width="1.75"
                style="color: var(--color-accent-terracotta)"
                aria-hidden="true"
              />
              <h3 class="font-serif-editorial text-lg font-bold">
                政見涵蓋議題頻率分布
              </h3>
            </div>
            <span
              class="inline-flex items-center gap-1 text-xs"
              style="color: var(--color-text-muted)"
            >
              <MousePointerClick class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              點擊長條篩選候選人
            </span>
          </div>

          <div ref="barChartContainer" class="w-full" />

          <!-- Live Hover Detail Strip -->
          <div
            class="mt-4 min-h-[56px] rounded-lg border px-4 py-2.5 text-xs leading-relaxed"
            style="
              background-color: var(--color-bg-canvas);
              border-color: var(--color-border);
              color: var(--color-text-secondary);
            "
            aria-live="polite"
          >
            <template v-if="hoveredTopic">
              <p class="font-semibold" style="color: var(--color-text-primary)">
                「{{ hoveredTopic.topic }}」涵蓋候選人（{{ hoveredTopic.count }} 位，占比 {{ hoveredTopic.pct }}%）：
              </p>
              <p class="mt-0.5">{{ hoveredTopic.names.join('、') }}</p>
            </template>
            <template v-else>
              將游標移至任一議題長條可檢視提及該議題的候選人名單；點選該長條將捲動至候選人列表並套用議題篩選。
            </template>
          </div>

          <!-- Accessible Table Fallback -->
          <details class="mt-3 text-xs" style="color: var(--color-text-muted)">
            <summary class="cursor-pointer py-1 font-medium hover:underline">
              檢視議題統計文字數據表（無障礙替代資料）
            </summary>
            <div class="mt-2 overflow-x-auto">
              <table class="w-full border-collapse text-left">
                <thead>
                  <tr class="border-b" style="border-color: var(--color-border)">
                    <th class="py-1.5 pr-4">議題類別</th>
                    <th class="py-1.5 pr-4">提及人數</th>
                    <th class="py-1.5">比例</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in topicDistribution"
                    :key="row.topic"
                    class="border-b"
                    style="border-color: var(--color-border)"
                  >
                    <td class="py-1.5 pr-4 font-medium" style="color: var(--color-text-primary)">
                      {{ row.topic }}
                    </td>
                    <td class="font-mono-tabular py-1.5 pr-4">{{ row.count }} 位</td>
                    <td class="font-mono-tabular py-1.5">{{ row.pct }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
        </div>

        <!-- Chart B: Party Composition & Seat Ratio -->
        <div class="surface-card flex flex-col justify-between rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div>
            <div class="mb-4 flex items-center gap-2">
              <PieChart
                class="h-5 w-5"
                :stroke-width="1.75"
                style="color: var(--color-accent-terracotta)"
                aria-hidden="true"
              />
              <h3 class="font-serif-editorial text-lg font-bold">
                推薦政黨與席次競爭結構
              </h3>
            </div>

            <div class="flex flex-col items-center gap-4 sm:flex-row">
              <div ref="partyChartContainer" class="flex shrink-0 items-center justify-center" />

              <ul class="w-full min-w-0 space-y-2 text-sm">
                <li
                  v-for="item in partyDistribution"
                  :key="item.party"
                  class="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  :style="{
                    backgroundColor:
                      hoveredParty?.party === item.party
                        ? 'var(--color-bg-muted)'
                        : 'var(--color-bg-canvas)',
                    borderColor: 'var(--color-border)',
                  }"
                >
                  <span class="flex items-center gap-2 whitespace-nowrap font-medium">
                    <span
                      class="inline-block h-3 w-3 shrink-0 rounded-sm"
                      :style="{ backgroundColor: item.color }"
                      aria-hidden="true"
                    />
                    {{ item.party }}
                  </span>
                  <span
                    class="font-mono-tabular whitespace-nowrap text-xs font-semibold"
                    style="color: var(--color-text-secondary)"
                  >
                    {{ item.count }} 人（{{ item.pct }}%）
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <!-- Seat Competition Ratios -->
          <div class="mt-6 space-y-3 border-t pt-4" style="border-color: var(--color-border)">
            <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--color-text-muted)">
              三項選舉席次與當選率結構
            </p>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div
                class="rounded-lg border p-2.5"
                style="background-color: var(--color-bg-canvas); border-color: var(--color-border)"
              >
                <p class="text-xs" style="color: var(--color-text-muted)">高雄市長</p>
                <p class="font-mono-tabular mt-0.5 text-sm font-bold">5 搶 1</p>
                <p class="font-mono-tabular text-[11px]" style="color: var(--color-text-muted)">20.0%</p>
              </div>
              <div
                class="rounded-lg border p-2.5"
                style="background-color: var(--color-bg-canvas); border-color: var(--color-border)"
              >
                <p class="text-xs" style="color: var(--color-text-muted)">第 4 區議員</p>
                <p class="font-mono-tabular mt-0.5 text-sm font-bold">12 搶 9</p>
                <p class="font-mono-tabular text-[11px]" style="color: var(--color-text-muted)">含婦保 2 席</p>
              </div>
              <div
                class="rounded-lg border p-2.5"
                style="background-color: var(--color-bg-canvas); border-color: var(--color-border)"
              >
                <p class="text-xs" style="color: var(--color-text-muted)">清翔里里長</p>
                <p class="font-mono-tabular mt-0.5 text-sm font-bold">5 搶 1</p>
                <p class="font-mono-tabular text-[11px]" style="color: var(--color-text-muted)">全數無黨籍</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
