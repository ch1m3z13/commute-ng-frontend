<template>
  <ion-page>
    <AppPageHeader title="Account" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Account
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Manage your profile and settings.
          </p>
        </div>

        <div class="space-y-4 mb-8">
          <div class="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl">
            <div
              class="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
              style="background: var(--green-100); color: var(--green-700);"
            >
              {{ initials }}
            </div>
            <div class="flex-1">
              <p
                v-if="!isEditing"
                class="font-bold text-on-surface text-lg"
              >
                {{ user?.displayName || 'Executive User' }}
              </p>
              <div
                v-if="isEditing && editableUser"
                class="flex flex-col w-full"
              >
                <label
                  for="displayName"
                  class="block text-sm font-medium text-on-surface-variant mb-2"
                >Display Name</label>
                <input
                  id="displayName"
                  v-model="editableUser.displayName"
                  type="text"
                  class="w-full p-3 border border-outline-variant/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
              </div>
              <p class="text-on-surface-variant text-sm">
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
          class="bg-error-container text-on-error-container text-sm font-medium px-4 py-3 rounded-lg mb-6"
        >
          {{ formError }}
        </div>
        <div
          v-if="formSuccess"
          class="bg-green-50 text-green-700 text-sm font-medium px-4 py-3 rounded-lg mb-6 flex items-center gap-2"
        >
          <span class="material-symbols-rounded text-base">check_circle</span>
          {{ formSuccess }}
        </div>

        <div
          v-if="!isEditing"
          class="space-y-3"
        >
          <button
            @click="router.push('/account/addresses')"
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded text-primary">location_on</span>
              <span class="text-on-surface font-medium">Home & Office Addresses</span>
            </div>
            <span class="material-symbols-rounded text-on-surface-variant">chevron_right</span>
          </button>

          <button
            @click="router.push('/account/edit-phone')"
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
            @click="router.push('/account/edit-phone')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded text-primary">phone</span>
              <span class="text-on-surface font-medium">Edit Phone Number</span>
            </div>
            <span class="material-symbols-rounded text-on-surface-variant">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
            @click="router.push('/account/manage-vehicle')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded text-primary">directions_car</span>
              <span class="text-on-surface font-medium">Manage Vehicle</span>
            </div>
            <span class="material-symbols-rounded text-on-surface-variant">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
            @click="router.push('/account/activity')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded text-primary">history</span>
              <span class="text-on-surface font-medium">Activity History</span>
            </div>
            <span class="material-symbols-rounded text-on-surface-variant">chevron_right</span>
          </button>

          <button
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
            @click="router.push('/account/support')"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-rounded text-primary">help</span>
              <span class="text-on-surface font-medium">Support & Guidelines</span>
            </div>
            <span class="material-symbols-rounded text-on-surface-variant">chevron_right</span>
          </button>
        </div>

        <div
          class="mt-12 pt-6 border-t border-outline-variant/20"
          :class="{ 'mt-12': !isEditing, 'mt-6': isEditing }"
        >
          <div
            v-if="!isEditing"
            class="flex justify-end mb-4"
          >
            <button
              :disabled="!user"
              class="py-3 px-6 bg-primary text-on-primary font-bold rounded-xl hover:bg-primary/80 transition-colors disabled:opacity-50"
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
              class="py-3 px-6 bg-surface-container-low text-on-surface-variant font-bold rounded-xl hover:bg-surface-container-high transition-colors disabled:opacity-50"
              @click="cancelEdit"
            >
              Cancel
            </button>
            <button
              :disabled="saving"
              class="py-3 px-6 bg-primary text-on-primary font-bold rounded-xl hover:bg-primary/80 transition-colors disabled:opacity-50 flex items-center gap-2"
              @click="updateUserProfile"
            >
              <span
                v-if="saving"
                class="material-symbols-rounded text-sm animate-spin"
              >progress_activity</span>
              {{ saving ? 'Saving...' : 'Save' }}
            </button>
          </div>
          <button
            class="w-full py-4 bg-error-container text-on-error-container font-bold rounded-xl hover:bg-error/10 transition-colors"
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
import { ref, onMounted, computed } from 'vue';
import { authService } from '../services/authService';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import type { UserProfile } from '../types/api';

const router = useRouter();
const user = ref<UserProfile | null>(null);
const loading = ref(true);
const isEditing = ref(false);
const editableUser = ref<UserProfile | null>(null);
const saving = ref(false);
const formError = ref('');
const formSuccess = ref('');

const initials = computed(() => {
  const displayName = isEditing.value ? editableUser.value?.displayName : user.value?.displayName;
  if (!displayName) return 'E';
  return displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
});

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
    router.push('/login');
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
