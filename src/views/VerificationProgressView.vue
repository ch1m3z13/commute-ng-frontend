<template>
  <ion-page>
    <header class="bg-white/80 backdrop-blur-md fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16 shadow-sm shadow-black/5">
      <div class="flex items-center gap-4">
        <button @click="router.back()" class="flex items-center justify-center p-2 rounded-xl hover:bg-stone-100/50 transition-colors active:scale-95 duration-200">
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <h1 class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</h1>
      </div>
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-full overflow-hidden bg-stone-200">
          <div class="w-full h-full flex items-center justify-center bg-primary text-white text-xs">
            U
          </div>
        </div>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-2xl mx-auto">
        <div class="mb-12 text-center">
          <div class="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-slow">
            <span class="material-symbols-outlined text-primary text-5xl" style="font-variation-settings: 'FILL' 1;">hourglass_empty</span>
          </div>
          <h2 class="text-3xl font-headline font-extrabold text-on-surface tracking-tight mb-4">
            Verification in Progress
          </h2>
          <p class="text-on-surface-variant max-w-md mx-auto font-body leading-relaxed">
            Our team is reviewing your documents. This typically takes 24-48 hours. We'll notify you once verified.
          </p>
        </div>

        <div class="space-y-4">
          <div class="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl">
            <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary text-sm">check</span>
            </div>
            <div class="flex-1">
              <p class="text-on-surface font-medium">Identity Verified</p>
              <p class="text-on-surface-variant text-sm">Your NIN has been confirmed</p>
            </div>
          </div>

          <div class="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl">
            <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary text-sm">check</span>
            </div>
            <div class="flex-1">
              <p class="text-on-surface font-medium">Documents Submitted</p>
              <p class="text-on-surface-variant text-sm">Employment letter, ID card, and pay stub received</p>
            </div>
          </div>

          <div class="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl">
            <div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center animate-spin">
              <span class="material-symbols-outlined text-on-surface-variant text-sm">progress_activity</span>
            </div>
            <div class="flex-1">
              <p class="text-on-surface font-medium">Under Review</p>
              <p class="text-on-surface-variant text-sm">Our team is verifying your documents</p>
            </div>
          </div>
        </div>

        <div class="mt-12 p-6 bg-surface-container-low rounded-xl border border-outline-variant/10">
          <h3 class="text-lg font-headline font-bold text-on-surface mb-4">What happens next?</h3>
          <ul class="space-y-3 text-on-surface-variant text-sm">
            <li class="flex items-start gap-3">
              <span class="material-symbols-outlined text-primary text-base shrink-0 mt-0.5">schedule</span>
              You'll receive an email within 24-48 hours
            </li>
            <li class="flex items-start gap-3">
              <span class="material-symbols-outlined text-primary text-base shrink-0 mt-0.5">mail</span>
              Check your registered email for updates
            </li>
            <li class="flex items-start gap-3">
              <span class="material-symbols-outlined text-primary text-base shrink-0 mt-0.5">verified_user</span>
              Once approved, you can start booking rides
            </li>
          </ul>
        </div>

        <div class="mt-8 text-center">
          <button
            @click="router.push('/home')"
            class="px-8 py-3 bg-surface-container-high text-on-surface font-bold rounded-lg hover:bg-surface-container-highest transition-colors"
          >
            Return to Home
          </button>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
