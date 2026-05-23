<template>
  <ion-page>
    <AppPageHeader title="My Bookings" />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary mb-2">My Bookings</h1>
          <p class="text-on-surface-variant text-sm">Track the status of your ride requests.</p>
        </section>

        <div v-if="loading" class="text-center py-16">
          <ion-spinner name="dots" color="primary"></ion-spinner>
          <p class="text-on-surface-variant mt-4">Loading bookings...</p>
        </div>

        <div v-else-if="error" class="text-center py-16">
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Something went wrong</h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">{{ error }}</p>
          <button @click="fetchBookings" class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
            Retry
          </button>
        </div>

        <div v-else-if="bookings.length === 0" class="text-center py-16">
          <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-outline" style="font-variation-settings: 'wght' 200;">calendar_today</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">No bookings yet</h3>
          <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
            Find a ride and request a booking to get started. Once a driver accepts, your trip will appear here.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            <button
              @click="router.push('/find-ride')"
              class="w-full px-6 py-3 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
            >
              Find a Ride
            </button>
            <button
              @click="router.push('/home')"
              class="w-full px-6 py-3 bg-surface-container-highest text-on-surface rounded-xl font-bold text-sm active:scale-95 transition-all"
            >
              Back to Home
            </button>
          </div>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="booking in bookings"
            :key="booking.id"
            class="bg-surface-container-low rounded-xl p-5 border border-outline-variant/10"
          >
            <div class="flex items-center gap-4 mb-3">
              <div class="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg shrink-0">
                {{ booking.driverName?.charAt(0) || 'D' }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-bold text-on-surface truncate">{{ booking.driverName || 'Driver' }}</h3>
                  <span
                    class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0"
                    :class="statusClass(booking.status)"
                  >
                    {{ statusLabel(booking.status) }}
                  </span>
                </div>
                <p class="text-xs text-on-surface-variant mt-0.5">{{ booking.departureTime }}</p>
              </div>
            </div>

            <div class="bg-surface-container-lowest rounded-lg p-3 mb-3 flex items-center gap-3">
              <div class="flex flex-col items-center gap-0.5">
                <span class="material-symbols-outlined text-primary text-base">my_location</span>
                <div class="w-[2px] h-3 bg-outline-variant/30"></div>
                <span class="material-symbols-outlined text-primary text-base" style="font-variation-settings: 'FILL' 1;">location_on</span>
              </div>
              <div class="flex-1 text-sm min-w-0">
                <p class="text-on-surface font-medium truncate">{{ booking.startPoint }}</p>
                <p class="text-on-surface-variant truncate">{{ booking.destination }}</p>
              </div>
              <div class="text-xs text-on-surface-variant shrink-0">
                {{ booking.carYear }} {{ booking.carMake }} {{ booking.carModel }}
              </div>
            </div>

            <div v-if="canAct(booking.status)" class="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant/10">
              <button
                @click="completeBooking(booking)"
                :disabled="actingBookingId === booking.id"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
              >
                <span class="material-symbols-outlined text-sm">task_alt</span>
                {{ actingBookingId === booking.id ? '...' : 'Complete' }}
              </button>
              <button
                @click="cancelBooking(booking)"
                :disabled="actingBookingId === booking.id"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-500 text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
              >
                <span class="material-symbols-outlined text-sm">block</span>
                {{ actingBookingId === booking.id ? '...' : 'Cancel' }}
              </button>
            </div>

            <p v-else-if="booking.status === 'completed'" class="text-xs text-green-700 font-medium pt-3 border-t border-outline-variant/10">
              <span class="material-symbols-outlined text-sm align-middle mr-1">check_circle</span> This ride was completed.
            </p>
            <p v-else-if="booking.status === 'cancelled' || booking.status === 'rejected'" class="text-xs text-on-surface-variant font-medium pt-3 border-t border-outline-variant/10">
              <span class="material-symbols-outlined text-sm align-middle mr-1">cancel</span> This booking was {{ booking.status }}.
            </p>
          </div>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonSpinner } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import { api, ApiClientError } from '../lib/api';
import type { Booking, MyBookingsResponse } from '../types/api';

const router = useRouter();
const bookings = ref<Booking[]>([]);
const loading = ref(true);
const error = ref('');
const actingBookingId = ref<string | null>(null);

function statusClass(status: string): string {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-700';
    case 'auto_suggested': return 'bg-purple-100 text-purple-700';
    case 'accepted': return 'bg-green-100 text-green-700';
    case 'completed': return 'bg-blue-100 text-blue-700';
    default: return 'bg-red-100 text-red-700'; // cancelled / rejected
  }
}

function statusLabel(status: string): string {
  if (status === 'auto_suggested') return 'Suggested';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function canAct(status: string): boolean {
  return status === 'pending' || status === 'accepted' || status === 'auto_suggested';
}

const fetchBookings = async () => {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.get<MyBookingsResponse>('/api/rides/my-bookings');
    bookings.value = response.rides || [];
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to load bookings. Please try again.';
    } else if (err instanceof TypeError) {
      error.value = 'No internet connection. Check your network and try again.';
    } else {
      error.value = 'Failed to load bookings. Please try again.';
    }
  } finally {
    loading.value = false;
  }
};

const performAction = async (booking: Booking, action: 'cancel' | 'complete') => {
  actingBookingId.value = booking.id;
  try {
    await api.patch(`/api/rides/${booking.id}/${action}`, {});
    await fetchBookings();
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = `Failed to ${action} booking. Please try again.`;
    } else {
      error.value = `Failed to ${action} booking. ${err instanceof Error ? err.message : ''}`;
    }
  } finally {
    actingBookingId.value = null;
  }
};

const cancelBooking = (booking: Booking) => {
  performAction(booking, 'cancel');
};

const completeBooking = (booking: Booking) => {
  performAction(booking, 'complete');
};

onMounted(fetchBookings);
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
