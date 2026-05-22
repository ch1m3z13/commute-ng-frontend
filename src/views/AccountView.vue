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
            <div class="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-2xl font-bold">
              {{ initials }}
            </div>
            <div class="flex-1">
              <p v-if="!isEditing" class="font-bold text-on-surface text-lg">{{ user?.displayName || 'Executive User' }}</p>
              <div v-if="isEditing && editableUser" class="flex flex-col w-full">
                <label for="displayName" class="block text-sm font-medium text-on-surface-variant mb-2">Display Name</label>
                <input
                  id="displayName"
                  v-model="editableUser.displayName"
                  type="text"
                  class="w-full p-3 border border-outline-variant/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <p class="text-on-surface-variant text-sm">{{ user?.email || 'Loading...' }}</p>
              <span v-if="user?.isVerified" class="text-primary text-xs font-bold flex items-center gap-1 mt-1">
                <span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1;">verified</span>
                Verified Executive
              </span>
            </div>
          </div>
        </div>

        <div class="space-y-3" v-if="!isEditing">
          <button
            @click="router.push('/account/edit-phone')"
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-primary">phone</span>
              <span class="text-on-surface font-medium">Edit Phone Number</span>
            </div>
            <span class="material-symbols-outlined text-on-surface-variant">chevron_right</span>
          </button>

          <button
            @click="router.push('/account/manage-vehicle')"
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-primary">directions_car</span>
              <span class="text-on-surface font-medium">Manage Vehicle</span>
            </div>
            <span class="material-symbols-outlined text-on-surface-variant">chevron_right</span>
          </button>

          <button
            @click="router.push('/account/activity')"
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-primary">history</span>
              <span class="text-on-surface font-medium">Activity History</span>
            </div>
            <span class="material-symbols-outlined text-on-surface-variant">chevron_right</span>
          </button>

          <button
            @click="router.push('/account/support')"
            class="w-full flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-primary">help</span>
              <span class="text-on-surface font-medium">Support & Guidelines</span>
            </div>
            <span class="material-symbols-outlined text-on-surface-variant">chevron_right</span>
          </button>
        </div>

        <div class="mt-12 pt-6 border-t border-outline-variant/20" :class="{ 'mt-12': !isEditing, 'mt-6': isEditing }">
          <div v-if="!isEditing" class="flex justify-end mb-4">
            <button @click="isEditing = true" class="py-3 px-6 bg-primary text-on-primary font-bold rounded-xl hover:bg-primary/80 transition-colors">Edit Profile</button>
          </div>
          <div v-if="isEditing" class="flex justify-center gap-4 mb-4">
            <button @click="cancelEdit" class="py-3 px-6 bg-surface-container-low text-on-surface-variant font-bold rounded-xl hover:bg-surface-container-high transition-colors">Cancel</button>
            <button @click="updateUserProfile" class="py-3 px-6 bg-primary text-on-primary font-bold rounded-xl hover:bg-primary/80 transition-colors">Save</button>
          </div>
          <button
            @click="handleLogout"
            class="w-full py-4 bg-error-container text-on-error-container font-bold rounded-xl hover:bg-error/10 transition-colors"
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
import { api } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import type { UserProfile, GetProfileResponse } from '../types/api';

const router = useRouter();
const user = ref<UserProfile | null>(null);
const loading = ref(true);
const isEditing = ref(false);
const editableUser = ref<UserProfile | null>(null);

const initials = computed(() => {
  const displayName = isEditing.value ? editableUser.value?.displayName : user.value?.displayName;
  if (!displayName) return 'E';
  return displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
});

onMounted(async () => {
  try {
    const response = await api.get<GetProfileResponse>('/api/users/me');
    user.value = response.user;
    editableUser.value = { ...user.value };
  } catch (error) {
    console.error('Error fetching user:', error);
  } finally {
    loading.value = false;
  }
});

const updateUserProfile = async () => {
  if (!editableUser.value || !user.value) return;

  try {
    const updatePayload: Partial<UserProfile> = {};
    if (editableUser.value.displayName !== user.value.displayName) {
      updatePayload.displayName = editableUser.value.displayName;
    }

    if (Object.keys(updatePayload).length === 0) {
      isEditing.value = false;
      return;
    }

    const response = await api.patch<GetProfileResponse>('/api/users/me', updatePayload);
    user.value = response.user;
    editableUser.value = { ...user.value };
    isEditing.value = false;
    console.log('User profile updated successfully');
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    alert(`Failed to update profile: ${error.message}`);
  }
};

const cancelEdit = () => {
  isEditing.value = false;
  editableUser.value = user.value ? { ...user.value } : null;
};

const handleLogout = async () => {
  try {
    await authService.signOut();
    router.push('/login');
  } catch (error) {
    console.error('Error signing out:', error);
    router.push('/login');
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
