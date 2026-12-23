import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { cloudConfigFromEnv } from '@/infrastructure/cloudSession';
import { App } from '@/ui/App';
import { CloudBootstrap, LocalBootstrap } from '@/ui/app/Bootstrap';
import '@/ui/styles.css';

const cloud = cloudConfigFromEnv();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      {cloud ? (
        <CloudBootstrap config={cloud}>
          <App />
        </CloudBootstrap>
      ) : (
        <LocalBootstrap>
          <App />
        </LocalBootstrap>
      )}
    </BrowserRouter>
  </StrictMode>,
);
