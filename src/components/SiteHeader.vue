<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { Vote, Menu, X } from 'lucide-vue-next';

interface NavItem {
  id: string;
  label: string;
}

const navItems: NavItem[] = [
  { id: 'overview', label: '明日選票' },
  { id: 'candidates', label: '候選人政見' },
  { id: 'analytics', label: '政見視覺化' },
  { id: 'referendum', label: '公投第 22 案' },
  { id: 'polling', label: '投開票所與須知' },
];

const mobileMenuOpen = ref(false);
const activeSection = ref('overview');

function closeMenu() {
  mobileMenuOpen.value = false;
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && mobileMenuOpen.value) {
    mobileMenuOpen.value = false;
  }
}

let observer: IntersectionObserver | null = null;

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          activeSection.value = entry.target.id;
        }
      }
    },
    { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
  );

  for (const item of navItems) {
    const el = document.getElementById(item.id);
    if (el) observer.observe(el);
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});
</script>

<template>
  <a href="#main-content" class="skip-link">跳至主要內容</a>

  <header
    class="sticky top-0 z-40 border-b backdrop-blur-md"
    style="
      background-color: rgba(245, 240, 230, 0.94);
      border-color: var(--color-border);
    "
  >
    <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
      <a
        href="#overview"
        class="flex items-center gap-3 text-left no-underline"
        style="color: var(--color-text-primary)"
      >
        <span
          class="flex h-10 w-10 items-center justify-center rounded-lg border"
          style="
            background-color: var(--color-accent-charcoal);
            border-color: var(--color-accent-charcoal);
            color: var(--color-on-charcoal);
          "
        >
          <Vote class="h-5 w-5" :stroke-width="1.75" aria-hidden="true" />
        </span>
        <div>
          <p class="font-serif-editorial text-base font-bold leading-tight sm:text-lg">
            清翔里 115 投票導覽
          </p>
          <p
            class="font-mono-tabular text-xs leading-tight"
            style="color: var(--color-text-muted)"
          >
            高雄市楠梓區｜2026.11.28
          </p>
        </div>
      </a>

      <!-- Desktop Navigation -->
      <nav aria-label="主導覽列" class="hidden items-center gap-1 lg:flex">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold no-underline"
          :style="
            activeSection === item.id
              ? {
                  backgroundColor: 'var(--color-accent-charcoal)',
                  color: 'var(--color-on-charcoal)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--color-text-secondary)',
                }
          "
        >
          {{ item.label }}
        </a>
      </nav>

      <!-- Mobile / Tablet Menu Button -->
      <button
        type="button"
        class="inline-flex h-11 w-11 items-center justify-center rounded-lg border lg:hidden"
        style="
          background-color: var(--color-bg-surface);
          border-color: var(--color-border-strong);
          color: var(--color-text-primary);
        "
        :aria-expanded="mobileMenuOpen"
        aria-controls="mobile-nav-panel"
        aria-label="開啟或關閉導覽選單"
        @click="mobileMenuOpen = !mobileMenuOpen"
      >
        <X v-if="mobileMenuOpen" class="h-5 w-5" :stroke-width="1.75" aria-hidden="true" />
        <Menu v-else class="h-5 w-5" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </div>

    <!-- Mobile Navigation Panel -->
    <nav
      v-if="mobileMenuOpen"
      id="mobile-nav-panel"
      aria-label="行動版導覽選單"
      class="border-t px-4 py-3 lg:hidden"
      style="
        background-color: var(--color-bg-surface);
        border-color: var(--color-border);
      "
    >
      <div class="flex flex-col gap-1">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-base font-medium no-underline"
          :style="
            activeSection === item.id
              ? {
                  backgroundColor: 'var(--color-accent-charcoal)',
                  color: 'var(--color-on-charcoal)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--color-text-primary)',
                }
          "
          @click="closeMenu"
        >
          {{ item.label }}
        </a>
      </div>
    </nav>
  </header>
</template>
