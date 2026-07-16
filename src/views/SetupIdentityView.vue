<template>
  <ion-page>
    <AppPageHeader
      title="CommuteNG"
      :eyebrow="`Step ${currentStep} of 2`"
      :show-back="true"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-md mx-auto">
        <!-- Step indicator -->
        <div class="step-track mb-10">
          <div
            v-for="n in 2"
            :key="n"
            class="step-dot-group"
          >
            <div
              class="step-dot"
              :class="{
                'step-dot--done': n < currentStep,
                'step-dot--active': n === currentStep,
              }"
            >
              <span
                v-if="n < currentStep"
                class="material-symbols-rounded"
                style="font-size:12px; font-variation-settings:'opsz'12,'wght'700,'FILL'1"
              >check</span>
              <span v-else>{{ n }}</span>
            </div>
          </div>
        </div>

        <!-- Error -->
        <div
          v-if="errorMessage"
          role="alert"
          class="error-banner mb-6"
        >
          <span
            class="material-symbols-rounded"
            style="font-size:18px; flex-shrink:0;"
          >error</span>
          {{ errorMessage }}
        </div>

        <!-- ═══ STEP 1: NIN + Name ═══ -->
        <div
          v-if="currentStep === 1"
          class="animate-fade-in"
        >
          <div class="mb-8">
            <h2 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
              Verify your National Identity Number
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              Your NIN is used to confirm your legal identity. It is encrypted and never stored in plain text.
            </p>
          </div>

          <form
            class="space-y-6"
            @submit.prevent="handleStep1Next"
          >
            <!-- Full Name -->
            <div class="field">
              <label
                for="fullName"
                class="field-label"
              >Legal Full Name <span aria-hidden="true">*</span></label>
              <input
                id="fullName"
                v-model="form.fullName"
                class="input"
                placeholder="e.g. Chinedu Okafor"
                type="text"
                required
                aria-required="true"
                minlength="2"
                autocomplete="name"
              >
            </div>

            <!-- NIN Card -->
            <div
              class="card"
              style="padding: 20px;"
            >
              <div class="flex items-start gap-3 mb-4">
                <div class="bg-success-soft p-2 rounded-lg shrink-0">
                  <span
                    class="material-symbols-rounded text-primary"
                    style="font-size:18px;"
                  >fingerprint</span>
                </div>
                <div>
                  <label
                    for="nin"
                    class="field-label mb-0.5 block"
                  >National Identity Number (NIN)</label>
                  <p class="text-xs text-neutral-500">
                    11-digit number on your NIN slip
                  </p>
                </div>
              </div>
              <input
                id="nin"
                v-model="form.nin"
                class="input input-mono"
                style="font-family: var(--font-mono); font-size: 1.25rem; letter-spacing: 0.3em; text-align: center; background: var(--neutral-100); border: 1.5px solid var(--neutral-300); padding: 0 16px; width: 100%;"
                maxlength="11"
                placeholder="•••• •••• •••"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                autocomplete="off"
                required
                aria-required="true"
                aria-describedby="nin-counter nin-helper"
                :aria-invalid="form.nin.length > 0 && form.nin.length !== 11 ? 'true' : undefined"
                @input="formatNin"
              >
              <div class="flex items-center justify-between mt-2">
                <p
                  id="nin-helper"
                  class="field-helper"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:13px;"
                  >lock</span>
                  Encrypted &amp; processed via NIMC
                </p>
                <span
                  id="nin-counter"
                  class="text-label"
                  :style="{ color: form.nin.length === 11 ? 'var(--green-600)' : 'var(--neutral-500)' }"
                >
                  {{ form.nin.length }} / 11
                </span>
              </div>
            </div>

            <button
              type="submit"
              :disabled="loading.step1"
              class="btn-primary w-full"
              style="height:56px;"
            >
              <span
                v-if="loading.step1"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading.step1 ? 'Validating...' : 'Continue' }}</span>
              <span
                v-if="!loading.step1"
                class="material-symbols-rounded"
                style="font-size:20px;"
              >arrow_forward</span>
            </button>
          </form>
        </div>

        <!-- ═══ STEP 2: ID Card Upload ═══ -->
        <div
          v-else-if="currentStep === 2"
          class="animate-fade-in"
        >
          <div class="mb-8">
            <h2 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
              Upload your government ID
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              A clear photo of your ID card is required for full account verification. Accepted: National ID, Voter's Card, Driver's Licence.
            </p>
          </div>

          <form
            class="space-y-5"
            @submit.prevent="handleStep2Submit"
          >
            <!-- Image preview -->
            <div
              v-if="imagePreview"
              class="card"
              style="padding: 16px; background: var(--neutral-50); border: 1px solid var(--neutral-200); border-radius: var(--radius-md);"
            >
              <div class="flex items-start gap-3">
                <img
                  :src="imagePreview"
                  alt="ID card preview"
                  style="width: 80px; height: 80px; object-fit: cover; border-radius: var(--radius-sm); border: 1px solid var(--neutral-200);"
                >
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-neutral-700 truncate">
                    {{ form.idCardFile?.name }}
                  </p>
                  <p class="text-xs text-neutral-400 mt-0.5">
                    {{ formatFileSize(form.idCardFile?.size ?? 0) }}
                  </p>
                  <button
                    type="button"
                    class="text-xs font-semibold text-error-strong mt-2"
                    @click="removeImage"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <!-- Upload buttons -->
            <div
              v-else
              class="space-y-3"
            >
              <button
                type="button"
                class="btn-outline w-full flex items-center justify-center gap-2"
                style="height: 56px;"
                @click="openCamera"
              >
                <span
                  class="material-symbols-rounded"
                  style="font-size: 20px;"
                >photo_camera</span>
                Take Photo
              </button>
              <button
                type="button"
                class="btn-outline w-full flex items-center justify-center gap-2"
                style="height: 56px;"
                @click="openGallery"
              >
                <span
                  class="material-symbols-rounded"
                  style="font-size: 20px;"
                >image</span>
                Choose from Gallery
              </button>
            </div>

            <!-- Hidden file inputs -->
            <input
              ref="cameraInput"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              class="hidden"
              @change="handleFileSelect"
            >
            <input
              ref="galleryInput"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              class="hidden"
              @change="handleFileSelect"
            >

            <button
              type="submit"
              :disabled="loading.submitIdCard || !form.idCardFile"
              class="btn-primary w-full"
              style="height:56px;"
            >
              <span
                v-if="loading.submitIdCard"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading.submitIdCard ? 'Uploading...' : 'Submit for Review' }}</span>
            </button>
          </form>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, reactive, onMounted } from 'vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import { api, ApiClientError } from '../lib/api';

const router = useRouter();

// ── Step management ──────────────────────────────────────────────────────────
const currentStep = ref(1);

// ── Form state ────────────────────────────────────────────────────────────────
const form = reactive({
  fullName: '',
  nin: '',
  idCardFile: null as File | null,
});

// ── Loading flags per step ────────────────────────────────────────────────────
const loading = reactive({
  step1: false,
  submitIdCard: false,
});

// ── File input refs ───────────────────────────────────────────────────────────
const cameraInput = ref<HTMLInputElement | null>(null);
const galleryInput = ref<HTMLInputElement | null>(null);
const imagePreview = ref('');

// ── Error ─────────────────────────────────────────────────────────────────────
const errorMessage = ref('');

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function formatNin(): void {
  form.nin = form.nin.replace(/\D/g, '').slice(0, 11);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function clearError(): void {
  errorMessage.value = '';
}

function setError(err: unknown): void {
  if (err instanceof ApiClientError) {
    errorMessage.value = err.statusCode >= 500
      ? 'Service is temporarily unavailable. Please try again.'
      : (err.message || 'Something went wrong.');
  } else {
    errorMessage.value = err instanceof Error ? err.message : 'Something went wrong.';
  }
}

function openCamera(): void {
  cameraInput.value?.click();
}

function openGallery(): void {
  galleryInput.value?.click();
}

function handleFileSelect(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (file.size > MAX_FILE_SIZE) {
    errorMessage.value = 'Image must be under 5MB. Please choose a smaller file.';
    input.value = '';
    return;
  }

  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    errorMessage.value = 'Only JPEG, PNG, and WebP images are accepted.';
    input.value = '';
    return;
  }

  clearError();
  form.idCardFile = file;
  imagePreview.value = URL.createObjectURL(file);
  input.value = '';
}

function removeImage(): void {
  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value);
  }
  form.idCardFile = null;
  imagePreview.value = '';
}

onMounted(async () => {
  try {
    const profile = await api.getMyProfile() as unknown as Record<string, unknown>;
    if (profile.email) {
      void profile;
    }
  } catch {
    // Profile fetch failed; user can still proceed
  }
});

// ── Step 1: Validate NIN ───────────────────────────────────────────────────────
async function handleStep1Next(): Promise<void> {
  if (!form.fullName.trim()) {
    errorMessage.value = 'Please enter your full name.';
    return;
  }
  if (form.nin.length !== 11) {
    errorMessage.value = 'NIN must be exactly 11 digits.';
    return;
  }

  clearError();
  loading.step1 = true;
  try {
    await api.validateNin(form.nin);
    if (form.fullName.trim()) {
      await api.updateMyProfile({ displayName: form.fullName.trim() });
    }
    currentStep.value = 2;
  } catch (err: unknown) {
    setError(err);
  } finally {
    loading.step1 = false;
  }
}

// ── Step 2: Submit ID Card ─────────────────────────────────────────────────────
async function handleStep2Submit(): Promise<void> {
  if (!form.idCardFile) {
    errorMessage.value = 'Please select an ID card image.';
    return;
  }

  clearError();
  loading.submitIdCard = true;
  try {
    const formData = new FormData();
    formData.append('idCard', form.idCardFile);
    await api.submitIdCardFile(formData);
    if (imagePreview.value) {
      URL.revokeObjectURL(imagePreview.value);
    }
    router.push('/verification');
  } catch (err: unknown) {
    setError(err);
  } finally {
    loading.submitIdCard = false;
  }
}
</script>

<style scoped>
ion-content { --background: transparent; }

.step-track {
  display: flex;
  align-items: center;
  gap: 0;
  justify-content: center;
}
.step-dot-group {
  display: flex;
  align-items: center;
}
.step-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  border: 2px solid var(--neutral-300);
  color: var(--neutral-400);
  background: #fff;
  transition: all 0.2s;
  flex-shrink: 0;
}
.step-dot--done {
  background: var(--green-600);
  border-color: var(--green-600);
  color: #fff;
}
.step-dot--active {
  border-color: var(--green-600);
  color: var(--green-600);
  background: var(--green-50);
}
</style>
