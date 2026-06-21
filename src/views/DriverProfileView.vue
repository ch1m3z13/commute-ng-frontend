<template>
  <ion-page>
    <AppPageHeader title="Driver Profile" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <LoadingState
          :loading="loading"
          :error="error"
          error-title="Could not load driver profile"
          :show-retry="false"
          @retry="loadDriver"
        >
          <template v-if="driver">
            <div class="space-y-6">
              <div class="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl shadow-sm">
                <div
                  class="w-20 h-20 rounded-full flex items-center justify-center font-bold text-3xl"
                  style="background: var(--green-100); color: var(--green-700);"
                >
                  {{ initials }}
                </div>
                <div class="flex-1">
                  <p class="font-bold text-on-surface text-2xl">
                    {{ driver.displayName }}
                  </p>
                  <p class="text-on-surface-variant text-base">
                    {{ driver.email }}
                  </p>
                  <span
                    v-if="driver.isVerified"
                    class="text-primary text-xs font-bold flex items-center gap-1 mt-1"
                  >
                    <span
                      class="material-symbols-rounded text-sm"
                      style="font-variation-settings: 'FILL' 1;"
                    >verified</span>
                    Verified Executive
                  </span>
                </div>
              </div>

              <div class="bg-surface-container-low rounded-xl p-6 shadow-sm">
                <h3 class="text-lg font-bold text-on-surface mb-4">
                  Driver Information
                </h3>
                <div class="space-y-3">
                  <div class="flex justify-between text-on-surface-variant">
                    <span class="font-medium">Phone Number</span>
                    <span>{{ driver.phoneNumber || 'N/A' }}</span>
                  </div>
                  <div class="flex justify-between text-on-surface-variant">
                    <span class="font-medium">Rating</span>
                    <div class="flex items-center gap-1">
                      <span
                        class="material-symbols-rounded text-sm"
                        style="color: var(--gold-400); font-variation-settings: 'FILL' 1;"
                      >star</span>
                      <span class="font-bold text-on-surface">{{ driver.rating || 'N/A' }}</span>
                    </div>
                  </div>
                  <div class="flex justify-between text-on-surface-variant">
                    <span class="font-medium">Vehicle</span>
                    <span class="font-bold text-on-surface">{{ driver.vehicle ? `${driver.vehicle.year} ${driver.vehicle.make} ${driver.vehicle.model}` : 'N/A' }}</span>
                  </div>
                  <div class="flex justify-between text-on-surface-variant">
                    <span class="font-medium">Plate Number</span>
                    <span class="font-bold text-on-surface">{{ driver.vehicle?.plateNumber || 'N/A' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div
            v-else
            class="text-center py-20 text-on-surface-variant text-sm"
          >
            No driver profile found.
          </div>
        </LoadingState>

        <div
          v-if="!loading && error"
          class="text-center mt-4"
        >
          <button
            class="px-6 py-3 bg-surface-container-high text-on-surface rounded-xl font-bold text-sm active:scale-95 transition-all"
            @click="router.back()"
          >
            Go Back
          </button>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter, useRoute } from 'vue-router';
import { computed, onMounted } from 'vue';
import { api } from '../lib/api';
import { useAsyncState } from '../composables/useAsyncState';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import LoadingState from '../components/LoadingState.vue';
import type { UserProfile } from '../types/api';

const router = useRouter();
const route = useRoute();

const driverUid = computed(() => route.params.uid as string);

const { data: driver, loading, error, execute: loadDriver } = useAsyncState<UserProfile | null>(
  async () => {
    if (!driverUid.value) {
      throw new Error('No driver ID provided.');
    }
    const result = await api.getUserById(driverUid.value);
    return result.user;
  }
);

const initials = computed(() => {
  if (!driver.value?.displayName) return 'U';
  return driver.value.displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
});

onMounted(loadDriver);
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
