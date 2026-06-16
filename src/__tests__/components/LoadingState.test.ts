import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import LoadingState from '../../components/LoadingState.vue';

describe('LoadingState', () => {
  it('renders loading spinner when loading=true', () => {
    const wrapper = mount(LoadingState, { props: { loading: true, error: '' } });
    expect(wrapper.find('[role="status"]').exists()).toBe(true);
  });

  it('renders error message when error provided', () => {
    const wrapper = mount(LoadingState, { props: { loading: false, error: 'Something failed' } });
    expect(wrapper.text()).toContain('Something failed');
  });

  it('renders retry button when error and showRetry=true', () => {
    const wrapper = mount(LoadingState, { props: { loading: false, error: 'fail', showRetry: true } });
    expect(wrapper.find('button').exists()).toBe(true);
  });

  it('emits retry event on retry button click', async () => {
    const wrapper = mount(LoadingState, { props: { loading: false, error: 'fail', showRetry: true } });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('retry')).toBeTruthy();
  });

  it('renders default slot content when not loading/error', () => {
    const wrapper = mount(LoadingState, { slots: { default: '<div class="content">Hello</div>' } });
    expect(wrapper.text()).toContain('Hello');
  });
});
