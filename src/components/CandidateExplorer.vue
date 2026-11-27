<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Scale,
  X,
  Check,
  GraduationCap,
  Briefcase,
  FileText,
  Filter,
  RotateCcw,
} from 'lucide-vue-next';
import { CANDIDATES, POLICY_TOPICS, RACE_META } from '../data/candidates';
import type { Candidate, PolicyTopic, RaceId } from '../types/election';

const props = defineProps<{
  activeRace: RaceId;
  externalTopic: PolicyTopic | null;
}>();

const emit = defineEmits<{
  (e: 'update:activeRace', raceId: RaceId): void;
  (e: 'clearExternalTopic'): void;
}>();

const raceOrder: RaceId[] = ['mayor', 'councilor', 'chief'];

const searchQuery = ref('');
const selectedParty = ref<string>('ALL');
const selectedTopic = ref<PolicyTopic | 'ALL'>('ALL');
const expandedIds = ref<Set<string>>(new Set());
const reviewedIds = ref<Set<string>>(new Set());
const compareIds = ref<string[]>([]);
const compareModalOpen = ref(false);

const STORAGE_KEY = 'qingxiang_2026_reviewed_candidates';

// Sync external topic selection from D3 chart
watch(
  () => props.externalTopic,
  (newTopic) => {
    if (newTopic) {
      selectedTopic.value = newTopic;
    }
  }
);

// Reset race-local party filter & compare selection when switching races
watch(
  () => props.activeRace,
  () => {
    selectedParty.value = 'ALL';
    compareIds.value = [];
    compareModalOpen.value = false;
  }
);

const currentMeta = computed(() => RACE_META[props.activeRace]);

const raceCandidates = computed(() =>
  CANDIDATES.filter((c) => c.raceId === props.activeRace).sort((a, b) => a.number - b.number)
);

const availableParties = computed(() => {
  const set = new Set<string>();
  for (const c of raceCandidates.value) {
    set.add(c.party);
  }
  return Array.from(set);
});

const filteredCandidates = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return raceCandidates.value.filter((c) => {
    if (selectedParty.value !== 'ALL' && c.party !== selectedParty.value) {
      return false;
    }
    if (selectedTopic.value !== 'ALL' && !c.topics.includes(selectedTopic.value)) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      String(c.number),
      c.name,
      c.party,
      c.slogan ?? '',
      c.platformIntro ?? '',
      ...c.education,
      ...c.experience,
      ...c.platformGroups.flatMap((g) => [g.heading ?? '', ...g.items]),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
});

const comparedCandidates = computed<Candidate[]>(() =>
  compareIds.value
    .map((id) => raceCandidates.value.find((c) => c.id === id))
    .filter((c): c is Candidate => Boolean(c))
);

const allExpanded = computed(
  () =>
    filteredCandidates.value.length > 0 &&
    filteredCandidates.value.every((c) => expandedIds.value.has(c.id))
);

function isExpanded(id: string): boolean {
  return expandedIds.value.has(id);
}

function toggleExpand(id: string) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expandedIds.value = next;
}

function toggleExpandAll() {
  const next = new Set(expandedIds.value);
  if (allExpanded.value) {
    for (const c of filteredCandidates.value) next.delete(c.id);
  } else {
    for (const c of filteredCandidates.value) next.add(c.id);
  }
  expandedIds.value = next;
}

function toggleReviewed(id: string) {
  const next = new Set(reviewedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  reviewedIds.value = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

function toggleCompare(id: string) {
  const idx = compareIds.value.indexOf(id);
  if (idx >= 0) {
    compareIds.value = compareIds.value.filter((x) => x !== id);
  } else if (compareIds.value.length < 3) {
    compareIds.value = [...compareIds.value, id];
  }
}

function clearFilters() {
  searchQuery.value = '';
  selectedParty.value = 'ALL';
  selectedTopic.value = 'ALL';
  emit('clearExternalTopic');
}

function selectTopicFilter(topic: PolicyTopic | 'ALL') {
  selectedTopic.value = topic;
  if (topic === 'ALL') {
    emit('clearExternalTopic');
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && compareModalOpen.value) {
    compareModalOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        reviewedIds.value = new Set(parsed.filter((x): x is string => typeof x === 'string'));
      }
    }
  } catch {
    // Ignore invalid storage payload
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <section id="candidates" class="border-b py-12 sm:py-16" style="border-color: var(--color-border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <!-- Section Heading -->
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            class="font-mono-tabular text-xs font-semibold uppercase tracking-widest"
            style="color: var(--color-accent-terracotta)"
          >
            OFFICIAL GAZETTE PLATFORMS
          </p>
          <h2 class="font-serif-editorial mt-1 text-2xl font-bold sm:text-3xl">
            候選人名單與選舉公報完整政見
          </h2>
          <p class="mt-2 text-sm leading-relaxed" style="color: var(--color-text-secondary)">
            依中選會抽籤號次排序呈現，不設推薦、不設評分；點選「加入比較」可並排對照至多 3 位同選區候選人之完整公報政見。
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
          style="
            background-color: var(--color-bg-surface);
            border-color: var(--color-border-strong);
            color: var(--color-text-primary);
          "
          @click="toggleExpandAll"
        >
          <ChevronUp v-if="allExpanded" class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
          <ChevronDown v-else class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
          {{ allExpanded ? '全部收合學經歷與全文' : '全部展開完整政見與學經歷' }}
        </button>
      </div>

      <!-- Race Switcher Tabs (WAI-ARIA Tablist) -->
      <div
        role="tablist"
        aria-label="選舉項目分頁"
        class="mb-6 grid grid-cols-1 gap-2 rounded-xl border p-1.5 sm:grid-cols-3"
        style="background-color: var(--color-bg-muted); border-color: var(--color-border)"
      >
        <button
          v-for="rId in raceOrder"
          :key="rId"
          type="button"
          role="tab"
          :id="`tab-${rId}`"
          :aria-selected="activeRace === rId"
          :aria-controls="`panel-${rId}`"
          class="flex min-h-[48px] items-center justify-between rounded-lg px-4 py-2.5 text-left text-sm font-semibold transition-colors"
          :style="
            activeRace === rId
              ? {
                  backgroundColor: 'var(--color-accent-charcoal)',
                  color: 'var(--color-on-charcoal)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--color-text-primary)',
                }
          "
          @click="emit('update:activeRace', rId)"
        >
          <span class="flex items-center gap-2">
            <span
              class="inline-block h-3 w-3 shrink-0 rounded-sm border"
              :style="{
                backgroundColor: RACE_META[rId].ballotSwatchHex,
                borderColor: RACE_META[rId].ballotBorderHex,
              }"
              aria-hidden="true"
            />
            <span>{{ RACE_META[rId].shortTitle }}</span>
          </span>
          <span
            class="font-mono-tabular rounded px-2 py-0.5 text-xs"
            :style="
              activeRace === rId
                ? {
                    backgroundColor: 'rgba(251, 248, 241, 0.16)',
                    color: 'var(--color-on-charcoal)',
                  }
                : {
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-secondary)',
                  }
            "
          >
            {{ RACE_META[rId].totalCandidates }} 人
          </span>
        </button>
      </div>

      <!-- Active Race Meta & Official Gazette Link -->
      <div
        :id="`panel-${activeRace}`"
        role="tabpanel"
        :aria-labelledby="`tab-${activeRace}`"
      >
        <div
          class="surface-card mb-6 flex flex-col justify-between gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:p-5"
        >
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-serif-editorial text-lg font-bold">
                {{ currentMeta.title }}
              </h3>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                style="
                  background-color: var(--color-bg-muted);
                  border-color: var(--color-border);
                  color: var(--color-text-primary);
                "
              >
                <span
                  class="inline-block h-2.5 w-2.5 rounded-sm border"
                  :style="{
                    backgroundColor: currentMeta.ballotSwatchHex,
                    borderColor: currentMeta.ballotBorderHex,
                  }"
                  aria-hidden="true"
                />
                {{ currentMeta.ballotColorName }}
              </span>
              <span
                class="font-mono-tabular rounded-full border px-2.5 py-0.5 text-xs font-medium"
                style="
                  background-color: var(--color-bg-canvas);
                  border-color: var(--color-border);
                  color: var(--color-text-secondary);
                "
              >
                應選 {{ currentMeta.seats }} 席{{
                  currentMeta.womenQuota ? `（含婦女保障 ${currentMeta.womenQuota} 席）` : ''
                }}
              </span>
            </div>
            <p class="mt-1.5 text-sm" style="color: var(--color-text-secondary)">
              {{ currentMeta.summaryNote }}
            </p>
          </div>

          <a
            :href="currentMeta.gazetteUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold no-underline transition-colors sm:text-sm"
            style="
              background-color: var(--color-bg-canvas);
              border-color: var(--color-border-strong);
              color: var(--color-text-primary);
            "
          >
            <FileText class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
            開啟中選會官方公報 PDF
            <ExternalLink class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
          </a>
        </div>

        <!-- Search & Filter Bar -->
        <div
          class="surface-muted mb-6 space-y-4 rounded-xl p-4"
        >
          <div class="flex flex-col gap-3 md:flex-row md:items-center">
            <!-- Search Input -->
            <div class="relative flex-1">
              <label for="candidate-search" class="sr-only">搜尋候選人姓名或政見關鍵字</label>
              <Search
                class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                :stroke-width="1.75"
                style="color: var(--color-text-muted)"
                aria-hidden="true"
              />
              <input
                id="candidate-search"
                v-model="searchQuery"
                type="search"
                placeholder="搜尋候選人姓名或政見關鍵字（如：捷運紫線、公托、牛食坑溪、敬老卡、大樓）"
                class="min-h-[44px] w-full rounded-lg border py-2 pl-10 pr-4 text-sm"
                style="
                  background-color: var(--color-bg-surface);
                  border-color: var(--color-border-strong);
                  color: var(--color-text-primary);
                "
              />
            </div>

            <!-- Party Filter Chips -->
            <div v-if="availableParties.length > 1" class="flex flex-wrap items-center gap-1.5" role="group" aria-label="推薦政黨篩選">
              <button
                type="button"
                class="min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                :aria-pressed="selectedParty === 'ALL'"
                :style="
                  selectedParty === 'ALL'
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
                @click="selectedParty = 'ALL'"
              >
                全部政黨
              </button>
              <button
                v-for="party in availableParties"
                :key="party"
                type="button"
                class="min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                :aria-pressed="selectedParty === party"
                :style="
                  selectedParty === party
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
                @click="selectedParty = party"
              >
                {{ party }}
              </button>
            </div>
          </div>

          <!-- Policy Topic Filter Chips -->
          <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="政見議題篩選">
            <span
              class="mr-1 inline-flex items-center gap-1 text-xs font-semibold"
              style="color: var(--color-text-secondary)"
            >
              <Filter class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              議題篩選：
            </span>
            <button
              type="button"
              class="min-h-[38px] rounded-full border px-3 py-1 text-xs font-medium transition-colors"
              :aria-pressed="selectedTopic === 'ALL'"
              :style="
                selectedTopic === 'ALL'
                  ? {
                      backgroundColor: 'var(--color-accent-terracotta)',
                      borderColor: 'var(--color-accent-terracotta)',
                      color: 'var(--color-on-charcoal)',
                    }
                  : {
                      backgroundColor: 'var(--color-bg-surface)',
                      borderColor: 'var(--color-border-strong)',
                      color: 'var(--color-text-primary)',
                    }
              "
              @click="selectTopicFilter('ALL')"
            >
              全部議題
            </button>
            <button
              v-for="topic in POLICY_TOPICS"
              :key="topic"
              type="button"
              class="min-h-[38px] rounded-full border px-3 py-1 text-xs font-medium transition-colors"
              :aria-pressed="selectedTopic === topic"
              :style="
                selectedTopic === topic
                  ? {
                      backgroundColor: 'var(--color-accent-terracotta)',
                      borderColor: 'var(--color-accent-terracotta)',
                      color: 'var(--color-on-charcoal)',
                    }
                  : {
                      backgroundColor: 'var(--color-bg-surface)',
                      borderColor: 'var(--color-border-strong)',
                      color: 'var(--color-text-primary)',
                    }
              "
              @click="selectTopicFilter(topic)"
            >
              {{ topic }}
            </button>

            <button
              v-if="searchQuery || selectedParty !== 'ALL' || selectedTopic !== 'ALL'"
              type="button"
              class="ml-auto inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold underline"
              style="color: var(--color-accent-terracotta)"
              @click="clearFilters"
            >
              <RotateCcw class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              清除條件（目前顯示 {{ filteredCandidates.length }} / {{ raceCandidates.length }} 人）
            </button>
          </div>
        </div>

        <!-- Compare Action Strip -->
        <div
          v-if="compareIds.length > 0"
          class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
          style="
            background-color: var(--color-accent-charcoal);
            border-color: var(--color-accent-charcoal);
            color: var(--color-on-charcoal);
          "
        >
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <Scale class="h-4 w-4 shrink-0" :stroke-width="1.75" aria-hidden="true" />
            <span class="font-semibold">已選取比較（{{ compareIds.length }} / 3）：</span>
            <span
              v-for="c in comparedCandidates"
              :key="c.id"
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
              style="background-color: rgba(251, 248, 241, 0.16)"
            >
              {{ c.number }} 號 {{ c.name }}
              <button
                type="button"
                class="ml-0.5 rounded-full p-0.5 hover:bg-white/20"
                :aria-label="`移除比較：${c.name}`"
                @click="toggleCompare(c.id)"
              >
                <X class="h-3 w-3" :stroke-width="2" aria-hidden="true" />
              </button>
            </span>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-medium underline"
              style="color: var(--color-on-charcoal)"
              @click="compareIds = []"
            >
              清空
            </button>
            <button
              type="button"
              :disabled="compareIds.length < 2"
              class="min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-50"
              style="
                background-color: var(--color-bg-surface);
                color: var(--color-text-primary);
              "
              @click="compareModalOpen = true"
            >
              {{ compareIds.length < 2 ? '請至少選擇 2 位' : '開啟並排政見對照' }}
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div
          v-if="filteredCandidates.length === 0"
          class="surface-card rounded-xl p-10 text-center"
        >
          <p class="font-serif-editorial text-lg font-bold">查無符合條件的候選人</p>
          <p class="mt-1 text-sm" style="color: var(--color-text-secondary)">
            請嘗試調整關鍵字、政黨或議題篩選條件。
          </p>
          <button
            type="button"
            class="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
            style="
              background-color: var(--color-accent-charcoal);
              color: var(--color-on-charcoal);
            "
            @click="clearFilters"
          >
            <RotateCcw class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
            重設全部篩選
          </button>
        </div>

        <!-- Candidate Cards Grid -->
        <div v-else class="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <article
            v-for="cand in filteredCandidates"
            :key="cand.id"
            class="surface-card flex flex-col justify-between rounded-2xl p-5 sm:p-6"
          >
            <div>
              <!-- Card Top Header: Ballot Number Stamp + Name + Controls -->
              <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div class="flex min-w-0 items-start gap-3.5">
                  <div
                    class="font-mono-tabular flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border-2 font-bold leading-none"
                    style="
                      background-color: var(--color-bg-canvas);
                      border-color: var(--color-accent-charcoal);
                      color: var(--color-text-primary);
                    "
                    :aria-label="`抽籤號次 ${cand.number} 號`"
                  >
                    <span class="text-[10px] font-medium" style="color: var(--color-text-muted)">
                      號次
                    </span>
                    <span class="text-lg">{{ cand.number }}</span>
                  </div>

                  <div>
                    <div class="flex flex-wrap items-center gap-2">
                      <h4 class="font-serif-editorial text-xl font-bold">
                        {{ cand.name }}
                      </h4>
                      <span
                        class="rounded-md border px-2 py-0.5 text-xs font-semibold"
                        style="
                          background-color: var(--color-bg-muted);
                          border-color: var(--color-border-strong);
                          color: var(--color-text-primary);
                        "
                      >
                        {{ cand.party }}
                      </span>
                    </div>
                    <p
                      class="mt-1 text-xs"
                      style="color: var(--color-text-muted)"
                    >
                      {{ cand.gender }}｜{{ cand.birthRoc }}生｜出生地：{{ cand.birthplace }}
                    </p>
                  </div>
                </div>

                <!-- Action Buttons: Compare & Reviewed -->
                <div class="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    class="inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-40"
                    :aria-pressed="compareIds.includes(cand.id)"
                    :disabled="!compareIds.includes(cand.id) && compareIds.length >= 3"
                    :style="
                      compareIds.includes(cand.id)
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
                    @click="toggleCompare(cand.id)"
                  >
                    <Scale class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
                    {{ compareIds.includes(cand.id) ? '已選比較' : '比較' }}
                  </button>

                  <button
                    type="button"
                    class="inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
                    :aria-pressed="reviewedIds.has(cand.id)"
                    :aria-label="reviewedIds.has(cand.id) ? `取消已閱標記：${cand.name}` : `標記已閱讀：${cand.name}`"
                    :style="
                      reviewedIds.has(cand.id)
                        ? {
                            backgroundColor: 'var(--color-pro-bg)',
                            borderColor: 'var(--color-pro-border)',
                            color: 'var(--color-pro-text)',
                          }
                        : {
                            backgroundColor: 'var(--color-bg-canvas)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }
                    "
                    @click="toggleReviewed(cand.id)"
                  >
                    <Check class="h-3.5 w-3.5" :stroke-width="2" aria-hidden="true" />
                    {{ reviewedIds.has(cand.id) ? '已閱' : '標記已閱' }}
                  </button>
                </div>
              </div>

              <!-- Policy Topic Tags -->
              <div class="mt-3 flex flex-wrap gap-1.5">
                <button
                  v-for="topic in cand.topics"
                  :key="topic"
                  type="button"
                  class="rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                  :style="
                    selectedTopic === topic
                      ? {
                          backgroundColor: 'var(--color-accent-terracotta-soft)',
                          borderColor: 'var(--color-accent-terracotta)',
                          color: 'var(--color-accent-terracotta)',
                        }
                      : {
                          backgroundColor: 'var(--color-bg-canvas)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-secondary)',
                        }
                  "
                  @click="selectTopicFilter(selectedTopic === topic ? 'ALL' : topic)"
                >
                  {{ topic }}
                </button>
              </div>

              <!-- Slogan / Intro -->
              <blockquote
                v-if="cand.slogan"
                class="mt-4 rounded-lg border-l-3 px-3.5 py-2 text-sm font-semibold"
                style="
                  background-color: var(--color-bg-canvas);
                  border-left-color: var(--color-accent-terracotta);
                  color: var(--color-text-primary);
                "
              >
                {{ cand.slogan }}
              </blockquote>
              <p
                v-if="cand.platformIntro"
                class="mt-2.5 text-sm leading-relaxed"
                style="color: var(--color-text-secondary)"
              >
                {{ cand.platformIntro }}
              </p>

              <!-- Platform Groups (Preview vs Full Expanded) -->
              <div class="mt-4 space-y-3">
                <div
                  v-for="(group, gIdx) in isExpanded(cand.id)
                    ? cand.platformGroups
                    : cand.platformGroups.slice(0, 2)"
                  :key="gIdx"
                  class="rounded-xl border p-3.5"
                  style="
                    background-color: var(--color-bg-canvas);
                    border-color: var(--color-border);
                  "
                >
                  <p
                    v-if="group.heading"
                    class="mb-2 text-xs font-bold tracking-wide"
                    style="color: var(--color-accent-terracotta)"
                  >
                    {{ group.heading }}
                  </p>
                  <ul class="space-y-1.5 text-sm leading-relaxed" style="color: var(--color-text-primary)">
                    <li
                      v-for="(item, iIdx) in isExpanded(cand.id)
                        ? group.items
                        : group.items.slice(0, 4)"
                      :key="iIdx"
                      class="flex items-start gap-2"
                    >
                      <span
                        class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                        style="background-color: var(--color-text-muted)"
                        aria-hidden="true"
                      />
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                  <p
                    v-if="!isExpanded(cand.id) && group.items.length > 4"
                    class="mt-2 text-xs font-medium"
                    style="color: var(--color-text-muted)"
                  >
                    …尙有 {{ group.items.length - 4 }} 項政見，請展開檢視完整公報內容
                  </p>
                </div>

                <p
                  v-if="!isExpanded(cand.id) && cand.platformGroups.length > 2"
                  class="text-xs font-medium"
                  style="color: var(--color-accent-terracotta)"
                >
                  另有 {{ cand.platformGroups.length - 2 }} 個政見大類未展開
                </p>

                <!-- Education & Experience (Shown when expanded) -->
                <div
                  v-if="isExpanded(cand.id)"
                  class="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2"
                  style="border-color: var(--color-border)"
                >
                  <div
                    class="rounded-xl border p-3.5"
                    style="
                      background-color: var(--color-bg-surface);
                      border-color: var(--color-border);
                    "
                  >
                    <p
                      class="mb-1.5 flex items-center gap-1.5 text-xs font-bold"
                      style="color: var(--color-text-primary)"
                    >
                      <GraduationCap class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
                      公報刊載學歷
                    </p>
                    <ul class="space-y-1 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
                      <li v-for="(edu, idx) in cand.education" :key="idx">・{{ edu }}</li>
                    </ul>
                  </div>

                  <div
                    class="rounded-xl border p-3.5"
                    style="
                      background-color: var(--color-bg-surface);
                      border-color: var(--color-border);
                    "
                  >
                    <p
                      class="mb-1.5 flex items-center gap-1.5 text-xs font-bold"
                      style="color: var(--color-text-primary)"
                    >
                      <Briefcase class="h-4 w-4" :stroke-width="1.75" aria-hidden="true" />
                      公報刊載經歷
                    </p>
                    <ul class="space-y-1 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
                      <li v-for="(exp, idx) in cand.experience" :key="idx">・{{ exp }}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Footer -->
            <div
              class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
              style="border-color: var(--color-border)"
            >
              <span class="text-[11px]" style="color: var(--color-text-muted)">
                {{ cand.gazetteNote }}
              </span>

              <button
                type="button"
                class="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                style="
                  background-color: var(--color-bg-muted);
                  color: var(--color-text-primary);
                "
                :aria-expanded="isExpanded(cand.id)"
                @click="toggleExpand(cand.id)"
              >
                {{ isExpanded(cand.id) ? '收合學經歷與部分政見' : '展開完整政見與學經歷' }}
                <ChevronUp
                  v-if="isExpanded(cand.id)"
                  class="h-3.5 w-3.5"
                  :stroke-width="2"
                  aria-hidden="true"
                />
                <ChevronDown
                  v-else
                  class="h-3.5 w-3.5"
                  :stroke-width="2"
                  aria-hidden="true"
                />
              </button>
            </div>
          </article>
        </div>

        <p class="mt-4 text-xs" style="color: var(--color-text-muted)">
          註：「標記已閱」進度僅儲存於您本機瀏覽器（<code>localStorage</code>），不會傳送至任何外部伺服器。
        </p>
      </div>
    </div>

    <!-- Side-by-Side Comparison Modal -->
    <div
      v-if="compareModalOpen && comparedCandidates.length >= 2"
      class="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
      style="background-color: rgba(45, 43, 40, 0.62); backdrop-filter: blur(3px)"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      @click.self="compareModalOpen = false"
    >
      <div
        class="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border"
        style="
          background-color: var(--color-bg-canvas);
          border-color: var(--color-border-strong);
          box-shadow: var(--shadow-lg);
        "
      >
        <div
          class="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 sm:py-4"
          style="
            background-color: var(--color-bg-surface);
            border-color: var(--color-border);
          "
        >
          <div>
            <h3 id="compare-modal-title" class="font-serif-editorial text-xl font-bold">
              {{ currentMeta.shortTitle }}候選人公報政見並排對照
            </h3>
            <p class="text-xs" style="color: var(--color-text-muted)">
              中立並排對照中選會選舉公報原始政見與學經歷（按 Esc 鍵可關閉）
            </p>
          </div>
          <button
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-lg border"
            style="
              background-color: var(--color-bg-canvas);
              border-color: var(--color-border-strong);
              color: var(--color-text-primary);
            "
            aria-label="關閉比較視窗"
            @click="compareModalOpen = false"
          >
            <X class="h-5 w-5" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </div>

        <div class="overflow-auto p-6">
          <div
            class="grid grid-cols-1 gap-4"
            :class="comparedCandidates.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'"
          >
            <div
              v-for="c in comparedCandidates"
              :key="c.id"
              class="surface-card rounded-xl p-5"
            >
              <div class="border-b pb-3" style="border-color: var(--color-border)">
                <div class="flex items-center gap-2">
                  <span
                    class="font-mono-tabular inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold"
                    style="
                      background-color: var(--color-accent-charcoal);
                      color: var(--color-on-charcoal);
                    "
                  >
                    {{ c.number }}
                  </span>
                  <div>
                    <h4 class="font-serif-editorial text-lg font-bold">{{ c.name }}</h4>
                    <p class="text-xs" style="color: var(--color-text-muted)">
                      {{ c.party }}｜{{ c.gender }}｜{{ c.birthRoc }}生
                    </p>
                  </div>
                </div>
                <div class="mt-2.5 flex flex-wrap gap-1">
                  <span
                    v-for="t in c.topics"
                    :key="t"
                    class="rounded-full border px-2 py-0.5 text-[11px]"
                    style="
                      background-color: var(--color-bg-canvas);
                      border-color: var(--color-border);
                      color: var(--color-text-secondary);
                    "
                  >
                    {{ t }}
                  </span>
                </div>
              </div>

              <div class="mt-3 space-y-3 text-xs leading-relaxed">
                <div>
                  <p class="font-bold" style="color: var(--color-accent-terracotta)">學經歷摘要</p>
                  <p class="mt-1" style="color: var(--color-text-secondary)">
                    {{ [...c.education, ...c.experience].join('；') }}
                  </p>
                </div>

                <div v-for="(g, gi) in c.platformGroups" :key="gi">
                  <p v-if="g.heading" class="font-bold" style="color: var(--color-text-primary)">
                    {{ g.heading }}
                  </p>
                  <ul class="mt-1 space-y-1.5" style="color: var(--color-text-primary)">
                    <li v-for="(it, ii) in g.items" :key="ii">・{{ it }}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
