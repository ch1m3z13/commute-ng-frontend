<template>
  <ion-page>
    <ion-content class="ion-padding">
      <main class="px-6 py-8 max-w-6xl mx-auto">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p class="text-neutral-500 text-sm mt-1">
            Overview of CommuteNG platform activity.
          </p>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div class="stat-card">
            <div class="stat-icon bg-info-soft">
              <span class="material-symbols-rounded">people</span>
            </div>
            <div>
              <p class="text-2xl font-headline font-bold text-neutral-900">
                {{ stats?.totalUsers ?? '—' }}
              </p>
              <p class="text-xs text-neutral-500 font-medium">
                Total Users
              </p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon bg-warning-soft">
              <span class="material-symbols-rounded">pending</span>
            </div>
            <div>
              <p class="text-2xl font-headline font-bold text-neutral-900">
                {{ stats?.pendingVerifications ?? '—' }}
              </p>
              <p class="text-xs text-neutral-500 font-medium">
                Pending Verifications
              </p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon bg-success-soft text-primary">
              <span class="material-symbols-rounded">route</span>
            </div>
            <div>
              <p class="text-2xl font-headline font-bold text-neutral-900">
                {{ stats?.activeCommutes ?? '—' }}
              </p>
              <p class="text-xs text-neutral-500 font-medium">
                Active Commutes
              </p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon bg-purple-100 text-purple-600">
              <span class="material-symbols-rounded">directions_car</span>
            </div>
            <div>
              <p class="text-2xl font-headline font-bold text-neutral-900">
                {{ stats?.activeRides ?? '—' }}
              </p>
              <p class="text-xs text-neutral-500 font-medium">
                Active Rides
              </p>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            class="action-card"
            @click="router.push('/admin/verifications')"
          >
            <span
              class="material-symbols-rounded text-warning-strong"
              style="font-size:32px;"
            >verified</span>
            <div class="text-left">
              <p class="font-semibold text-neutral-900 text-sm">
                Review Verifications
              </p>
              <p class="text-xs text-neutral-500">
                {{ stats?.pendingVerifications ?? 0 }} pending
              </p>
            </div>
            <span class="material-symbols-rounded text-neutral-400 ml-auto">chevron_right</span>
          </button>

          <button
            class="action-card"
            @click="router.push('/admin/users')"
          >
            <span
              class="material-symbols-rounded text-info-strong"
              style="font-size:32px;"
            >manage_accounts</span>
            <div class="text-left">
              <p class="font-semibold text-neutral-900 text-sm">
                Manage Users
              </p>
              <p class="text-xs text-neutral-500">
                {{ stats?.totalUsers ?? 0 }} total
              </p>
            </div>
            <span class="material-symbols-rounded text-neutral-400 ml-auto">chevron_right</span>
          </button>

          <button
            class="action-card"
            @click="router.push('/admin/rides')"
          >
            <span
              class="material-symbols-rounded text-purple-500"
              style="font-size:32px;"
            >history</span>
            <div class="text-left">
              <p class="font-semibold text-neutral-900 text-sm">
                View All Rides
              </p>
              <p class="text-xs text-neutral-500">
                {{ stats?.activeRides ?? 0 }} active
              </p>
            </div>
            <span class="material-symbols-rounded text-neutral-400 ml-auto">chevron_right</span>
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
            Loading dashboard...
          </p>
        </div>

        <!-- Error -->
        <div
          v-if="error"
          class="bg-error-soft-strong border border-error-strong rounded-xl p-4 text-sm text-error-strong"
        >
          {{ error }}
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
import type { AdminStats } from '../../types/api';

const router = useRouter();
const stats = ref<AdminStats | null>(null);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    stats.value = await api.getAdminStats();
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.statusCode === 403) {
      error.value = 'You do not have admin access.';
    } else {
      error.value = 'Failed to load dashboard stats.';
    }
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
ion-content { --background: #f8fafc; }

.stat-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;
}

.action-card:hover {
  border-color: #d1d5db;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
  transform: translateY(-1px);
}
</style>
