<template>
  <ion-page>
    <AppPageHeader title="Addresses" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Addresses
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Set your home and office locations for quick commute setup.
          </p>
        </div>

        <!-- Home Address -->
        <div class="mb-8">
          <div class="flex items-center gap-2 mb-3">
            <span class="material-symbols-rounded text-primary text-lg">home</span>
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase">Home Address</label>
          </div>
          <div class="relative">
            <input
              v-model="form.homeAddress"
              class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 pr-12 text-lg font-body transition-all"
              placeholder="e.g. Bwari, Kubwa, Lugbe"
              type="text"
              autocomplete="off"
              @input="onHomeInput"
              @focus="showHomeSuggestions = true"
              @blur="hideHomeSuggestions"
            >
            <button
              type="button"
              :disabled="geoLoading"
              class="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-surface-container-high transition-colors disabled:opacity-50"
              title="Use my current location"
              @click="detectHomeLocation"
            >
              <span
                v-if="geoLoading"
                class="material-symbols-rounded text-primary text-xl animate-spin"
              >progress_activity</span>
              <span
                v-else
                class="material-symbols-rounded text-primary text-xl"
              >my_location</span>
            </button>
            <div
              v-if="showHomeSuggestions && homeSuggestions.length > 0"
              class="absolute z-50 top-full left-0 right-0 mt-1 bg-surface-solid rounded-lg shadow-xl border border-outline-variant/20 max-h-48 overflow-y-auto"
            >
              <button
                v-for="(s, i) in homeSuggestions"
                :key="i"
                class="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors text-sm text-on-surface border-b border-outline-variant/10 last:border-0"
                @mousedown.prevent="selectHome(s)"
              >
                <span class="material-symbols-rounded text-primary text-sm align-middle mr-2">location_on</span>
                {{ s.displayName }}
              </button>
            </div>
          </div>
        </div>

        <!-- Office Address -->
        <div class="mb-8">
          <div class="flex items-center gap-2 mb-3">
            <span class="material-symbols-rounded text-primary text-lg">business</span>
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase">Office Address</label>
          </div>
          <div class="relative">
            <input
              v-model="form.officeAddress"
              class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 pr-12 text-lg font-body transition-all"
              placeholder="e.g. Federal Secretariat, NAFDAC HQ"
              type="text"
              autocomplete="off"
              @input="onOfficeInput"
              @focus="showOfficeSuggestions = true"
              @blur="hideOfficeSuggestions"
            >
            <button
              type="button"
              :disabled="geoLoading"
              class="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-surface-container-high transition-colors disabled:opacity-50"
              title="Use my current location"
              @click="detectOfficeLocation"
            >
              <span
                v-if="geoLoading"
                class="material-symbols-rounded text-primary text-xl animate-spin"
              >progress_activity</span>
              <span
                v-else
                class="material-symbols-rounded text-primary text-xl"
              >my_location</span>
            </button>
            <div
              v-if="showOfficeSuggestions && officeSuggestions.length > 0"
              class="absolute z-50 top-full left-0 right-0 mt-1 bg-surface-solid rounded-lg shadow-xl border border-outline-variant/20 max-h-48 overflow-y-auto"
            >
              <button
                v-for="(s, i) in officeSuggestions"
                :key="i"
                class="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors text-sm text-on-surface border-b border-outline-variant/10 last:border-0"
                @mousedown.prevent="selectOffice(s)"
              >
                <span class="material-symbols-rounded text-primary text-sm align-middle mr-2">location_on</span>
                {{ s.displayName }}
              </button>
            </div>
          </div>
        </div>

        <!-- GPS Error -->
        <div
          v-if="geoError"
          class="bg-error-container text-on-error-container text-sm font-medium px-4 py-3 rounded-lg mb-6 flex items-center gap-2"
        >
          <span class="material-symbols-rounded text-base">info</span>
          {{ geoError }}
        </div>

        <!-- Save Error/Success -->
        <div
          v-if="error"
          class="bg-error-container text-on-error-container text-sm font-medium px-4 py-3 rounded-lg mb-6"
        >
          {{ error }}
        </div>
        <div
          v-if="success"
          class="bg-green-50 text-green-700 text-sm font-medium px-4 py-3 rounded-lg mb-6 flex items-center gap-2"
        >
          <span class="material-symbols-rounded text-base">check_circle</span>
          {{ success }}
        </div>

        <button
          :disabled="saving"
          class="w-full py-4 primary-gradient text-white font-headline font-bold rounded-xl hover:opacity-90 transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
          @click="handleSave"
        >
          <span
            v-if="saving"
            class="material-symbols-rounded animate-spin"
          >progress_activity</span>
          <span
            v-else
            class="material-symbols-rounded"
          >save</span>
          {{ saving ? 'Saving...' : 'Save Addresses' }}
        </button>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import { autocompleteAddress } from '../lib/geocoding';
import { useGeolocation } from '../composables/useGeolocation';
import type { GeocodeResult } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const form = ref({
  homeAddress: '',
  homeLat: null as number | null,
  homeLng: null as number | null,
  officeAddress: '',
  officeLat: null as number | null,
  officeLng: null as number | null,
});

const { loading: geoLoading, error: geoError, locate, reverseGeocode } = useGeolocation();

const homeSuggestions = ref<GeocodeResult[]>([]);
const officeSuggestions = ref<GeocodeResult[]>([]);
const showHomeSuggestions = ref(false);
const showOfficeSuggestions = ref(false);

const error = ref('');
const success = ref('');
const saving = ref(false);

let homeDebounce: ReturnType<typeof setTimeout> | null = null;
let officeDebounce: ReturnType<typeof setTimeout> | null = null;

onMounted(async () => {
  try {
    const data = await api.getMyProfile();
    const user = data.user;
    if (user?.homeAddress) {
      form.value.homeAddress = user.homeAddress;
      form.value.homeLat = user.homeLat ?? null;
      form.value.homeLng = user.homeLng ?? null;
    }
    if (user?.officeAddress) {
      form.value.officeAddress = user.officeAddress;
      form.value.officeLat = user.officeLat ?? null;
      form.value.officeLng = user.officeLng ?? null;
    }
  } catch {
    // Non-critical
  }
});

function onHomeInput() {
  form.value.homeLat = null;
  form.value.homeLng = null;
  if (homeDebounce) clearTimeout(homeDebounce);
  homeDebounce = setTimeout(async () => {
    try {
      homeSuggestions.value = await autocompleteAddress(form.value.homeAddress);
      showHomeSuggestions.value = homeSuggestions.value.length > 0;
    } catch {
      homeSuggestions.value = [];
      showHomeSuggestions.value = false;
    }
  }, 400);
}

function onOfficeInput() {
  form.value.officeLat = null;
  form.value.officeLng = null;
  if (officeDebounce) clearTimeout(officeDebounce);
  officeDebounce = setTimeout(async () => {
    try {
      officeSuggestions.value = await autocompleteAddress(form.value.officeAddress);
      showOfficeSuggestions.value = officeSuggestions.value.length > 0;
    } catch {
      officeSuggestions.value = [];
      showOfficeSuggestions.value = false;
    }
  }, 400);
}

function selectHome(s: GeocodeResult) {
  form.value.homeAddress = s.displayName;
  form.value.homeLat = s.lat;
  form.value.homeLng = s.lng;
  showHomeSuggestions.value = false;
  homeSuggestions.value = [];
}

function selectOffice(s: GeocodeResult) {
  form.value.officeAddress = s.displayName;
  form.value.officeLat = s.lat;
  form.value.officeLng = s.lng;
  showOfficeSuggestions.value = false;
  officeSuggestions.value = [];
}

function hideHomeSuggestions() {
  setTimeout(() => { showHomeSuggestions.value = false; }, 200);
}

function hideOfficeSuggestions() {
  setTimeout(() => { showOfficeSuggestions.value = false; }, 200);
}

async function detectHomeLocation() {
  const pos = await locate();
  if (pos) {
    form.value.homeLat = pos.lat;
    form.value.homeLng = pos.lng;
    const addr = await reverseGeocode(pos.lat, pos.lng);
    if (addr) form.value.homeAddress = addr;
  }
}

async function detectOfficeLocation() {
  const pos = await locate();
  if (pos) {
    form.value.officeLat = pos.lat;
    form.value.officeLng = pos.lng;
    const addr = await reverseGeocode(pos.lat, pos.lng);
    if (addr) form.value.officeAddress = addr;
  }
}

async function handleSave() {
  error.value = '';
  success.value = '';

  if (!form.value.homeAddress && !form.value.officeAddress) {
    error.value = 'Please enter at least one address.';
    return;
  }

  saving.value = true;
  try {
    await api.updateAddresses({
      homeAddress: form.value.homeAddress || null,
      homeLat: form.value.homeLat,
      homeLng: form.value.homeLng,
      officeAddress: form.value.officeAddress || null,
      officeLat: form.value.officeLat,
      officeLng: form.value.officeLng,
    });
    success.value = 'Addresses saved.';
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to save addresses. Please try again.';
    } else {
      error.value = 'Failed to save addresses. Please try again.';
    }
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
