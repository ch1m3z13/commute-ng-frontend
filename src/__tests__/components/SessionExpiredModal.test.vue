import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { IonicVue } from '@ionic/vue';
import SessionExpiredModal from '../../../components/SessionExpiredModal.vue';

vi.mock('../../../services/sessionManager', () => ({
  sessionManager: {
    getState: vi.fn().mockReturnValue({ status: 'active' }),
    on: vi.fn().mockReturnValue(() => {}),
    clear: vi.fn(),
  },
}));

function createWrapper() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/login', component: { template: '<div />' } },
      { path: '/home', component: { template: '<div />' } },
    ],
  });

  return mount(SessionExpiredModal, {
    global: {
      plugins: [router, IonicVue],
    },
  });
}

describe('SessionExpiredModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const wrapper = createWrapper();
    expect(wrapper.exists()).toBe(true);
  });
});
