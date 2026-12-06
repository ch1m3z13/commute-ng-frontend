<template>
  <ion-page>
    <AppPageHeader title="Account" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight mb-3" style="color: var(--neutral-900);">
            Account
          </h1>
          <p class="text-base" style="color: var(--neutral-600);">
            Manage your profile and settings.
          </p>
        </div>

        <div class="space-y-4 mb-8">
          <div class="flex items-center gap-4 p-4 rounded-xl" style="background: var(--neutral-100);">
            <BaseAvatar
              :src="user?.photoURL"
              :name="user?.displayName || 'Executive User'"
              size="lg"
            />
            <div class="flex-1">
              <p
                v-if="!isEditing"
                class="font-bold text-lg"
                style="color: var(--neutral-900);"
              >
                {{ user?.displayName || 'Executive User' }}
              </p>
              <div
                v-if="isEditing && editableUser"
                class="flex flex-col w-full"
              >
                <label
                  for="displayName"
                  class="field-label mb-2 block"
                >Display Name</label>
                <input
                  id="displayName"
                  v-model="editableUser.displayName"
                  type="text"
                  class="input"
                >
              </div>
              <p class="text-sm" style="color: var(--neutral-600);">
                {{ user?.email || 'Loading...' }}
              </p>
              <span
                v-if="user?.isVerified"
                class="text-primary text-xs font-bold flex items-center gap-1 mt-1"
              >
                <span
                  class="material-symbols-rounded text-sm"
                  style="font-variation-settings: 'FILL' 1;"
                >verified</span>
                Verified Executive
              </span>
            </div>
          </div>
        </div>

        <div
          v-if="formError"
          class="error-banner mb-6"
        >
          {{ formError }}
        </div>
        <div
          v-if="formSuccess"
          class="flex items-center gap-2 mb-6 px-4 py-3 rounded-lg"
          style="background: var(--green-50); color: var(--green-700); font-size: 0.875rem; font-weight: 500;"
        >
          <span class="material-symbols-rounded text-base">check_circle</span>
          {{ formSuccess }}
        </div>

        <div
          v-if="!isEditing"
          class="space-y-3"
        >
          <button
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
            @click="router.push('/account/addresses')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded" style="color: var(--green-600);">location_on</span>
              <span class="font-medium" style="color: var(--neutral-900);">Home & Office Addresses</span>
            </div>
            <span class="material-symbols-rounded" style="color: var(--neutral-600);">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
            @click="router.push('/account/edit-phone')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded" style="color: var(--green-600);">phone</span>
              <span class="font-medium" style="color: var(--neutral-900);">Edit Phone Number</span>
            </div>
            <span class="material-symbols-rounded" style="color: var(--neutral-600);">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 rounded-xl"
            style="background: var(--neutral-100); transition: background 0.15s;"
            @click="router.push('/account/manage-vehicle')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded" style="color: var(--green-600);">directions_car</span>
              <span class="font-medium" style="color: var(--neutral-900);">Manage Vehicle</span>
            </div>
            <span class="material-symbols-rounded" style="color: var(--neutral-600);">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 rounded-xl"
            style="background: var(--neutral-100); transition: background 0.15s;"
            @click="router.push('/account/activity')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded" style="color: var(--green-600);">history</span>
              <span class="font-medium" style="color: var(--neutral-900);">Activity History</span>
            </div>
            <span class="material-symbols-rounded" style="color: var(--neutral-600);">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 rounded-xl"
            style="background: var(--neutral-100); transition: background 0.15s;"
            @click="router.push('/account/support')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded" style="color: var(--green-600);">help</span>
              <span class="font-medium" style="color: var(--neutral-900);">Support & Guidelines</span>
            </div>
            <span class="material-symbols-rounded" style="color: var(--neutral-600);">chevron_right</span>
          </button>

          <button
            v-if="user?.role === 'admin'"
            class="w-full flex items-center justify-between p-4 rounded-xl"
            style="background: var(--gold-50); transition: background 0.15s; border: 1px solid var(--gold-200);"
            @click="router.push('/admin')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded" style="color: var(--gold-600);">shield_person</span>
              <span class="font-medium" style="color: var(--neutral-900);">Admin Dashboard</span>
            </div>
            <span class="material-symbols-rounded" style="color: var(--neutral-600);">chevron_right</span>
          </button>
        </div>

        <div
          class="mt-12 pt-6"
          :class="{ 'mt-12': !isEditing, 'mt-6': isEditing }"
          style="border-top: 1px solid var(--neutral-200);"
        >
          <div
            v-if="!isEditing"
            class="flex justify-end mb-4"
          >
            <button
              :disabled="!user"
              class="btn-primary"
              @click="startEditing"
            >
              Edit Profile
            </button>
          </div>
          <div
            v-if="isEditing"
            class="flex justify-center gap-4 mb-4"
          >
            <button
              :disabled="saving"
              class="btn-secondary"
              @click="cancelEdit"
            >
              Cancel
            </button>
            <button
              :disabled="saving"
              class="btn-primary flex items-center gap-2"
              @click="updateUserProfile"
            >
              <span
                v-if="saving"
                class="material-symbols-rounded text-sm animate-spin-slow"
              >progress_activity</span>
              {{ saving ? 'Saving...' : 'Save' }}
            </button>
          </div>
          <button
            class="w-full py-4 font-bold rounded-xl transition-colors"
            style="background: #FEE2E2; color: var(--color-error);"
            @click="handleLogout"
          >
            Sign Out
          </button>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { authService } from '../services/authService';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import BaseAvatar from '../components/BaseAvatar.vue';
import type { UserProfile } from '../types/api';

const router = useRouter();
const user = ref<UserProfile | null>(null);
const loading = ref(true);
const isEditing = ref(false);
const editableUser = ref<UserProfile | null>(null);
const saving = ref(false);
const formError = ref('');
const formSuccess = ref('');

onMounted(async () => {
  try {
    const response = await api.getMyProfile();
    user.value = response.user;
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      formError.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again later.'
        : 'Failed to load profile.';
    } else {
      formError.value = 'Failed to load profile. Please check your connection.';
    }
  } finally {
    loading.value = false;
  }
});

function startEditing() {
  if (!user.value) return;
  formError.value = '';
  formSuccess.value = '';
  editableUser.value = { ...user.value };
  isEditing.value = true;
}

const updateUserProfile = async () => {
  if (!editableUser.value || !user.value) return;

  formError.value = '';
  formSuccess.value = '';
  saving.value = true;

  try {
    const updatePayload: Partial<UserProfile> = {};
    if (editableUser.value.displayName !== user.value.displayName) {
      updatePayload.displayName = editableUser.value.displayName;
    }

    if (Object.keys(updatePayload).length === 0) {
      isEditing.value = false;
      return;
    }

    const response = await api.updateMyProfile(updatePayload);
    user.value = response.user;
    editableUser.value = { ...user.value };
    isEditing.value = false;
    formSuccess.value = 'Profile updated successfully.';
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      formError.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to update profile. Please try again.';
    } else {
      formError.value = 'Failed to update profile. Please try again.';
    }
  } finally {
    saving.value = false;
  }
};

const cancelEdit = () => {
  isEditing.value = false;
  formError.value = '';
  formSuccess.value = '';
  editableUser.value = user.value ? { ...user.value } : null;
};

const handleLogout = async () => {
  try {
    await authService.signOut();
  } catch (err) {
    console.error('Error signing out:', err);
  } finally {
    window.location.href = '/login';
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
