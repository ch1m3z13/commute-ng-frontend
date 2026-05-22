<template>
  <ion-page>
    <AppPageHeader title="My Requests" />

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
          <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
            When passengers request to join your rides, they'll appear here. You can also publish a ride to start receiving requests.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            <button
              @click="router.push('/offer-ride')"
              class="w-full px-6 py-3 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
            >
              Offer a Ride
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
              <div v-if="request.status === 'auto_suggested'" class="w-full">
                <div class="flex items-center gap-2 mb-3 px-1">
                  <span class="material-symbols-outlined text-primary text-sm">auto_awesome</span>
                  <span class="text-[10px] font-bold text-primary uppercase tracking-wider">Auto-Suggested Match</span>
                  <span v-if="request.matchScore" class="text-[10px] text-on-surface-variant ml-auto">
                    {{ matchScoreToPercent(request.matchScore) }}% match
                  </span>
                </div>
                <div class="flex justify-around w-full">
                  <button @click="acceptRide(request)" class="accept-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                    <span class="material-symbols-outlined action-button-icon">check_circle</span> Accept
                  </button>
                  <button @click="rejectRide(request)" class="reject-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                    <span class="material-symbols-outlined action-button-icon">cancel</span> Reject
                  </button>
                </div>
              </div>

              <div v-else-if="request.status === 'pending'" class="flex justify-around w-full">
                <button @click="acceptRide(request)" class="accept-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">check_circle</span> Accept
                </button>
                <button @click="rejectRide(request)" class="reject-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">cancel</span> Reject
                </button>
              </div>

              <div v-else-if="request.status === 'accepted'" class="flex justify-around w-full">
                <button @click="completeRide(request)" class="complete-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">task_alt</span> Complete
                </button>
                <button @click="cancelRide(request)" class="cancel-btn flex items-center px-4 py-2 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                  <span class="material-symbols-outlined action-button-icon">block</span> Cancel
                </button>
              </div>

              <div v-else class="text-center w-full">
                <span class="text-sm font-semibold capitalize" :class="{'text-green-600': request.status === 'completed', 'text-red-600': request.status === 'cancelled', 'text-blue-600': request.status === 'rejected'}">
                  Status: {{ request.status }}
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
import { api } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import type { RideRequest, MyRequestsResponse } from '../types/api';

function matchScoreToPercent(score: number): number {
  return Math.max(0, Math.min(100, Math.round(100 - (score / 50))));
}

const router = useRouter();
const requests = ref<RideRequest[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const fetchRequests = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get<MyRequestsResponse>('/api/rides/my-requests');
    requests.value = response.rides || [];
  } catch (err: any) {
    console.error('Error fetching ride requests:', err);
    error.value = err.message || 'Failed to fetch ride requests. Please try again later.';
  } finally {
    loading.value = false;
  }
};

const performAction = async (ride: RideRequest, action: 'accept' | 'reject' | 'complete' | 'cancel') => {
  loading.value = true;
  error.value = null;
  try {
    const endpoint = `/api/rides/${ride.id}/${action}`;
    await api.patch(endpoint, {});
    alert(`${action.charAt(0).toUpperCase() + action.slice(1)} ride request for ${ride.passengerName} successful!`);
    await fetchRequests();
  } catch (err: any) {
    console.error(`Error performing action '${action}' on ride ${ride.id}:`, err);
    const errorMessage = err.message || 'An unexpected error occurred.';
    error.value = `Failed to ${action} ride request. ${errorMessage}`;
    alert(`Failed to ${action} ride request for ${ride.passengerName}. ${errorMessage}`);
  } finally {
    loading.value = false;
  }
};

const acceptRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to accept the ride request from ${ride.passengerName} for ${ride.departureTime}?`)) {
    performAction(ride, 'accept');
  }
};

const rejectRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to reject the ride request from ${ride.passengerName} for ${ride.departureTime}?`)) {
    performAction(ride, 'reject');
  }
};

const completeRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to mark the ride with ${ride.passengerName} as completed?`)) {
    performAction(ride, 'complete');
  }
};

const cancelRide = (ride: RideRequest) => {
  if (confirm(`Are you sure you want to cancel the ride with ${ride.passengerName}?`)) {
    performAction(ride, 'cancel');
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
  display: flex;
  align-items: center;
}
.accept-btn {
  background-color: #4CAF50;
  color: white;
}
.reject-btn {
  background-color: #f44336;
  color: white;
}
.complete-btn, .cancel-btn {
  background-color: #ff9800;
  color: white;
}
.action-button-icon {
  margin-right: 8px;
  font-size: 1.2em;
}
</style>
