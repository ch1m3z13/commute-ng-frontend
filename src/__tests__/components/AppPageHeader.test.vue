import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { IonicVue } from '@ionic/vue';
import AppPageHeader from '../../../components/AppPageHeader.vue';

function createWrapper(props = {}) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/prev', component: { template: '<div />' } },
    ],
  });

  return mount(AppPageHeader, {
    props: { title: 'Test Title', ...props },
    global: {
      plugins: [router, IonicVue],
    },
  });
}

describe('AppPageHeader', () => {
  it('renders title', () => {
    const wrapper = createWrapper();
    expect(wrapper.text()).toContain('Test Title');
  });

  it('renders eyebrow text when provided', () => {
    const wrapper = createWrapper({ eyebrow: 'Subtitle' });
    expect(wrapper.text()).toContain('Subtitle');
  });

  it('shows back button when showBack=true', () => {
    const wrapper = createWrapper({ showBack: true });
    expect(wrapper.find('ion-back-button').exists() || wrapper.find('button').exists()).toBe(true);
  });
});
