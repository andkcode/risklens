import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router';
import './assets/main.css';
// Tone utilities (kpi-tone-text / -tile / -chip, --kpi-tone) are used app-wide, not only in KPI cards
import './components/kpi/kpi.css';
import { initMocks } from './mocks/init';
import { MOCKS_ENABLED } from './mocks/config';
import { axiosInstance } from './api/client';

// In mock mode requests go to the dev server origin, where MSW intercepts them
axiosInstance.defaults.baseURL = MOCKS_ENABLED
  ? window.location.origin
  : import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

await initMocks();

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

app.mount('#app');
