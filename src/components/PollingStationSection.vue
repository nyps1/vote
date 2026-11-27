<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  MapPin,
  Navigation,
  CheckSquare,
  Square,
  ShieldAlert,
  Building2,
  Users,
} from 'lucide-vue-next';
import {
  QINGXIANG_POLLING_STATIONS,
  VOTING_CHECKLIST,
  VOTING_LEGAL_RULES,
} from '../data/polling';
import type { PollingStation } from '../types/election';

const neighborhoods = Array.from({ length: 21 }, (_, i) => i + 1);
const selectedNeighborhood = ref<number | 'indigenous' | null>(null);
const checkedItems = ref<Set<string>>(new Set());

const CHECKLIST_KEY = 'qingxiang_2026_voting_checklist';

const matchedStation = computed<PollingStation | null>(() => {
  if (selectedNeighborhood.value === null) return null;
  if (selectedNeighborhood.value === 'indigenous') {
    return QINGXIANG_POLLING_STATIONS.find((s) => s.includesIndigenous) ?? null;
  }
  const n = selectedNeighborhood.value;
  return QINGXIANG_POLLING_STATIONS.find((s) => s.neighborhoods.includes(n)) ?? null;
});

function toggleChecklist(id: string) {
  const next = new Set(checkedItems.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  checkedItems.value = next;
  try {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(Array.from(next)));
  } catch {
    // Ignore storage failures
  }
}

function googleMapsUrl(station: PollingStation): string {
  const query = encodeURIComponent(`${station.address} ${station.name}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

onMounted(() => {
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        checkedItems.value = new Set(parsed.filter((x): x is string => typeof x === 'string'));
      }
    }
  } catch {
    // Ignore invalid storage payload
  }
});
</script>

<template>
  <section id="polling" class="py-12 sm:py-16">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <!-- Heading -->
      <div class="mb-8">
        <p
          class="font-mono-tabular text-xs font-semibold uppercase tracking-widest"
          style="color: var(--color-accent-terracotta)"
        >
          POLLING STATIONS & VOTER CHECKLIST
        </p>
        <h2 class="font-serif-editorial mt-1 text-2xl font-bold sm:text-3xl">
          清翔里投開票所速查與明日投票檢查表
        </h2>
        <p class="mt-2 max-w-3xl text-sm leading-relaxed" style="color: var(--color-text-secondary)">
          清翔里（原清豐里拆分新設）共劃分 21 鄰、設置 7 處投開票所（編號 0482 至 0488）。點選您的鄰別即可即時查詢對應投票地點；實際投票所仍請以戶政機關寄發之「投票通知單」為準。
        </p>
      </div>

      <!-- Interactive Neighborhood Finder -->
      <div class="surface-card mb-8 rounded-2xl p-4 sm:p-6">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-serif-editorial flex items-center gap-2 text-lg font-bold">
            <MapPin
              class="h-5 w-5"
              :stroke-width="1.75"
              style="color: var(--color-accent-terracotta)"
              aria-hidden="true"
            />
            點選清翔里鄰別，快速定位明日投開票所
          </h3>
          <button
            v-if="selectedNeighborhood !== null"
            type="button"
            class="text-xs font-semibold underline"
            style="color: var(--color-accent-terracotta)"
            @click="selectedNeighborhood = null"
          >
            顯示全部 7 處投開票所
          </button>
        </div>

        <div class="flex flex-wrap gap-2" role="group" aria-label="清翔里鄰別選擇">
          <button
            v-for="n in neighborhoods"
            :key="n"
            type="button"
            class="font-mono-tabular min-h-[44px] min-w-[54px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
            :aria-pressed="selectedNeighborhood === n"
            :style="
              selectedNeighborhood === n
                ? {
                    backgroundColor: 'var(--color-accent-charcoal)',
                    borderColor: 'var(--color-accent-charcoal)',
                    color: 'var(--color-on-charcoal)',
                  }
                : {
                    backgroundColor: 'var(--color-bg-canvas)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text-primary)',
                  }
            "
            @click="selectedNeighborhood = selectedNeighborhood === n ? null : n"
          >
            {{ n }} 鄰
          </button>

          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors"
            :aria-pressed="selectedNeighborhood === 'indigenous'"
            :style="
              selectedNeighborhood === 'indigenous'
                ? {
                    backgroundColor: 'var(--color-accent-terracotta)',
                    borderColor: 'var(--color-accent-terracotta)',
                    color: 'var(--color-on-charcoal)',
                  }
                : {
                    backgroundColor: 'var(--color-bg-accent-soft)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text-primary)',
                  }
            "
            @click="
              selectedNeighborhood =
                selectedNeighborhood === 'indigenous' ? null : 'indigenous'
            "
          >
            <Users class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
            清翔里原住民選舉人
          </button>
        </div>

        <!-- Highlighted Matched Station Card -->
        <div
          v-if="matchedStation"
          class="mt-5 rounded-xl border-2 p-5"
          style="
            background-color: var(--color-bg-accent-soft);
            border-color: var(--color-accent-charcoal);
          "
          aria-live="polite"
        >
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="font-mono-tabular rounded-md px-2.5 py-1 text-xs font-bold"
                  style="
                    background-color: var(--color-accent-charcoal);
                    color: var(--color-on-charcoal);
                  "
                >
                  第 {{ matchedStation.code }} 投開票所
                </span>
                <span class="text-xs font-semibold" style="color: var(--color-accent-terracotta)">
                  對應範圍：{{ matchedStation.neighborhoodDisplay
                  }}{{ matchedStation.includesIndigenous ? '（含原住民選舉人）' : '' }}
                </span>
              </div>
              <h4 class="font-serif-editorial mt-2 text-xl font-bold">
                {{ matchedStation.name }}
              </h4>
              <p class="mt-1 text-sm" style="color: var(--color-text-secondary)">
                地址：{{ matchedStation.address }}
              </p>
              <p
                v-if="matchedStation.note"
                class="mt-1.5 text-xs font-medium"
                style="color: var(--color-accent-terracotta)"
              >
                備註：{{ matchedStation.note }}
              </p>
            </div>

            <a
              :href="googleMapsUrl(matchedStation)"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold no-underline"
              style="
                background-color: var(--color-accent-charcoal);
                color: var(--color-on-charcoal);
              "
            >
              <Navigation class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
              開啟 Google 地圖導航
            </a>
          </div>
        </div>

        <!-- Mobile Stacked Polling Station Cards (< md) -->
        <div class="mt-6 space-y-3 md:hidden">
          <div
            v-for="st in QINGXIANG_POLLING_STATIONS"
            :key="`m-${st.code}`"
            class="rounded-xl border p-4 transition-colors"
            :style="{
              borderColor:
                matchedStation?.code === st.code
                  ? 'var(--color-accent-charcoal)'
                  : 'var(--color-border)',
              backgroundColor:
                matchedStation?.code === st.code
                  ? 'var(--color-bg-accent-soft)'
                  : 'var(--color-bg-canvas)',
            }"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="font-mono-tabular rounded px-2 py-0.5 text-xs font-bold"
                style="
                  background-color: var(--color-accent-charcoal);
                  color: var(--color-on-charcoal);
                "
              >
                編號 {{ st.code }}
              </span>
              <span class="font-mono-tabular text-xs font-semibold" style="color: var(--color-accent-terracotta)">
                {{ st.neighborhoodDisplay }}
              </span>
            </div>

            <p class="mt-2 flex items-center gap-1.5 text-sm font-bold" style="color: var(--color-text-primary)">
              <Building2
                class="h-4 w-4 shrink-0"
                :stroke-width="1.75"
                style="color: var(--color-text-muted)"
                aria-hidden="true"
              />
              {{ st.name }}
            </p>
            <p class="mt-1 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
              {{ st.address }}
            </p>
            <p v-if="st.note" class="mt-1 text-xs font-medium" style="color: var(--color-accent-terracotta)">
              {{ st.note }}
            </p>

            <a
              :href="googleMapsUrl(st)"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold no-underline"
              style="
                background-color: var(--color-bg-surface);
                border-color: var(--color-border-strong);
                color: var(--color-text-primary);
              "
            >
              <Navigation class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              開啟 Google 地圖導航
            </a>
          </div>
        </div>

        <!-- Complete 7-Station Directory Table (>= md) -->
        <div class="mt-6 hidden overflow-x-auto md:block">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                class="border-b text-xs font-semibold"
                style="border-color: var(--color-border-strong); color: var(--color-text-muted)"
              >
                <th class="py-2.5 pr-4">編號</th>
                <th class="py-2.5 pr-4">投開票所名稱</th>
                <th class="py-2.5 pr-4">地址</th>
                <th class="py-2.5 pr-4">所屬鄰別</th>
                <th class="py-2.5">地圖</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="st in QINGXIANG_POLLING_STATIONS"
                :key="st.code"
                class="border-b transition-colors"
                :style="{
                  borderColor: 'var(--color-border)',
                  backgroundColor:
                    matchedStation?.code === st.code
                      ? 'var(--color-bg-accent-soft)'
                      : 'transparent',
                }"
              >
                <td class="font-mono-tabular py-3 pr-4 font-bold">{{ st.code }}</td>
                <td class="py-3 pr-4 font-semibold">
                  <span class="inline-flex items-center gap-1.5">
                    <Building2
                      class="h-3.5 w-3.5 shrink-0"
                      :stroke-width="1.75"
                      style="color: var(--color-text-muted)"
                      aria-hidden="true"
                    />
                    {{ st.name }}
                  </span>
                  <p v-if="st.note" class="mt-0.5 text-xs font-normal" style="color: var(--color-text-muted)">
                    {{ st.note }}
                  </p>
                </td>
                <td class="py-3 pr-4 text-xs" style="color: var(--color-text-secondary)">
                  {{ st.address }}
                </td>
                <td class="font-mono-tabular py-3 pr-4 text-xs font-medium">
                  {{ st.neighborhoodDisplay }}
                </td>
                <td class="py-3">
                  <a
                    :href="googleMapsUrl(st)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold no-underline"
                    style="
                      background-color: var(--color-bg-canvas);
                      border-color: var(--color-border-strong);
                      color: var(--color-text-primary);
                    "
                  >
                    地圖
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bottom Grid: Checklist + Legal Reminders -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Pre-Voting Checklist -->
        <div class="surface-card rounded-2xl p-6 lg:col-span-6">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="font-serif-editorial text-lg font-bold">
              出發投票前檢查清單
            </h3>
            <span
              class="font-mono-tabular rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              style="
                background-color: var(--color-bg-muted);
                border-color: var(--color-border);
                color: var(--color-text-primary);
              "
            >
              已完成 {{ checkedItems.size }} / {{ VOTING_CHECKLIST.length }}
            </span>
          </div>

          <div class="space-y-2.5">
            <button
              v-for="item in VOTING_CHECKLIST"
              :key="item.id"
              type="button"
              class="flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors"
              :aria-pressed="checkedItems.has(item.id)"
              :style="
                checkedItems.has(item.id)
                  ? {
                      backgroundColor: 'var(--color-pro-bg)',
                      borderColor: 'var(--color-pro-border)',
                    }
                  : {
                      backgroundColor: 'var(--color-bg-canvas)',
                      borderColor: 'var(--color-border)',
                    }
              "
              @click="toggleChecklist(item.id)"
            >
              <CheckSquare
                v-if="checkedItems.has(item.id)"
                class="mt-0.5 h-5 w-5 shrink-0"
                :stroke-width="1.75"
                style="color: var(--color-pro-text)"
                aria-hidden="true"
              />
              <Square
                v-else
                class="mt-0.5 h-5 w-5 shrink-0"
                :stroke-width="1.75"
                style="color: var(--color-text-muted)"
                aria-hidden="true"
              />
              <div>
                <p
                  class="text-sm font-semibold"
                  :class="{ 'line-through opacity-75': checkedItems.has(item.id) }"
                >
                  {{ item.label }}
                </p>
                <p class="mt-0.5 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
                  {{ item.detail }}
                </p>
              </div>
            </button>
          </div>
        </div>

        <!-- Official Legal Reminders -->
        <div class="surface-card rounded-2xl p-6 lg:col-span-6">
          <div class="mb-4 flex items-center gap-2">
            <ShieldAlert
              class="h-5 w-5"
              :stroke-width="1.75"
              style="color: var(--color-accent-terracotta)"
              aria-hidden="true"
            />
            <h3 class="font-serif-editorial text-lg font-bold">
              投票所重要法令與無效票提醒
            </h3>
          </div>

          <div class="space-y-3">
            <div
              v-for="rule in VOTING_LEGAL_RULES"
              :key="rule.title"
              class="rounded-xl border p-3.5"
              style="
                background-color: var(--color-bg-canvas);
                border-color: var(--color-border);
              "
            >
              <p class="text-sm font-bold" style="color: var(--color-text-primary)">
                {{ rule.title }}
              </p>
              <p class="mt-1 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
                {{ rule.rule }}
              </p>
            </div>
          </div>

          <p class="mt-4 text-xs leading-relaxed" style="color: var(--color-text-muted)">
            資料來源：高雄市選舉委員會《高雄市第 5 屆楠梓區清翔里里長選舉選舉公報》投票應行注意事項暨投開票所設置地點一覽表。反賄選檢舉專線：0800-024-099 撥通後再按 4。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
