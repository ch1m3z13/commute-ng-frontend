<template>
  <ion-page>
    <AppPageHeader title="Support & Guidelines" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Support & Guidelines
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Everything you need to know for a safe, smooth commute.
          </p>
        </div>

        <div class="space-y-8">
          <section class="bg-surface-container-low p-6 rounded-2xl">
            <div class="flex items-center gap-3 mb-4">
              <div class="bg-primary/10 p-2 rounded-lg">
                <span class="material-symbols-rounded text-primary">verified_user</span>
              </div>
              <h2 class="text-xl font-headline font-bold text-on-surface">
                Trust & Safety
              </h2>
            </div>
            <ul class="space-y-3 text-on-surface-variant font-body text-sm">
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                All drivers are verified professionals — no exceptions.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Never share your phone number before a ride is confirmed.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                If the vehicle or driver doesn't match the app details, do not board.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Report any issues immediately via the in-app support channel.
              </li>
            </ul>
          </section>

          <section class="bg-surface-container-low p-6 rounded-2xl">
            <div class="flex items-center gap-3 mb-4">
              <div class="bg-primary/10 p-2 rounded-lg">
                <span class="material-symbols-rounded text-primary">schedule</span>
              </div>
              <h2 class="text-xl font-headline font-bold text-on-surface">
                Ride Etiquette
              </h2>
            </div>
            <ul class="space-y-3 text-on-surface-variant font-body text-sm">
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Be at your pickup point at least 5 minutes before the scheduled time.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Keep conversation respectful and professional.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                No food or smoking in the vehicle unless the driver permits.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Cancel rides at least 1 hour in advance if your plans change.
              </li>
            </ul>
          </section>

          <section class="bg-surface-container-low p-6 rounded-2xl">
            <div class="flex items-center gap-3 mb-4">
              <div class="bg-primary/10 p-2 rounded-lg">
                <span class="material-symbols-rounded text-primary">local_offer</span>
              </div>
              <h2 class="text-xl font-headline font-bold text-on-surface">
                Pricing & Payment
              </h2>
            </div>
            <ul class="space-y-3 text-on-surface-variant font-body text-sm">
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                CommuteNG takes no commission on rides — this is a carpool network, not a taxi service.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Drivers set their own contribution amount per ride — clarify before booking.
              </li>
              <li class="flex items-start gap-3">
                <span class="material-symbols-rounded text-primary text-base shrink-0 mt-0.5">check_circle</span>
                Payment is exchanged directly between driver and passenger — cash or transfer.
              </li>
            </ul>
          </section>

          <section class="bg-surface-container-low p-6 rounded-2xl">
            <div class="flex items-center gap-3 mb-4">
              <div class="bg-primary/10 p-2 rounded-lg">
                <span class="material-symbols-rounded text-primary">help</span>
              </div>
              <h2 class="text-xl font-headline font-bold text-on-surface">
                Need Help?
              </h2>
            </div>
            <p class="text-on-surface-variant font-body text-sm mb-4">
              For account issues, ride disputes, or urgent support, contact our team:
            </p>
            <div class="bg-surface-container-lowest rounded-xl p-4 space-y-2">
              <p class="text-on-surface font-body font-semibold text-sm">
                CommuteNG Support
              </p>
              <p class="text-on-surface-variant font-body text-sm flex items-center gap-2">
                <span class="material-symbols-rounded text-primary text-base">email</span>
                support@commuteng.ng
              </p>
              <p class="text-on-surface-variant font-body text-sm flex items-center gap-2">
                <span class="material-symbols-rounded text-primary text-base">phone</span>
                +234 700 900 1000
              </p>
            </div>
          </section>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
