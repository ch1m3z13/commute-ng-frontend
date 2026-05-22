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

        <form @submit.prevent="handleSave" class="space-y-5">
          <div class="space-y-2">
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block" for="make">Car Make</label>
            <input v-model="carMake" class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all" id="make" placeholder="e.g. Toyota" type="text" required />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block" for="model">Car Model</label>
            <input v-model="carModel" class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all" id="model" placeholder="e.g. Camry" type="text" required />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block" for="year">Year</label>
            <input v-model="carYear" class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all" id="year" placeholder="e.g. 2022" type="number" min="1990" max="2030" required />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block" for="plate">Plate Number</label>
            <input v-model="plateNumber" class="w-full bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary py-4 px-4 text-lg font-body transition-all" id="plate" placeholder="e.g. ABC-123-CD" type="text" required />
          </div>

          <button
            type="submit"
            class="w-full py-4 primary-gradient text-white font-headline font-bold rounded-xl hover:opacity-90 transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
          >
            <span class="material-symbols-outlined">save</span>
            Save Vehicle
          </button>

          <p v-if="error" class="text-error text-sm text-center font-medium">{{ error }}</p>
        </form>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref } from 'vue';
import { api } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const carMake = ref('');
const carModel = ref('');
const carYear = ref('');
const plateNumber = ref('');
const error = ref('');

const handleSave = async () => {
  if (!carMake.value || !carModel.value || !carYear.value || !plateNumber.value) {
    error.value = 'Please fill in all fields';
    return;
  }

  try {
    await api.patch('/api/users/me/vehicle', {
      carMake: carMake.value,
      carModel: carModel.value,
      carYear: carYear.value,
      plateNumber: plateNumber.value,
    });
    router.back();
  } catch (err: any) {
    error.value = err.message || 'Failed to save vehicle';
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
