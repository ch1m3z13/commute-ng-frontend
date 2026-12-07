import { describe, it, expect } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { http, HttpResponse } from 'msw';
import { server } from '../helpers/mockApi';
import { renderComponent } from '../helpers/renderComponent';
import MyBookingsView from '../../views/MyBookingsView.vue';

// Proves the wiring, not just the component: a completed booking must render the
// rating prompt inside the bookings list.
describe('MyBookingsView rating prompt', () => {
  it('renders the rating prompt for a completed booking', async () => {
    server.use(
      http.get('*/api/rides/my-bookings', () =>
        HttpResponse.json({
          rides: [{
            id: 'ride-completed',
            commuteId: 'commute-1',
            driverUid: 'driver-1',
            passengerUid: 'test-user',
            status: 'completed',
            driverName: 'Ada Driver',
            startPoint: 'Wuse II',
            destination: 'Federal Secretariat',
            departureTime: '08:00',
            carMake: 'Toyota',
            carModel: 'Camry',
            carYear: '2021',
            plateNumber: 'ABC-123-AB',
            createdAt: new Date().toISOString(),
          }],
        }),
      ),
    );

    const wrapper = renderComponent(MyBookingsView);
    await flushPromises();

    expect(wrapper.text()).toContain('This ride was completed');
    expect(wrapper.text()).toContain('How was your ride with Ada Driver?');
    expect(wrapper.findAll('button[role="radio"]')).toHaveLength(5);
  });
});

describe('MyBookingsView chat deep link', () => {
  it('opens the thread from an accepted booking', async () => {
    server.use(
      http.get('*/api/rides/my-bookings', () =>
        HttpResponse.json({
          rides: [{
            id: 'ride-accepted',
            commuteId: 'commute-1',
            driverUid: 'driver-1',
            passengerUid: 'test-user',
            status: 'accepted',
            driverName: 'Ada Driver',
            startPoint: 'Wuse II',
            destination: 'Federal Secretariat',
            departureTime: '08:00',
            carMake: 'Toyota',
            carModel: 'Camry',
            carYear: '2021',
            plateNumber: 'ABC-123-AB',
            createdAt: new Date().toISOString(),
          }],
        }),
      ),
    );

    const wrapper = renderComponent(MyBookingsView);
    await flushPromises();

    const message = wrapper.findAll('button').find(b => b.text().includes('Message'));
    expect(message).toBeDefined();

    await message!.trigger('click');
    await flushPromises();

    expect((wrapper.vm as unknown as { $router: { currentRoute: { value: { path: string } } } }).$router.currentRoute.value.path)
      .toBe('/chat/ride-accepted');
  });
});
