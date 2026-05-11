<template>
  <ion-page>
    <header class="bg-white/80 backdrop-blur-md fixed top-0 w-full z-50 shadow-sm shadow-black/5 flex justify-between items-center px-6 h-16">
      <div class="flex items-center gap-3">
        <div class="relative">
          <div class="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold">
            {{ initials }}
          </div>
        </div>
        <div class="flex flex-col">
          <span class="text-primary text-base font-extrabold tracking-tighter leading-none">{{ firstName }}</span>
          <div v-if="user?.isVerified" class="flex items-center gap-1 mt-0.5">
            <span class="material-symbols-outlined text-[12px] text-primary" style="font-variation-settings: 'FILL' 1;">verified</span>
            <span class="text-[10px] uppercase tracking-widest font-bold text-primary">Verified Executive</span>
          </div>
        </div>
      </div>
    </header>

    <ion-content class="ion-padding">
      <div v-if="loading" class="pt-20 pb-32 px-6 max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <span class="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
      </div>

      <div v-else-if="error && !topDriversError" class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="bg-error-container text-on-error-container p-4 rounded-lg mb-6 text-sm font-medium">
          {{ error }}
        </div>
      </div>

      <main v-else class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <section class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface leading-tight">
            Good {{ greeting }},<br/>
            <span class="text-primary">{{ firstName }}.</span>
          </h1>
          <p class="text-on-surface-variant text-base mt-2 opacity-80">Your Abuja commute schedule for today.</p>
        </section>

        <div class="grid grid-cols-2 gap-4 mb-10">
          <div class="col-span-2 bg-primary-container p-6 rounded-xl relative overflow-hidden flex flex-col justify-between min-h-[160px]">
            <div class="relative z-10">
              <h3 class="text-white font-headline font-bold text-xl leading-tight">Fastest route to Central Business District</h3>
              <p class="text-on-primary-container text-sm mt-1">4 active rides matching your profile.</p>
            </div>
            <button class="relative z-10 bg-white text-primary px-4 py-2.5 rounded-lg w-max font-bold text-sm flex items-center gap-2 active:scale-95 transition-transform">
              View Options
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <div class="absolute right-[-20px] bottom-[-20px] opacity-10">
              <span class="material-symbols-outlined text-[120px]" style="font-variation-settings: 'wght' 700;">directions_car</span>
            </div>
          </div>
        </div>

        <section class="mb-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-headline font-bold text-on-surface tracking-tight">Your Upcoming Commutes</h2>
            <button @click="router.push('/offer-ride')" class="text-primary font-bold text-sm hover:underline">View All</button>
          </div>

          <!-- Conditionally render the list or the empty state -->
          <div v-if="commutes.length > 0" class="space-y-4">
            <div v-for="commute in commutes" :key="commute.id" class="bg-surface-container-low rounded-xl p-5 border border-outline-variant/10 flex items-center justify-between">
              <div>
                <p class="font-bold text-on-surface">{{ commute.startPoint }} → {{ commute.destination }}</p>
                <p class="text-xs text-on-surface-variant mt-1">{{ commute.departureTime }} · {{ commute.seatsAvailable }} seats</p>
                <span v-if="commute.recurring" class="text-xs font-semibold text-primary-dark bg-primary-container py-1 px-2 rounded-full mt-1 inline-block">Recurring</span>
              </div>
              <div class="flex flex-col items-center gap-2">
                <button @click="cancelCommute(commute.id)" class="text-error font-bold text-sm px-3 py-1 rounded-lg hover:bg-error/10 transition-colors">
                  Cancel
                </button>
                <!-- TODO: Add Edit button here if needed -->
              </div>
            </div>
          </div>
          <div v-else class="bg-surface-container-low rounded-xl p-10 border-2 border-dashed border-outline-variant/30 flex flex-col items-center text-center">
            <div class="w-20 h-20 bg-surface-container-high rounded-full flex items-center justify-center mb-6">
              <span class="material-symbols-outlined text-4xl text-outline" style="font-variation-settings: 'wght' 200;">calendar_today</span>
            </div>
            <h3 class="text-on-surface font-headline font-bold text-lg">No upcoming commutes.</h3>
            <p class="text-on-surface-variant text-sm mt-2 max-w-[240px] leading-relaxed">
              Tap 'Find' or 'Offer' below to schedule your next premium ride through Abuja.
            </p>
            <div class="flex gap-3 mt-8 w-full max-w-xs">
              <button @click="router.push('/offer-ride')" class="flex-1 bg-surface-container-highest text-on-surface font-bold py-3 rounded-lg text-sm transition-all active:scale-95">
                Offer Ride
              </button>
              <button @click="router.push('/find-ride')" class="flex-1 bg-primary text-white font-bold py-3 rounded-lg text-sm shadow-md shadow-primary/20 transition-all active:scale-95">
                Find Ride
              </button>
            </div>
          </div>
        </section>
        <section class="mb-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-headline font-bold text-on-surface tracking-tight">My Bookings</h2>
            <button @click="router.push('/my-bookings')" class="text-primary font-bold text-sm hover:underline">View All</button>
          </div>

          <div class="bg-surface-container-low rounded-xl p-6 border-2 border-dashed border-outline-variant/30 text-center">
            <p class="text-on-surface-variant text-sm">No active bookings. Find a ride to get started.</p>
            <button
              @click="router.push('/find-ride')"
              class="mt-4 px-5 py-2.5 bg-primary text-white rounded-lg font-bold text-xs shadow-md shadow-primary/20 active:scale-95 transition-all"
            >
              Find a Ride
            </button>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-xl font-headline font-bold text-on-surface tracking-tight mb-6">Top Rated in your Area</h2>
          <div v-if="loading" class="text-center py-8 text-on-surface-variant text-sm">
            Loading top drivers...
          </div>
          <div v-else-if="topDriversError" class="text-center py-8 text-error text-sm">
            {{ topDriversError }}
          </div>
          <div v-else-if="!topDrivers || topDrivers.length === 0" class="text-center py-8 text-on-surface-variant text-sm">
            No verified drivers nearby yet.
          </div>
          <div v-else class="flex flex-col gap-4">
            <div v-for="driver in topDrivers" :key="driver.uid" class="p-4 bg-surface-container-low rounded-xl flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div class="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg">
                {{ driver.displayName?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U' }}
              </div>
              <div class="flex-1">
                <p class="font-bold text-on-surface">{{ driver.displayName }}</p>
                <div class="flex items-center gap-1">
                  <span class="material-symbols-outlined text-sm text-yellow-500" style="font-variation-settings: 'FILL' 1;">star</span>
                  <span class="text-on-surface-variant text-sm">{{ driver.rating || 'N/A' }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl z-50 rounded-t-2xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
        <a @click.prevent="router.push('/home')" class="flex flex-col items-center justify-center text-primary bg-primary/5 rounded-xl px-3 py-1 transition-all" href="#">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">home</span>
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
import { useRouter } from 'vue-router';
import { ref, computed, onMounted } from 'vue';
import { api } from '../lib/api';

const router = useRouter();

const user = ref<any>(null);
const commutes = ref<any[]>([]);
const bookings = ref<any[]>([]);
const topDrivers = ref<any[]>([]); // New ref for top drivers
const loading = ref(true);
const error = ref('');
const topDriversError = ref(''); // Ref for top drivers specific error

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
});

const firstName = computed(() => {
  if (!user.value?.displayName) return 'Executive';
  return user.value.displayName.split(' ')[0];
});

const initials = computed(() => {
  if (!user.value?.displayName) return 'E';
  return user.value.displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
});

onMounted(async () => {
  try {
    const [userData, commutesData, bookingsData, topDriversData] = await Promise.all([
      api.get<any>('/api/users/me'),
      api.get<any[]>('/api/commutes/my'),
      api.get<any[]>('/api/rides/my-bookings'),
      api.get<any[]>('/api/users/drivers/top-rated'), // Fetch top drivers
    ]);
    user.value = userData;
    commutes.value = commutesData || [];
    bookings.value = bookingsData || [];
    topDrivers.value = topDriversData || [];
  } catch (err: any) {
    error.value = err.message || 'Failed to load data';
    // Check if the error is specifically from fetching top drivers
    if (err.message && err.message.includes('/api/users/drivers/top-rated')) {
      topDriversError.value = 'Could not load top drivers.';
    }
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
