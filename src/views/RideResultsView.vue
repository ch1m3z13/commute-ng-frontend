<template>
  <ion-page>
    <AppPageHeader title="Ride Results" />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary leading-tight mb-1">
            {{ matches.length }} Match{{ matches.length !== 1 ? 'es' : '' }} Found
          </h1>
          <p class="text-on-surface-variant text-sm">
            {{ query.pickup }} → {{ query.destination }}
          </p>
          <p class="text-on-surface-variant/60 text-xs mt-1">
            {{ query.shift === 'morning' ? 'Morning' : 'Evening' }} · Arrive by {{ query.time }}{{ query.date ? ' · ' + query.date : '' }}
          </p>
          <button
            class="mt-2 text-xs font-semibold text-primary flex items-center gap-1 active:scale-95 transition-all"
            @click="editSearch"
          >
            <span class="material-symbols-rounded text-sm">edit</span>
            Modify Search
          </button>
        </section>

        <div
          v-if="loading"
          class="space-y-4"
        >
          <div
            v-for="i in 3"
            :key="i"
            class="bg-surface-container-low rounded-xl p-6 animate-pulse"
          >
            <div class="flex items-center gap-4 mb-4">
              <div class="w-12 h-12 rounded-full bg-surface-dim" />
              <div class="flex-1">
                <div class="h-4 bg-surface-dim rounded w-32 mb-2" />
                <div class="h-3 bg-surface-dim rounded w-20" />
              </div>
            </div>
          </div>
        </div>

        <div
          v-else-if="error"
          class="text-center py-16"
        >
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-rounded text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">
            Something went wrong
          </h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">
            {{ error }}
          </p>
          <button
            class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
            @click="router.back()"
          >
            Go Back
          </button>
        </div>

        <div
          v-else-if="matches.length === 0"
          class="text-center py-16"
        >
          <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-6">
            <span
              class="material-symbols-rounded text-4xl text-outline"
              style="font-variation-settings: 'wght' 200;"
            >search_off</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">
            No matches found
          </h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto">
            No verified drivers have routes that include your pickup and destination. Try adjusting your search or check back later.
          </p>
          <button
            class="mt-8 px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
            @click="router.back()"
          >
            Modify Search
          </button>
        </div>

        <div
          v-else
          class="space-y-4"
        >
          <div
            v-for="match in matches"
            :key="match.commute.id"
            class="bg-surface-container-low rounded-xl p-5 border border-outline-variant/10 hover:border-primary/20 transition-all"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span
                  class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  :class="getMatchQualityClass(match.matchScore)"
                >
                  {{ getMatchQualityLabel(match.matchScore) }}
                </span>
                <span class="text-[10px] text-on-surface-variant font-medium">
                  {{ matchScoreToPercent(match.matchScore) }}% match
                </span>
              </div>
              <div class="text-[10px] text-on-surface-variant flex items-center gap-1">
                <span class="material-symbols-rounded text-sm">route</span>
                +{{ formatDistance(match.totalDetourMeters) }} detour
              </div>
            </div>

            <div class="flex items-start gap-4 mb-4">
              <router-link
                :to="{ name: 'DriverProfile', params: { uid: match.commute.authorUid } }"
                class="w-12 h-12 rounded-full overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center text-on-surface-variant font-bold text-lg cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all"
              >
                {{ match.commute.authorName?.charAt(0) || 'D' }}
              </router-link>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-0.5">
                  <router-link
                    :to="{ name: 'DriverProfile', params: { uid: match.commute.authorUid } }"
                    class="font-bold text-on-surface truncate cursor-pointer hover:underline"
                  >
                    {{ match.commute.authorName || 'Verified Driver' }}
                  </router-link>
                  <span
                    class="material-symbols-rounded text-primary text-sm"
                    style="font-variation-settings: 'FILL' 1;"
                  >verified</span>
                </div>
                <div class="flex items-center gap-1">
                  <span class="text-primary font-bold text-sm">{{ match.commute.authorRating ?? 'N/A' }} {{ match.commute.authorRating ? '★' : '' }}</span>
                  <span class="text-on-surface-variant text-xs">· Executive Verified</span>
                </div>
              </div>
            </div>

            <div class="bg-surface-container-lowest rounded-lg p-3 mb-4 flex items-center gap-3">
              <div class="flex flex-col items-center gap-1">
                <span class="material-symbols-rounded text-primary text-lg">directions_car</span>
                <div class="w-[2px] h-4 bg-outline-variant/30" />
                <span
                  class="material-symbols-rounded text-primary text-lg"
                  style="font-variation-settings: 'FILL' 1;"
                >location_on</span>
              </div>
              <div class="flex-1 text-sm space-y-1">
                <div class="flex justify-between">
                  <span class="text-on-surface font-medium">{{ match.commute.startPoint }}</span>
                  <span class="text-on-surface-variant">{{ match.commute.departureTime }}</span>
                </div>
                <div class="h-[1px] bg-dashed border-t border-outline-variant/30 mx-auto w-4" />
                <div class="flex justify-between">
                  <span class="text-on-surface font-medium">{{ match.commute.destination }}</span>
                  <span class="text-primary font-bold text-xs flex items-center gap-1">
                    <span class="material-symbols-rounded text-sm">airline_seat_recline_normal</span>
                    {{ match.seatsRemaining }} seat{{ match.seatsRemaining !== 1 ? 's' : '' }} left
                  </span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-4 mb-4 text-[11px] text-on-surface-variant">
              <div class="flex items-center gap-1">
                <span class="material-symbols-rounded text-sm text-primary">my_location</span>
                Pickup: +{{ formatDistance(match.pickupDetourMeters) }}
              </div>
              <div class="flex items-center gap-1">
                <span class="material-symbols-rounded text-sm text-error-strong">location_on</span>
                Dropoff: +{{ formatDistance(match.dropoffDetourMeters) }}
              </div>
              <div class="flex items-center gap-1">
                <span class="material-symbols-rounded text-sm">schedule</span>
                {{ match.timeDeltaMinutes === 0 ? 'On time' : `±${match.timeDeltaMinutes} min` }}
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="text-xs text-on-surface-variant">
                <span class="font-semibold">{{ match.commute.carYear }} {{ match.commute.carMake }} {{ match.commute.carModel }}</span>
                <span class="mx-1">·</span>
                <span>{{ match.commute.plateNumber }}</span>
              </div>
              <button
                class="px-5 py-2.5 primary-gradient text-white rounded-lg font-bold text-sm shadow-md shadow-primary/20 active:scale-95 transition-all flex items-center gap-2"
                @click="requestRide(match)"
              >
                <span class="material-symbols-rounded text-sm">send</span>
                Request Ride
              </button>
            </div>
          </div>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter, useRoute } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import type { CommuteMatch } from '../types/api';

const router = useRouter();
const route = useRoute();
const loading = ref(true);
const error = ref('');
const matches = ref<CommuteMatch[]>([]);

const query = ref({
  pickupLat: parseFloat(route.query.pickupLat as string),
  pickupLng: parseFloat(route.query.pickupLng as string),
  destLat: parseFloat(route.query.destLat as string),
  destLng: parseFloat(route.query.destLng as string),
  pickup: (route.query.pickup as string) || '',
  destination: (route.query.destination as string) || '',
  shift: (route.query.shift as string) || 'morning',
  time: (route.query.time as string) || '08:00 AM',
  date: (route.query.date as string) || new Date().toISOString().split('T')[0]
});

function hasValidCoords(): boolean {
  const { pickupLat, pickupLng, destLat, destLng } = query.value;
  return !isNaN(pickupLat) && !isNaN(pickupLng) && !isNaN(destLat) && !isNaN(destLng)
    && pickupLat !== 0 && pickupLng !== 0 && destLat !== 0 && destLng !== 0;
}

function hasValidParams(): boolean {
  return hasValidCoords()
    && query.value.pickup.length > 0
    && query.value.destination.length > 0
    && ['morning', 'evening'].includes(query.value.shift);
}

function matchScoreToPercent(score: number): number {
  return Math.max(0, Math.min(100, Math.round(100 - (score / 50))));
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

function getMatchQualityLabel(score: number): string {
  const pct = matchScoreToPercent(score);
  if (pct >= 90) return 'Excellent';
  if (pct >= 70) return 'Great';
  if (pct >= 50) return 'Good';
  return 'Fair';
}

function getMatchQualityClass(score: number): string {
  const pct = matchScoreToPercent(score);
  if (pct >= 90) return 'badge-excellent';
  if (pct >= 70) return 'badge-great';
  if (pct >= 50) return 'badge-good';
  return 'badge-fair';
}

onMounted(async () => {
  if (!hasValidParams()) {
    error.value = 'Invalid search parameters. Please try a new search.';
    loading.value = false;
    return;
  }

  try {
    const data = await api.searchCommutes({
      pickupLat: query.value.pickupLat,
      pickupLng: query.value.pickupLng,
      dropoffLat: query.value.destLat,
      dropoffLng: query.value.destLng,
      desiredTime: query.value.time,
      shift: query.value.shift,
      date: query.value.date,
    });
    matches.value = data.matches || [];
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      if (err.statusCode >= 500) {
        error.value = 'Search service is temporarily unavailable. Please try again shortly.';
      } else if (err.statusCode === 401) {
        error.value = 'Your session has expired. Please sign in again.';
      } else {
        error.value = 'Failed to search rides. Please try again.';
      }
    } else if (err instanceof TypeError && err.message === 'Failed to fetch') {
      error.value = 'No internet connection. Check your network and try again.';
    } else {
      error.value = 'Failed to load matches. Please try again.';
    }
  } finally {
    loading.value = false;
  }
});

function editSearch() {
  router.push({
    path: '/find-ride',
    query: {
      pickup: query.value.pickup,
      destination: query.value.destination,
      shift: query.value.shift,
      time: query.value.time,
      date: query.value.date,
    }
  });
}

const requestRide = async (match: CommuteMatch) => {
  try {
    await api.createRide({
      commuteId: match.commute.id,
      matchScore: match.matchScore,
      detourMeters: match.totalDetourMeters,
    });
    router.push('/my-bookings');
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      if (err.statusCode === 422) {
        error.value = 'This ride is no longer available. It may have been filled or cancelled.';
      } else if (err.statusCode >= 500) {
        error.value = 'Service is temporarily unavailable. Please try again.';
      } else {
        error.value = 'Failed to request ride. Please try again.';
      }
    } else {
      error.value = 'Network error. Please check your connection and try again.';
    }
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}

.badge-excellent { background: var(--green-100);  color: var(--green-700);   padding: 2px 10px; border-radius: 9999px; }
.badge-great     { background: var(--green-50);   color: var(--green-600);   padding: 2px 10px; border-radius: 9999px; }
.badge-good      { background: var(--gold-100);   color: var(--gold-600);    padding: 2px 10px; border-radius: 9999px; }
.badge-fair      { background: var(--neutral-200); color: var(--neutral-700); padding: 2px 10px; border-radius: 9999px; }
</style>
