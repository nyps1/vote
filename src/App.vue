<script setup lang="ts">
import { ref } from 'vue';
import SiteHeader from './components/SiteHeader.vue';
import BallotOverviewHero from './components/BallotOverviewHero.vue';
import CandidateExplorer from './components/CandidateExplorer.vue';
import PolicyAnalyticsCharts from './components/PolicyAnalyticsCharts.vue';
import ReferendumSection from './components/ReferendumSection.vue';
import PollingStationSection from './components/PollingStationSection.vue';
import type { PolicyTopic, RaceId } from './types/election';

const activeRace = ref<RaceId>('mayor');
const externalTopic = ref<PolicyTopic | null>(null);

function scrollToSection(sectionId: string) {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function handleSelectRace(raceId: RaceId) {
  activeRace.value = raceId;
}

function handleFilterByTopic(payload: { raceId: RaceId | 'all'; topic: PolicyTopic }) {
  if (payload.raceId !== 'all') {
    activeRace.value = payload.raceId;
  }
  externalTopic.value = payload.topic;
  scrollToSection('candidates');
}
</script>

<template>
  <div class="min-h-screen" style="background-color: var(--color-bg-canvas); color: var(--color-text-primary)">
    <SiteHeader />

    <main id="main-content">
      <BallotOverviewHero
        @select-race="handleSelectRace"
        @jump-to-section="scrollToSection"
      />

      <CandidateExplorer
        :active-race="activeRace"
        :external-topic="externalTopic"
        @update:active-race="activeRace = $event"
        @clear-external-topic="externalTopic = null"
      />

      <PolicyAnalyticsCharts @filter-by-topic="handleFilterByTopic" />

      <ReferendumSection />

      <PollingStationSection />
    </main>

    <footer
      class="border-t py-10"
      style="background-color: var(--color-bg-muted); border-color: var(--color-border)"
    >
      <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div class="max-w-2xl space-y-1.5 text-xs leading-relaxed" style="color: var(--color-text-secondary)">
            <p class="font-serif-editorial text-sm font-bold" style="color: var(--color-text-primary)">
              高雄市楠梓區清翔里｜115 年地方公職人員選舉暨全國性公投第 22 案視覺化導覽
            </p>
            <p>
              中立聲明：本網站僅彙整中央選舉委員會及高雄市選舉委員會 115 年官方選舉公報原文、公投第 22 案公開理由書、電視意見發表會與公開媒體社群討論，對所有候選人與公投立場均保持中立，不提供任何排名、評分或投票推薦。
            </p>
            <p style="color: var(--color-text-muted)">
              視覺設計系統依據 ui-ux-pro-max-skill 規範建立，採用溫潤宣紙米色底色（#F5F0E6）搭配深炭灰文字（#2D2B28），符合 WCAG 2.2 AA/AAA 對比與鍵盤無障礙標準。
            </p>
          </div>

          <div class="font-mono-tabular shrink-0 text-xs" style="color: var(--color-text-muted)">
            <p>資料核對日期：2026-11-27</p>
            <p class="mt-1">適用投票日期：2026-11-28</p>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
