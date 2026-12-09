import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router';
import './assets/main.css';
import './components/MetricStyles.css';
import { initMocks } from './mocks/init';
import { axiosInstance } from './api/client';

axiosInstance.defaults.baseURL = import.meta.env.DEV
  ? window.location.origin
  : import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

await initMocks();

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

app.mount('#app');
