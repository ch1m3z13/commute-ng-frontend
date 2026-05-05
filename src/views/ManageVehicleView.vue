<template>
  <ion-page>
    <header class="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm shadow-black/5 flex justify-between items-center px-6 h-16">
      <div class="flex items-center gap-4">
        <button @click="router.back()" class="p-2 -ml-2 hover:bg-stone-100/50 transition-colors rounded-full active:scale-95 duration-200">
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <span class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</span>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-24 pb-12 px-6 max-w-2xl mx-auto">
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

      <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl z-50 rounded-t-2xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
        <a @click.prevent="router.push('/home')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">home</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Home</span>
        </a>
        <a @click.prevent="router.push('/find-ride')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">search</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Find Ride</span>
        </a>
        <a @click.prevent="router.push('/offer-ride')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">directions_car</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Offer Ride</span>
        </a>
        <a @click.prevent="router.push('/account')" class="flex flex-col items-center justify-center text-primary bg-primary/5 rounded-xl px-3 py-1 transition-all" href="#">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">person</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Profile</span>
        </a>
      </nav>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref } from 'vue';
import { api } from '../lib/api';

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
