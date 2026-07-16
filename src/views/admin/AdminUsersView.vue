<template>
  <ion-page>
    <ion-content class="ion-padding">
      <main class="px-6 py-8 max-w-6xl mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight">
              Users
            </h1>
            <p class="text-neutral-500 text-sm mt-1">
              {{ total }} total users
            </p>
          </div>
          <button
            class="px-4 py-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all"
            @click="router.push('/admin')"
          >
            Back to Dashboard
          </button>
        </div>

        <!-- Search -->
        <div class="mb-6">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, email, or UID..."
            class="w-full max-w-md px-4 py-3 bg-surface-solid border border-neutral-200 rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            @input="debouncedSearch"
          >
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
            Loading users...
          </p>
        </div>

        <!-- Error -->
        <div
          v-else-if="error"
          class="bg-error-soft-strong border border-error-strong rounded-xl p-4 text-sm text-error-strong"
        >
          {{ error }}
        </div>

        <!-- Users Table -->
        <div
          v-else
          class="bg-surface-solid border border-neutral-200 rounded-2xl overflow-hidden"
        >
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-neutral-100 bg-neutral-50">
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    User
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Role
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Verification
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Rating
                  </th>
                  <th class="text-left px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Joined
                  </th>
                  <th class="text-right px-4 py-3 font-semibold text-neutral-600 text-xs uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="user in users"
                  :key="user.uid"
                  class="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors"
                >
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-success-soft flex items-center justify-center text-success-strong font-bold text-sm shrink-0">
                        {{ user.displayName?.charAt(0) || '?' }}
                      </div>
                      <div class="min-w-0">
                        <p class="font-semibold text-neutral-900 truncate">
                          {{ user.displayName }}
                        </p>
                        <p class="text-xs text-neutral-500 truncate">
                          {{ user.email }}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="px-2 py-0.5 rounded-full text-xs font-bold"
                      :class="user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-neutral-100 text-neutral-600'"
                    >
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="px-2 py-0.5 rounded-full text-xs font-bold"
                      :class="verificationClass(user.verificationStatus)"
                    >
                      {{ user.verificationStatus }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="text-neutral-700">{{ user.rating?.toFixed(1) ?? 'N/A' }}</span>
                  </td>
                  <td class="px-4 py-3 text-neutral-500 text-xs">
                    {{ formatDate(user.createdAt) }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button
                        v-if="user.role !== 'admin'"
                        class="px-2 py-1 text-xs font-semibold text-primary hover:bg-success-soft rounded transition-colors"
                        title="Promote to admin"
                        @click="promoteUser(user)"
                      >
                        Promote
                      </button>
                      <button
                        v-if="user.role === 'admin'"
                        class="px-2 py-1 text-xs font-semibold text-warning-strong hover:bg-warning-soft rounded transition-colors"
                        title="Demote to executive"
                        @click="demoteUser(user)"
                      >
                        Demote
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div
            v-if="total > pageSize"
            class="flex items-center justify-between px-4 py-3 border-t border-neutral-100 bg-neutral-50/50"
          >
            <p class="text-xs text-neutral-500">
              Showing {{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, total) }} of {{ total }}
            </p>
            <div class="flex gap-2">
              <button
                :disabled="page <= 1"
                class="px-3 py-1.5 text-xs font-semibold border border-neutral-200 rounded-lg hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                @click="page--; fetchUsers()"
              >
                Previous
              </button>
              <button
                :disabled="page * pageSize >= total"
                class="px-3 py-1.5 text-xs font-semibold border border-neutral-200 rounded-lg hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                @click="page++; fetchUsers()"
              >
                Next
              </button>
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
import type { AdminUser } from '../../types/api';

const router = useRouter();
const users = ref<AdminUser[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = 20;
const searchQuery = ref('');
const loading = ref(true);
const error = ref('');

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

function debouncedSearch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    page.value = 1;
    fetchUsers();
  }, 300);
}

function verificationClass(status: string): string {
  switch (status) {
    case 'verified': return 'bg-success-soft text-success-strong';
    case 'pending': return 'bg-warning-soft';
    case 'rejected': return 'bg-error-soft text-error-strong';
    default: return 'bg-neutral-100 text-neutral-600';
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' });
}

async function fetchUsers() {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.getAdminUsers({ page: page.value, limit: pageSize, search: searchQuery.value || undefined });
    users.value = response.users;
    total.value = response.total;
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.statusCode === 403) {
      error.value = 'Admin access required.';
    } else {
      error.value = 'Failed to load users.';
    }
  } finally {
    loading.value = false;
  }
}

async function promoteUser(user: AdminUser) {
  if (!confirm(`Promote ${user.displayName} to admin?`)) return;
  try {
    await api.adminUpdateUserRole(user.uid, 'admin');
    await fetchUsers();
  } catch {
    alert('Failed to update role.');
  }
}

async function demoteUser(user: AdminUser) {
  if (!confirm(`Demote ${user.displayName} to executive?`)) return;
  try {
    await api.adminUpdateUserRole(user.uid, 'executive');
    await fetchUsers();
  } catch {
    alert('Failed to update role.');
  }
}

onMounted(fetchUsers);
</script>

<style scoped>
ion-content { --background: #f8fafc; }
.animate-spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
</style>
