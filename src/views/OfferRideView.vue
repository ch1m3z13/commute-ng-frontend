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
                      class="absolute z-50 top-full left-0 right-0 mt-1 bg-surface-solid rounded-xl shadow-lg border border-neutral-200 max-h-48 overflow-y-auto"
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

                <div
                  v-if="unresolved.start"
                  class="mt-2 rounded-xl p-3"
                  style="background:#FEF3C7;border:1px solid #FCD34D;"
                >
                  <p style="color:#92400E" class="text-xs font-semibold flex items-center gap-1">
                    <span class="material-symbols-rounded text-sm">pin_drop</span>
                    We couldn't auto-locate this spot. Pick the nearest area by name below.
                  </p>
                  <div class="flex gap-2 mt-2">
                    <input v-model="areaQuery.start" @input="onAreaQueryChange('start')" class="input flex-1 min-w-0 text-sm" style="height:36px" placeholder="Search an area, e.g. Dutse" type="text">
                    <button type="button" class="btn-ghost px-3 flex items-center gap-1" style="height:36px" :disabled="geoLoading" @click="useCurrentLocationFor('start')">
                      <span class="material-symbols-rounded text-sm" :class="geoLoading ? 'animate-spin' : ''">my_location</span>
                      Current
                    </button>
                    <button type="button" class="btn-ghost px-3 flex items-center gap-1" style="height:36px" @click="showMap.start = !showMap.start">
                      <span class="material-symbols-rounded text-sm">map</span>
                      Map
                    </button>
                  </div>
                  <MapLocationPicker
                    v-if="showMap.start"
                    class="mt-2"
                    @select="onMapSelect('start', $event)"
                    @close="showMap.start = false"
                  />
                  <div v-if="areaSuggestions.start.length" class="mt-2 max-h-40 overflow-y-auto rounded-lg" style="background:#FFFBEB;border:1px solid #FDE68A;">
                    <button v-for="(s, i) in areaSuggestions.start" :key="i" type="button" class="w-full text-left px-3 py-2 text-sm text-neutral-900 border-b border-amber-100 last:border-0 hover:bg-amber-50" @click="pickArea('start', s)">
                      <span class="material-symbols-rounded text-primary text-sm align-middle">location_on</span>
                      {{ s.displayName }} <span style="color:#92400E" class="text-xs">(area&nbsp;–&nbsp;approx.)</span>
                    </button>
                  </div>
                  <button type="button" class="text-xs font-semibold underline mt-2" style="color:#92400E;margin-top:8px" @click="advancedCoords.start = !advancedCoords.start">
                    Enter exact coordinates (advanced)
                  </button>
                  <div v-if="advancedCoords.start" class="flex gap-2 mt-2">
                    <input v-model="manualCoords.startLat" class="input flex-1 min-w-0 text-sm" style="height:36px" placeholder="Latitude (e.g. 9.1333)" type="text">
                    <input v-model="manualCoords.startLng" class="input flex-1 min-w-0 text-sm" style="height:36px" placeholder="Longitude (e.g. 7.5)" type="text">
                    <button type="button" class="btn-primary" style="height:36px;padding:0 14px" @click="useManualLocation('start')">Use</button>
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
                      class="absolute z-50 top-full left-0 right-0 mt-1 bg-surface-solid rounded-xl shadow-lg border border-neutral-200 max-h-48 overflow-y-auto"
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

                <div
                  v-if="unresolved.dest"
                  class="mt-2 rounded-xl p-3"
                  style="background:#FEF3C7;border:1px solid #FCD34D;"
                >
                  <p style="color:#92400E" class="text-xs font-semibold flex items-center gap-1">
                    <span class="material-symbols-rounded text-sm">pin_drop</span>
                    We couldn't auto-locate this spot. Pick the nearest area by name below.
                  </p>
                  <div class="flex gap-2 mt-2">
                    <input v-model="areaQuery.dest" @input="onAreaQueryChange('dest')" class="input flex-1 min-w-0 text-sm" style="height:36px" placeholder="Search an area, e.g. Wuse" type="text">
                    <button type="button" class="btn-ghost px-3 flex items-center gap-1" style="height:36px" :disabled="geoLoading" @click="useCurrentLocationFor('dest')">
                      <span class="material-symbols-rounded text-sm" :class="geoLoading ? 'animate-spin' : ''">my_location</span>
                      Current
                    </button>
                    <button type="button" class="btn-ghost px-3 flex items-center gap-1" style="height:36px" @click="showMap.dest = !showMap.dest">
                      <span class="material-symbols-rounded text-sm">map</span>
                      Map
                    </button>
                  </div>
                  <MapLocationPicker
                    v-if="showMap.dest"
                    class="mt-2"
                    @select="onMapSelect('dest', $event)"
                    @close="showMap.dest = false"
                  />
                  <div v-if="areaSuggestions.dest.length" class="mt-2 max-h-40 overflow-y-auto rounded-lg" style="background:#FFFBEB;border:1px solid #FDE68A;">
                    <button v-for="(s, i) in areaSuggestions.dest" :key="i" type="button" class="w-full text-left px-3 py-2 text-sm text-neutral-900 border-b border-amber-100 last:border-0 hover:bg-amber-50" @click="pickArea('dest', s)">
                      <span class="material-symbols-rounded text-primary text-sm align-middle">location_on</span>
                      {{ s.displayName }} <span style="color:#92400E" class="text-xs">(area&nbsp;–&nbsp;approx.)</span>
                    </button>
                  </div>
                  <button type="button" class="text-xs font-semibold underline mt-2" style="color:#92400E;margin-top:8px" @click="advancedCoords.dest = !advancedCoords.dest">
                    Enter exact coordinates (advanced)
                  </button>
                  <div v-if="advancedCoords.dest" class="flex gap-2 mt-2">
                    <input v-model="manualCoords.destLat" class="input flex-1 min-w-0 text-sm" style="height:36px" placeholder="Latitude (e.g. 9.0919)" type="text">
                    <input v-model="manualCoords.destLng" class="input flex-1 min-w-0 text-sm" style="height:36px" placeholder="Longitude (e.g. 7.4911)" type="text">
                    <button type="button" class="btn-primary" style="height:36px;padding:0 14px" @click="useManualLocation('dest')">Use</button>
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
                    class="w-8 h-8 rounded-lg bg-surface-solid border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 active:scale-90 transition-all"
                    :disabled="(commute.seatsAvailable ?? 3) <= 1"
                    aria-label="Decrease seats"
                    @click="commute.seatsAvailable && commute.seatsAvailable > 1 && commute.seatsAvailable--"
                  >
                    <span class="material-symbols-rounded text-sm text-neutral-700">remove</span>
                  </button>
                  <span class="text-2xl font-headline font-bold text-primary">{{ commute.seatsAvailable }}</span>
                  <button
                    type="button"
                    class="w-8 h-8 rounded-lg bg-success-soft flex items-center justify-center active:scale-90 transition-all"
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
                    :class="commute.shift === 'morning' ? 'bg-surface-solid shadow-sm text-primary font-semibold' : 'text-neutral-500'"
                    class="flex-1 py-2.5 text-sm rounded-lg transition-all"
                    @click="commute.shift = 'morning'"
                  >
                    Morning
                  </button>
                  <button
                    type="button"
                    :class="commute.shift === 'evening' ? 'bg-surface-solid shadow-sm text-primary font-semibold' : 'text-neutral-500'"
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
                      class="inline-block h-5 w-5 transform rounded-full bg-surface-solid shadow transition-transform"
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

            <!-- Date (one-time rides only) -->
            <div
              v-if="!commute.recurring"
              class="mt-5 animate-fade-in"
            >
              <label
                class="field-label mb-2"
                for="commuteDate"
              >Travel date</label>
              <input
                id="commuteDate"
                v-model="commute.commuteDate"
                type="date"
                :min="today"
                class="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm"
              >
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

          <!-- Vehicle section (reference to profile vehicle — manages once on profile) -->
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <p class="eyebrow text-neutral-500">
                Vehicle Details
              </p>
              <button
                type="button"
                class="btn-ghost"
                @click="router.push('/account/manage-vehicle')"
              >
                <span class="material-symbols-rounded" style="font-size:18px">edit</span>
                Change
              </button>
            </div>
            <div class="flex items-center gap-4 mt-5">
              <div
                class="flex items-center justify-center w-12 h-12 rounded-xl bg-primary text-white material-symbols-rounded shrink-0"
                style="font-size:22px"
              >
                directions_car
              </div>
              <div class="min-w-0">
                <p class="font-semibold text-neutral-900">
                  {{ commute.carMake || '—' }} {{ commute.carModel || '' }}
                  <span v-if="commute.carYear" class="text-neutral-500 font-normal">· {{ commute.carYear }}</span>
                </p>
                <p class="text-sm text-neutral-500 mt-0.5">
                  {{ commute.plateNumber || 'No plate number set' }}
                </p>
                <p class="text-xs text-neutral-400 mt-1">
                  Taken from your profile — edit it once there, and it applies here.
                </p>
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
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { commuteShiftForTime } from '../lib/commuteShift';
import { useHomeOffice, type HomeOfficeState } from '../composables/useHomeOffice';
import { api, ApiClientError } from '../lib/api';
import { geocodeAddress, autocompleteAddress, GeocodingError } from '../lib/geocoding';
import { useGeolocation } from '../composables/useGeolocation';
import type { GeocodeResult } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import MapLocationPicker from '../components/MapLocationPicker.vue';

const router = useRouter();
const route = useRoute();
const today = new Date().toISOString().split('T')[0];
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
  /** ISO date for a one-time commute; cleared server-side when recurring. */
  commuteDate: string;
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
  // Orient the commute automatically by the current time of day (new commutes).
  shift: commuteShiftForTime(), recurring: false, daysOfWeek: [],
  commuteDate: new Date().toISOString().split('T')[0],
  pickupRadiusMeters: 2000, timeFlexibilityMinutes: 30,
});

// Saved home/office addresses (set in onMounted) used to orient the route.
const commutePrefs: HomeOfficeState = {
  home: { addr: '', lat: null as number | null, lng: null as number | null },
  office: { addr: '', lat: null as number | null, lng: null as number | null },
};

// Shared home↔office orientation rule (fill-new + swap-only-untouched-fields).
const homeOffice = useHomeOffice(
  () => commutePrefs,
  {
    start: () => commute.value.startPoint,
    end: () => commute.value.destination,
    setStart: (addr, lat, lng) => {
      commute.value.startPoint = addr;
      commute.value.startLat = lat;
      commute.value.startLng = lng;
    },
    setEnd: (addr, lat, lng) => {
      commute.value.destination = addr;
      commute.value.destLat = lat;
      commute.value.destLng = lng;
    },
  },
);

// Live-swap home ↔ office on a shift toggle — but only for a NEW commute and
// only while the fields still hold the saved home/office pair (never clobber
// custom input). Editing an existing commute never re-orients.
watch(() => commute.value.shift, (shift) => {
  if (route.params.commuteId) return;
  homeOffice.reorderAfterShift(shift);
});

const startSuggestions = ref<GeocodeResult[]>([]);
const destSuggestions = ref<GeocodeResult[]>([]);
const showStartSuggestions = ref(false);
const showDestSuggestions = ref(false);
let startDebounce: ReturnType<typeof setTimeout> | null = null;
let destDebounce: ReturnType<typeof setTimeout> | null = null;

// Manual fallback: shown only when a location can't be auto-resolved. Users
// pick a known Abuja area by name (or their device location) — they never need
// to know coordinates. Free-form coordinates stay available, collapsed behind
// an "advanced" toggle.
const unresolved = reactive({ start: false, dest: false });
const showMap = reactive({ start: false, dest: false });
const areaQuery = reactive({ start: '', dest: '' });
const areaSuggestions = reactive<{ start: GeocodeResult[]; dest: GeocodeResult[] }>({ start: [], dest: [] });
const areaLoading = reactive({ start: false, dest: false });
const advancedCoords = reactive({ start: false, dest: false });
const manualCoords = reactive({ startLat: '', startLng: '', destLat: '', destLng: '' });
let areaDebounce: ReturnType<typeof setTimeout> | null = null;

function onAreaQueryChange(which: 'start' | 'dest') {
  areaSuggestions[which] = [];
  if (areaDebounce) clearTimeout(areaDebounce);
  const q = areaQuery[which].trim();
  if (q.length < 2) return;
  areaDebounce = setTimeout(async () => {
    try {
      areaLoading[which] = true;
      const data = await api.suggestAreas(q, 8);
      areaSuggestions[which] = data?.results ?? [];
    } catch {
      areaSuggestions[which] = [];
    } finally {
      areaLoading[which] = false;
    }
  }, 250);
}

function pickArea(which: 'start' | 'dest', area: GeocodeResult) {
  if (which === 'start') {
    commute.value.startLat = area.lat; commute.value.startLng = area.lng;
    unresolved.start = false;
  } else {
    commute.value.destLat = area.lat; commute.value.destLng = area.lng;
    unresolved.dest = false;
  }
  handlePublish();
}

async function useCurrentLocationFor(which: 'start' | 'dest') {
  const pos = await locate();
  if (!pos) {
    errorMessage.value = geoError.value || 'Could not get your location.';
    return;
  }
  const addr = await reverseGeocode(pos.lat, pos.lng);
  if (which === 'start') {
    commute.value.startLat = pos.lat; commute.value.startLng = pos.lng;
    unresolved.start = false;
    if (addr) commute.value.startPoint = addr;
  } else {
    commute.value.destLat = pos.lat; commute.value.destLng = pos.lng;
    unresolved.dest = false;
    if (addr) commute.value.destination = addr;
  }
  handlePublish();
}

function useManualLocation(which: 'start' | 'dest') {
  const lat = parseFloat(which === 'start' ? manualCoords.startLat : manualCoords.destLat);
  const lng = parseFloat(which === 'start' ? manualCoords.startLng : manualCoords.destLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    errorMessage.value = `Enter valid ${which === 'start' ? 'start' : 'destination'} coordinates.`;
    return;
  }
  if (which === 'start') {
    commute.value.startLat = lat; commute.value.startLng = lng;
    unresolved.start = false;
  } else {
    commute.value.destLat = lat; commute.value.destLng = lng;
    unresolved.dest = false;
  }
  handlePublish();
}

function onMapSelect(which: 'start' | 'dest', payload: { lat: number; lng: number; label: string | null }) {
  if (which === 'start') {
    commute.value.startLat = payload.lat; commute.value.startLng = payload.lng;
    unresolved.start = false;
    showMap.start = false;
    if (payload.label) commute.value.startPoint = payload.label;
  } else {
    commute.value.destLat = payload.lat; commute.value.destLng = payload.lng;
    unresolved.dest = false;
    showMap.dest = false;
    if (payload.label) commute.value.destination = payload.label;
  }
  handlePublish();
}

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

    // Save the home/office addresses for the live shift swap.
    commutePrefs.home = { addr: user?.homeAddress || '', lat: user?.homeLat ?? null, lng: user?.homeLng ?? null };
    commutePrefs.office = { addr: user?.officeAddress || '', lat: user?.officeLat ?? null, lng: user?.officeLng ?? null };

    // New commute: default home ↔ office oriented by the selected shift, when
    // the profile has them set. Editing an existing commute keeps its stored route.
    if (!isEditing.value) {
      homeOffice.applyOrientation(commute.value.shift);
    }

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
          commuteDate: data.commuteDate || today,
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
      if (!startResults.length) {
        unresolved.start = true;
        errorMessage.value = 'We couldn’t auto-locate the start point. Enter its coordinates below to continue, or choose a suggestion.';
        submitting.value = false;
        return;
      }
      commute.value.startLat = startResults[0].lat; commute.value.startLng = startResults[0].lng;
    }
    if (!commute.value.destLat || !commute.value.destLng) {
      const destResults = await geocodeAddress(commute.value.destination);
      if (!destResults.length) {
        unresolved.dest = true;
        errorMessage.value = 'We couldn’t auto-locate the destination. Enter its coordinates below to continue, or choose a suggestion.';
        submitting.value = false;
        return;
      }
      commute.value.destLat = destResults[0].lat; commute.value.destLng = destResults[0].lng;
    }

    const commuteId = route.params.commuteId as string | undefined;
    const payload: Record<string, unknown> = {
      startPoint: commute.value.startPoint,
      destination: commute.value.destination,
      departureTime: commute.value.departureTime,
      seatsAvailable: commute.value.seatsAvailable,
      carMake: commute.value.carMake,
      carModel: commute.value.carModel,
      carYear: commute.value.carYear,
      plateNumber: commute.value.plateNumber,
      shift: commute.value.shift,
      recurring: commute.value.recurring,
      daysOfWeek: commute.value.daysOfWeek,
      commuteDate: commute.value.recurring ? undefined : commute.value.commuteDate,
      pickupRadiusMeters: commute.value.pickupRadiusMeters,
      timeFlexibilityMinutes: commute.value.timeFlexibilityMinutes,
    };
    // Only send coordinates when the user actually chose them. Sending null
    // (the unset default) would fail client-side expectations and, on the
    // server, is treated as 'geocode from address'.
    if (
      typeof commute.value.startLat === 'number' &&
      typeof commute.value.startLng === 'number'
    ) {
      payload.startLat = commute.value.startLat;
      payload.startLng = commute.value.startLng;
    }
    if (
      typeof commute.value.destLat === 'number' &&
      typeof commute.value.destLng === 'number'
    ) {
      payload.destLat = commute.value.destLat;
      payload.destLng = commute.value.destLng;
    }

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

/* Range slider (view-specific) */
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

/* Input with icon (view-specific) */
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
</style>
