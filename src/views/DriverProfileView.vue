<template>
  <ion-page>
    <header class="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm shadow-black/5 flex justify-between items-center px-6 h-16">
      <div class="flex items-center gap-3">
        <button @click="router.back()" class="p-2 -ml-2 rounded-xl hover:bg-stone-100/50 transition-colors active:scale-95 duration-200">
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <span class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</span>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-2xl mx-auto">
        <div v-if="loading" class="text-center py-20">
          <span class="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
        </div>
        <div v-else-if="error" class="text-center py-20">
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Could not load driver profile</h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">{{ error }}</p>
          <button @click="router.back()" class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
            Go Back
          </button>
        </div>
        <div v-else-if="driver" class="space-y-6">
          <div class="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl shadow-sm">
            <div class="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-white font-bold text-3xl">
              {{ initials }}
            </div>
            <div class="flex-1">
              <p class="font-bold text-on-surface text-2xl">{{ driver.displayName }}</p>
              <p class="text-on-surface-variant text-base">{{ driver.email }}</p>
              <span v-if="driver.isVerified" class="text-primary text-xs font-bold flex items-center gap-1 mt-1">
                <span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1;">verified</span>
                Verified Executive
              </span>
            </div>
          </div>

          <div class="bg-surface-container-low rounded-xl p-6 shadow-sm">
            <h3 class="text-lg font-bold text-on-surface mb-4">Driver Information</h3>
            <div class="space-y-3">
              <div class="flex justify-between text-on-surface-variant">
                <span class="font-medium">Phone Number</span>
                <span>{{ driver.phoneNumber || 'N/A' }}</span>
              </div>
              <div class="flex justify-between text-on-surface-variant">
                <span class="font-medium">Rating</span>
                <div class="flex items-center gap-1">
                  <span class="material-symbols-outlined text-yellow-500 text-sm" style="font-variation-settings: 'FILL' 1;">star</span>
                  <span class="font-bold text-on-surface">{{ driver.rating || 'N/A' }}</span>
                </div>
              </div>
              <div class="flex justify-between text-on-surface-variant">
                <span class="font-medium">Vehicle</span>
                <span class="font-bold text-on-surface">{{ driver.carDetails?.year }} {{ driver.carDetails?.make }} {{ driver.carDetails?.model }}</span>
              </div>
              <div class="flex justify-between text-on-surface-variant">
                <span class="font-medium">Plate Number</span>
                <span class="font-bold text-on-surface">{{ driver.carDetails?.plateNumber || 'N/A' }}</span>
              </div>
            </div>
          </div>
        </div>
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
        <a @click.prevent="router.push('/account')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">person</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Profile</span>
        </a>
      </nav>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter, useRoute } from 'vue-router';
import { ref, computed, onMounted } from 'vue';
import { api } from '../lib/api'; // Assuming api client is available

const router = useRouter();
const route = useRoute();
const driver = ref<any>(null);
const loading = ref(true);
const error = ref('');

const driverUid = computed(() => route.params.uid as string);

const initials = computed(() => {
  if (!driver.value?.displayName) return 'U';
  return driver.value.displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
});

onMounted(async () => {
  if (!driverUid.value) {
    error.value = 'No driver ID provided.';
    loading.value = false;
    return;
  }
  try {
    // Use the dedicated getUserById function
    driver.value = await api.getUserById<any>(driverUid.value);
  } catch (err: any) {
    error.value = err.message || 'Failed to fetch driver details.';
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
