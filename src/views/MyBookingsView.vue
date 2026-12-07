<template>
  <ion-page>
    <AppPageHeader title="My Bookings" />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary mb-2">
            My Bookings
          </h1>
          <p class="text-on-surface-variant text-sm">
            Track the status of your ride requests.
          </p>
        </section>

        <div
          v-if="loading"
          class="text-center py-16"
        >
          <ion-spinner
            name="dots"
            color="primary"
          />
          <p class="text-on-surface-variant mt-4">
            Loading bookings...
          </p>
        </div>

        <div
          v-else-if="error"
          class="text-center py-16"
        >
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-rounded text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">
            Something went wrong
          </h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">
            {{ error }}
          </p>
          <button
            class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
            @click="fetchBookings"
          >
            Retry
          </button>
        </div>

        <div
          v-else-if="bookings.length === 0"
          class="text-center py-16"
        >
          <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mx-auto mb-6">
            <span
              class="material-symbols-rounded text-4xl text-outline"
              style="font-variation-settings: 'wght' 200;"
            >calendar_today</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">
            No bookings yet
          </h3>
          <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
            Find a ride and request a booking to get started. Once a driver accepts, your trip will appear here.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            <button
              class="w-full px-6 py-3 primary-gradient text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
              @click="router.push('/find-ride')"
            >
              Find a Ride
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
            v-for="booking in bookings"
            :key="booking.id"
            class="bg-surface-container-low rounded-xl p-5 border border-outline-variant/10"
          >
            <div class="flex items-center gap-4 mb-3">
              <div
                class="w-11 h-11 rounded-full flex items-center justify-center font-bold text-lg shrink-0"
                style="background: var(--green-100); color: var(--green-700);"
              >
                {{ booking.driverName?.charAt(0) || 'D' }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-bold text-on-surface truncate">
                    {{ booking.driverName || 'Driver' }}
                  </h3>
                  <span
                    class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0"
                    :class="statusClass(booking.status)"
                  >
                    {{ statusLabel(booking.status) }}
                  </span>
                </div>
                <p class="text-xs text-on-surface-variant mt-0.5">
                  {{ booking.departureTime }}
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
                  {{ booking.startPoint }}
                </p>
                <p class="text-on-surface-variant truncate">
                  {{ booking.destination }}
                </p>
              </div>
              <div class="text-xs text-on-surface-variant shrink-0">
                {{ booking.carYear }} {{ booking.carMake }} {{ booking.carModel }}
              </div>
            </div>

            <div
              v-if="canAct(booking.status)"
              class="flex items-center justify-end gap-2 pt-3 border-t border-outline-variant/10"
            >
              <button
                v-if="booking.status === 'accepted'"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-highest text-on-surface font-bold text-xs active:scale-95 transition-all"
                @click="messageBooking(booking)"
              >
                <span class="material-symbols-rounded text-sm">chat</span>
                Message
              </button>
              <button
                :disabled="actingBookingId === booking.id"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
                @click="completeBooking(booking)"
              >
                <span class="material-symbols-rounded text-sm">task_alt</span>
                {{ actingBookingId === booking.id ? '...' : 'Complete' }}
              </button>
              <button
                :disabled="actingBookingId === booking.id"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-error text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
                @click="cancelBooking(booking)"
              >
                <span class="material-symbols-rounded text-sm">block</span>
                {{ actingBookingId === booking.id ? '...' : 'Cancel' }}
              </button>
            </div>

            <div
              v-else-if="booking.status === 'completed'"
              class="pt-3 border-t border-outline-variant/10 space-y-2"
            >
              <p class="text-xs text-success-strong font-medium">
                <span class="material-symbols-rounded text-sm align-middle mr-1">check_circle</span> This ride was completed.
              </p>
              <RatingPrompt
                :ride-id="booking.id"
                :counterparty-name="booking.driverName"
              />
              <button
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-highest text-on-surface font-bold text-xs active:scale-95 transition-all"
                @click="messageBooking(booking)"
              >
                <span class="material-symbols-rounded text-sm">chat</span>
                Message
              </button>
            </div>
            <p
              v-else-if="booking.status === 'cancelled' || booking.status === 'rejected'"
              class="text-xs text-on-surface-variant font-medium pt-3 border-t border-outline-variant/10"
            >
              <span class="material-symbols-rounded text-sm align-middle mr-1">cancel</span> This booking was {{ booking.status }}.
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
import RatingPrompt from '../components/RatingPrompt.vue';
import { api, ApiClientError } from '../lib/api';
import type { Booking } from '../types/api';

const router = useRouter();
const bookings = ref<Booking[]>([]);
const loading = ref(true);
const error = ref('');
const actingBookingId = ref<string | null>(null);

function statusClass(status: string): string {
  switch (status) {
    case 'pending': return 'badge-pending';
    case 'auto_suggested': return 'badge-suggested';
    case 'accepted': return 'badge-active';
    case 'completed': return 'badge-completed';
    default: return 'badge-cancelled';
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
    const response = await api.getMyBookings();
    bookings.value = response.rides || [];
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to load bookings. Please try again.';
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
    await api.performRideAction(booking.id, action);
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

// The chat thread is keyed by ride id; open it straight from the booking card.
const messageBooking = (booking: Booking) => {
  router.push(`/chat/${booking.id}`);
};

onMounted(fetchBookings);
</script>

<style scoped>
ion-content {
  --background: transparent;
}

.badge-active     { background: var(--green-100);  color: var(--green-700); padding: 2px 10px; border-radius: 9999px; }
.badge-pending    { background: var(--gold-100);   color: var(--gold-600);  padding: 2px 10px; border-radius: 9999px; }
.badge-suggested  { background: var(--green-50);   color: var(--green-700); padding: 2px 10px; border-radius: 9999px; }
.badge-completed  { background: var(--neutral-200); color: var(--neutral-700); padding: 2px 10px; border-radius: 9999px; }
.badge-cancelled  { background: #FEE2E2; color: var(--color-error); padding: 2px 10px; border-radius: 9999px; }
</style>
