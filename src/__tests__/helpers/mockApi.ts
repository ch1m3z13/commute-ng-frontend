import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const handlers = [
  http.get('/api/users/me', () => {
    return HttpResponse.json({
      uid: 'test-user',
      displayName: 'Test User',
      email: 'test@example.com',
      role: 'executive',
      isVerified: true,
      verificationStatus: 'verified',
    });
  }),

  http.post('/api/users/register', () => {
    return HttpResponse.json({ token: 'mock-jwt-token', uid: 'new-user' });
  }),

  http.post('/api/users/login', () => {
    return HttpResponse.json({ token: 'mock-jwt-token', uid: 'test-user' });
  }),

  http.get('/api/commutes/match', () => {
    return HttpResponse.json({ matches: [] });
  }),

  http.get('/api/notifications', () => {
    return HttpResponse.json({ notifications: [] });
  }),

  http.get('/api/notifications/unread-count', () => {
    return HttpResponse.json({ count: 0 });
  }),

  http.get('/api/chat/:rideId', () => {
    return HttpResponse.json({ messages: [] });
  }),

  http.get('/api/verification/status', () => {
    return HttpResponse.json({
      isVerified: true,
      verificationStatus: 'verified',
      tier: 'full',
      emailVerified: true,
      ninVerified: true,
      idCardVerified: true,
      idCardStatus: 'approved',
    });
  }),
];

export const server = setupServer(...handlers);
