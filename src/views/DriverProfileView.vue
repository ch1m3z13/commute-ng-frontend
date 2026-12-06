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
                <!-- Verified headshot (approved face), or explicit no-photo state -- never a random initial -->
                <div
                  class="relative w-20 h-20 rounded-full shrink-0 overflow-hidden border-2"
                  :style="driver.photoURL
                    ? (driver.isVerified
                        ? 'border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-soft);'
                        : 'border-color: var(--outline-variant);')
                    : 'border-color: var(--outline-variant);'"
                >
                  <template v-if="driver.photoURL">
                    <img
                      :src="driver.photoURL"
                      :alt="`${driver.displayName}'s profile photo`"
                      class="w-full h-full object-cover"
                      loading="lazy"
                    >
                    <span
                      v-if="driver.isVerified"
                      class="absolute bottom-0 right-0 material-symbols-rounded text-primary"
                      style="font-size:16px; font-variation-settings: 'FILL' 1; background:
                        var(--surface-container-low); border-radius:50%;"
                    >verified</span>
                  </template>
                  <template v-else>
                    <div class="w-full h-full flex items-center justify-center text-neutral-400">
                      <span
                        class="material-symbols-rounded"
                        style="font-size:32px;"
                      >person_off</span>
                    </div>
                  </template>
                </div>
                <div class="flex-1 min-w-0">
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
                    {{ driver.photoURL ? 'Verified Executive' : 'Verified (no photo)' }}
                  </span>
                  <span
                    v-else-if="!driver.photoURL"
                    class="text-neutral-500 text-xs flex items-center gap-1 mt-1"
                  >
                    <span
                      class="material-symbols-rounded text-sm"
                    >person_off</span>
                    No verified profile photo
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
import type { PublicDriverProfile } from '../types/api';

const router = useRouter();
const route = useRoute();

const driverUid = computed(() => route.params.uid as string);

const { data: driver, loading, error, execute: loadDriver } = useAsyncState<PublicDriverProfile | null>(
  async () => {
    if (!driverUid.value) {
      throw new Error('No driver ID provided.');
    }
    const result = await api.getDriverProfile(driverUid.value);
    return result.driver;
  }
);

onMounted(loadDriver);
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
