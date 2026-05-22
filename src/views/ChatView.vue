<template>
  <ion-page>
    <AppPageHeader title="Messages" />

    <ion-content class="ion-padding">
      <main class="pt-20 px-6 max-w-2xl mx-auto pb-32">
        <section class="mb-8">
          <h1 class="text-3xl font-headline font-extrabold tracking-tight text-primary mb-2">Messages</h1>
          <p class="text-on-surface-variant text-sm">Chat with drivers and passengers after a ride is requested or accepted.</p>
        </section>

        <section class="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 shadow-sm">
          <div class="text-center py-10">
            <div class="w-20 h-20 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-6">
              <span class="material-symbols-outlined text-4xl text-outline" style="font-variation-settings: 'wght' 200;">chat</span>
            </div>
            <h3 class="text-xl font-headline font-bold text-on-surface mb-2">No messages yet</h3>
            <p class="text-on-surface-variant text-sm max-w-sm mx-auto">
              Start a conversation by requesting a ride, accepting a request, or opening a booking thread.
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
              <button
                @click="router.push('/find-ride')"
                class="w-full bg-primary text-white font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform"
              >
                Find a Ride
              </button>
              <button
                @click="router.push('/offer-ride')"
                class="w-full bg-surface-container-highest text-on-surface font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform"
              >
                Offer Ride
              </button>
              <button
                @click="router.push('/my-bookings')"
                class="w-full bg-surface-container-high text-on-surface font-bold py-3 px-4 rounded-xl active:scale-95 transition-transform"
              >
                My Bookings
              </button>
            </div>
          </div>
        </section>

        <section class="mt-8 bg-primary-container/40 rounded-2xl p-5 border border-primary/10">
          <h2 class="text-sm font-bold uppercase tracking-wider text-primary mb-2">Tip</h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            Messages will appear here once a ride is matched. If you are a driver, accepted requests will also become conversation threads.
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
