import { beforeAll, afterEach, afterAll, vi } from 'vitest';
import { server } from './helpers/mockApi';

vi.mock('@ionic/vue/css/core.css', () => ({}));
vi.mock('@ionic/vue/css/normalize.css', () => ({}));
vi.mock('@ionic/vue/css/structure.css', () => ({}));
vi.mock('@ionic/vue/css/typography.css', () => ({}));
vi.mock('@ionic/vue/css/padding.css', () => ({}));
vi.mock('@ionic/vue/css/float-elements.css', () => ({}));
vi.mock('@ionic/vue/css/text-alignment.css', () => ({}));
vi.mock('@ionic/vue/css/text-transformation.css', () => ({}));
vi.mock('@ionic/vue/css/flex-utils.css', () => ({}));
vi.mock('@ionic/vue/css/display.css', () => ({}));

vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001');

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (i: number) => Object.keys(store)[i] || null,
  };
})();

const sessionStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (i: number) => Object.keys(store)[i] || null,
  };
})();

vi.stubGlobal('localStorage', localStorageMock);
vi.stubGlobal('sessionStorage', sessionStorageMock);

beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => {
  server.resetHandlers();
  localStorageMock.clear();
  sessionStorageMock.clear();
});
afterAll(() => server.close());
