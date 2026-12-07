<template>
  <ion-page>
    <ion-content class="ion-padding">
      <main class="px-6 py-8 max-w-6xl mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight">
              Pending Verifications
            </h1>
            <p class="text-neutral-500 text-sm mt-1">
              {{ pendingUsers.length }} users awaiting review
            </p>
          </div>
          <button
            class="px-4 py-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all"
            @click="router.push('/admin')"
          >
            Back to Dashboard
          </button>
        </div>

        <!-- Loading -->
        <div
          v-if="loading"
          class="text-center py-12"
        >
          <div class="relative w-12 h-12 mx-auto">
            <div class="absolute inset-0 rounded-full border-4 border-neutral-200" />
            <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin" />
          </div>
          <p class="text-neutral-500 text-sm mt-4">
            Loading verifications...
          </p>
        </div>

        <!-- Error -->
        <div
          v-else-if="error"
          class="bg-error-soft-strong border border-error-strong rounded-xl p-4 text-sm text-error-strong"
        >
          {{ error }}
        </div>

        <!-- Empty -->
        <div
          v-else-if="pendingUsers.length === 0"
          class="text-center py-16"
        >
          <span
            class="material-symbols-rounded text-neutral-300"
            style="font-size:64px;"
          >check_circle</span>
          <h3 class="text-xl font-headline font-bold text-neutral-700 mt-4">
            All caught up!
          </h3>
          <p class="text-neutral-500 text-sm mt-2">
            No pending verifications to review.
          </p>
        </div>

        <!-- Verification Cards -->
        <div
          v-else
          class="space-y-4"
        >
          <div
            v-for="user in pendingUsers"
            :key="user.uid"
            class="bg-surface-solid border border-neutral-200 rounded-2xl p-6"
          >
            <div class="flex items-start gap-4 mb-4">
              <div class="w-12 h-12 rounded-full bg-warning-soft flex items-center justify-center text-warning-strong font-bold text-lg shrink-0">
                {{ user.displayName?.charAt(0) || '?' }}
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-neutral-900 text-base">
                  {{ user.displayName }}
                </h3>
                <p class="text-sm text-neutral-500">
                  {{ user.email }}
                </p>
                <div
                  v-if="user.mobileNumber"
                  class="flex items-center gap-3 mt-1"
                >
                  <span
                    class="text-xs text-neutral-400"
                  >Phone: {{ user.mobileNumber }}</span>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-warning-soft">Pending</span>
            </div>

            <!-- Profile Photo (headshot) + ID Card Preview: compare face to ID -->
            <div class="mb-4 bg-neutral-50 rounded-xl p-3 border border-neutral-200">
              <p class="text-xs font-semibold text-neutral-500 mb-2 uppercase tracking-wider">
                Profile Photo
              </p>
              <div v-if="user.photoURL">
                <!-- eslint-disable-next-line vue/attribute-hyphenation -->
                <img
                  :src="user.photoURL"
                  :alt="`${user.displayName}'s profile photo`"
                  class="w-28 h-28 object-cover rounded-full border-2 border-white shadow-sm"
                  loading="lazy"
                >
                <a
                  :href="user.photoURL"
                  target="_blank"
                  rel="noopener"
                  class="text-primary text-sm font-semibold hover:underline flex items-center gap-1 mt-2"
                >
                  <span class="material-symbols-rounded text-sm">open_in_new</span>
                  Open full size
                </a>
              </div>
              <p
                v-else
                class="text-sm text-warning-strong flex items-center gap-1"
              >
                <span class="material-symbols-rounded text-sm">camera_alt</span>
                No profile photo uploaded
              </p>
            </div>

            <!-- ID Card Preview -->
            <div
              v-if="user.hasIdCard"
              class="mb-4"
            >
              <p class="text-xs font-semibold text-neutral-500 mb-2 uppercase tracking-wider">
                Submitted ID Card
              </p>
              <div class="bg-neutral-50 rounded-xl p-3 border border-neutral-200">
                <button
                  :disabled="openingIdCardUid === user.uid"
                  class="text-primary text-sm font-semibold hover:underline flex items-center gap-1 disabled:opacity-50"
                  @click="openIdCard(user)"
                >
                  <span class="material-symbols-rounded text-sm">open_in_new</span>
                  {{ openingIdCardUid === user.uid ? 'Opening…' : 'View ID Card' }}
                </button>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center gap-3 pt-4 border-t border-neutral-100">
              <button
                :disabled="actingUid === user.uid"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white font-bold text-sm active:scale-95 transition-all disabled:opacity-50"
                @click="acceptUser(user)"
              >
                <span class="material-symbols-rounded text-sm">check</span>
                {{ actingUid === user.uid ? '...' : 'Accept' }}
              </button>
              <button
                :disabled="actingUid === user.uid"
                class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-error text-white font-bold text-sm active:scale-95 transition-all disabled:opacity-50"
                @click="rejectUser(user)"
              >
                <span class="material-symbols-rounded text-sm">close</span>
                {{ actingUid === user.uid ? '...' : 'Reject' }}
              </button>
              <span class="text-xs text-neutral-400 ml-auto">
                Submitted {{ formatDate(user.createdAt) }}
              </span>
            </div>
          </div>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../../lib/api';
import type { AdminPendingUser } from '../../types/api';

const router = useRouter();
const pendingUsers = ref<AdminPendingUser[]>([]);
const loading = ref(true);
const error = ref('');
const actingUid = ref<string | null>(null);
const openingIdCardUid = ref<string | null>(null);

/**
 * ID documents are not publicly reachable: fetch the bytes with the admin's
 * Bearer token, hand them to the browser as a blob URL, and open that.
 */
async function openIdCard(user: AdminPendingUser) {
  openingIdCardUid.value = user.uid;
  try {
    const url = await api.getIdCardObjectUrl(user.uid);
    window.open(url, '_blank', 'noopener');
    // Give the new tab time to load before releasing the blob.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err: unknown) {
    alert(err instanceof ApiClientError ? err.message : 'Failed to load ID card.');
  } finally {
    openingIdCardUid.value = null;
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' });
}

async function fetchPending() {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.getAdminPendingVerifications();
    pendingUsers.value = response.users;
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.statusCode === 403) {
      error.value = 'Admin access required.';
    } else {
      error.value = 'Failed to load pending verifications.';
    }
  } finally {
    loading.value = false;
  }
}

async function acceptUser(user: AdminPendingUser) {
  if (!confirm(`Accept ${user.displayName}'s identity verification? This marks them fully verified.`)) return;
  actingUid.value = user.uid;
  try {
    await api.adminUpdateVerification(user.uid, 'verified');
    pendingUsers.value = pendingUsers.value.filter(u => u.uid !== user.uid);
  } catch {
    alert('Failed to accept verification.');
  } finally {
    actingUid.value = null;
  }
}

async function rejectUser(user: AdminPendingUser) {
  const reason = prompt('Rejection reason (optional):');
  if (reason === null) return; // user cancelled
  actingUid.value = user.uid;
  try {
    await api.adminUpdateVerification(user.uid, 'rejected', reason || undefined);
    pendingUsers.value = pendingUsers.value.filter(u => u.uid !== user.uid);
  } catch {
    alert('Failed to reject verification.');
  } finally {
    actingUid.value = null;
  }
}

onMounted(fetchPending);
</script>

<style scoped>
ion-content { --background: #f8fafc; }
.animate-spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
</style>
