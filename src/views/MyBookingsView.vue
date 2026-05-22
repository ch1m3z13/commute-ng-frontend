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
          <span class="material-symbols-outlined text-4xl text-red-500 mb-4">error_outline</span>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Error</h3>
          <p class="text-on-surface-variant text-sm">{{ error }}</p>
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
        <div v-else>
          <div v-for="booking in bookings" :key="booking.id" class="booking-card bg-white p-6 mb-6 rounded-2xl">
            <div class="flex items-center mb-4">
              <img :src="booking.driverPhotoURL || '/path/to/default/avatar.png'" alt="Driver Avatar" class="w-12 h-12 rounded-full mr-4 object-cover">
              <div>
                <h3 class="text-lg font-headline font-bold text-on-surface">{{ booking.driverName }}</h3>
                <p class="text-sm text-on-surface-variant">{{ booking.departureTime }}</p>
              </div>
            </div>
            <div class="mb-4 text-sm text-on-surface-variant">
              <p><span class="material-symbols-outlined text-primary text-base align-middle mr-1">alt_route</span> {{ booking.startPoint }} to {{ booking.destination }}</p>
            </div>

            <div class="passenger-actions flex justify-around items-center mt-4 pt-4 border-t border-surface-container-lowest">
              <div v-if="booking.status === 'pending' || booking.status === 'accepted'" class="flex justify-around w-full">
                <button @click="completeBooking(booking)" class="complete-btn-passenger flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">task_alt</span> Mark as Completed
                </button>
                <button @click="cancelBooking(booking)" class="cancel-btn-passenger flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">block</span> Cancel Booking
                </button>
              </div>

              <div v-else class="text-center w-full">
                <span class="text-sm font-semibold capitalize" :class="{'text-green-600': booking.status === 'completed', 'text-red-600': booking.status === 'cancelled', 'text-blue-600': booking.status === 'rejected'}">
                  Status: {{ booking.status }}
                </span>
              </div>
            </div>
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
import { api } from '../lib/api';
import type { Booking, MyBookingsResponse } from '../types/api';

const router = useRouter();
const bookings = ref<Booking[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const fetchBookings = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get<MyBookingsResponse>('/api/rides/my-bookings');
    bookings.value = response.rides || [];
  } catch (err: any) {
    console.error('Error fetching ride bookings:', err);
    error.value = err.message || 'Failed to fetch ride bookings. Please try again later.';
  } finally {
    loading.value = false;
  }
};

const performAction = async (booking: Booking, action: 'cancel' | 'complete') => {
  loading.value = true;
  error.value = null;
  try {
    const endpoint = `/api/rides/${booking.id}/${action}`;
    await api.patch(endpoint, {});
    alert(`${action.charAt(0).toUpperCase() + action.slice(1)} booking for ${booking.driverName} successfully!`);
    await fetchBookings();
  } catch (err: any) {
    console.error(`Error performing action '${action}' on booking ${booking.id}:`, err);
    const errorMessage = err.message || 'An unexpected error occurred.';
    error.value = `Failed to ${action} booking. ${errorMessage}`;
    alert(`Failed to ${action} booking for ${booking.driverName}. ${errorMessage}`);
  } finally {
    loading.value = false;
  }
};

const cancelBooking = (booking: Booking) => {
  if (confirm(`Are you sure you want to cancel your booking with ${booking.driverName} for ${booking.departureTime}?`)) {
    performAction(booking, 'cancel');
  }
};

const completeBooking = (booking: Booking) => {
  if (confirm(`Are you sure you want to mark the ride with ${booking.driverName} as completed?`)) {
    performAction(booking, 'complete');
  }
};

onMounted(fetchBookings);
</script>

<style scoped>
ion-content {
  --background: transparent;
}
.booking-card {
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
}
.passenger-actions button {
  margin: 0 4px;
  padding: 8px 12px;
  border-radius: 8px;
  font-weight: bold;
  transition: all 0.2s ease-in-out;
  display: flex;
  align-items: center;
}
.cancel-btn-passenger {
  background-color: #f44336;
  color: white;
}
.complete-btn-passenger {
  background-color: #4CAF50;
  color: white;
}
.action-button-icon {
  margin-right: 8px;
  font-size: 1.2em;
}
</style>
