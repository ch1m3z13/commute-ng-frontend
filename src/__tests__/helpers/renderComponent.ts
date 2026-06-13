import { mount, type MountOptions } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { IonicVue } from '@ionic/vue';

export function renderComponent(component: unknown, options: MountOptions = {}) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/:pathMatch(.*)*', component: { template: '<div />' } },
    ],
  });

  return mount(component as never, {
    global: {
      plugins: [router, IonicVue],
      ...(options.global || {}),
    },
    ...options,
  });
}
