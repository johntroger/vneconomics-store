import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { preloadRoute } from './App';
import './index.css';

// Tải trước chunk của trang hiện tại để lần render đầu không chớp trắng
// (HTML prerender vẫn hiện cho tới khi React sẵn sàng).
const render = () =>
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

preloadRoute(window.location.pathname).then(render, render);
