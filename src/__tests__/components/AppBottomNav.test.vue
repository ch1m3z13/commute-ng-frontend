import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { IonicVue } from '@ionic/vue';
import AppBottomNav from '../../../components/AppBottomNav.vue';

function createWrapper(currentRoute = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/home', component: { template: '<div />' } },
      { path: '/find-ride', component: { template: '<div />' } },
      { path: '/offer-ride', component: { template: '<div />' } },
      { path: '/account', component: { template: '<div />' } },
    ],
  });
  router.push(currentRoute);

  return mount(AppBottomNav, {
    global: {
      plugins: [router, IonicVue],
    },
  });
}

describe('AppBottomNav', () => {
  it('renders nav items', () => {
    const wrapper = createWrapper();
    expect(wrapper.findAll('ion-tab-button').length).toBeGreaterThanOrEqual(4);
  });
});
