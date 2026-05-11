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
          <p class="text-on-surface-variant text-sm">Find a ride and request a booking to get started.</p>
          <button
            @click="router.push('/find-ride')"
            class="mt-6 px-6 py-3 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            Find a Ride
          </button>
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
              <!-- Actions for Active Bookings -->
              <div v-if="booking.status === 'pending' || booking.status === 'accepted'" class="flex justify-around w-full">
                <button @click="completeBooking(booking)" class="complete-btn-passenger flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">task_alt</span> Mark as Completed
                </button>
                <button @click="cancelBooking(booking)" class="cancel-btn-passenger flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">block</span> Cancel Booking
                </button>
              </div>

              <!-- Display status for other states -->
              <div v-else class="text-center w-full">
                <span class="text-sm font-semibold capitalize" :class="{'text-green-600': booking.status === 'completed', 'text-red-600': booking.status === 'cancelled', 'text-blue-600': booking.status === 'rejected'}">
                  Status: {{ booking.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)] z-50 rounded-t-2xl">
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
import { IonPage, IonContent, IonSpinner } from '@ionic/vue'; // Added IonSpinner
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api } from '../lib/api';

interface Booking {
  id: string;
  commuteId: string;
  driverUid: string;
  driverName: string;
  driverPhotoURL: string | null;
  startPoint: string;
  destination: string;
  departureTime: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  // Add other relevant properties if returned by the API
}

const router = useRouter();
const bookings = ref<Booking[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const fetchBookings = async () => {
  loading.value = true;
  error.value = null;
  try {
    // Ensure the API response structure matches the interface
    const response = await api.get<{ rides: Booking[] }>('/api/rides/my-bookings');
    bookings.value = response.rides || [];
  } catch (err: any) {
    console.error('Error fetching ride bookings:', err);
    // Provide a more user-friendly error message
    error.value = err.response?.data?.error || 'Failed to fetch ride bookings. Please try again later.';
  } finally {
    loading.value = false;
  }
};

const performAction = async (bookingId: string, action: 'cancel' | 'complete', driverName: string, departureTime: string) => {
  loading.value = true; // Show loading indicator during action
  error.value = null;
  try {
    const endpoint = `/api/rides/${bookingId}/${action}`;
    // Assuming the backend handles the status update and returns the updated booking object or a success message
    await api.patch(endpoint, {});

    // Use browser's built-in alert for simplicity as per previous implementation
    alert(`${action.charAt(0).toUpperCase() + action.slice(1)} booking for ${driverName} successfully!`);

    // Refresh the list of bookings to reflect the change
    await fetchBookings();

  } catch (err: any) {
    console.error(`Error performing action '${action}' on booking ${bookingId}:`, err);
    const errorMessage = err.response?.data?.error || 'An unexpected error occurred.';
    error.value = `Failed to ${action} booking. ${errorMessage}`;
    alert(`Failed to ${action} booking for ${driverName}. ${errorMessage}`);
  } finally {
    loading.value = false; // Hide loading indicator
  }
};

// Action handlers
const cancelBooking = (booking: Booking) => {
  if (confirm(`Are you sure you want to cancel your booking with ${booking.driverName} for ${booking.departureTime}?`)) {
    performAction(booking.id, 'cancel', booking.driverName, booking.departureTime);
  }
};

const completeBooking = (booking: Booking) => {
  if (confirm(`Are you sure you want to mark the ride with ${booking.driverName} as completed?`)) {
    performAction(booking.id, 'complete', booking.driverName, booking.departureTime);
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
  display: flex; /* Use flex for icon alignment */
  align-items: center;
}
.cancel-btn-passenger {
  background-color: #f44336; /* Red */
  color: white;
}
.complete-btn-passenger {
  background-color: #4CAF50; /* Green */
  color: white;
}
.action-button-icon {
  margin-right: 8px;
  font-size: 1.2em;
}
</style>