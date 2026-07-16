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

        <form
          class="space-y-5"
          @submit.prevent="handleSave"
        >
          <div class="space-y-2">
            <label
              class="text-xs font-semibold tracking-wider text-on-surface-variant uppercase block"
              for="phone"
            >Phone Number</label>
            <div class="flex">
              <span class="inline-flex items-center px-4 border-b-2 border-surface-dim text-on-surface font-medium">+234</span>
              <input
                id="phone"
                v-model="phone"
                :disabled="saving"
                class="flex-1 bg-surface-container-low border-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-4 px-4 text-lg font-body disabled:opacity-50"
                placeholder="803 000 0000"
                type="tel"
                required
              >
            </div>
          </div>

          <div
            v-if="error"
            class="bg-error-container text-on-error-container text-sm font-medium px-4 py-3 rounded-lg"
          >
            {{ error }}
          </div>

          <div
            v-if="success"
            class="bg-success-soft text-success-strong text-sm font-medium px-4 py-3 rounded-lg flex items-center gap-2"
          >
            <span class="material-symbols-rounded text-base">check_circle</span>
            Phone number updated.
          </div>

          <button
            type="submit"
            :disabled="saving"
            class="w-full py-4 primary-gradient text-white font-headline font-bold rounded-xl hover:opacity-90 transition-all duration-300 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span
              v-if="saving"
              class="material-symbols-rounded animate-spin"
            >progress_activity</span>
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </form>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

const router = useRouter();
const phone = ref('');
const error = ref('');
const success = ref('');
const saving = ref(false);

onMounted(async () => {
  try {
    const data = await api.getMyProfile();
    const raw = data.user?.phoneNumber || '';
    // Strip +234 prefix if present
    phone.value = raw.replace(/^\+234/, '').trim();
  } catch {
    // Non-critical: user can still enter their number
  }
});

const handleSave = async () => {
  error.value = '';
  success.value = '';

  if (!phone.value || phone.value.trim().length < 10) {
    error.value = 'Please enter a valid phone number';
    return;
  }

  saving.value = true;
  try {
    await api.updatePhone(phone.value.trim());
    success.value = 'Phone number updated.';
    setTimeout(() => router.back(), 800);
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to save phone number. Please try again.';
    } else {
      error.value = 'Failed to save phone number. Please try again.';
    }
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
