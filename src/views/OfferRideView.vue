<template>
  <ion-page>
    <header class="bg-white/80 backdrop-blur-md fixed top-0 w-full z-50 shadow-sm shadow-black/5 flex justify-between items-center px-6 h-16">
      <div class="flex items-center gap-3">
        <button @click="router.back()" class="p-2 -ml-2 rounded-xl hover:bg-stone-100/50 transition-colors active:scale-95 duration-200">
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <span class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</span>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-24 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-12">
          <span class="text-primary font-headline font-bold tracking-widest text-[10px] uppercase">Executive Commute</span>
          <h2 class="text-4xl font-headline font-extrabold text-on-surface tracking-tighter mt-2 leading-none">
            <span v-if="isEditing">Edit Your Journey</span>
            <span v-else>Share your journey,</span>
            <br/>
            <span class="text-primary">{{ isEditing ? '' : 'elevate the experience.' }}</span>
          </h2>
          <p class="mt-4 text-on-surface-variant font-body text-sm max-w-xs">
            <span v-if="isEditing">Update the details of your offered commute.</span>
            <span v-else>Provide details of your route to find compatible professional partners for your commute.</span>
          </p>
        </section>

        <div class="bg-surface-container-low rounded-xl p-8 relative overflow-hidden border border-outline-variant/20">
          <form @submit.prevent="handlePublish" class="space-y-10">
            <div class="relative pl-8">
              <div class="absolute left-3 top-6 bottom-6 w-0.5 border-l-2 border-dashed border-outline-variant"></div>
              <div class="absolute left-[9px] top-1 w-2 h-2 rounded-full bg-primary"></div>
              <div class="absolute left-[9px] bottom-1 w-2 h-2 rounded-full bg-primary-container"></div>

              <div class="space-y-8">
                <div>
                  <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Start Point</label>
                  <input
                    v-model="commute.startPoint"
                    class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim font-medium py-2 transition-colors"
                    placeholder="Enter pickup location"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Final Destination</label>
                  <input
                    v-model="commute.destination"
                    class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim font-medium py-2 transition-colors"
                    placeholder="Where are you heading?"
                    type="text"
                    required
                  />
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Departure Time</label>
                <div class="relative">
                  <input
                    v-model="commute.departureTime"
                    class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface font-medium py-2 transition-colors appearance-none"
                    type="time"
                    required
                  />
                  <span class="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">schedule</span>
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-1">Seats Available</label>
                <div class="flex items-center justify-between py-2 border-b-2 border-surface-dim">
                  <button
                    @click="commute.seatsAvailable > 1 && commute.seatsAvailable--"
                    class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface active:scale-90 transition-transform"
                    type="button"
                  >
                    <span class="material-symbols-outlined text-sm">remove</span>
                  </button>
                  <span class="text-xl font-headline font-extrabold text-primary">{{ commute.seatsAvailable }}</span>
                  <button
                    @click="commute.seatsAvailable < 6 && commute.seatsAvailable++"
                    class="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary active:scale-90 transition-transform"
                    type="button"
                  >
                    <span class="material-symbols-outlined text-sm">add</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-3">Shift</label>
                <div class="flex bg-surface-container-low p-1 rounded-lg">
                  <button
                    @click="commute.shift = 'morning'"
                    :class="commute.shift === 'morning' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                  >
                    Morning
                  </button>
                  <button
                    @click="commute.shift = 'evening'"
                    :class="commute.shift === 'evening' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                  >
                    Evening
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-3">Recurring</label>
                <div class="flex items-center gap-3 h-[42px]">
                  <button
                    @click="commute.recurring = !commute.recurring"
                    :class="commute.recurring ? 'bg-primary' : 'bg-surface-container-high'"
                    class="relative inline-flex h-6 w-12 items-center rounded-full transition-colors focus:outline-none"
                    type="button"
                  >
                    <span
                      :class="commute.recurring ? 'translate-x-6' : 'translate-x-1'"
                      class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                    />
                  </button>
                  <span class="text-sm font-medium text-on-surface-variant">{{ commute.recurring ? 'Daily recurring' : 'One-time' }}</span>
                </div>
              </div>
            </div>

            <div v-if="commute.recurring" class="space-y-3">
              <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Days of Week</label>
              <div class="flex gap-2 flex-wrap">
                <button
                  v-for="day in weekDays"
                  :key="day.value"
                  @click="toggleDay(day.value)"
                  :class="commute.daysOfWeek.includes(day.value) ? 'bg-primary text-white border-primary' : 'bg-surface-container-low text-on-surface-variant border-surface-dim'"
                  class="px-3 py-2 rounded-full text-xs font-bold border-2 transition-all active:scale-95"
                  type="button"
                >
                  {{ day.label }}
                </button>
              </div>
            </div>

            <div class="pt-2">
              <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase mb-4">Vehicle Details</label>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <input
                    v-model="commute.carMake"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Make (e.g. Toyota)"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <input
                    v-model="commute.carModel"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Model (e.g. Camry)"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <input
                    v-model="commute.carYear"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Year"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <input
                    v-model="commute.plateNumber"
                    class="w-full bg-surface-container-low border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary text-on-surface placeholder:text-surface-dim text-sm font-medium py-2 transition-colors"
                    placeholder="Plate No."
                    type="text"
                    required
                  />
                </div>
              </div>
            </div>

            <div class="pt-6">
              <div v-if="errorMessage" class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg mb-4">
                {{ errorMessage }}
              </div>
              <button
                type="submit"
                :disabled="submitting"
                class="w-full h-14 rounded-lg bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-lg shadow-xl shadow-primary/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                <span v-if="submitting" class="material-symbols-outlined animate-spin">progress_activity</span>
                <span v-else class="material-symbols-outlined">send</span>
                {{ submitting ? (isEditing ? 'Updating Commute' : 'Publish Commute') : (isEditing ? 'Update Commute' : 'Publish Commute') }}
              </button>
            </div>
          </form>
        </div>

        <section class="mt-16">
          <h3 class="font-headline font-bold text-on-surface-variant text-xs tracking-widest uppercase mb-6">Recent Routine</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="bg-white p-5 rounded-xl shadow-sm border border-outline-variant/10">
              <span class="material-symbols-outlined text-primary mb-3">history</span>
              <p class="text-xs font-bold text-on-surface">Maitama ↔ CBD</p>
              <p class="text-[10px] text-on-surface-variant mt-1">Last published: Mon</p>
            </div>
            <div class="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/10">
              <span class="material-symbols-outlined text-secondary mb-3">auto_awesome</span>
              <p class="text-xs font-bold text-on-surface">Auto-Recurring</p>
              <p class="text-[10px] text-on-surface-variant mt-1">Set daily schedule</p>
            </div>
          </div>
        </section>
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
        <a @click.prevent="router.push('/offer-ride')" class="flex flex-col items-center justify-center text-primary bg-primary/5 rounded-xl px-3 py-1 transition-all" href="#">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">directions_car</span>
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
import { api } from '../lib/api';

const router = useRouter();
const route = useRoute();
const submitting = ref(false);
const errorMessage = ref('');

const isEditing = computed(() => route.params.commuteId !== undefined);

const weekDays = [
  { label: 'Mon', value: 'monday' },
  { label: 'Tue', value: 'tuesday' },
  { label: 'Wed', value: 'wednesday' },
  { label: 'Thu', value: 'thursday' },
  { label: 'Fri', value: 'friday' },
  { label: 'Sat', value: 'saturday' },
  { label: 'Sun', value: 'sunday' }
];

const commute = ref({
  startPoint: '',
  destination: '',
  departureTime: '',
  seatsAvailable: 3,
  carMake: '',
  carModel: '',
  carYear: '',
  plateNumber: '',
  shift: 'morning',
  recurring: false,
  daysOfWeek: [] as string[]
});

const toggleDay = (day: string) => {
  const idx = commute.value.daysOfWeek.indexOf(day);
  if (idx === -1) {
    commute.value.daysOfWeek.push(day);
  } else {
    commute.value.daysOfWeek.splice(idx, 1);
  }
};

onMounted(async () => {
  const commuteId = route.params.commuteId as string;
  if (commuteId) {
    try {
      const data = await api.getCommuteById(commuteId);
      // Populate form with existing data
      commute.value = {
        ...data,
        // Ensure daysOfWeek is correctly formatted if it comes as an array or string
        daysOfWeek: Array.isArray(data.daysOfWeek) ? data.daysOfWeek : (data.daysOfWeek ? data.daysOfWeek.split(',') : []),
        seatsAvailable: data.seatsAvailable || 3, // Default if not provided
        shift: data.shift || 'morning', // Default if not provided
        recurring: data.recurring || false // Default if not provided
      };
      // Handle potential empty fields or defaults
      if (!commute.value.departureTime) commute.value.departureTime = '08:00';
      if (!commute.value.carMake) commute.value.carMake = '';
      if (!commute.value.carModel) commute.value.carModel = '';
      if (!commute.value.carYear) commute.value.carYear = '';
      if (!commute.value.plateNumber) commute.value.plateNumber = '';

    } catch (err: any) {
      errorMessage.value = err.message || 'Failed to load commute details.';
    }
  }
});

const handlePublish = async () => {
  submitting.value = true;
  errorMessage.value = '';
  try {
    const commuteId = route.params.commuteId as string;
    const payload = {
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
      type: 'offer', // Assuming this is standard for offers
    };

    if (commuteId) {
      // Update existing commute
      await api.patch(`/api/commutes/${commuteId}`, payload);
      router.push('/home'); // Or wherever appropriate after editing
    } else {
      // Create new commute
      await api.post('/api/commutes', payload);
      router.push('/home');
    }
  } catch (err: any) {
    errorMessage.value = err.message || 'Failed to publish commute';
    submitting.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
