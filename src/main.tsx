import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { preloadRoute } from './App';
import { getLanguage, stripLocalePrefix } from './core/i18n/i18nService';
import { preloadLocaleData } from './core/i18n/localeDataService';
import './index.css';

// Tải trước chunk của trang và gói dữ liệu ngôn ngữ hiện tại để lần render đầu không chớp trắng
// (HTML prerender vẫn hiện cho tới khi React sẵn sàng).
const render = () =>
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

Promise.all([
  preloadRoute(stripLocalePrefix(window.location.pathname)),
  preloadLocaleData(getLanguage()),
]).then(render, render);
