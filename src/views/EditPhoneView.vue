<template>
  <ion-page>
    <AppPageHeader title="Edit Phone" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Edit Phone
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Update your contact number.
          </p>
        </div>

        <form @submit.prevent="handleSave" class="space-y-5">
          <div class="space-y-2">
            <label class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block" for="phone">Phone Number</label>
            <div class="flex">
              <span class="inline-flex items-center px-4 border-b-2 border-surface-dim text-on-surface font-medium">+234</span>
              <input
                v-model="phone"
                class="flex-1 bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-4 px-4 text-lg font-body"
                id="phone"
                placeholder="803 000 0000"
                type="tel"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            class="w-full py-4 primary-gradient text-white font-headline font-bold rounded-xl hover:opacity-90 transition-all duration-300 active:scale-[0.98]"
          >
            Save Changes
          </button>

          <p v-if="error" class="text-error text-sm text-center font-medium">{{ error }}</p>
        </form>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref } from 'vue';
import { api } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const phone = ref('');
const error = ref('');

const handleSave = async () => {
  if (!phone.value || phone.value.trim().length < 10) {
    error.value = 'Please enter a valid phone number';
    return;
  }

  try {
    await api.patch('/api/users/me/phone', { mobileNumber: phone.value.trim() });
    router.back();
  } catch (err: any) {
    error.value = err.message || 'Failed to save phone number';
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
