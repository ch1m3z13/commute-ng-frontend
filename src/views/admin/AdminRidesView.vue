<template>
  <ion-page>
    <ion-content class="ion-padding">
      <main class="px-6 py-8 max-w-6xl mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight">
              All Rides
            </h1>
            <p class="text-neutral-500 text-sm mt-1">
              {{ total }} total rides
            </p>
          </div>
          <button
            class="px-4 py-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all"
            @click="router.push('/admin')"
          >
            Back to Dashboard
          </button>
        </div>

        <!-- Filters -->
        <div class="flex gap-2 mb-6 flex-wrap">
          <button
            v-for="s in statusFilters"
            :key="s.value"
            :class="activeStatus === s.value ? 'bg-primary text-white' : 'bg-surface-solid text-neutral-600 border border-neutral-200 hover:bg-neutral-50'"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            @click="activeStatus = s.value; page = 1; fetchRides()"
          >
            {{ s.label }}
          </button>
        </div>

        <!-- Loading -->
        <div
          v-if="loading"
          class="text-center py-12"
        >
          <div class="relative w-12 h-12 mx-auto">
            <div class="absolute inset-0 rounded-full border-4 border-neutral-200" />
            <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin" />
          </div>
          <p class="text-neutral-500 text-sm mt-4">
            Loading rides...
          </p>
        </div>

        <!-- Error -->
        <div
          v-else-if="error"
          class="bg-error-soft-strong border border-error-strong rounded-xl p-4 text-sm text-error-strong"
        >
          {{ error }}
        </div>

        <!-- Rides Table -->
        <div
          v-else
          class="bg-surface-solid border border-neutral-200 rounded-2xl overflow-hidden"
        >
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-neutral-100 bg-neutral-50">
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Route
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Driver
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Passenger
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Status
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="ride in rides"
                  :key="ride.id"
                  class="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors"
                >
                  <td class="px-4 py-3">
                    <p class="font-medium text-neutral-900 truncate max-w-[200px]">
                      {{ ride.startPoint }} → {{ ride.destination }}
                    </p>
                    <p class="text-xs text-neutral-500">
                      {{ ride.departureTime }}
                    </p>
                  </td>
                  <td class="px-4 py-3">
                    <p class="text-neutral-900">
                      {{ ride.driverName || '—' }}
                    </p>
                    <p class="text-xs text-neutral-500">
                      {{ ride.driverEmail }}
                    </p>
                  </td>
                  <td class="px-4 py-3">
                    <p class="text-neutral-900">
                      {{ ride.passengerName || '—' }}
                    </p>
                    <p class="text-xs text-neutral-500">
                      {{ ride.passengerEmail }}
                    </p>
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="px-2 py-0.5 rounded-full text-xs font-bold"
                      :class="rideStatusClass(ride.status)"
                    >
                      {{ ride.status }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-neutral-500 text-xs">
                    {{ formatDate(ride.createdAt) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div
            v-if="total > pageSize"
            class="flex items-center justify-between px-4 py-3 border-t border-neutral-100 bg-neutral-50/50"
          >
            <p class="text-xs text-neutral-500">
              Showing {{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, total) }} of {{ total }}
            </p>
            <div class="flex gap-2">
              <button
                :disabled="page <= 1"
                class="px-3 py-1.5 text-xs font-semibold border border-neutral-200 rounded-lg hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                @click="page--; fetchRides()"
              >
                Previous
              </button>
              <button
                :disabled="page * pageSize >= total"
                class="px-3 py-1.5 text-xs font-semibold border border-neutral-200 rounded-lg hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                @click="page++; fetchRides()"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../../lib/api';
import type { AdminRide } from '../../types/api';

const router = useRouter();
const rides = ref<AdminRide[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = 20;
const activeStatus = ref('');
const loading = ref(true);
const error = ref('');

const statusFilters = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

function rideStatusClass(status: string): string {
  switch (status) {
    case 'accepted': return 'bg-success-soft text-success-strong';
    case 'pending': return 'bg-warning-soft';
    case 'completed': return 'bg-neutral-200 text-neutral-700';
    case 'cancelled': return 'bg-error-soft text-error-strong';
    case 'rejected': return 'bg-error-soft text-error-strong';
    default: return 'bg-neutral-100 text-neutral-600';
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' });
}

async function fetchRides() {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.getAdminRides({ page: page.value, limit: pageSize, status: activeStatus.value || undefined });
    rides.value = response.rides;
    total.value = response.total;
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.statusCode === 403) {
      error.value = 'Admin access required.';
    } else {
      error.value = 'Failed to load rides.';
    }
  } finally {
    loading.value = false;
  }
}

onMounted(fetchRides);
</script>

<style scoped>
ion-content { --background: #f8fafc; }
.animate-spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
</style>
