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
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary leading-tight mb-1">
            Available Rides
          </h1>
          <p class="text-on-surface-variant text-sm">
            {{ query.from }} → {{ query.to }}
          </p>
          <p class="text-on-surface-variant/60 text-xs mt-1">
            {{ query.shift === 'morning' ? 'Morning' : 'Evening' }} · Arrive by {{ query.time }}
          </p>
        </section>

        <div v-if="loading" class="space-y-4">
          <div v-for="i in 3" :key="i" class="bg-surface-container-low rounded-xl p-6 animate-pulse">
            <div class="flex items-center gap-4 mb-4">
              <div class="w-12 h-12 rounded-full bg-surface-dim"></div>
              <div class="flex-1">
                <div class="h-4 bg-surface-dim rounded w-32 mb-2"></div>
                <div class="h-3 bg-surface-dim rounded w-20"></div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="error" class="text-center py-16">
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Something went wrong</h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">{{ error }}</p>
          <button @click="router.back()" class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
            Go Back
          </button>
        </div>

        <div v-else-if="rides.length === 0" class="text-center py-16">
          <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-outline" style="font-variation-settings: 'wght' 200;">search_off</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">No rides found</h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto">
            No verified drivers are offering rides on this route right now. Try again later or check back in a few hours.
          </p>
          <button
            @click="router.back()"
            class="mt-8 px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            Modify Search
          </button>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="ride in rides"
            :key="ride.id"
            class="bg-surface-container-low rounded-xl p-5 border border-outline-variant/10 hover:border-primary/20 transition-all"
          >
            <div class="flex items-start gap-4 mb-4">
              <router-link :to="{ name: 'DriverProfile', params: { uid: ride.authorId } }" class="w-12 h-12 rounded-full overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center text-on-surface-variant font-bold text-lg cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all">
                {{ ride.authorName?.charAt(0) || 'D' }}
              </router-link>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-0.5">
                  <router-link :to="{ name: 'DriverProfile', params: { uid: ride.authorId } }" class="font-bold text-on-surface truncate cursor-pointer hover:underline">{{ ride.authorName || 'Verified Driver' }}</router-link>
                  <span class="material-symbols-outlined text-primary text-sm" style="font-variation-settings: 'FILL' 1;">verified</span>
                </div>
                <div class="flex items-center gap-1">
                  <span class="text-primary font-bold text-sm">4.9 ★</span>
                  <span class="text-on-surface-variant text-xs">· Executive Verified</span>
                </div>
              </div>
            </div>

            <div class="bg-surface-container-lowest rounded-lg p-3 mb-4 flex items-center gap-3">
              <div class="flex flex-col items-center gap-1">
                <span class="material-symbols-outlined text-primary text-lg">directions_car</span>
                <div class="w-[2px] h-4 bg-outline-variant/30"></div>
                <span class="material-symbols-outlined text-primary text-lg" style="font-variation-settings: 'FILL' 1;">location_on</span>
              </div>
              <div class="flex-1 text-sm space-y-1">
                <div class="flex justify-between">
                  <span class="text-on-surface font-medium">{{ ride.startPoint }}</span>
                  <span class="text-on-surface-variant">{{ ride.departureTime }}</span>
                </div>
                <div class="h-[1px] bg-dashed border-t border-outline-variant/30 mx-auto w-4"></div>
                <div class="flex justify-between">
                  <span class="text-on-surface font-medium">{{ ride.destination }}</span>
                  <span class="text-primary font-bold text-xs flex items-center gap-1">
                    <span class="material-symbols-outlined text-sm">airline_seat_recline_normal</span>
                    {{ ride.seatsAvailable }} seat{{ ride.seatsAvailable !== 1 ? 's' : '' }}
                  </span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="text-xs text-on-surface-variant">
                <span class="font-semibold">{{ ride.carYear }} {{ ride.carMake }} {{ ride.carModel }}</span>
                <span class="mx-1">·</span>
                <span>{{ ride.plateNumber }}</span>
              </div>
              <button
                @click="requestRide(ride)"
                class="px-5 py-2.5 bg-gradient-to-br from-primary to-primary-container text-white rounded-lg font-bold text-sm shadow-md shadow-primary/20 active:scale-95 transition-all flex items-center gap-2"
              >
                <span class="material-symbols-outlined text-sm">send</span>
                Request Ride
              </button>
            </div>
          </div>
        </div>
      </main>

      <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)] z-50 rounded-t-2xl">
        <a @click.prevent="router.push('/home')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">home</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Home</span>
        </a>
        <a @click.prevent="router.push('/find-ride')" class="flex flex-col items-center justify-center text-primary bg-primary/5 rounded-xl px-3 py-1 transition-all" href="#">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">search</span>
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
import { ref, onMounted } from 'vue';
import { api } from '../lib/api';

const router = useRouter();
const route = useRoute();
const loading = ref(true);
const error = ref('');
const rides = ref<any[]>([]);

const query = ref({
  from: route.query.from as string || '',
  to: route.query.to as string || '',
  shift: route.query.shift as string || 'morning',
  time: route.query.time as string || '08:00 AM'
});

onMounted(async () => {
  try {
    const params = new URLSearchParams({
      from: query.value.from,
      to: query.value.to,
    });
    if (query.value.shift) params.append('shift', query.value.shift);

    const data = await api.get<{ commutes: any[] }>(`/api/commutes/search?${params.toString()}`);
    rides.value = data.commutes || [];
  } catch (err: any) {
    error.value = err.message || 'Failed to load rides';
  } finally {
    loading.value = false;
  }
});

const requestRide = async (ride: any) => {
  try {
    await api.post('/api/rides', { commuteId: ride.id });
    router.push('/my-bookings');
  } catch (err: any) {
    error.value = err.message || 'Failed to request ride';
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
