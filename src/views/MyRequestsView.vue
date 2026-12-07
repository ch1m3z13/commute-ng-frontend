<template>
  <ion-page>
    <AppPageHeader title="My Requests" />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary mb-2">
            My Requests
          </h1>
          <p class="text-on-surface-variant text-sm">
            Manage ride requests from passengers.
          </p>
        </section>

        <LoadingState
          :loading="loading"
          :error="error"
          loading-text="Loading requests..."
          @retry="fetchRequests"
        >
          <div
            v-if="requests.length === 0"
            class="text-center py-16"
          >
            <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-6">
              <span
                class="material-symbols-rounded text-4xl text-outline"
                style="font-variation-settings: 'wght' 200;"
              >inbox</span>
            </div>
            <h3 class="text-xl font-headline font-bold text-on-surface mb-2">
              No pending requests
            </h3>
            <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
              When passengers request to join your rides, they'll appear here. You can also publish a ride to start receiving requests.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <button
                class="w-full px-6 py-3 primary-gradient text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
                @click="router.push('/offer-ride')"
              >
                Offer a Ride
              </button>
              <button
                class="w-full px-6 py-3 bg-surface-container-highest text-on-surface rounded-xl font-bold text-sm active:scale-95 transition-all"
                @click="router.push('/home')"
              >
                Back to Home
              </button>
            </div>
          </div>

          <div
            v-else
            class="space-y-4"
          >
            <div
              v-for="request in requests"
              :key="request.id"
              class="bg-surface-container-low rounded-xl p-5 border border-outline-variant/10"
            >
              <div class="flex items-center gap-4 mb-3">
                <div class="w-11 h-11 rounded-full bg-secondary flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {{ request.passengerName?.charAt(0) || 'P' }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <h3 class="text-base font-bold text-on-surface truncate">
                      {{ request.passengerName }}
                    </h3>
                    <span
                      v-if="request.status !== 'completed' && request.status !== 'cancelled' && request.status !== 'rejected'"
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0"
                      :class="request.status === 'auto_suggested' ? 'badge-suggested' : 'badge-pending'"
                    >
                      {{ request.status === 'auto_suggested' ? 'Suggested' : 'Pending' }}
                    </span>
                  </div>
                  <p class="text-xs text-on-surface-variant mt-0.5">
                    {{ request.departureTime }}
                  </p>
                </div>
              </div>

              <div class="bg-surface-container-lowest rounded-lg p-3 mb-3 flex items-center gap-3">
                <div class="flex flex-col items-center gap-0.5">
                  <span class="material-symbols-rounded text-primary text-base">my_location</span>
                  <div class="w-[2px] h-3 bg-outline-variant/30" />
                  <span
                    class="material-symbols-rounded text-primary text-base"
                    style="font-variation-settings: 'FILL' 1;"
                  >location_on</span>
                </div>
                <div class="flex-1 text-sm min-w-0">
                  <p class="text-on-surface font-medium truncate">
                    {{ request.startPoint }}
                  </p>
                  <p class="text-on-surface-variant truncate">
                    {{ request.destination }}
                  </p>
                </div>
              </div>

              <div
                v-if="request.status === 'auto_suggested'"
                class="mb-3 flex items-center gap-2 px-3 py-2 rounded-lg"
                style="background: var(--green-50);"
              >
                <span class="material-symbols-rounded text-primary text-sm">auto_awesome</span>
                <span class="text-[11px] font-semibold text-primary uppercase tracking-wider">Auto-Suggested Match</span>
                <span
                  v-if="request.matchScore"
                  class="text-[11px] text-on-surface-variant ml-auto"
                >
                  {{ matchScoreToPercent(request.matchScore) }}% match
                </span>
              </div>

              <div
                v-if="canAct(request.status)"
                class="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant/10"
              >
                <button
                  :disabled="actingRequestId === request.id"
                  class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-error text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
                  @click="rejectRide(request)"
                >
                  <span class="material-symbols-rounded text-sm">cancel</span>
                  {{ actingRequestId === request.id ? '...' : 'Reject' }}
                </button>
                <button
                  :disabled="actingRequestId === request.id"
                  class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
                  @click="acceptRide(request)"
                >
                  <span class="material-symbols-rounded text-sm">check_circle</span>
                  {{ actingRequestId === request.id ? '...' : 'Accept' }}
                </button>
              </div>

              <div
                v-else-if="request.status === 'accepted'"
                class="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant/10"
              >
                <button
                  class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-highest text-on-surface font-bold text-xs active:scale-95 transition-all"
                  @click="messageRide(request)"
                >
                  <span class="material-symbols-rounded text-sm">chat</span>
                  Message
                </button>
                <button
                  :disabled="actingRequestId === request.id"
                  class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-error text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
                  @click="cancelRide(request)"
                >
                  <span class="material-symbols-rounded text-sm">block</span>
                  {{ actingRequestId === request.id ? '...' : 'Cancel' }}
                </button>
                <button
                  :disabled="actingRequestId === request.id"
                  class="flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
                  style="background: var(--green-600); color: #fff;"
                  @click="completeRide(request)"
                >
                  <span class="material-symbols-rounded text-sm">task_alt</span>
                  {{ actingRequestId === request.id ? '...' : 'Complete' }}
                </button>
              </div>

              <div
                v-else-if="request.status === 'completed'"
                class="pt-3 border-t border-outline-variant/10 space-y-2"
              >
                <p class="text-xs text-success-strong font-medium">
                  <span class="material-symbols-rounded text-sm align-middle mr-1">check_circle</span> This ride was completed.
                </p>
                <RatingPrompt
                  :ride-id="request.id"
                  :counterparty-name="request.passengerName"
                />
                <button
                  class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-highest text-on-surface font-bold text-xs active:scale-95 transition-all"
                  @click="messageRide(request)"
                >
                  <span class="material-symbols-rounded text-sm">chat</span>
                  Message
                </button>
              </div>
              <p
                v-else-if="request.status === 'cancelled' || request.status === 'rejected'"
                class="text-xs text-on-surface-variant font-medium pt-3 border-t border-outline-variant/10"
              >
                <span class="material-symbols-rounded text-sm align-middle mr-1">cancel</span> This request was {{ request.status }}.
              </p>
            </div>
          </div>
        </LoadingState>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import LoadingState from '../components/LoadingState.vue';
import RatingPrompt from '../components/RatingPrompt.vue';
import type { RideRequest, RideAction } from '../types/api';

function matchScoreToPercent(score: number): number {
  return Math.max(0, Math.min(100, Math.round(100 - (score / 50))));
}

function canAct(status: string): boolean {
  return status === 'pending' || status === 'auto_suggested';
}

const router = useRouter();
const requests = ref<RideRequest[]>([]);
const loading = ref(true);
const error = ref('');
const actingRequestId = ref<string | null>(null);

const fetchRequests = async () => {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.getMyRequests();
    requests.value = response.rides || [];
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to load requests. Please try again.';
    } else if (err instanceof TypeError) {
      error.value = 'No internet connection. Check your network and try again.';
    } else {
      error.value = 'Failed to load requests. Please try again.';
    }
  } finally {
    loading.value = false;
  }
};

const performAction = async (ride: RideRequest, action: 'accept' | 'reject' | 'complete' | 'cancel') => {
  actingRequestId.value = ride.id;
  error.value = '';
  try {
    await api.performRideAction(ride.id, action as RideAction);
    await fetchRequests();
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = `Failed to ${action} request. Please try again.`;
    } else {
      error.value = `Failed to ${action} request. ${err instanceof Error ? err.message : ''}`;
    }
  } finally {
    actingRequestId.value = null;
  }
};

const acceptRide = (ride: RideRequest) => {
  performAction(ride, 'accept');
};

const rejectRide = (ride: RideRequest) => {
  performAction(ride, 'reject');
};

const completeRide = (ride: RideRequest) => {
  performAction(ride, 'complete');
};

// Chat threads are keyed by ride id; open the conversation from the request card.
const messageRide = (ride: RideRequest) => {
  router.push(`/chat/${ride.id}`);
};

const cancelRide = (ride: RideRequest) => {
  performAction(ride, 'cancel');
};

onMounted(fetchRequests);
</script>

<style scoped>
ion-content {
  --background: transparent;
}

.badge-pending   { background: var(--gold-100);    color: var(--gold-600);    padding: 2px 10px; border-radius: 9999px; }
.badge-suggested { background: var(--green-50);    color: var(--green-700);   padding: 2px 10px; border-radius: 9999px; }
</style>
