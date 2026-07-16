<template>
  <ion-page>
    <AppPageHeader
      title="Offer Ride"
      :eyebrow="isEditing ? 'Editing' : 'Commute'"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <!-- Page heading -->
        <section class="mb-8">
          <p class="eyebrow text-primary mb-2">
            Commute
          </p>
          <h2 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight">
            <span v-if="isEditing">Edit Your Journey</span>
            <span v-else>Share your journey,<br><span class="text-primary">elevate the experience.</span></span>
          </h2>
          <p class="mt-3 text-neutral-600 text-sm max-w-xs leading-relaxed">
            <span v-if="isEditing">Update the details of your offered commute.</span>
            <span v-else>Provide details of your route to find compatible professional partners for your commute.</span>
          </p>
        </section>

        <!-- Form card -->
        <form
          class="space-y-8"
          @submit.prevent="handlePublish"
        >
          <!-- Route section -->
          <div class="card p-6">
            <p class="eyebrow text-neutral-500 mb-4">
              Route
            </p>

            <!-- Route visualization: start → destination -->
            <div class="relative pl-8 mb-6">
              <div class="absolute left-3 top-3 bottom-8 w-0.5 border-l-2 border-dashed border-neutral-300" />
              <div class="absolute left-[9px] top-2 w-2 h-2 rounded-full bg-primary" />
              <div class="absolute left-[9px] bottom-8 w-2 h-2 rounded-full bg-neutral-300" />

              <div class="space-y-5">
                <!-- Start point -->
                <div class="field">
                  <label
                    for="startPoint"
                    class="field-label"
                  >Start Point</label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-rounded text-primary text-sm pointer-events-none">trip_origin</span>
                    <input
                      id="startPoint"
                      v-model="commute.startPoint"
                      class="input-with-icon"
                      style="padding-right: 40px;"
                      placeholder="e.g. Bwari, Kubwa, Lugbe"
                      type="text"
                      autocomplete="off"
                      required
                      @input="onStartInput"
                      @focus="showStartSuggestions = true"
                      @blur="hideStartSuggestions"
                    >
                    <button
                      type="button"
                      :disabled="geoLoading"
                      class="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-neutral-100 transition-colors disabled:opacity-50"
                      title="Use my current location"
                      @click="detectStartLocation"
                    >
                      <span
                        v-if="geoLoading"
                        class="material-symbols-rounded text-primary text-lg animate-spin"
                      >progress_activity</span>
                      <span
                        v-else
                        class="material-symbols-rounded text-primary text-lg"
                      >my_location</span>
                    </button>
                    <div
                      v-if="showStartSuggestions && startSuggestions.length > 0"
                      class="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-neutral-200 max-h-48 overflow-y-auto"
                    >
                      <button
                        v-for="(s, i) in startSuggestions"
                        :key="i"
                        type="button"
                        class="w-full text-left px-4 py-3 hover:bg-neutral-50 transition-colors text-sm text-neutral-900 border-b border-neutral-100 last:border-0 flex items-center gap-2"
                        @mousedown.prevent="selectStart(s)"
                      >
                        <span class="material-symbols-rounded text-primary text-sm">location_on</span>
                        {{ s.displayName }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Destination -->
                <div class="field">
                  <label
                    for="destination"
                    class="field-label"
                  >Final Destination</label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-rounded text-neutral-400 text-sm pointer-events-none">place</span>
                    <input
                      id="destination"
                      v-model="commute.destination"
                      class="input-with-icon"
                      placeholder="e.g. Federal Secretariat, NAFDAC HQ"
                      type="text"
                      autocomplete="off"
                      required
                      @input="onDestInput"
                      @focus="showDestSuggestions = true"
                      @blur="hideDestSuggestions"
                    >
                    <div
                      v-if="showDestSuggestions && destSuggestions.length > 0"
                      class="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-neutral-200 max-h-48 overflow-y-auto"
                    >
                      <button
                        v-for="(s, i) in destSuggestions"
                        :key="i"
                        type="button"
                        class="w-full text-left px-4 py-3 hover:bg-neutral-50 transition-colors text-sm text-neutral-900 border-b border-neutral-100 last:border-0 flex items-center gap-2"
                        @mousedown.prevent="selectDest(s)"
                      >
                        <span class="material-symbols-rounded text-neutral-400 text-sm">location_on</span>
                        {{ s.displayName }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Time + Seats row -->
            <div class="grid grid-cols-2 gap-6">
              <div class="field">
                <label
                  for="departureTime"
                  class="field-label"
                >Departure Time</label>
                <div class="relative">
                  <input
                    id="departureTime"
                    v-model="commute.departureTime"
                    class="input pr-10"
                    type="time"
                    required
                  >
                  <span class="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-rounded text-neutral-400 text-sm pointer-events-none">schedule</span>
                </div>
              </div>

              <div class="field">
                <label class="field-label">Seats Available</label>
                <div class="flex items-center justify-between h-[52px] px-3 bg-neutral-100 rounded-xl border border-neutral-200">
                  <button
                    type="button"
                    class="w-8 h-8 rounded-lg bg-white border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 active:scale-90 transition-all"
                    :disabled="(commute.seatsAvailable ?? 3) <= 1"
                    aria-label="Decrease seats"
                    @click="commute.seatsAvailable && commute.seatsAvailable > 1 && commute.seatsAvailable--"
                  >
                    <span class="material-symbols-rounded text-sm text-neutral-700">remove</span>
                  </button>
                  <span class="text-2xl font-headline font-bold text-primary">{{ commute.seatsAvailable }}</span>
                  <button
                    type="button"
                    class="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center hover:bg-green-200 active:scale-90 transition-all"
                    :disabled="(commute.seatsAvailable ?? 3) >= 6"
                    aria-label="Increase seats"
                    @click="commute.seatsAvailable && commute.seatsAvailable < 6 && commute.seatsAvailable++"
                  >
                    <span class="material-symbols-rounded text-sm text-primary">add</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Schedule section -->
          <div class="card p-6">
            <p class="eyebrow text-neutral-500 mb-4">
              Schedule
            </p>
            <div class="grid grid-cols-2 gap-6">
              <!-- Shift -->
              <div class="field">
                <label class="field-label">Shift</label>
                <div class="flex bg-neutral-100 p-1 rounded-xl">
                  <button
                    type="button"
                    :class="commute.shift === 'morning' ? 'bg-white shadow-sm text-primary font-semibold' : 'text-neutral-500'"
                    class="flex-1 py-2.5 text-sm rounded-lg transition-all"
                    @click="commute.shift = 'morning'"
                  >
                    Morning
                  </button>
                  <button
                    type="button"
                    :class="commute.shift === 'evening' ? 'bg-white shadow-sm text-primary font-semibold' : 'text-neutral-500'"
                    class="flex-1 py-2.5 text-sm rounded-lg transition-all"
                    @click="commute.shift = 'evening'"
                  >
                    Evening
                  </button>
                </div>
              </div>

              <!-- Recurring -->
              <div class="field">
                <label class="field-label">Recurring</label>
                <div class="flex items-center gap-3 h-[52px]">
                  <button
                    type="button"
                    :class="commute.recurring ? 'bg-primary' : 'bg-neutral-300'"
                    class="relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:shadow-glow"
                    :aria-checked="commute.recurring"
                    role="switch"
                    @click="commute.recurring = !commute.recurring"
                  >
                    <span
                      :class="commute.recurring ? 'translate-x-5' : 'translate-x-1'"
                      class="inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform"
                    />
                  </button>
                  <span class="text-sm font-medium text-neutral-600">{{ commute.recurring ? 'Daily recurring' : 'One-time' }}</span>
                </div>
              </div>
            </div>

            <!-- Days of week (collapsible) -->
            <div
              v-if="commute.recurring"
              class="mt-5 animate-fade-in"
            >
              <label class="field-label mb-3">Days of Week</label>
              <div class="flex gap-2 flex-wrap">
                <button
                  v-for="day in weekDays"
                  :key="day.value"
                  type="button"
                  :class="(commute.daysOfWeek ?? []).includes(day.value) ? 'bg-primary text-white border-primary' : 'bg-neutral-100 text-neutral-600 border-neutral-200 hover:bg-neutral-50'"
                  class="px-3 py-2 rounded-full text-xs font-semibold border transition-all active:scale-95"
                  @click="toggleDay(day.value)"
                >
                  {{ day.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- Preferences section -->
          <div class="card p-6">
            <p class="eyebrow text-neutral-500 mb-4">
              Matching Preferences
            </p>
            <div class="space-y-6">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <label
                    for="pickupRadius"
                    class="field-label"
                  >Pickup Radius</label>
                  <span class="text-sm font-bold text-primary">{{ formatRadius(commute.pickupRadiusMeters) }}</span>
                </div>
                <input
                  id="pickupRadius"
                  v-model.number="commute.pickupRadiusMeters"
                  type="range"
                  min="500"
                  max="5000"
                  step="250"
                  class="range-slider"
                >
                <div class="flex justify-between text-xs text-neutral-400 mt-1">
                  <span>500m (strict)</span>
                  <span>5km (flexible)</span>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between mb-3">
                  <label
                    for="timeFlex"
                    class="field-label"
                  >Time Flexibility</label>
                  <span class="text-sm font-bold text-primary">±{{ commute.timeFlexibilityMinutes }} min</span>
                </div>
                <input
                  id="timeFlex"
                  v-model.number="commute.timeFlexibilityMinutes"
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  class="range-slider"
                >
                <div class="flex justify-between text-xs text-neutral-400 mt-1">
                  <span>±5 min</span>
                  <span>±2 hours</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Vehicle section -->
          <div class="card p-6">
            <p class="eyebrow text-neutral-500 mb-4">
              Vehicle Details
            </p>
            <div class="grid grid-cols-2 gap-4">
              <div class="field">
                <label
                  for="carMake"
                  class="field-label"
                >Make</label>
                <input
                  id="carMake"
                  v-model="commute.carMake"
                  class="input"
                  placeholder="Toyota"
                  type="text"
                  required
                >
              </div>
              <div class="field">
                <label
                  for="carModel"
                  class="field-label"
                >Model</label>
                <input
                  id="carModel"
                  v-model="commute.carModel"
                  class="input"
                  placeholder="Camry"
                  type="text"
                  required
                >
              </div>
              <div class="field">
                <label
                  for="carYear"
                  class="field-label"
                >Year</label>
                <input
                  id="carYear"
                  v-model="commute.carYear"
                  class="input"
                  placeholder="2022"
                  type="text"
                  required
                >
              </div>
              <div class="field">
                <label
                  for="plateNumber"
                  class="field-label"
                >Plate Number</label>
                <input
                  id="plateNumber"
                  v-model="commute.plateNumber"
                  class="input"
                  placeholder="ABC 123 XY"
                  type="text"
                  required
                >
              </div>
            </div>
          </div>

          <!-- Error + Submit -->
          <div>
            <div
              v-if="errorMessage"
              role="alert"
              class="error-banner mb-4"
            >
              <span
                class="material-symbols-rounded"
                style="font-size:18px; flex-shrink:0;"
              >error</span>
              {{ errorMessage }}
            </div>

            <div
              v-if="geoError"
              class="bg-red-50 text-red-700 text-sm font-medium px-4 py-3 rounded-lg mb-4 flex items-center gap-2"
            >
              <span class="material-symbols-rounded text-base">info</span>
              {{ geoError }}
            </div>

            <button
              type="submit"
              :disabled="submitting"
              class="btn-primary w-full"
              style="height:56px; font-size:1rem;"
            >
              <span
                v-if="submitting"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <template v-else>
                <span
                  class="material-symbols-rounded"
                  style="font-size:20px;"
                >send</span>
                {{ isEditing ? 'Update Commute' : 'Publish Commute' }}
              </template>
            </button>
          </div>
        </form>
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
import { geocodeAddress, autocompleteAddress, GeocodingError } from '../lib/geocoding';
import { useGeolocation } from '../composables/useGeolocation';
import type { GeocodeResult } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const route = useRoute();
const submitting = ref(false);
const errorMessage = ref('');

const { loading: geoLoading, error: geoError, locate, reverseGeocode } = useGeolocation();

const isEditing = computed(() => !!route.params.commuteId);

const weekDays = [
  { label: 'Mon', value: 'monday' },
  { label: 'Tue', value: 'tuesday' },
  { label: 'Wed', value: 'wednesday' },
  { label: 'Thu', value: 'thursday' },
  { label: 'Fri', value: 'friday' },
  { label: 'Sat', value: 'saturday' },
  { label: 'Sun', value: 'sunday' },
];

interface CommuteForm {
  id?: string;
  authorUid?: string;
  authorName?: string;
  authorPhoto?: string | null;
  startPoint: string;
  startLat: number | null;
  startLng: number | null;
  destination: string;
  destLat: number | null;
  destLng: number | null;
  departureTime: string;
  seatsAvailable: number;
  carMake: string;
  carModel: string;
  carYear: string;
  plateNumber: string;
  shift: 'morning' | 'evening';
  recurring: boolean;
  daysOfWeek: string[];
  pickupRadiusMeters: number;
  timeFlexibilityMinutes: number;
  status?: string;
  type?: string;
}

const commute = ref<CommuteForm>({
  startPoint: '', startLat: null, startLng: null,
  destination: '', destLat: null, destLng: null,
  departureTime: '08:00', seatsAvailable: 3,
  carMake: '', carModel: '', carYear: '', plateNumber: '',
  shift: 'morning', recurring: false, daysOfWeek: [],
  pickupRadiusMeters: 2000, timeFlexibilityMinutes: 30,
});

const startSuggestions = ref<GeocodeResult[]>([]);
const destSuggestions = ref<GeocodeResult[]>([]);
const showStartSuggestions = ref(false);
const showDestSuggestions = ref(false);
let startDebounce: ReturnType<typeof setTimeout> | null = null;
let destDebounce: ReturnType<typeof setTimeout> | null = null;

function onStartInput() {
  commute.value.startLat = null; commute.value.startLng = null;
  if (startDebounce) clearTimeout(startDebounce);
  startDebounce = setTimeout(async () => {
    try {
      startSuggestions.value = await autocompleteAddress(commute.value.startPoint);
      showStartSuggestions.value = startSuggestions.value.length > 0;
    } catch {
      startSuggestions.value = []; showStartSuggestions.value = false;
    }
  }, 400);
}

function onDestInput() {
  commute.value.destLat = null; commute.value.destLng = null;
  if (destDebounce) clearTimeout(destDebounce);
  destDebounce = setTimeout(async () => {
    try {
      destSuggestions.value = await autocompleteAddress(commute.value.destination);
      showDestSuggestions.value = destSuggestions.value.length > 0;
    } catch {
      destSuggestions.value = []; showDestSuggestions.value = false;
    }
  }, 400);
}

function selectStart(s: GeocodeResult) {
  commute.value.startPoint = s.displayName;
  commute.value.startLat = s.lat; commute.value.startLng = s.lng;
  showStartSuggestions.value = false; startSuggestions.value = [];
}

function selectDest(s: GeocodeResult) {
  commute.value.destination = s.displayName;
  commute.value.destLat = s.lat; commute.value.destLng = s.lng;
  showDestSuggestions.value = false; destSuggestions.value = [];
}

function hideStartSuggestions() { setTimeout(() => { showStartSuggestions.value = false; }, 200); }
function hideDestSuggestions() { setTimeout(() => { showDestSuggestions.value = false; }, 200); }
function formatRadius(meters: number): string { return meters >= 1000 ? `${(meters / 1000).toFixed(1)}km` : `${meters}m`; }

async function detectStartLocation() {
  const pos = await locate();
  if (pos) {
    commute.value.startLat = pos.lat;
    commute.value.startLng = pos.lng;
    const addr = await reverseGeocode(pos.lat, pos.lng);
    if (addr) commute.value.startPoint = addr;
  }
}

function toggleDay(day: string) {
  if (!commute.value.daysOfWeek) commute.value.daysOfWeek = [];
  const idx = commute.value.daysOfWeek.indexOf(day);
  if (idx === -1) commute.value.daysOfWeek.push(day);
  else commute.value.daysOfWeek.splice(idx, 1);
}

onMounted(async () => {
  try {
    // 1. Check if user has a vehicle configured (Requirement for offering rides)
    const profile = await api.getMyProfile();
    const user = profile.user;
    if (!user?.carMake || !user?.plateNumber) {
      errorMessage.value = 'Please configure your vehicle details before offering a ride.';
      setTimeout(() => router.push('/account/manage-vehicle'), 3000);
      return;
    }
    
    // Pre-fill vehicle details from profile to save user time
    commute.value.carMake = user.carMake || '';
    commute.value.carModel = user.carModel || '';
    commute.value.carYear = String(user.carYear ?? '');
    commute.value.plateNumber = user.plateNumber || '';

    const commuteId = route.params.commuteId as string;
    if (commuteId) {
      if (commuteId.length > 64 || /[^a-zA-Z0-9_-]/.test(commuteId)) {
        errorMessage.value = 'Invalid commute ID in URL.'; return;
      }
      try {
        const data = await api.getCommuteById(commuteId);
        commute.value = {
          ...commute.value,
          startPoint: data.startPoint || '',
          startLat: data.startLat ?? null,
          startLng: data.startLng ?? null,
          destination: data.destination || '',
          destLat: data.destLat ?? null,
          destLng: data.destLng ?? null,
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
      } catch (err: unknown) {
        errorMessage.value = err instanceof Error ? err.message : 'Failed to load commute details.';
      }
    }
  } catch (err: unknown) {
    errorMessage.value = 'Failed to initialize offer page. Please log in again.';
  }
});

const handlePublish = async () => {
  submitting.value = true; errorMessage.value = '';
  try {
    if (!commute.value.startLat || !commute.value.startLng) {
      const startResults = await geocodeAddress(commute.value.startPoint);
      if (!startResults.length) { errorMessage.value = 'Could not locate start address. Please be more specific.'; submitting.value = false; return; }
      commute.value.startLat = startResults[0].lat; commute.value.startLng = startResults[0].lng;
    }
    if (!commute.value.destLat || !commute.value.destLng) {
      const destResults = await geocodeAddress(commute.value.destination);
      if (!destResults.length) { errorMessage.value = 'Could not locate destination. Please be more specific.'; submitting.value = false; return; }
      commute.value.destLat = destResults[0].lat; commute.value.destLng = destResults[0].lng;
    }

    const commuteId = route.params.commuteId as string | undefined;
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
      pickupRadiusMeters: commute.value.pickupRadiusMeters,
      timeFlexibilityMinutes: commute.value.timeFlexibilityMinutes,
    };

    if (commuteId) {
      await api.updateCommute(commuteId, payload);
    } else {
      await api.createCommute(payload);
    }
    router.push('/home');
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
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
ion-content { --background: transparent; }

/* Card */
.card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

/* Field */
.field { display: flex; flex-direction: column; gap: 6px; }

.field-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--neutral-700);
  letter-spacing: 0.01em;
}

/* Inputs */
.input {
  height: 52px;
  background: var(--neutral-100);
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-sm);
  padding: 0 16px;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  color: var(--neutral-900);
  transition: border-color 0.15s, box-shadow 0.15s;
  width: 100%;
}
.input::placeholder { color: var(--neutral-400); }
.input:hover { border-color: var(--neutral-400); }
.input:focus { background: #fff; border-color: var(--green-600); box-shadow: var(--shadow-glow); outline: none; }

.input-with-icon {
  height: 52px;
  background: var(--neutral-100);
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-sm);
  padding: 0 16px 0 40px;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  color: var(--neutral-900);
  transition: border-color 0.15s, box-shadow 0.15s;
  width: 100%;
}
.input-with-icon::placeholder { color: var(--neutral-400); }
.input-with-icon:focus { background: #fff; border-color: var(--green-600); box-shadow: var(--shadow-glow); outline: none; }

/* Range slider */
.range-slider {
  width: 100%;
  height: 6px;
  background: var(--neutral-200);
  border-radius: 9999px;
  appearance: none;
  cursor: pointer;
  accent-color: var(--green-600);
}
.range-slider:focus { outline: none; box-shadow: var(--shadow-glow); border-radius: 9999px; }

/* Eyebrow */
.eyebrow {
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

/* Error banner */
.error-banner {
  background: #FEE2E2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md);
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.875rem;
  color: var(--color-error);
}

/* Primary button */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
}
.btn-primary:hover { background: var(--green-700); box-shadow: 0 4px 16px rgba(22,163,74,0.3); }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
.btn-primary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }

@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.animate-fade-in { animation: fadeIn 0.2s ease-out both; }
</style>
