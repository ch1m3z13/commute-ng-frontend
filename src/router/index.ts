import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { authService } from '../services/authService';
import { api } from '../lib/api';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/landing'
  },
  {
    path: '/landing',
    component: () => import('../views/LandingView.vue')
  },
  {
    path: '/splash',
    component: () => import('../views/SplashView.vue')
  },
  {
    path: '/auth/callback',
    component: () => import('../views/AuthCallbackView.vue')
  },
  {
    path: '/notifications',
    component: () => import('../views/NotificationsView.vue')
  },
  {
    path: '/login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/reset-password',
    component: () => import('../views/ResetPasswordView.vue')
  },
  {
    path: '/setup-identity',
    component: () => import('../views/SetupIdentityView.vue')
  },
  {
    path: '/verification',
    component: () => import('../views/VerificationView.vue')
  },
  {
    path: '/verification-progress',
    component: () => import('../views/VerificationProgressView.vue')
  },
  {
    path: '/home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/find-ride',
    component: () => import('../views/FindRideView.vue')
  },
  {
    path: '/ride-results',
    component: () => import('../views/RideResultsView.vue')
  },
  {
    path: '/offer-ride',
    component: () => import('../views/OfferRideView.vue')
  },
  {
    path: '/offer-ride/:commuteId',
    component: () => import('../views/OfferRideView.vue')
  },
  {
    path: '/my-requests',
    component: () => import('../views/MyRequestsView.vue')
  },
  {
    path: '/my-bookings',
    component: () => import('../views/MyBookingsView.vue')
  },
  {
    path: '/chat/:rideId',
    component: () => import('../views/ChatView.vue')
  },
  {
    path: '/account',
    component: () => import('../views/AccountView.vue')
  },
  {
    path: '/account/edit-phone',
    component: () => import('../views/EditPhoneView.vue')
  },
  {
    path: '/account/manage-vehicle',
    component: () => import('../views/ManageVehicleView.vue')
  },
  {
    path: '/account/activity',
    component: () => import('../views/ActivityHistoryView.vue')
  },
  {
    path: '/account/addresses',
    component: () => import('../views/AddressesView.vue')
  },
  {
    path: '/account/support',
    component: () => import('../views/SupportView.vue')
  },
  {
    path: '/driver-profile/:uid',
    name: 'DriverProfile',
    component: () => import('../views/DriverProfileView.vue')
  },
  // Admin routes
  {
    path: '/admin',
    component: () => import('../views/admin/AdminDashboardView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/users',
    component: () => import('../views/admin/AdminUsersView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/verifications',
    component: () => import('../views/admin/AdminVerificationsView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/rides',
    component: () => import('../views/admin/AdminRidesView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

const publicRoutes = ['/splash', '/login', '/auth/callback', '/reset-password', '/landing'];

// Routes that require minimum verification tier
// 'standard' = phone + NIN done → can offer rides
// 'basic' = phone done → can browse/search rides (no restriction applied)
const tierGates: Record<string, string> = {
  '/offer-ride': 'standard',
};

// Keys for session storage cache
const VERIFICATION_CACHE_KEY = 'commute_ng_vstatus';

export function cacheVerificationStatus(status: Record<string, unknown>): void {
  try {
    sessionStorage.setItem(VERIFICATION_CACHE_KEY, JSON.stringify(status));
  } catch { /* ignore storage errors */ }
}

export function getCachedVerificationStatus(): Record<string, unknown> | null {
  try {
    const raw = sessionStorage.getItem(VERIFICATION_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function getMinTier(path: string): string | null {
  for (const [route, tier] of Object.entries(tierGates)) {
    if (path.startsWith(route)) return tier;
  }
  return null;
}

router.beforeEach(async (to, _from, next) => {
  const isAuthenticated = authService.isAuthenticated();
  const path = to.path;

  if (publicRoutes.includes(path)) {
    next();
    return;
  }

  if (!isAuthenticated) {
    next('/login');
    return;
  }

  // Admin route guard
  if (to.meta.requiresAdmin) {
    try {
      const profile = await api.getMyProfile();
      if (profile.user.role !== 'admin') {
        next('/home');
        return;
      }
    } catch {
      next('/login');
      return;
    }
  }

  // Tier gate check
  const minTier = getMinTier(path);
  if (minTier) {
    const tierOrder = ['basic', 'standard', 'full'];
    const minIdx = tierOrder.indexOf(minTier);

    // Try cached status first (avoids extra API call on every navigation)
    const cached = getCachedVerificationStatus();
    if (cached && typeof cached.tier === 'string') {
      const userTierIdx = tierOrder.indexOf(cached.tier as string);
      if (userTierIdx < minIdx) {
        // Insufficient tier — redirect to verification
        next('/verification');
        return;
      }
    } else {
      // No cache — let them through for now, VerificationView will fetch and cache
      // In a stricter setup, you'd await api.getVerificationStatus() here.
      // Skipping the blocking call so users aren't stuck on slow connections.
    }
  }

  next();
});

export default router;
