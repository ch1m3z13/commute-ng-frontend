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
        <div class="mb-12">
          <span class="text-primary font-label text-[11px] font-bold tracking-[0.1em] uppercase block mb-4">Step 03 of 04</span>
          <h2 class="text-4xl font-headline font-extrabold text-on-surface tracking-tight leading-tight max-w-2xl">
            Verify your Employment.
          </h2>
          <p class="mt-4 text-on-surface-variant max-w-md font-body leading-relaxed">
            Upload documents to confirm your professional status. All information is encrypted and securely stored.
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-8">
          <div class="space-y-6">
            <div class="p-6 rounded-xl bg-surface-container-low border border-outline-variant/10">
              <div class="flex items-start gap-4 mb-4">
                <div class="bg-primary/5 p-2 rounded-lg">
                  <span class="material-symbols-outlined text-primary">badge</span>
                </div>
                <div>
                  <label class="block text-on-surface font-headline text-lg font-bold tracking-tight">Employment Letter</label>
                  <p class="text-on-surface-variant text-sm mt-1">From your HR department on company letterhead</p>
                </div>
              </div>
              <div
                @click="triggerFileInput('employmentLetter')"
                class="border-2 border-dashed border-outline-variant/30 rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                :class="{ 'border-primary bg-primary/5': files.employmentLetter }"
              >
                <input
                  ref="employmentLetterInput"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  class="hidden"
                  @change="handleFileChange('employmentLetter', $event)"
                />
                <span v-if="files.employmentLetter" class="text-primary font-medium">{{ files.employmentLetter.name }}</span>
                <template v-else>
                  <span class="material-symbols-outlined text-3xl text-outline mb-2">upload_file</span>
                  <p class="text-sm text-on-surface-variant">Click to upload or drag and drop</p>
                  <p class="text-[11px] text-on-surface-variant mt-1">PDF, JPG, or PNG (max 10MB)</p>
                </template>
              </div>
            </div>

            <div class="p-6 rounded-xl bg-surface-container-low border border-outline-variant/10">
              <div class="flex items-start gap-4 mb-4">
                <div class="bg-primary/5 p-2 rounded-lg">
                  <span class="material-symbols-outlined text-primary">credit_card</span>
                </div>
                <div>
                  <label class="block text-on-surface font-headline text-lg font-bold tracking-tight">ID Card</label>
                  <p class="text-on-surface-variant text-sm mt-1">Your company or national ID card</p>
                </div>
              </div>
              <div
                @click="triggerFileInput('idCard')"
                class="border-2 border-dashed border-outline-variant/30 rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                :class="{ 'border-primary bg-primary/5': files.idCard }"
              >
                <input
                  ref="idCardInput"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  class="hidden"
                  @change="handleFileChange('idCard', $event)"
                />
                <span v-if="files.idCard" class="text-primary font-medium">{{ files.idCard.name }}</span>
                <template v-else>
                  <span class="material-symbols-outlined text-3xl text-outline mb-2">upload_file</span>
                  <p class="text-sm text-on-surface-variant">Click to upload or drag and drop</p>
                  <p class="text-[11px] text-on-surface-variant mt-1">PDF, JPG, or PNG (max 10MB)</p>
                </template>
              </div>
            </div>

            <div class="p-6 rounded-xl bg-surface-container-low border border-outline-variant/10">
              <div class="flex items-start gap-4 mb-4">
                <div class="bg-primary/5 p-2 rounded-lg">
                  <span class="material-symbols-outlined text-primary">receipt</span>
                </div>
                <div>
                  <label class="block text-on-surface font-headline text-lg font-bold tracking-tight">Pay Stub</label>
                  <p class="text-on-surface-variant text-sm mt-1">Most recent payslip or bank statement</p>
                </div>
              </div>
              <div
                @click="triggerFileInput('payStub')"
                class="border-2 border-dashed border-outline-variant/30 rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                :class="{ 'border-primary bg-primary/5': files.payStub }"
              >
                <input
                  ref="payStubInput"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  class="hidden"
                  @change="handleFileChange('payStub', $event)"
                />
                <span v-if="files.payStub" class="text-primary font-medium">{{ files.payStub.name }}</span>
                <template v-else>
                  <span class="material-symbols-outlined text-3xl text-outline mb-2">upload_file</span>
                  <p class="text-sm text-on-surface-variant">Click to upload or drag and drop</p>
                  <p class="text-[11px] text-on-surface-variant mt-1">PDF, JPG, or PNG (max 10MB)</p>
                </template>
              </div>
            </div>
          </div>

          <div class="pt-6">
            <button
              type="submit"
              :disabled="submitting || !allFilesUploaded"
              class="w-full px-10 py-5 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl font-headline font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              <span v-if="submitting" class="material-symbols-outlined animate-spin">progress_activity</span>
              <span v-else class="material-symbols-outlined">upload</span>
              {{ submitting ? 'Submitting...' : 'Submit for Review' }}
            </button>
          </div>
        </form>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, computed } from 'vue';
import { authService } from '../services/authService';

const router = useRouter();
const submitting = ref(false);
const errorMessage = ref('');
const employmentLetterInput = ref<HTMLInputElement | null>(null);
const idCardInput = ref<HTMLInputElement | null>(null);
const payStubInput = ref<HTMLInputElement | null>(null);

const files = ref({
  employmentLetter: null as File | null,
  idCard: null as File | null,
  payStub: null as File | null
});

const allFilesUploaded = computed(() => {
  return files.value.employmentLetter && files.value.idCard && files.value.payStub;
});

const triggerFileInput = (field: 'employmentLetter' | 'idCard' | 'payStub') => {
  if (field === 'employmentLetter') employmentLetterInput.value?.click();
  else if (field === 'idCard') idCardInput.value?.click();
  else if (field === 'payStub') payStubInput.value?.click();
};

const handleFileChange = (field: 'employmentLetter' | 'idCard' | 'payStub', event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    files.value[field] = file;
  }
};

const handleSubmit = async () => {
  if (!allFilesUploaded.value) return;

  submitting.value = true;
  errorMessage.value = '';
  try {
    const token = await authService.getAccessToken();
    if (!token) {
      router.push('/login');
      return;
    }

    const formData = new FormData();
    formData.append('employmentLetterUrl', files.value.employmentLetter!);
    formData.append('idCardUrl', files.value.idCard!);
    formData.append('payStubUrl', files.value.payStub!);

    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/verification/submit`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Verification submission failed');
    }

    router.push('/verification-progress');
  } catch (error: any) {
    errorMessage.value = error.message || 'Error submitting verification. Please try again.';
    submitting.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
