import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { preloadRoute } from './App';
import { stripLocalePrefix } from './core/i18n/i18nService';
import './index.css';

// Tải trước mã và dữ liệu của trang hiện tại để lần render đầu không chớp trắng
// (HTML prerender vẫn hiện cho tới khi React sẵn sàng).
const render = () =>
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

preloadRoute(stripLocalePrefix(window.location.pathname)).then(render, render);
