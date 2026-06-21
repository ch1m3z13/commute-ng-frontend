<template>
  <ion-page>
    <AppPageHeader title="Activity History" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Activity History
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            View your past commutes, bookings, and ride requests.
          </p>
        </div>

        <section class="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 shadow-sm">
          <div class="text-center py-10">
            <div class="w-20 h-20 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-6">
              <span
                class="material-symbols-rounded text-4xl text-outline"
                style="font-variation-settings: 'wght' 200;"
              >history</span>
            </div>
            <h3 class="text-xl font-headline font-bold text-on-surface mb-2">
              No activity yet
            </h3>
            <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
              Your commute history will appear here once you start booking or offering rides.
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
              <button
                class="w-full bg-primary text-white font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform"
                @click="router.push('/find-ride')"
              >
                Find a Ride
              </button>
              <button
                class="w-full bg-surface-container-highest text-on-surface font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform"
                @click="router.push('/offer-ride')"
              >
                Offer Ride
              </button>
              <button
                class="w-full bg-surface-container-high text-on-surface font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform"
                @click="router.push('/my-bookings')"
              >
                My Bookings
              </button>
            </div>
          </div>
        </section>

        <section class="mt-8 bg-primary-container/40 rounded-2xl p-5 border border-primary/10">
          <h2 class="text-sm font-bold uppercase tracking-wider text-primary mb-2">
            What appears here
          </h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Completed commutes, cancelled bookings, accepted requests, and trip updates will be listed here once backend activity history is enabled.
          </p>
        </section>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
