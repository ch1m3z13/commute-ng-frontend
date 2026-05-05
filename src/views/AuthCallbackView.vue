<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]"></div>
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-center min-h-full text-center">
        <div class="flex flex-col items-center space-y-4 animate-fade-in-up">
          <div class="w-24 h-24 bg-primary flex items-center justify-center rounded-2xl shadow-2xl shadow-primary/30">
            <span class="material-symbols-outlined text-on-primary text-6xl animate-spin-slow">progress_activity</span>
          </div>
          <h1 class="text-5xl font-extrabold tracking-tighter text-primary font-headline animate-fade-in-up">
            CommuteNG
          </h1>
          <p class="text-on-surface-variant text-sm tracking-wide opacity-70 animate-fade-in-up">
            Completing sign in...
          </p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { supabase } from '../lib/supabase';

const router = useRouter();

onMounted(() => {
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) {
      router.replace('/home');
    } else if (event === 'SIGNED_OUT') {
      router.replace('/login');
    }
  });

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      router.replace('/home');
    } else {
      router.replace('/login');
    }
  });
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>