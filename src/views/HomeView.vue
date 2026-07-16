<template>
  <ion-page>
    <!-- Header -->
    <header class="fixed top-0 left-0 w-full z-50 bg-surface-overlay backdrop-blur-md border-b border-neutral-200 shadow-sm">
      <div class="mx-auto flex h-16 w-full max-w-2xl items-center justify-between gap-4 px-6">
        <div class="flex items-center gap-3">
          <BaseAvatar
            :src="user?.photoURL"
            :name="firstName"
            size="md"
          />
          <div class="flex flex-col">
            <span class="text-primary font-headline font-extrabold text-base tracking-tight leading-none">{{ firstName }}</span>
            <div
              v-if="user?.isVerified"
              class="flex items-center gap-1 mt-0.5"
            >
              <span
                class="material-symbols-rounded text-[12px] text-primary"
                style="font-variation-settings: 'opsz' 12, 'wght' 600, 'FILL' 1;"
              >verified</span>
              <span class="eyebrow text-primary">Verified Executive</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          class="relative p-2 rounded-xl hover:bg-neutral-100 active:scale-95 transition-all"
          aria-label="Notifications"
          @click="router.push('/notifications')"
        >
          <span class="material-symbols-rounded text-neutral-700">notifications</span>
          <span
            v-if="unreadCount > 0"
            class="absolute top-1 right-1 w-4 h-4 bg-error rounded-full text-white text-[10px] font-bold flex items-center justify-center"
            :aria-label="`${unreadCount} unread notifications`"
          >{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
        </button>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <!-- Page greeting -->
        <section class="mb-8 animate-fade-in-up">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-neutral-900 leading-tight mb-2">
            Good {{ greeting }},<br>
            <span class="text-primary">{{ firstName }}.</span>
          </h1>
          <p class="text-neutral-600 text-sm">
            Your commute schedule for today.
          </p>
        </section>

        <!-- Hero card: route summary -->
        <section
          class="mb-8 animate-fade-in-up"
          style="animation-delay:60ms;"
        >
          <div class="hero-card relative overflow-hidden rounded-2xl p-6 flex flex-col justify-between min-h-[140px]">
            <div class="relative z-10">
              <p class="eyebrow text-green-200 mb-1">
                Active Today
              </p>
              <h3 class="text-white font-headline font-bold text-xl leading-tight">
                Fastest route to office
              </h3>
              <p class="text-green-100 text-sm mt-1">
                4 active rides matching your profile.
              </p>
            </div>
            <button
              class="relative z-10 bg-surface-solid text-primary px-4 py-2.5 rounded-xl w-max font-semibold text-sm flex items-center gap-2 active:scale-95 transition-transform shadow-md"
              @click="router.push('/find-ride')"
            >
              View Options
              <span class="material-symbols-rounded text-sm">arrow_forward</span>
            </button>
            <!-- Decorative bg icon -->
            <div class="absolute right-[-16px] bottom-[-16px] opacity-10 pointer-events-none">
              <span
                class="material-symbols-rounded text-[100px] text-white"
                style="font-variation-settings: 'wght' 700;"
              >directions_car</span>
            </div>
          </div>
        </section>

        <!-- Your Upcoming Commutes -->
        <section
          class="mb-8 animate-fade-in-up"
          style="animation-delay:120ms;"
        >
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-xl font-headline font-bold text-neutral-900 tracking-tight">
              Your Upcoming Commutes
            </h2>
            <button
              class="text-primary font-semibold text-sm hover:underline"
              @click="router.push('/offer-ride')"
            >
              View All
            </button>
          </div>

          <!-- Loading skeleton -->
          <div
            v-if="loading"
            class="space-y-3"
          >
            <div
              v-for="i in 2"
              :key="i"
              class="skeleton-card"
            >
              <div
                class="skeleton"
                style="height:20px; width:60%; margin-bottom:8px;"
              />
              <div
                class="skeleton"
                style="height:14px; width:40%;"
              />
            </div>
          </div>

          <!-- Error state -->
          <div
            v-else-if="error"
            role="alert"
            class="error-banner mb-4"
          >
            <span
              class="material-symbols-rounded text-sm"
              style="font-size:18px; flex-shrink:0;"
            >error</span>
            {{ error }}
          </div>

          <!-- Commute list -->
          <div
            v-else-if="commutes.length > 0"
            class="space-y-3"
          >
            <div
              v-for="commute in commutes"
              :key="commute.id"
              class="commute-card"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-neutral-900 text-sm truncate">
                    {{ commute.startPoint }} → {{ commute.destination }}
                  </p>
                  <p class="text-xs text-neutral-500 mt-0.5">
                    {{ commute.departureTime }} · {{ commute.seatsAvailable }} seats
                  </p>
                  <div class="flex items-center gap-2 mt-2 flex-wrap">
                    <BaseBadge
                      v-if="commute.recurring"
                      variant="active"
                    >Recurring</BaseBadge>
                    <BaseBadge
                      :variant="getCommuteStatus(commute) === 'active' ? 'active' : 'pending'"
                    >
                      {{ getCommuteStatus(commute) === 'active' ? 'Active' : 'Inactive' }}
                    </BaseBadge>
                  </div>
                </div>
                <button
                  type="button"
                  :disabled="cancellingId === commute.id"
                  class="shrink-0 btn-secondary btn-size-sm"
                  style="color: var(--color-error); border-color: #FECACA; padding: 8px 12px; font-size: 0.75rem;"
                  aria-label="Cancel commute"
                  @click="cancelCommute(commute)"
                >
                  <span
                    v-if="cancellingId === commute.id"
                    class="material-symbols-rounded text-sm animate-spin-slow"
                  >progress_activity</span>
                  <span v-else>Cancel</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Empty state -->
          <div
            v-else
            class="empty-state-card"
          >
            <span
              class="material-symbols-rounded text-neutral-300"
              style="font-size:48px;"
            >calendar_today</span>
            <p class="font-headline font-bold text-neutral-700 text-base mt-4">
              No upcoming commutes.
            </p>
            <p class="text-neutral-500 text-sm mt-1 max-w-[240px] leading-relaxed">
              Tap 'Find' or 'Offer' below to schedule your next commute.
            </p>
            <div class="flex gap-3 mt-6 w-full max-w-xs">
              <button
                class="btn-secondary flex-1"
                @click="router.push('/offer-ride')"
              >
                Offer Ride
              </button>
              <button
                class="btn-primary flex-1"
                @click="router.push('/find-ride')"
              >
                Find Ride
              </button>
            </div>
          </div>
        </section>

        <!-- My Bookings -->
        <section
          class="mb-8 animate-fade-in-up"
          style="animation-delay:180ms;"
        >
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-xl font-headline font-bold text-neutral-900 tracking-tight">
              My Bookings
            </h2>
            <button
              class="text-primary font-semibold text-sm hover:underline"
              @click="router.push('/my-bookings')"
            >
              View All
            </button>
          </div>

          <div
            v-if="bookings.length > 0"
            class="space-y-3"
          >
            <div
              v-for="booking in bookings.slice(0,2)"
              :key="booking.id"
              class="commute-card"
            >
              <p class="font-semibold text-neutral-900 text-sm">
                {{ booking.startPoint }} → {{ booking.destination }}
              </p>
              <p class="text-xs text-neutral-500 mt-0.5 capitalize">
                {{ booking.status }}
              </p>
            </div>
          </div>

          <div
            v-else
            class="empty-state-card py-6"
          >
            <p class="text-neutral-500 text-sm">
              No active bookings. Find a ride to get started.
            </p>
            <button
              class="btn-primary mt-4 px-5 py-2.5 text-sm"
              @click="router.push('/find-ride')"
            >
              Find a Ride
            </button>
          </div>
        </section>

        <!-- Top Rated Drivers -->
        <section
          class="mb-12 animate-fade-in-up"
          style="animation-delay:240ms;"
        >
          <h2 class="text-xl font-headline font-bold text-neutral-900 tracking-tight mb-5">
            Top Rated in your Area
          </h2>

          <!-- Loading -->
          <div
            v-if="loadingTopDrivers"
            class="space-y-3"
          >
            <div
              v-for="i in 3"
              :key="i"
              class="skeleton-card flex items-center gap-4"
            >
              <div
                class="skeleton rounded-full"
                style="width:48px; height:48px; flex-shrink:0;"
              />
              <div class="flex-1">
                <div
                  class="skeleton"
                  style="height:14px; width:50%; margin-bottom:6px;"
                />
                <div
                  class="skeleton"
                  style="height:12px; width:30%;"
                />
              </div>
            </div>
          </div>

          <!-- Error -->
          <div
            v-else-if="topDriversError"
            role="alert"
            class="error-banner"
          >
            <span
              class="material-symbols-rounded text-sm"
              style="font-size:18px; flex-shrink:0;"
            >error</span>
            {{ topDriversError }}
          </div>

          <!-- Empty -->
          <div
            v-else-if="!topDrivers || topDrivers.length === 0"
            class="empty-state-card py-6"
          >
            <p class="text-neutral-500 text-sm">
              No verified drivers nearby yet.
            </p>
          </div>

          <!-- Driver list -->
          <div
            v-else
            class="space-y-3"
          >
            <div
              v-for="driver in topDrivers"
              :key="driver.uid"
              class="driver-card"
              role="button"
              tabindex="0"
              :aria-label="`View ${driver.displayName}'s profile`"
              @click="router.push(`/driver-profile/${driver.uid}`)"
              @keydown.enter="router.push(`/driver-profile/${driver.uid}`)"
            >
              <BaseAvatar
                :src="driver.photoURL"
                :name="driver.displayName"
                size="md"
              />

              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <p class="font-semibold text-neutral-900 text-sm truncate">
                    {{ (driver as import('../types/api').UserProfile).displayName || driver.email }}
                  </p>
                  <span
                    v-if="(driver as import('../types/api').UserProfile).isVerified"
                    class="material-symbols-rounded text-[14px] text-primary"
                    style="font-variation-settings: 'opsz' 14, 'wght' 600, 'FILL' 1;"
                  >verified</span>
                </div>
                <div class="flex items-center gap-1 mt-0.5">
                  <span
                    class="material-symbols-rounded text-[14px] text-warning-strong"
                    style="font-variation-settings: 'opsz' 14, 'wght' 600, 'FILL' 1;"
                  >star</span>
                  <span class="text-xs font-semibold text-warning-strong">{{ driver.rating ?? 'N/A' }}</span>
                  <span
                    v-if="(driver as import('../types/api').UserProfile).vehicle"
                    class="text-xs text-neutral-400"
                  >· {{ (driver as import('../types/api').UserProfile).vehicle?.make }} {{ (driver as import('../types/api').UserProfile).vehicle?.model }}</span>
                </div>
              </div>

              <span class="material-symbols-rounded text-neutral-400">chevron_right</span>
            </div>
          </div>
        </section>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, computed, onMounted } from 'vue';
import AppBottomNav from '../components/AppBottomNav.vue';
import BaseAvatar from '../components/BaseAvatar.vue';
import BaseBadge from '../components/BaseBadge.vue';
import { api } from '../lib/api';
import type { UserProfile, Commute, Booking, User } from '../types/api';

const router = useRouter();

const user = ref<UserProfile | null>(null);
const commutes = ref<Commute[]>([]);
const bookings = ref<Booking[]>([]);
const topDrivers = ref<User[]>([]);
const loading = ref(true);
const loadingTopDrivers = ref(true);
const error = ref('');
const cancellingId = ref<string | null>(null);
const topDriversError = ref('');
const unreadCount = ref(0);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
});

const firstName = computed(() => {
  if (!user.value?.displayName) return 'Executive';
  return user.value.displayName.split(' ')[0];
});

async function cancelCommute(commute: Commute): Promise<void> {
  const label = `${commute.startPoint} → ${commute.destination}`;
  if (!confirm(`Cancel commute ${label}? This cannot be undone.`)) return;

  cancellingId.value = commute.id;
  try {
    await api.patch(`/api/commutes/${commute.id}/cancel`);
    commutes.value = commutes.value.filter(c => c.id !== commute.id);
  } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'Failed to cancel commute.';
  } finally {
    cancellingId.value = null;
  }
}

function getCommuteStatus(_commute: Commute): 'active' | 'inactive' {
  // Commute objects from /api/commutes/my are by definition active.
  // The status field is managed server-side; all returned commutes are published.
  return 'active';
}

onMounted(async () => {
  loading.value = true;

  const [userResult, commutesResult, bookingsResult, topDriversResult, unreadResult] = await Promise.allSettled([
    api.getMyProfile(),
    api.getMyCommutes(),
    api.getMyBookings(),
    api.getTopRatedDrivers(),
    api.getUnreadCount(),
  ]);

  if (userResult.status === 'fulfilled') {
    user.value = userResult.value?.user ?? null;
  } else {
    error.value = userResult.reason?.message || 'Failed to load profile';
  }

  if (commutesResult.status === 'fulfilled') {
    commutes.value = commutesResult.value || [];
  }

  if (bookingsResult.status === 'fulfilled') {
    bookings.value = bookingsResult.value?.rides || [];
  }

  loading.value = false;
  loadingTopDrivers.value = false;

  if (topDriversResult.status === 'fulfilled') {
    topDrivers.value = topDriversResult.value || [];
  } else if (topDriversResult.status === 'rejected') {
    topDriversError.value = topDriversResult.reason?.message || 'Could not load top drivers.';
  }

  if (unreadResult.status === 'fulfilled') {
    unreadCount.value = unreadResult.value?.count ?? 0;
  }
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}

/* ── Hero Card (view-specific) ── */
.hero-card {
  background: linear-gradient(135deg, var(--green-700) 0%, var(--green-600) 100%);
  box-shadow: 0 8px 32px rgba(22, 163, 74, 0.3);
}

/* ── Commute Card (view-specific left border) ── */
.commute-card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-left: 4px solid var(--green-500);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--duration-normal) var(--ease-out), transform var(--duration-normal) var(--ease-out);
}

.commute-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

/* ── Driver Card (view-specific layout) ── */
.driver-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  padding: 14px 16px;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.driver-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.driver-card:active {
  transform: scale(0.98);
}

/* ── Empty State Card (view-specific dashed border) ── */
.empty-state-card {
  background: var(--surface-card);
  border: 1.5px dashed var(--neutral-300);
  border-radius: var(--radius-lg);
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
</style>
