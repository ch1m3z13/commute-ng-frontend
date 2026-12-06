<template>
  <ion-page>
    <AppPageHeader title="Manage Vehicle" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Manage Vehicle
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Set your default vehicle for offered rides.
          </p>
        </div>

        <form
          class="space-y-5"
          @submit.prevent="handleSave"
        >
          <div class="space-y-2">
            <label
              class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block"
              for="make"
            >Car Make</label>
            <input
              id="make"
              v-model="form.carMake"
              :disabled="saving"
              class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all disabled:opacity-50"
              placeholder="e.g. Toyota"
              type="text"
              required
            >
          </div>

          <div class="space-y-2">
            <label
              class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block"
              for="model"
            >Car Model</label>
            <input
              id="model"
              v-model="form.carModel"
              :disabled="saving"
              class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all disabled:opacity-50"
              placeholder="e.g. Camry"
              type="text"
              required
            >
          </div>

          <div class="space-y-2">
            <label
              class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block"
              for="year"
            >Year</label>
            <input
              id="year"
              v-model="form.carYear"
              :disabled="saving"
              class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all disabled:opacity-50"
              placeholder="e.g. 2022"
              type="text"
              pattern="[0-9]{4}"
              inputmode="numeric"
              required
            >
          </div>

          <div class="space-y-2">
            <label
              class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block"
              for="plate"
            >Plate Number</label>
            <input
              id="plate"
              v-model="form.plateNumber"
              :disabled="saving"
              class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all disabled:opacity-50"
              placeholder="e.g. ABC-123-CD"
              type="text"
              required
            >
          </div>

          <div
            v-if="error"
            class="bg-error-container text-on-error-container text-sm font-medium px-4 py-3 rounded-lg"
          >
            {{ error }}
          </div>

          <div
            v-if="success"
            class="bg-success-soft text-success-strong text-sm font-medium px-4 py-3 rounded-lg flex items-center gap-2"
          >
            <span class="material-symbols-rounded text-base">check_circle</span>
            Vehicle saved.
          </div>

          <button
            type="submit"
            :disabled="saving"
            class="w-full py-4 primary-gradient text-white font-headline font-bold rounded-xl hover:opacity-90 transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
          >
            <span
              v-if="saving"
              class="material-symbols-rounded animate-spin"
            >progress_activity</span>
            <span
              v-else
              class="material-symbols-rounded"
            >save</span>
            {{ saving ? 'Saving...' : 'Save Vehicle' }}
          </button>
        </form>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, reactive, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const form = reactive({
  carMake: '',
  carModel: '',
  carYear: '',
  plateNumber: '',
});
const error = ref('');
const success = ref('');
const saving = ref(false);

onMounted(async () => {
  try {
    const data = await api.getMyProfile();
    // Backend /users/me returns flat car fields (carMake/carModel/carYear/plateNumber),
    // not a nested `vehicle` object, so prefill from the flat fields to avoid re-entry.
    const vehicle = data.user;
    form.carMake = vehicle?.carMake || '';
    form.carModel = vehicle?.carModel || '';
    form.carYear = vehicle?.carYear ? String(vehicle.carYear) : '';
    form.plateNumber = vehicle?.plateNumber || '';
  } catch {
    // Non-critical: user can still enter vehicle details
  }
});

const handleSave = async () => {
  error.value = '';
  success.value = '';

  if (!form.carMake || !form.carModel || !form.carYear || !form.plateNumber) {
    error.value = 'Please fill in all fields';
    return;
  }

  if (!/^\d{4}$/.test(form.carYear)) {
    error.value = 'Please enter a valid 4-digit year';
    return;
  }

  saving.value = true;
  try {
    await api.updateVehicle({
      carMake: form.carMake,
      carModel: form.carModel,
      carYear: form.carYear,
      plateNumber: form.plateNumber,
    });
    success.value = 'Vehicle saved.';
    setTimeout(() => router.back(), 800);
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to save vehicle. Please try again.';
    } else {
      error.value = 'Failed to save vehicle. Please try again.';
    }
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
