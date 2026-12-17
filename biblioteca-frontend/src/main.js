/**
 * Arranque de la aplicación Vue.
 * Registra el enrutador (Vue Router), Bootstrap, Bootstrap Icons y los estilos del proyecto.
 */
import { createApp } from 'vue';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import './assets/css/variables.css';
import './assets/css/layout.css';
import './assets/css/components.css';
import './assets/css/pages.css';
import './assets/css/panel.css';
import './assets/css/frontend.css';
import './assets/css/prototipo.css';
import App from './App.vue';
import router from './router';

createApp(App).use(router).mount('#app');
