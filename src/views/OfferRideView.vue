<template>
  <ion-page>
    <AppPageHeader title="Offer Ride" />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-12">
          <span class="text-primary font-headline font-bold tracking-widest text-[10px] uppercase">Commute</span>
          <h2 class="text-4xl font-headline font-extrabold text-on-surface tracking-tighter mt-2 leading-none">
            <span v-if="isEditing">Edit Your Journey</span>
            <span v-else>Share your journey,</span>
            <br/>
            <span class="text-primary">{{ isEditing ? '' : 'elevate the experience.' }}</span>
          </h2>
          <p class="mt-4 text-on-surface-variant font-body text-sm max-w-xs">
            <span v-if="isEditing">Update the details of your offered commute.</span>
            <span v-else>Provide details of your route to find compatible professional partners for your commute.</span>
          </p>
        </section>

        <div class="bg-surface-container-low rounded-xl p-8 relative overflow-hidden border border-outline-variant/20">
          <form @submit.prevent="handlePublish" class="space-y-10">
            <div class="relative pl-8">
              <div class="absolute left-3 top-6 bottom-6 w-0.5 border-l-2 border-dashed border-outline-variant"></div>
              <div class="absolute left-[9px] top-1 w-2 h-2 rounded-full bg-primary"></div>
              <div class="absolute left-[9px] bottom-1 w-2 h-2 rounded-full bg-primary-container"></div>

              <div class="space-y-8">
                <div>
                  <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Start Point</label>
                  <div class="relative">
                    <input
                      v-model="commute.startPoint"
                      @input="onStartInput"
                      @focus="showStartSuggestions = true"
                      @blur="hideStartSuggestions"
                      class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim font-medium py-2 transition-colors"
                      placeholder="e.g. 12 Aso Drive, Maitama"
                      type="text"
                      autocomplete="off"
                      required
                    />
                    <div v-if="showStartSuggestions && startSuggestions.length > 0" class="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-outline-variant/20 max-h-48 overflow-y-auto">
                      <button v-for="(s, i) in startSuggestions" :key="i" @mousedown.prevent="selectStart(s)" class="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors text-sm text-on-surface border-b border-outline-variant/10 last:border-0">
                        <span class="material-symbols-outlined text-primary text-sm align-middle mr-2">location_on</span>
                        {{ s.displayName }}
                      </button>
                    </div>
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Final Destination</label>
                  <div class="relative">
                    <input
                      v-model="commute.destination"
                      @input="onDestInput"
                      @focus="showDestSuggestions = true"
                      @blur="hideDestSuggestions"
                      class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim font-medium py-2 transition-colors"
                      placeholder="e.g. NAFDAC Headquarters, Wuse"
                      type="text"
                      autocomplete="off"
                      required
                    />
                    <div v-if="showDestSuggestions && destSuggestions.length > 0" class="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-outline-variant/20 max-h-48 overflow-y-auto">
                      <button v-for="(s, i) in destSuggestions" :key="i" @mousedown.prevent="selectDest(s)" class="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors text-sm text-on-surface border-b border-outline-variant/10 last:border-0">
                        <span class="material-symbols-outlined text-primary text-sm align-middle mr-2">location_on</span>
                        {{ s.displayName }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Departure Time</label>
                <div class="relative">
                  <input
                    v-model="commute.departureTime"
                    class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface font-medium py-2 transition-colors appearance-none"
                    type="time"
                    required
                  />
                  <span class="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">schedule</span>
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Seats Available</label>
                <div class="flex items-center justify-between py-2 border-b-2 border-surface-dim">
                  <button
                    @click="commute.seatsAvailable > 1 && commute.seatsAvailable--"
                    class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface active:scale-90 transition-transform"
                    type="button"
                  >
                    <span class="material-symbols-outlined text-sm">remove</span>
                  </button>
                  <span class="text-xl font-headline font-extrabold text-primary">{{ commute.seatsAvailable }}</span>
                  <button
                    @click="commute.seatsAvailable < 6 && commute.seatsAvailable++"
                    class="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary active:scale-90 transition-transform"
                    type="button"
                  >
                    <span class="material-symbols-outlined text-sm">add</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-3">Shift</label>
                <div class="flex bg-surface-container-low p-1 rounded-lg">
                  <button
                    @click="commute.shift = 'morning'"
                    :class="commute.shift === 'morning' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                  >
                    Morning
                  </button>
                  <button
                    @click="commute.shift = 'evening'"
                    :class="commute.shift === 'evening' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                  >
                    Evening
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-3">Recurring</label>
                <div class="flex items-center gap-3 h-[42px]">
                  <button
                    @click="commute.recurring = !commute.recurring"
                    :class="commute.recurring ? 'bg-primary' : 'bg-surface-container-high'"
                    class="relative inline-flex h-6 w-12 items-center rounded-full transition-colors focus:outline-none"
                    type="button"
                  >
                    <span
                      :class="commute.recurring ? 'translate-x-6' : 'translate-x-1'"
                      class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                    />
                  </button>
                  <span class="text-sm font-medium text-on-surface-variant">{{ commute.recurring ? 'Daily recurring' : 'One-time' }}</span>
                </div>
              </div>
            </div>

            <div v-if="commute.recurring" class="space-y-3">
              <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Days of Week</label>
              <div class="flex gap-2 flex-wrap">
                <button
                  v-for="day in weekDays"
                  :key="day.value"
                  @click="toggleDay(day.value)"
                  :class="commute.daysOfWeek.includes(day.value) ? 'bg-primary text-white border-primary' : 'bg-surface-container-low text-on-surface-variant border-surface-dim'"
                  class="px-3 py-2 rounded-full text-xs font-bold border-2 transition-all active:scale-95"
                  type="button"
                >
                  {{ day.label }}
                </button>
              </div>
            </div>

            <div class="space-y-6">
              <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Matching Preferences</label>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs text-on-surface-variant">Pickup Radius</span>
                  <span class="text-xs font-bold text-primary">{{ formatRadius(commute.pickupRadiusMeters) }}</span>
                </div>
                <input
                  type="range"
                  v-model.number="commute.pickupRadiusMeters"
                  min="500"
                  max="5000"
                  step="250"
                  class="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div class="flex justify-between text-[10px] text-on-surface-variant mt-1">
                  <span>500m (strict)</span>
                  <span>5km (flexible)</span>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs text-on-surface-variant">Time Flexibility</span>
                  <span class="text-xs font-bold text-primary">±{{ commute.timeFlexibilityMinutes }} min</span>
                </div>
                <input
                  type="range"
                  v-model.number="commute.timeFlexibilityMinutes"
                  min="5"
                  max="120"
                  step="5"
                  class="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div class="flex justify-between text-[10px] text-on-surface-variant mt-1">
                  <span>±5 min</span>
                  <span>±2 hours</span>
                </div>
              </div>
            </div>

            <div class="pt-2">
              <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-4">Vehicle Details</label>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <input
                    v-model="commute.carMake"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Make (e.g. Toyota)"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <input
                    v-model="commute.carModel"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Model (e.g. Camry)"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <input
                    v-model="commute.carYear"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Year"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <input
                    v-model="commute.plateNumber"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Plate No."
                    type="text"
                    required
                  />
                </div>
              </div>
            </div>

            <div class="pt-6">
              <div v-if="errorMessage" class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg mb-4">
                {{ errorMessage }}
              </div>
              <button
                type="submit"
                :disabled="submitting"
                class="w-full h-14 rounded-lg bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                <span v-if="submitting" class="material-symbols-outlined animate-spin">progress_activity</span>
                <span v-else class="material-symbols-outlined">send</span>
                {{ submitting ? (isEditing ? 'Updating Commute' : 'Publish Commute') : (isEditing ? 'Update Commute' : 'Publish Commute') }}
              </button>
            </div>
          </form>
        </div>

        <section class="mt-16">
          <h3 class="font-headline font-bold text-on-surface-variant text-xs tracking-widest uppercase mb-6">Recent Routine</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="bg-white p-5 rounded-xl shadow-sm border border-outline-variant/10">
              <span class="material-symbols-outlined text-primary mb-3">history</span>
              <p class="text-xs font-bold text-on-surface">Home ↔ Office</p>
              <p class="text-[10px] text-on-surface-variant mt-1">Last published: Mon</p>
            </div>
            <div class="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/10">
              <span class="material-symbols-outlined text-secondary mb-3">auto_awesome</span>
              <p class="text-xs font-bold text-on-surface">Auto-Recurring</p>
              <p class="text-[10px] text-on-surface-variant mt-1">Set daily schedule</p>
            </div>
          </div>
        </section>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter, useRoute } from 'vue-router';
import { ref, computed, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import { geocodeAddress, GeocodingError } from '../lib/geocoding';
import type { GeocodeResult } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const route = useRoute();
const submitting = ref(false);
const errorMessage = ref('');

const isEditing = computed(() => route.params.commuteId !== undefined);

const weekDays = [
  { label: 'Mon', value: 'monday' },
  { label: 'Tue', value: 'tuesday' },
  { label: 'Wed', value: 'wednesday' },
  { label: 'Thu', value: 'thursday' },
  { label: 'Fri', value: 'friday' },
  { label: 'Sat', value: 'saturday' },
  { label: 'Sun', value: 'sunday' }
];

const commute = ref({
  startPoint: '',
  startLat: null as number | null,
  startLng: null as number | null,
  destination: '',
  destLat: null as number | null,
  destLng: null as number | null,
  departureTime: '',
  seatsAvailable: 3,
  carMake: '',
  carModel: '',
  carYear: '',
  plateNumber: '',
  shift: 'morning',
  recurring: false,
  daysOfWeek: [] as string[],
  pickupRadiusMeters: 2000,
  timeFlexibilityMinutes: 30,
});

const startSuggestions = ref<GeocodeResult[]>([]);
const destSuggestions = ref<GeocodeResult[]>([]);
const showStartSuggestions = ref(false);
const showDestSuggestions = ref(false);
let startDebounce: ReturnType<typeof setTimeout> | null = null;
let destDebounce: ReturnType<typeof setTimeout> | null = null;

function onStartInput() {
  commute.value.startLat = null;
  commute.value.startLng = null;
  if (startDebounce) clearTimeout(startDebounce);
  startDebounce = setTimeout(async () => {
    try {
      startSuggestions.value = await geocodeAddress(commute.value.startPoint);
      showStartSuggestions.value = startSuggestions.value.length > 0;
    } catch (err) {
      startSuggestions.value = [];
      showStartSuggestions.value = false;
      if (err instanceof GeocodingError && err.kind === 'network') {
        errorMessage.value = 'No internet connection. Check your network and try again.';
      }
    }
  }, 400);
}

function onDestInput() {
  commute.value.destLat = null;
  commute.value.destLng = null;
  if (destDebounce) clearTimeout(destDebounce);
  destDebounce = setTimeout(async () => {
    try {
      destSuggestions.value = await geocodeAddress(commute.value.destination);
      showDestSuggestions.value = destSuggestions.value.length > 0;
    } catch (err) {
      destSuggestions.value = [];
      showDestSuggestions.value = false;
      if (err instanceof GeocodingError && err.kind === 'network') {
        errorMessage.value = 'No internet connection. Check your network and try again.';
      }
    }
  }, 400);
}

function selectStart(s: GeocodeResult) {
  commute.value.startPoint = s.displayName;
  commute.value.startLat = s.lat;
  commute.value.startLng = s.lng;
  showStartSuggestions.value = false;
  startSuggestions.value = [];
}

function selectDest(s: GeocodeResult) {
  commute.value.destination = s.displayName;
  commute.value.destLat = s.lat;
  commute.value.destLng = s.lng;
  showDestSuggestions.value = false;
  destSuggestions.value = [];
}

function hideStartSuggestions() {
  setTimeout(() => { showStartSuggestions.value = false; }, 200);
}

function hideDestSuggestions() {
  setTimeout(() => { showDestSuggestions.value = false; }, 200);
}

function formatRadius(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`;
  return `${meters}m`;
}

const toggleDay = (day: string) => {
  const idx = commute.value.daysOfWeek.indexOf(day);
  if (idx === -1) {
    commute.value.daysOfWeek.push(day);
  } else {
    commute.value.daysOfWeek.splice(idx, 1);
  }
};

onMounted(async () => {
  const commuteId = route.params.commuteId as string;
  if (commuteId) {
    // Validate commuteId format (non-empty, reasonable length, no special chars)
    if (commuteId.length > 64 || /[^a-zA-Z0-9_-]/.test(commuteId)) {
      errorMessage.value = 'Invalid commute ID in URL.';
      return;
    }
    try {
      const data = await api.getCommuteById(commuteId);
      commute.value = {
        startPoint: data.startPoint || '',
        startLat: data.startPointLat ?? null,
        startLng: data.startPointLng ?? null,
        destination: data.destination || '',
        destLat: data.destinationLat ?? null,
        destLng: data.destinationLng ?? null,
        departureTime: data.departureTime || '',
        seatsAvailable: Number(data.seatsAvailable) || 3,
        carMake: data.carMake || '',
        carModel: data.carModel || '',
        carYear: String(data.carYear ?? ''),
        plateNumber: data.plateNumber || '',
        shift: data.shift || 'morning',
        recurring: Boolean(data.recurring),
        daysOfWeek: Array.isArray(data.daysOfWeek) ? data.daysOfWeek : (data.daysOfWeek ? String(data.daysOfWeek).split(',') : []),
        pickupRadiusMeters: 2000,
        timeFlexibilityMinutes: 30,
      };
      if (!commute.value.departureTime) commute.value.departureTime = '08:00';
      if (!commute.value.carMake) commute.value.carMake = '';
      if (!commute.value.carModel) commute.value.carModel = '';
      if (!commute.value.carYear) commute.value.carYear = '';
      if (!commute.value.plateNumber) commute.value.plateNumber = '';
    } catch (err: unknown) {
      errorMessage.value = err instanceof Error ? err.message : 'Failed to load commute details.';
    }
  }
});

const handlePublish = async () => {
  submitting.value = true;
  errorMessage.value = '';
  try {
    if (!commute.value.startLat || !commute.value.startLng) {
      const startResults = await geocodeAddress(commute.value.startPoint);
      if (startResults.length === 0) {
        errorMessage.value = 'Could not locate start address. Please be more specific.';
        submitting.value = false;
        return;
      }
      commute.value.startLat = startResults[0].lat;
      commute.value.startLng = startResults[0].lng;
    }
    if (!commute.value.destLat || !commute.value.destLng) {
      const destResults = await geocodeAddress(commute.value.destination);
      if (destResults.length === 0) {
        errorMessage.value = 'Could not locate destination address. Please be more specific.';
        submitting.value = false;
        return;
      }
      commute.value.destLat = destResults[0].lat;
      commute.value.destLng = destResults[0].lng;
    }

    const commuteId = route.params.commuteId as string;
    const payload = {
      startPoint: commute.value.startPoint,
      startLat: commute.value.startLat,
      startLng: commute.value.startLng,
      destination: commute.value.destination,
      destLat: commute.value.destLat,
      destLng: commute.value.destLng,
      departureTime: commute.value.departureTime,
      seatsAvailable: commute.value.seatsAvailable,
      carMake: commute.value.carMake,
      carModel: commute.value.carModel,
      carYear: commute.value.carYear,
      plateNumber: commute.value.plateNumber,
      shift: commute.value.shift,
      recurring: commute.value.recurring,
      daysOfWeek: commute.value.daysOfWeek,
      type: 'offer',
      pickupRadiusMeters: commute.value.pickupRadiusMeters,
      timeFlexibilityMinutes: commute.value.timeFlexibilityMinutes,
    };

    if (commuteId) {
      await api.updateCommute(commuteId, payload);
      router.push('/home');
    } else {
      await api.createCommute(payload);
      router.push('/home');
    }
  } catch (err: unknown) {
    if (err instanceof GeocodingError) {
      errorMessage.value = err.message;
    } else if (err instanceof ApiClientError) {
      if (err.statusCode === 403) {
        errorMessage.value = 'You do not have permission to edit this commute.';
      } else if (err.statusCode === 422) {
        errorMessage.value = 'Invalid commute data. Please check all fields and try again.';
      } else if (err.statusCode >= 500) {
        errorMessage.value = 'Service is temporarily unavailable. Please try again later.';
      } else {
        errorMessage.value = err.message || 'Failed to publish commute.';
      }
    } else if (err instanceof Error) {
      errorMessage.value = err.message || 'Failed to publish commute';
    } else {
      errorMessage.value = 'Failed to publish commute';
    }
    submitting.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
