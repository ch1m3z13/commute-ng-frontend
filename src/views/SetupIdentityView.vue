<template>
  <ion-page>
    <AppPageHeader
      title="CommuteNG"
      eyebrow="Step 02 of 04"
      :showBack="true"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-md mx-auto">

        <!-- Page heading -->
        <div class="mb-10">
          <h2 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
            Set up your<br/>Professional Identity.
          </h2>
          <p class="text-neutral-600 text-sm leading-relaxed">
            We use the National Identity Number (NIN) to ensure a secure community of vetted professionals.
          </p>
        </div>

        <form @submit.prevent="handleNext" class="space-y-8">

          <!-- Error -->
          <div v-if="errorMessage" role="alert" class="error-banner">
            <span class="material-symbols-rounded text-sm" style="font-size:18px; flex-shrink:0;">error</span>
            {{ errorMessage }}
          </div>

          <!-- Legal Full Name -->
          <div class="field">
            <label for="fullName" class="field-label">Legal Full Name</label>
            <input
              id="fullName"
              v-model="form.fullName"
              class="input"
              placeholder="e.g. Chinedu Okafor"
              type="text"
              required
              minlength="2"
              autocomplete="name"
            />
          </div>

          <!-- Work Email (read-only, verified) -->
          <div class="field">
            <label for="workEmail" class="field-label">Work Email Address</label>
            <div class="flex items-center gap-3">
              <input
                id="workEmail"
                :value="userEmail"
                class="input flex-1"
                disabled
                type="email"
                aria-describedby="email-helper"
              />
              <span class="material-symbols-rounded text-primary flex-shrink-0" style="font-variation-settings: 'opsz' 20, 'wght' 600, 'FILL' 1;">verified</span>
            </div>
            <p id="email-helper" class="field-helper">Email from your account</p>
          </div>

          <!-- Mobile Number -->
          <div class="field">
            <label for="mobile" class="field-label">Mobile Number</label>
            <div class="input-phone-wrap">
              <span class="input-phone-prefix">+234</span>
              <input
                id="mobile"
                v-model="form.mobile"
                class="input"
                style="border-radius: 0 var(--radius-sm) var(--radius-sm) 0;"
                placeholder="803 000 0000"
                type="tel"
                inputmode="tel"
                required
                autocomplete="tel"
              />
            </div>
          </div>

          <!-- NIN Card -->
          <div class="card" style="padding: 24px;">
            <div class="flex items-start gap-4 mb-5">
              <div class="bg-green-50 p-2.5 rounded-lg shrink-0">
                <span class="material-symbols-rounded text-primary" style="font-size:20px;">fingerprint</span>
              </div>
              <div>
                <label for="nin" class="field-label mb-1 block">National Identity Number (NIN)</label>
                <p class="text-xs text-neutral-500">Your 11-digit NIN for secure verification.</p>
              </div>
            </div>

            <!-- FIXED: NIN is now visible (not masked), monospace, with inputmode numeric -->
            <input
              id="nin"
              v-model="form.nin"
              class="input input-mono"
              style="font-family: var(--font-mono); font-size: 1.25rem; letter-spacing: 0.3em; text-align: center; border-radius: var(--radius-sm); background: var(--neutral-100); border: 1.5px solid var(--neutral-300); padding: 0 16px; width: 100%; transition: border-color 0.15s, box-shadow 0.15s;"
              maxlength="11"
              placeholder="•••• •••• •••"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              autocomplete="off"
              aria-describedby="nin-helper nin-counter"
              required
              @input="formatNin"
            />
            <div class="flex items-center justify-between mt-2">
              <p id="nin-helper" class="field-helper">
                <span class="material-symbols-rounded" style="font-size:14px;">lock</span>
                Encrypted &amp; processed via NIMC
              </p>
              <p id="nin-counter" class="text-xs font-mono" :class="form.nin.length === 11 ? 'text-primary font-semibold' : 'text-neutral-400'">
                {{ form.nin.length }} / 11
              </p>
            </div>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="loading"
            class="btn-primary w-full"
            style="height:56px; font-size:1rem;"
          >
            <span v-if="loading" class="material-symbols-rounded animate-spin-slow" style="font-size:20px;">progress_activity</span>
            <span>{{ loading ? 'Saving...' : 'Next: Verify Employment' }}</span>
            <span v-if="!loading" class="material-symbols-rounded" style="font-size:20px;">arrow_forward</span>
          </button>
        </form>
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
import { authService } from '../services/authService';

const router = useRouter();
const userEmail = ref('');
const loading = ref(false);
const errorMessage = ref('');

const form = reactive({
  fullName: '',
  mobile: '',
  nin: '',
});

/** Format NIN as user types: auto-insert spaces every 3 digits */
function formatNin(): void {
  // Remove non-digits
  form.nin = form.nin.replace(/\D/g, '').slice(0, 11);
}

onMounted(async () => {
  const user = authService.getCurrentUser();
  if (user?.email) {
    userEmail.value = user.email;
  }
  try {
    const profile = await api.get<{
      email: string;
      displayName: string;
      mobileNumber?: string;
      nin?: string;
    }>('/api/users/me');
    if (profile) {
      userEmail.value = profile.email || userEmail.value;
      form.fullName = profile.displayName || '';
      form.mobile = profile.mobileNumber || '';
      // Show NIN if saved but masked
      if (profile.nin) {
        form.nin = profile.nin;
      }
    }
  } catch {
    // No profile yet — fine
  }
});

const handleNext = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await api.post('/api/users', {
      displayName: form.fullName.trim(),
      mobileNumber: form.mobile.trim(),
      nin: form.nin.replace(/\s/g, '').trim(),
      email: userEmail.value,
    });
    router.push('/verification');
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      errorMessage.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : (err.message || 'Failed to save profile. Please try again.');
    } else {
      errorMessage.value = err instanceof Error
        ? err.message
        : 'Failed to save profile. Please try again.';
    }
    loading.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}

/* ── Field system ── */
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--neutral-700);
  letter-spacing: 0.01em;
}

.field-helper {
  font-size: 0.75rem;
  color: var(--neutral-500);
  display: flex;
  align-items: center;
  gap: 4px;
}

.input {
  height: 52px;
  background: var(--neutral-100);
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-sm);
  padding: 0 16px;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  color: var(--neutral-900);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  width: 100%;
}

.input::placeholder { color: var(--neutral-400); }

.input:hover { border-color: var(--neutral-400); }

.input:focus {
  background: #fff;
  border-color: var(--green-600);
  box-shadow: var(--shadow-glow);
  outline: none;
}

.input:disabled {
  background: var(--neutral-100);
  color: var(--neutral-600);
  cursor: not-allowed;
}

/* Phone prefix */
.input-phone-wrap {
  display: flex;
  align-items: stretch;
}

.input-phone-prefix {
  height: 52px;
  background: var(--neutral-100);
  border: 1.5px solid var(--neutral-300);
  border-right: none;
  border-radius: var(--radius-sm) 0 0 var(--radius-sm);
  padding: 0 12px;
  display: flex;
  align-items: center;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--neutral-700);
  white-space: nowrap;
  flex-shrink: 0;
}

/* Monospace NIN input */
.input-mono {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  letter-spacing: 0.3em;
  text-align: center;
}

/* Error banner */
.error-banner {
  background: #FEE2E2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md);
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.875rem;
  color: var(--color-error);
}

/* Card */
.card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

/* Primary button */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 56px;
  padding: 0 24px;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
}

.btn-primary:hover {
  background: var(--green-700);
  box-shadow: 0 4px 16px rgba(22,163,74,0.3);
}

.btn-primary:active { transform: scale(0.97); }

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.btn-primary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }

/* Spinner */
@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }
</style>
