import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { http, HttpResponse } from 'msw';
import { server } from '../helpers/mockApi';
import RatingPrompt from '../../components/RatingPrompt.vue';

async function mountPrompt(counterpartyName = 'Ada') {
  const wrapper = mount(RatingPrompt, {
    props: { rideId: 'ride-1', counterpartyName },
  });
  await flushPromises();
  return wrapper;
}

describe('RatingPrompt', () => {
  it('offers five stars and disables submit until one is chosen', async () => {
    const wrapper = await mountPrompt();

    const stars = wrapper.findAll('button[role="radio"]');
    expect(stars).toHaveLength(5);

    const submit = wrapper.findAll('button').find(b => b.text().includes('Submit rating'));
    expect(submit).toBeDefined();
    expect(submit!.attributes('disabled')).toBeDefined();

    await stars[3].trigger('click');
    expect(submit!.attributes('disabled')).toBeUndefined();
  });

  it('submits the chosen rating and switches to the thank-you state', async () => {
    const wrapper = await mountPrompt();

    await wrapper.findAll('button[role="radio"]')[3].trigger('click');
    const submit = wrapper.findAll('button').find(b => b.text().includes('Submit rating'))!;
    await submit.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('You rated this ride 4/5');
    expect(wrapper.findAll('button[role="radio"]')).toHaveLength(0);
  });

  it('shows the existing rating instead of prompting again', async () => {
    server.use(
      http.get('*/api/rides/:rideId/rating', () =>
        HttpResponse.json({
          rating: {
            id: 'r1',
            rideId: 'ride-1',
            raterUid: 'test-user',
            rateeUid: 'counterparty',
            rating: 5,
            createdAt: new Date().toISOString(),
          },
        }),
      ),
    );

    const wrapper = await mountPrompt();

    expect(wrapper.text()).toContain('You rated this ride 5/5');
    expect(wrapper.findAll('button[role="radio"]')).toHaveLength(0);
  });

  it('keeps the prompt visible when the rating lookup fails', async () => {
    server.use(
      http.get('*/api/rides/:rideId/rating', () =>
        HttpResponse.json({ error: 'boom' }, { status: 500 }),
      ),
    );

    const wrapper = await mountPrompt();

    expect(wrapper.findAll('button[role="radio"]')).toHaveLength(5);
  });
});
