import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { authService } from '../services/authService';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/splash'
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
    path: '/login',
    component: () => import('../views/LoginView.vue')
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
    path: '/account/support',
    component: () => import('../views/SupportView.vue')
  },
  // New route for Driver Profile
  {
    path: '/driver-profile/:uid',
    name: 'DriverProfile',
    component: () => import('../views/DriverProfileView.vue')
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

const publicRoutes = ['/splash', '/login', '/auth/callback'];
const authRequiredRoutes = ['/setup-identity', '/verification', '/verification-progress'];
const verifiedRoutes = ['/home', '/find-ride', '/ride-results', '/offer-ride', '/my-requests', '/my-bookings', '/chat', '/account'];

router.beforeEach(async (to, _from, next) => {
  const isAuthenticated = await authService.isAuthenticated();
  const path = to.path;

  if (publicRoutes.includes(path)) {
    next();
    return;
  }

  if (!isAuthenticated && (authRequiredRoutes.some(r => path.startsWith(r)) || verifiedRoutes.some(r => path.startsWith(r)))) {
    next('/login');
    return;
  }

  // Add logic to check if the route requires verification if it's not in authRequiredRoutes or verifiedRoutes
  // For now, assuming all other routes (except public) implicitly require authentication.
  // If a route is not public and not authenticated, redirect to login.

  // Check for specific routes that might be accessible after basic auth but before full verification
  if (isAuthenticated && !authRequiredRoutes.includes(path) && !verifiedRoutes.some(r => path.startsWith(r)) && !path.startsWith('/driver-profile')) {
    // If authenticated but not yet verified and trying to access a verified route, redirect to verification
    const isVerifiedUser = await authService.isVerified(); // Assuming such a method exists
    if (!isVerifiedUser && (authRequiredRoutes.some(r => path.startsWith(r)) || verifiedRoutes.some(r => path.startsWith(r)))) {
      next('/verification');
      return;
    }
  }
  
  // Handle driver profile route: assume it's accessible if authenticated
  if (path.startsWith('/driver-profile') && !isAuthenticated) {
    next('/login');
    return;
  }

  next();
});

export default router;