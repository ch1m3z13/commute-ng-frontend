<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]" />
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-green-100/10 blur-[100px]" />
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-2 py-10 flex flex-col items-center">
        <section class="animate-fade-in-up space-y-4">
          <div
            class="mx-auto w-20 h-20 bg-primary flex items-center justify-center rounded-2xl shadow-xl"
            style="box-shadow: 0 8px 32px rgba(22,163,74,0.25);"
          >
            <span
              class="material-symbols-rounded text-white"
              style="font-size:40px;"
            >commute</span>
          </div>
          <h1 class="text-h1 font-headline font-extrabold tracking-tight text-neutral-900">
            CommuteNG
          </h1>
          <p class="eyebrow text-neutral-500 text-center">
            Abuja Professionals
          </p>
        </section>

        <section
          class="mt-8 animate-fade-in-up space-y-3"
          style="animation-delay:80ms;"
        >
          <h2 class="text-h3 font-headline font-bold text-neutral-900 tracking-tight">
            Commute smarter, together.
          </h2>
          <p class="text-body text-neutral-600 leading-relaxed">
            Join Abuja's trusted carpool community. Share rides with verified professionals, cut costs, and ease traffic — one seat at a time.
          </p>
        </section>

        <section
          class="mt-8 w-full space-y-3 animate-fade-in-up"
          style="animation-delay:160ms;"
        >
          <div class="flex items-start gap-3 text-left p-4 rounded-2xl bg-white border border-neutral-200/70 shadow-sm">
            <span
              class="material-symbols-rounded text-primary shrink-0"
              style="font-size:22px;"
            >shield</span>
            <div>
              <p class="text-h4 font-headline font-bold text-neutral-900">
                Verified Profiles
              </p>
              <p class="text-body-sm text-neutral-600 mt-0.5">
                Every member is phone- and NIN-verified for safer rides.
              </p>
            </div>
          </div>
          <div class="flex items-start gap-3 text-left p-4 rounded-2xl bg-white border border-neutral-200/70 shadow-sm">
            <span
              class="material-symbols-rounded text-primary shrink-0"
              style="font-size:22px;"
            >savings</span>
            <div>
              <p class="text-h4 font-headline font-bold text-neutral-900">
                Lower Cost
              </p>
              <p class="text-body-sm text-neutral-600 mt-0.5">
                Split fuel and parking costs with coworkers going your way.
              </p>
            </div>
          </div>
          <div class="flex items-start gap-3 text-left p-4 rounded-2xl bg-white border border-neutral-200/70 shadow-sm">
            <span
              class="material-symbols-rounded text-primary shrink-0"
              style="font-size:22px;"
            >eco</span>
            <div>
              <p class="text-h4 font-headline font-bold text-neutral-900">
                Less Traffic
              </p>
              <p class="text-body-sm text-neutral-600 mt-0.5">
                Fewer cars on the road means faster, commutes.
              </p>
            </div>
          </div>
        </section>

        <section
          class="mt-8 w-full animate-fade-in-up"
          style="animation-delay:240ms;"
        >
          <h3 class="text-h4 font-headline font-bold text-neutral-900 mb-3">
            How it works
          </h3>
          <div class="grid grid-cols-3 gap-2 text-left">
            <div class="rounded-2xl bg-white border border-neutral-200/70 p-3 shadow-sm">
              <span
                class="material-symbols-rounded text-primary"
                style="font-size:20px;"
              >person_add</span>
              <p class="text-body-sm font-semibold text-neutral-900 mt-2">
                Sign up
              </p>
              <p class="text-body-sm text-neutral-600 mt-0.5 leading-snug">
                Create account with email or Google.
              </p>
            </div>
            <div class="rounded-2xl bg-white border border-neutral-200/70 p-3 shadow-sm">
              <span
                class="material-symbols-rounded text-primary"
                style="font-size:20px;"
              >search</span>
              <p class="text-body-sm font-semibold text-neutral-900 mt-2">
                Find or Offer
              </p>
              <p class="text-body-sm text-neutral-600 mt-0.5 leading-snug">
                Book a ride or share yours.
              </p>
            </div>
            <div class="rounded-2xl bg-white border border-neutral-200/70 p-3 shadow-sm">
              <span
                class="material-symbols-rounded text-primary"
                style="font-size:20px;"
              >directions_car</span>
              <p class="text-body-sm font-semibold text-neutral-900 mt-2">
                Ride
              </p>
              <p class="text-body-sm text-neutral-600 mt-0.5 leading-snug">
                Meet, commute, and track.
              </p>
            </div>
          </div>
        </section>

        <section
          class="mt-8 w-full space-y-3 animate-fade-in-up"
          style="animation-delay:320ms;"
        >
          <router-link
            to="/login"
            class="btn-primary w-full flex items-center justify-center gap-2"
            style="height:52px; font-size:1rem;"
          >
            Get Started
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >arrow_forward</span>
          </router-link>
          <router-link
            to="/login"
            class="w-full flex items-center justify-center gap-2 rounded-2xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-50 active:scale-[0.98] transition-all"
          >
            I already have an account
          </router-link>
        </section>

        <footer class="mt-10 pb-6">
          <p class="eyebrow text-neutral-400">
            Verified Corporate Access Only
          </p>
        </footer>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
</script>

<style scoped>
ion-content {
  --background: transparent;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.9375rem;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  text-decoration: none;
  transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  padding: 0 24px;
}

.btn-primary:hover {
  background: var(--green-700);
  box-shadow: 0 4px 16px rgba(22,163,74,0.3);
}

.btn-primary:active {
  transform: scale(0.97);
  background: var(--green-800);
}

.btn-primary:focus-visible {
  box-shadow: var(--shadow-glow);
  outline: none;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out both;
}
</style>
