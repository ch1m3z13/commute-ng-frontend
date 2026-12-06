<template>
  <ion-page>
    <AppPageHeader
      title="CommuteNG"
      eyebrow="Identity Verification"
      :show-back="true"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-md mx-auto">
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

        <!-- ═══ SINGLE STEP: Full name + ID upload ═══ -->
        <div class="animate-fade-in">
          <div class="mb-8">
            <h2 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
              Upload your government ID
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              Your legal name and a clear photo of your ID are reviewed by our team to
              confirm your identity. Accepted: National ID, Voter's Card, Driver's Licence.
            </p>
          </div>

          <form
            class="space-y-6"
            @submit.prevent="handleSubmit"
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

            <!-- ═══ PROFILE PHOTO (HEADSHOT) — the user's single photo ═══ -->
            <div class="pt-6 border-t border-neutral-200">
              <h3 class="text-base font-headline font-bold text-neutral-900 mb-1">
                Profile photo
              </h3>
              <p class="text-neutral-600 text-sm leading-relaxed mb-4">
                This is the photo shown on your profile so drivers and passengers
                can recognise you. Use a clear, well-lit headshot of your face —
                no sunglasses, hats covering your face, or filters.
              </p>

              <div
                v-if="headshotPreview"
                class="card flex items-center gap-4"
                style="padding:16px; background: var(--neutral-50); border:1px solid var(--neutral-200); border-radius: var(--radius-md);"
              >
                <img
                  :src="headshotPreview"
                  alt="Profile headshot preview"
                  style="width:72px; height:72px; object-fit:cover; border-radius:50%;"
                >
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-neutral-700 truncate">
                    {{ form.headshotFile?.name }}
                  </p>
                  <p class="text-xs text-neutral-400 mt-0.5">
                    {{ formatFileSize(form.headshotFile?.size ?? 0) }}
                  </p>
                  <button
                    type="button"
                    class="text-xs font-semibold text-error-strong mt-2"
                    @click="removeHeadshot"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div
                v-else
                class="space-y-3"
              >
                <button
                  type="button"
                  class="btn-outline w-full flex items-center justify-center gap-2"
                  style="height:56px;"
                  @click="openHeadshotCamera"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:20px;"
                  >face_retouching_natural</span>
                  Take a Selfie
                </button>
                <button
                  type="button"
                  class="btn-outline w-full flex items-center justify-center gap-2"
                  style="height:56px;"
                  @click="openHeadshotGallery"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:20px;"
                  >image</span>
                  Choose a Photo
                </button>
              </div>

              <input
                ref="headshotCameraInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="user"
                class="hidden"
                @change="handleHeadshotSelect"
              >
              <input
                ref="headshotGalleryInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                class="hidden"
                @change="handleHeadshotSelect"
              >
            </div>

            <button
              type="submit"
              :disabled="loading.submit || !form.idCardFile || !form.headshotFile"
              class="btn-primary w-full"
              style="height:56px;"
            >
              <span
                v-if="loading.submit"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading.submit ? 'Submitting...' : 'Submit for Review' }}</span>
            </button>
          </form>

          <p class="text-xs text-neutral-400 text-center mt-3 leading-relaxed">
            Your ID and profile photo are reviewed together so we can confirm your
            face matches your identity before approving you.
          </p>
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

// ── Form state ────────────────────────────────────────────────────────────────
const form = reactive({
  fullName: '',
  idCardFile: null as File | null,
  headshotFile: null as File | null,
});

// ── Loading flags ──────────────────────────────────────────────────────────────
const loading = reactive({
  submit: false,
});

// ── File input refs ───────────────────────────────────────────────────────────
const cameraInput = ref<HTMLInputElement | null>(null);
const galleryInput = ref<HTMLInputElement | null>(null);
const imagePreview = ref('');
const headshotCameraInput = ref<HTMLInputElement | null>(null);
const headshotGalleryInput = ref<HTMLInputElement | null>(null);
const headshotPreview = ref('');

// ── Error ─────────────────────────────────────────────────────────────────────
const errorMessage = ref('');

const MAX_FILE_SIZE = 5 * 1024 * 1024;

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

  if (!validateImage(file)) return;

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

// ── Headshot (profile photo) handlers ────────────────────────────────────────
function openHeadshotCamera(): void {
  headshotCameraInput.value?.click();
}

function openHeadshotGallery(): void {
  headshotGalleryInput.value?.click();
}

function handleHeadshotSelect(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!validateImage(file)) return;

  clearError();
  form.headshotFile = file;
  headshotPreview.value = URL.createObjectURL(file);
  input.value = '';
}

function removeHeadshot(): void {
  if (headshotPreview.value) {
    URL.revokeObjectURL(headshotPreview.value);
  }
  form.headshotFile = null;
  headshotPreview.value = '';
}

function validateImage(file: File): boolean {
  if (file.size > MAX_FILE_SIZE) {
    errorMessage.value = 'Image must be under 5MB. Please choose a smaller file.';
    return false;
  }
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    errorMessage.value = 'Only JPEG, PNG, and WebP images are accepted.';
    return false;
  }
  return true;
}

// Prefill the legal name from the profile if it already exists.
onMounted(async () => {
  try {
    const profile = await api.getMyProfile();
    form.fullName = profile.user.displayName?.trim() || '';
  } catch {
    // Profile fetch failed; user can still proceed
  }
});

// ── Submit: update name + submit ID card for review ───────────────────────────
async function handleSubmit(): Promise<void> {
  const name = form.fullName.trim();
  if (name.length < 2) {
    errorMessage.value = 'Please enter your full legal name.';
    return;
  }
  if (!form.idCardFile) {
    errorMessage.value = 'Please select an ID card image.';
    return;
  }
  if (!form.headshotFile) {
    errorMessage.value = 'Please add a profile photo of your face.';
    return;
  }

  clearError();
  loading.submit = true;
  try {
    await api.updateMyProfile({ displayName: name });

    const idForm = new FormData();
    idForm.append('idCard', form.idCardFile);
    await api.submitIdCardFile(idForm);

    const headshotForm = new FormData();
    headshotForm.append('headshot', form.headshotFile);
    await api.submitHeadshotFile(headshotForm);

    if (imagePreview.value) {
      URL.revokeObjectURL(imagePreview.value);
    }
    if (headshotPreview.value) {
      URL.revokeObjectURL(headshotPreview.value);
    }
    router.push('/verification');
  } catch (err: unknown) {
    setError(err);
  } finally {
    loading.submit = false;
  }
}
</script>

<style scoped>
ion-content { --background: transparent; }
</style>
