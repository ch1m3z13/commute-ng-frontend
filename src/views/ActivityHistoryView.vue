<template>
  <ion-page>
    <AppPageHeader title="Activity History" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Activity History
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            View your past commutes, bookings, and ride requests.
          </p>
        </div>

        <!-- Loading -->
        <div
          v-if="loading"
          class="flex items-center justify-center py-16"
        >
          <span class="material-symbols-rounded animate-spin-slow text-primary" style="font-size:32px;">progress_activity</span>
        </div>

        <!-- Error -->
        <div
          v-else-if="errorMessage"
          class="bg-error-soft-strong border border-error-strong text-error-strong text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2"
          role="alert"
        >
          <span class="material-symbols-rounded text-sm" style="font-size:18px;">error</span>
          {{ errorMessage }}
        </div>

        <!-- Empty state -->
        <section
          v-else-if="!items.length"
          class="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 shadow-sm"
        >
          <div class="text-center py-10">
            <div class="w-20 h-20 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-6">
              <span class="material-symbols-rounded text-4xl text-outline" style="font-variation-settings: 'wght' 200;">history</span>
            </div>
            <h3 class="text-xl font-headline font-bold text-on-surface mb-2">No activity yet</h3>
            <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
              Your commute history will appear here once you start booking or offering rides.
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
              <button class="w-full bg-primary text-white font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform" @click="router.push('/find-ride')">
                Find a Ride
              </button>
              <button class="w-full bg-surface-container-highest text-on-surface font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform" @click="router.push('/offer-ride')">
                Offer Ride
              </button>
              <button class="w-full bg-surface-container-high text-on-surface font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform" @click="router.push('/my-bookings')">
                My Bookings
              </button>
            </div>
          </div>
        </section>

        <!-- Activity list -->
        <section
          v-else
          class="space-y-3"
        >
          <article
            v-for="item in items"
            :key="`${item.kind}-${item.id}`"
            class="bg-surface-container-low rounded-2xl border border-outline-variant/10 shadow-sm p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <span class="inline-flex items-center gap-1.5">
                  <span
                    class="material-symbols-rounded text-primary"
                    style="font-size:18px;"
                  >{{ item.kind === 'commute' ? 'directions_car' : 'near_me' }}</span>
                  <span class="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    {{ roleLabel(item) }}
                  </span>
                </span>
                <h3 class="text-base font-headline font-bold text-on-surface mt-2 leading-snug">
                  {{ item.startPoint }}
                  <span class="material-symbols-rounded align-middle text-on-surface-variant" style="font-size:16px;">arrow_forward</span>
                  {{ item.destination }}
                </h3>
                <p class="text-sm text-on-surface-variant mt-1">
                  {{ formatDateTime(item.departureTime) }}
                </p>
                <p
                  v-if="item.counterpartyName"
                  class="text-sm text-on-surface-variant mt-1 flex items-center gap-2"
                >
                  <img
                    v-if="item.counterpartyPhoto"
                    :src="item.counterpartyPhoto"
                    :alt="item.counterpartyName"
                    class="w-6 h-6 rounded-full object-cover bg-surface-container-highest"
                  >
                  <span>with {{ item.counterpartyName }}</span>
                </p>
              </div>
              <span
                class="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full"
                :class="statusBadgeClass(item.status)"
              >
                {{ item.status.replace('_', ' ') }}
              </span>
            </div>
            <div
              v-if="item.carMake || item.matchScore != null"
              class="mt-3 pt-3 border-t border-outline-variant/10 flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant"
            >
              <span v-if="item.carMake" class="flex items-center gap-1">
                <span class="material-symbols-rounded" style="font-size:15px;">garage</span>
                {{ [item.carYear, item.carMake, item.carModel].filter(Boolean).join(' ') }}
              </span>
              <span v-if="item.matchScore != null" class="flex items-center gap-1">
                <span class="material-symbols-rounded" style="font-size:15px;">match_score</span>
                {{ item.matchScore }}% match
              </span>
            </div>
          </article>
        </section>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../lib/api';
import type { ActivityItem } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const items = ref<ActivityItem[]>([]);
const loading = ref(true);
const errorMessage = ref('');

function roleLabel(item: ActivityItem): string {
  if (item.kind === 'commute') return 'Offered commute';
  return item.role === 'driver' ? 'Driving' : 'Ride';
}

function formatDateTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`;
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'accepted':
    case 'active':
    case 'completed':
      return 'bg-success-soft-strong text-success-strong';
    case 'pending':
    case 'auto_suggested':
      return 'bg-warning-soft-strong text-warning-strong';
    case 'rejected':
    case 'cancelled':
      return 'bg-error-soft-strong text-error-strong';
    default:
      return 'bg-surface-container-high text-on-surface-variant';
  }
}

onMounted(async () => {
  try {
    const res = await api.getActivityHistory();
    items.value = res.activity || [];
  } catch (err) {
    errorMessage.value = 'Could not load your activity. Please try again.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
