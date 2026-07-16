<template>
  <ion-page>
    <AppPageHeader
      title="Find Ride"
      :show-back="false"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-40">
        <section class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-primary leading-tight mb-2">
            Find Your Path
          </h1>
          <p class="text-on-surface-variant font-body text-sm max-w-[80%]">
            Connect with verified executives travelling your route. Enter your pickup and destination for precise matching.
          </p>
        </section>

        <div class="bg-surface-container-lowest rounded-xl p-6 shadow-xl relative">
          <div class="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16 pointer-events-none" />
          <form
            class="space-y-8 relative z-10"
            @submit.prevent="handleSearch"
          >
            <div class="relative space-y-6">
              <div class="absolute left-6 top-8 bottom-8 w-[2px] border-l-2 border-dashed border-outline-variant/40" />

              <div class="flex items-start gap-4">
                <div class="mt-2 w-12 h-12 flex items-center justify-center bg-surface-container-low rounded-full shrink-0 shadow-sm">
                  <span class="material-symbols-rounded text-primary">my_location</span>
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1 ml-1">Pickup Location</label>
                  <div class="relative group">
                    <input
                      v-model="search.pickup"
                      class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-2 px-1 pr-10 text-on-surface font-medium placeholder:text-outline/50 placeholder:font-normal"
                      placeholder="e.g. Bwari, Kubwa, Lugbe"
                      type="text"
                      autocomplete="off"
                      required
                      @input="onPickupInput"
                      @focus="showPickupSuggestions = true"
                      @blur="hidePickupSuggestions"
                    >
                    <button
                      type="button"
                      :disabled="geoLoading"
                      class="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-surface-container-low transition-colors disabled:opacity-50"
                      title="Use my current location"
                      @click="detectPickupLocation"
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
                      v-if="showPickupSuggestions && pickupSuggestions.length > 0"
                      class="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-outline-variant/20 max-h-48 overflow-y-auto"
                    >
                      <button
                        v-for="(s, i) in pickupSuggestions"
                        :key="i"
                        class="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors text-sm text-on-surface border-b border-outline-variant/10 last:border-0"
                        @mousedown.prevent="selectPickup(s)"
                      >
                        <span class="material-symbols-rounded text-primary text-sm align-middle mr-2">location_on</span>
                        {{ s.displayName }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex items-start gap-4">
                <div class="mt-2 w-12 h-12 flex items-center justify-center bg-primary rounded-full shrink-0 shadow-lg shadow-primary/20">
                  <span
                    class="material-symbols-rounded text-white"
                    style="font-variation-settings: 'FILL' 1;"
                  >location_on</span>
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1 ml-1">Destination</label>
                  <div class="relative group">
                    <input
                      v-model="search.destination"
                      class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-2 px-1 text-on-surface font-medium placeholder:text-outline/50 placeholder:font-normal"
                      placeholder="e.g. Federal Secretariat, NAFDAC HQ"
                      type="text"
                      autocomplete="off"
                      required
                      @input="onDestinationInput"
                      @focus="showDestSuggestions = true"
                      @blur="hideDestSuggestions"
                    >
                    <div
                      v-if="showDestSuggestions && destSuggestions.length > 0"
                      class="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-outline-variant/20 max-h-48 overflow-y-auto"
                    >
                      <button
                        v-for="(s, i) in destSuggestions"
                        :key="i"
                        class="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors text-sm text-on-surface border-b border-outline-variant/10 last:border-0"
                        @mousedown.prevent="selectDestination(s)"
                      >
                        <span class="material-symbols-rounded text-primary text-sm align-middle mr-2">location_on</span>
                        {{ s.displayName }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="mt-2 w-12 h-12 flex items-center justify-center bg-surface-container-low rounded-full shrink-0 shadow-sm">
                <span class="material-symbols-rounded text-primary">calendar_today</span>
              </div>
              <div class="flex-1">
                <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1 ml-1">Travel Date</label>
                <input
                  v-model="search.date"
                  type="date"
                  :min="today"
                  class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-2 px-1 text-on-surface font-medium"
                >
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              <div>
                <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-4 ml-1">Preferred Shift</label>
                <div class="flex bg-surface-container-low p-1 rounded-lg">
                  <button
                    :class="search.shift === 'morning' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                    @click="search.shift = 'morning'"
                  >
                    Morning
                  </button>
                  <button
                    :class="search.shift === 'evening' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                    @click="search.shift = 'evening'"
                  >
                    Evening
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-4 ml-1">Arrive By</label>
                <div class="relative">
                  <select
                    v-model="search.time"
                    class="w-full appearance-none bg-surface-container-low border-none rounded-lg py-2.5 pl-4 pr-10 text-sm font-semibold text-on-surface focus:ring-2 focus:ring-primary/20"
                  >
                    <option
                      v-for="t in timeOptions"
                      :key="t"
                      :value="t"
                    >
                      {{ t }}
                    </option>
                  </select>
                  <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <span class="material-symbols-rounded text-on-surface-variant text-xl">expand_more</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              v-if="searchError"
              class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg"
            >
              {{ searchError }}
            </div>

            <div
              v-if="geoError"
              class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg flex items-center gap-2"
            >
              <span class="material-symbols-rounded text-base">info</span>
              {{ geoError }}
            </div>

            <div class="pt-6">
              <button
                type="submit"
                :disabled="geocoding"
                class="w-full primary-gradient text-white py-4 rounded-lg font-headline font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                <span
                  v-if="geocoding"
                  class="material-symbols-rounded animate-spin"
                >progress_activity</span>
                <span
                  v-else
                  class="material-symbols-rounded"
                  style="font-variation-settings: 'FILL' 1;"
                >verified_user</span>
                {{ geocoding ? 'Finding Matches...' : 'Search Verified Drivers' }}
              </button>
              <p class="text-center text-[11px] text-outline mt-4 font-medium tracking-wide">
                PRECISE GEOSPATIAL MATCHING · MINIMAL DETOUR
              </p>
            </div>
          </form>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter, useRoute } from 'vue-router';
import { ref, computed, watch, onMounted } from 'vue';
import { geocodeAddress, autocompleteAddress, GeocodingError } from '../lib/geocoding';
import { useGeolocation } from '../composables/useGeolocation';
import type { GeocodeResult } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const route = useRoute();

const today = new Date().toISOString().split('T')[0];

const search = ref({
  pickup: '',
  pickupLat: null as number | null,
  pickupLng: null as number | null,
  destination: '',
  destLat: null as number | null,
  destLng: null as number | null,
  shift: 'morning',
  time: '08:00 AM',
  date: today
});

onMounted(() => {
  if (route.query.pickup) search.value.pickup = route.query.pickup as string;
  if (route.query.destination) search.value.destination = route.query.destination as string;
  if (route.query.shift) search.value.shift = route.query.shift as string;
  if (route.query.time) search.value.time = route.query.time as string;
  if (route.query.date) search.value.date = route.query.date as string;
});

const timeOptions = computed(() =>
  search.value.shift === 'evening'
    ? ['04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM']
    : ['07:30 AM', '08:00 AM', '08:30 AM', '09:00 AM']
);

watch(() => search.value.shift, (shift) => {
  search.value.time = shift === 'evening' ? '05:00 PM' : '08:00 AM';
});

const { loading: geoLoading, error: geoError, locate, reverseGeocode } = useGeolocation();

const geocoding = ref(false);
const searchError = ref('');

const pickupSuggestions = ref<GeocodeResult[]>([]);
const destSuggestions = ref<GeocodeResult[]>([]);
const showPickupSuggestions = ref(false);
const showDestSuggestions = ref(false);

let pickupDebounce: ReturnType<typeof setTimeout> | null = null;
let destDebounce: ReturnType<typeof setTimeout> | null = null;

async function onPickupInput() {
  search.value.pickupLat = null;
  search.value.pickupLng = null;
  if (pickupDebounce) clearTimeout(pickupDebounce);
  pickupDebounce = setTimeout(async () => {
    try {
      pickupSuggestions.value = await autocompleteAddress(search.value.pickup);
      showPickupSuggestions.value = pickupSuggestions.value.length > 0;
    } catch (err) {
      pickupSuggestions.value = [];
      showPickupSuggestions.value = false;
      if (err instanceof GeocodingError && err.kind === 'network') {
        searchError.value = 'No internet connection. Check your network and try again.';
      }
    }
  }, 400);
}

async function onDestinationInput() {
  search.value.destLat = null;
  search.value.destLng = null;
  if (destDebounce) clearTimeout(destDebounce);
  destDebounce = setTimeout(async () => {
    try {
      destSuggestions.value = await autocompleteAddress(search.value.destination);
      showDestSuggestions.value = destSuggestions.value.length > 0;
    } catch (err) {
      destSuggestions.value = [];
      showDestSuggestions.value = false;
      if (err instanceof GeocodingError && err.kind === 'network') {
        searchError.value = 'No internet connection. Check your network and try again.';
      }
    }
  }, 400);
}

function selectPickup(s: GeocodeResult) {
  search.value.pickup = s.displayName;
  search.value.pickupLat = s.lat;
  search.value.pickupLng = s.lng;
  showPickupSuggestions.value = false;
  pickupSuggestions.value = [];
}

function selectDestination(s: GeocodeResult) {
  search.value.destination = s.displayName;
  search.value.destLat = s.lat;
  search.value.destLng = s.lng;
  showDestSuggestions.value = false;
  destSuggestions.value = [];
}

function hidePickupSuggestions() {
  setTimeout(() => { showPickupSuggestions.value = false; }, 200);
}

function hideDestSuggestions() {
  setTimeout(() => { showDestSuggestions.value = false; }, 200);
}

async function detectPickupLocation() {
  const pos = await locate();
  if (pos) {
    search.value.pickupLat = pos.lat;
    search.value.pickupLng = pos.lng;
    const addr = await reverseGeocode(pos.lat, pos.lng);
    if (addr) search.value.pickup = addr;
  }
}

async function handleSearch() {
  searchError.value = '';
  geocoding.value = true;

  try {
    if (!search.value.pickupLat || !search.value.pickupLng) {
      const pickupResults = await geocodeAddress(search.value.pickup);
      if (pickupResults.length === 0) {
        searchError.value = 'Could not locate pickup address. Please be more specific.';
        geocoding.value = false;
        return;
      }
      search.value.pickupLat = pickupResults[0].lat;
      search.value.pickupLng = pickupResults[0].lng;
    }

    if (!search.value.destLat || !search.value.destLng) {
      const destResults = await geocodeAddress(search.value.destination);
      if (destResults.length === 0) {
        searchError.value = 'Could not locate destination address. Please be more specific.';
        geocoding.value = false;
        return;
      }
      search.value.destLat = destResults[0].lat;
      search.value.destLng = destResults[0].lng;
    }

    const query = new URLSearchParams({
      pickupLat: String(search.value.pickupLat),
      pickupLng: String(search.value.pickupLng),
      destLat: String(search.value.destLat),
      destLng: String(search.value.destLng),
      pickup: search.value.pickup,
      destination: search.value.destination,
      shift: search.value.shift,
      time: search.value.time,
      date: search.value.date
    });
    router.push(`/ride-results?${query.toString()}`);
  } catch (err: unknown) {
    if (err instanceof GeocodingError) {
      searchError.value = err.message;
    } else {
      searchError.value = 'Failed to search. Please try again.';
    }
  } finally {
    geocoding.value = false;
  }
}
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
