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
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary mb-2">My Requests</h1>
          <p class="text-on-surface-variant text-sm">Manage ride requests from passengers.</p>
        </section>

        <div v-if="loading" class="text-center py-16">
          <ion-spinner name="dots" color="primary"></ion-spinner>
          <p class="text-on-surface-variant mt-4">Loading requests...</p>
        </div>
        <div v-else-if="error" class="text-center py-16">
          <span class="material-symbols-outlined text-4xl text-red-500 mb-4">error_outline</span>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Error</h3>
          <p class="text-on-surface-variant text-sm">{{ error }}</p>
        </div>
        <div v-else-if="requests.length === 0" class="text-center py-16">
          <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-outline" style="font-variation-settings: 'wght' 200;">inbox</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">No pending requests</h3>
          <p class="text-on-surface-variant text-sm">When passengers request to join your rides, they'll appear here.</p>
        </div>
        <div v-else>
          <div v-for="request in requests" :key="request.id" class="request-card bg-white p-6 mb-6 rounded-2xl">
            <div class="flex items-center mb-4">
              <img :src="request.passengerPhotoURL || '/path/to/default/avatar.png'" alt="Passenger Avatar" class="w-12 h-12 rounded-full mr-4 object-cover">
              <div>
                <h3 class="text-lg font-headline font-bold text-on-surface">{{ request.passengerName }}</h3>
                <p class="text-sm text-on-surface-variant">{{ request.departureTime }}</p>
              </div>
            </div>
            <div class="mb-4 text-sm text-on-surface-variant">
              <p><span class="material-symbols-outlined text-primary text-base align-middle mr-1">alt_route</span> {{ request.startPoint }} to {{ request.destination }}</p>
            </div>

            <div class="driver-actions flex justify-around items-center mt-4 pt-4 border-t border-surface-container-lowest">
              <!-- Actions for Pending Requests -->
              <div v-if="request.status === 'pending'" class="flex justify-around w-full">
                <button @click="acceptRide(request)" class="accept-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">check_circle</span> Accept
                </button>
                <button @click="rejectRide(request)" class="reject-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">cancel</span> Reject
                </button>
              </div>

              <!-- Actions for Accepted Requests -->
              <div v-else-if="request.status === 'accepted'" class="flex justify-around w-full">
                <button @click="completeRide(request)" class="complete-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">task_alt</span> Complete
                </button>
                <button @click="cancelRide(request)" class="cancel-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">block</span> Cancel
                </button>
              </div>

              <!-- Display status for other states -->
              <div v-else class="text-center w-full">
                <span class="text-sm font-semibold capitalize" :class="{'text-green-600': request.status === 'completed', 'text-red-600': request.status === 'cancelled', 'text-blue-600': request.status === 'rejected'}">
                  Status: {{ request.status }}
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

interface RideRequest {
  id: string;
  commuteId: string;
  passengerUid: string;
  passengerName: string;
  passengerPhotoURL: string | null;
  startPoint: string;
  destination: string;
  departureTime: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  // Add other relevant properties if returned by the API
}

const router = useRouter();
const requests = ref<RideRequest[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const fetchRequests = async () => {
  loading.value = true;
  error.value = null;
  try {
    // Ensure the API response structure matches the interface
    const response = await api.get<{ rides: RideRequest[] }>('/api/rides/my-requests');
    requests.value = response.rides || [];
  } catch (err: any) {
    console.error('Error fetching ride requests:', err);
    // Provide a more user-friendly error message
    error.value = err.response?.data?.error || 'Failed to fetch ride requests. Please try again later.';
  } finally {
    loading.value = false;
  }
};

const performAction = async (rideId: string, action: 'accept' | 'reject' | 'complete' | 'cancel', passengerName: string, departureTime: string) => {
  loading.value = true; // Show loading indicator during action
  error.value = null;
  try {
    const endpoint = `/api/rides/${rideId}/${action}`;
    // Assuming the backend handles the status update and returns the updated ride object or a success message
    await api.patch(endpoint, {}); 

    // Use browser's built-in alert for simplicity as per previous implementation
    alert(`${action.charAt(0).toUpperCase() + action.slice(1)} ride request for ${passengerName} successful!`);

    // Refresh the list of requests to reflect the change
    await fetchRequests();

  } catch (err: any) {
    console.error(`Error performing action '${action}' on ride ${rideId}:`, err);
    const errorMessage = err.response?.data?.error || 'An unexpected error occurred.';
    error.value = `Failed to ${action} ride request. ${errorMessage}`;
    alert(`Failed to ${action} ride request for ${passengerName}. ${errorMessage}`);
  } finally {
    loading.value = false; // Hide loading indicator
  }
};

// Action handlers
const acceptRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to accept the ride request from ${ride.passengerName} for ${ride.departureTime}?`)) {
    performAction(ride.id, 'accept', ride.passengerName, ride.departureTime);
  }
};

const rejectRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to reject the ride request from ${ride.passengerName} for ${ride.departureTime}?`)) {
    performAction(ride.id, 'reject', ride.passengerName, ride.departureTime);
  }
};

const completeRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to mark the ride with ${ride.passengerName} as completed?`)) {
    performAction(ride.id, 'complete', ride.passengerName, ride.departureTime);
  }
};

const cancelRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to cancel the ride with ${ride.passengerName}?`)) {
    performAction(ride.id, 'cancel', ride.passengerName, ride.departureTime);
  }
};

onMounted(fetchRequests);
</script>

<style scoped>
ion-content {
  --background: transparent;
}
.request-card {
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
}
.driver-actions button {
  margin: 0 4px;
  padding: 8px 12px;
  border-radius: 8px;
  font-weight: bold;
  transition: all 0.2s ease-in-out;
  display: flex; /* Use flex for icon alignment */
  align-items: center;
}
.accept-btn {
  background-color: #4CAF50; /* Green */
  color: white;
}
.reject-btn {
  background-color: #f44336; /* Red */
  color: white;
}
.complete-btn, .cancel-btn {
  background-color: #ff9800; /* Orange */
  color: white;
}
.action-button-icon {
  margin-right: 8px;
  font-size: 1.2em;
}
</style>