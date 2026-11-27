<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  Calendar,
  Clock,
  MapPin,
  ArrowDownRight,
  Info,
  CheckCircle2,
  UserCheck,
} from 'lucide-vue-next';
import { BALLOT_SUMMARIES, VOTING_OVERVIEW } from '../data/polling';
import type { BallotId, RaceId } from '../types/election';

const emit = defineEmits<{
  (e: 'selectRace', raceId: RaceId): void;
  (e: 'jumpToSection', sectionId: string): void;
}>();

type VoterProfile = 'general20' | 'youth18' | 'indigenous20';

const voterProfile = ref<VoterProfile>('general20');

const profileOptions: { id: VoterProfile; label: string; countText: string }[] = [
  { id: 'general20', label: '年滿 20 歲一般選民', countText: '共領 4 張票' },
  { id: 'youth18', label: '18 至 19 歲首投族', countText: '領 1 張公投票' },
  { id: 'indigenous20', label: '年滿 20 歲原住民選民', countText: '共領 4 張票' },
];

const profileExplanation = computed(() => {
  if (voterProfile.value === 'general20') {
    return '年滿 20 歲（民國 95 年 11 月 28 日前出生）且設籍高雄市滿 4 個月、符合公投設籍 6 個月規定之一般選民，可領取 3 張地方選舉票（市長、區域議員、清翔里里長）及 1 張全國性公投票，合計 4 張。';
  }
  if (voterProfile.value === 'youth18') {
    return '年滿 18 歲、未滿 20 歲（民國 95 年 11 月 29 日至 97 年 11 月 28 日出生）且設籍滿 6 個月之公民，依《公民投票法》可領取 1 張全國性公民投票案第 22 案公投票（白色）；地方公職人員選舉須年滿 20 歲。';
  }
  return '具原住民身分且年滿 20 歲之清翔里選民，同樣領取 4 張票：高雄市長（淺黃）、原住民市議員（平地原住民淺藍／山地原住民淺綠，取代區域議員白色票）、清翔里里長（粉紅）及公投第 22 案（白色），統一於第 0482 投開票所投票。';
});

function isBallotEligible(ballotId: BallotId): boolean {
  if (voterProfile.value === 'youth18') {
    return ballotId === 'referendum';
  }
  return true;
}

function getDisplayPaperColor(ballotId: BallotId, defaultName: string): string {
  if (voterProfile.value === 'indigenous20' && ballotId === 'councilor') {
    return '淺藍（平地）／淺綠（山地）';
  }
  return defaultName;
}

function handleBallotClick(ballotId: BallotId, targetSectionId: string) {
  if (ballotId === 'mayor' || ballotId === 'councilor' || ballotId === 'chief') {
    emit('selectRace', ballotId);
  }
  emit('jumpToSection', targetSectionId);
}
</script>

<template>
  <section id="overview" class="border-b py-10 sm:py-14" style="border-color: var(--color-border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <!-- Editorial Masthead -->
      <div class="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-3xl">
          <div class="mb-3 flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide"
              style="
                background-color: var(--color-bg-muted);
                border-color: var(--color-border-strong);
                color: var(--color-text-primary);
              "
            >
              <MapPin class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              {{ VOTING_OVERVIEW.districtFull }}
            </span>
            <span
              class="font-mono-tabular inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
              style="
                background-color: var(--color-accent-terracotta-soft);
                border-color: var(--color-border-strong);
                color: var(--color-accent-terracotta);
              "
            >
              <Calendar class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              {{ VOTING_OVERVIEW.votingDateDisplay }}
            </span>
            <span
              class="font-mono-tabular inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
              style="
                background-color: var(--color-bg-surface);
                border-color: var(--color-border);
                color: var(--color-text-secondary);
              "
            >
              <Clock class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
              {{ VOTING_OVERVIEW.votingTime }}
            </span>
          </div>

          <h1 class="font-serif-editorial text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem]">
            明日投票項目與完整政見導覽
          </h1>

          <p class="mt-3 text-base leading-relaxed sm:text-lg" style="color: var(--color-text-secondary)">
            整理高雄市楠梓區清翔里於中華民國 115 年地方公職人員選舉暨全國性公民投票第 22 案的所有選票項目、22 位候選人中選會官方公報政見、公投正反方與網路社群討論觀點，以及清翔里 21 鄰對應投開票所。
          </p>
        </div>

        <!-- Quick Stat Summary Box -->
        <div
          class="surface-card grid shrink-0 grid-cols-3 divide-x rounded-xl p-4 text-center"
          style="border-color: var(--color-border)"
        >
          <div class="px-3 sm:px-4">
            <p class="font-mono-tabular text-2xl font-bold sm:text-3xl" style="color: var(--color-text-primary)">
              4
            </p>
            <p class="mt-0.5 text-xs font-medium" style="color: var(--color-text-muted)">
              一般選民選票
            </p>
          </div>
          <div class="px-3 sm:px-4" style="border-color: var(--color-border)">
            <p class="font-mono-tabular text-2xl font-bold sm:text-3xl" style="color: var(--color-text-primary)">
              22
            </p>
            <p class="mt-0.5 text-xs font-medium" style="color: var(--color-text-muted)">
              候選人總數
            </p>
          </div>
          <div class="px-3 sm:px-4" style="border-color: var(--color-border)">
            <p class="font-mono-tabular text-2xl font-bold sm:text-3xl" style="color: var(--color-text-primary)">
              1
            </p>
            <p class="mt-0.5 text-xs font-medium" style="color: var(--color-text-muted)">
              全國性公投案
            </p>
          </div>
        </div>
      </div>

      <!-- New Village Context Banner -->
      <div
        class="mb-8 flex items-start gap-3 rounded-xl border p-4"
        style="
          background-color: var(--color-bg-accent-soft);
          border-color: var(--color-border-strong);
        "
      >
        <Info
          class="mt-0.5 h-5 w-5 shrink-0"
          :stroke-width="1.75"
          style="color: var(--color-accent-terracotta)"
          aria-hidden="true"
        />
        <div class="text-sm leading-relaxed" style="color: var(--color-text-primary)">
          <span class="font-semibold">新設里提醒：</span>
          {{ VOTING_OVERVIEW.villageHistoryNote }} 本次選舉高雄市無地方性公投，全國性公投僅有第 22 案。
        </div>
      </div>

      <!-- Voter Eligibility Interactive Selector -->
      <div class="mb-6">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <UserCheck
              class="h-4 w-4"
              :stroke-width="1.75"
              style="color: var(--color-text-secondary)"
              aria-hidden="true"
            />
            <span class="text-sm font-semibold" style="color: var(--color-text-primary)">
              選擇您的投票身分，快速確認明日應領選票：
            </span>
          </div>
        </div>

        <div class="flex flex-wrap gap-2" role="group" aria-label="選民身分篩選">
          <button
            v-for="opt in profileOptions"
            :key="opt.id"
            type="button"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
            :aria-pressed="voterProfile === opt.id"
            :style="
              voterProfile === opt.id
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
            @click="voterProfile = opt.id"
          >
            <span>{{ opt.label }}</span>
            <span
              class="font-mono-tabular rounded px-1.5 py-0.5 text-xs"
              :style="
                voterProfile === opt.id
                  ? {
                      backgroundColor: 'rgba(251, 248, 241, 0.16)',
                      color: 'var(--color-on-charcoal)',
                    }
                  : {
                      backgroundColor: 'var(--color-bg-muted)',
                      color: 'var(--color-text-secondary)',
                    }
              "
            >
              {{ opt.countText }}
            </span>
          </button>
        </div>

        <p class="mt-3 text-sm leading-relaxed" style="color: var(--color-text-secondary)">
          {{ profileExplanation }}
        </p>
      </div>

      <!-- 4-Ballot Interactive Visual Deck -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="ballot in BALLOT_SUMMARIES"
          :key="ballot.id"
          type="button"
          class="surface-card surface-card-interactive group flex flex-col justify-between rounded-xl p-5 text-left"
          :class="{ 'opacity-50': !isBallotEligible(ballot.id) }"
          @click="handleBallotClick(ballot.id, ballot.targetSectionId)"
        >
          <div>
            <!-- Top Row: Ballot Order + Official Paper Swatch -->
            <div class="mb-3 flex items-center justify-between gap-2">
              <span
                class="font-mono-tabular text-xs font-semibold uppercase tracking-wider"
                style="color: var(--color-text-muted)"
              >
                {{ ballot.orderLabel }}
              </span>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                style="
                  background-color: var(--color-bg-muted);
                  border-color: var(--color-border);
                  color: var(--color-text-primary);
                "
              >
                <span
                  class="inline-block h-3 w-3 rounded-sm border"
                  :style="{
                    backgroundColor: ballot.paperSwatchHex,
                    borderColor: ballot.paperBorderHex,
                  }"
                  aria-hidden="true"
                />
                {{ getDisplayPaperColor(ballot.id, ballot.paperColorName) }}票
              </span>
            </div>

            <h2 class="font-serif-editorial text-lg font-bold leading-snug">
              {{ ballot.title }}
            </h2>
            <p class="mt-1 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
              {{ ballot.subtitle }}
            </p>

            <div
              class="mt-4 space-y-1.5 border-t pt-3 text-xs"
              style="border-color: var(--color-border)"
            >
              <p class="font-semibold" style="color: var(--color-text-primary)">
                {{ ballot.seatsInfo }}
              </p>
              <p style="color: var(--color-text-secondary)">
                {{ ballot.candidateCountLabel }}
              </p>
            </div>
          </div>

          <div
            class="mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold"
            style="border-color: var(--color-border)"
          >
            <span
              class="inline-flex items-center gap-1"
              :style="{
                color: isBallotEligible(ballot.id)
                  ? 'var(--color-accent-terracotta)'
                  : 'var(--color-text-muted)',
              }"
            >
              <CheckCircle2
                v-if="isBallotEligible(ballot.id)"
                class="h-3.5 w-3.5"
                :stroke-width="1.75"
                aria-hidden="true"
              />
              {{ isBallotEligible(ballot.id) ? '符合領票資格' : '18 至 19 歲不領此票' }}
            </span>
            <span
              class="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5"
              style="color: var(--color-text-primary)"
            >
              查看內容
              <ArrowDownRight class="h-3.5 w-3.5" :stroke-width="1.75" aria-hidden="true" />
            </span>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>
