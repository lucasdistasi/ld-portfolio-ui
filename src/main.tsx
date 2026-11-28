import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

async function bootstrap() {
  if (import.meta.env.DEV && import.meta.env.MODE === 'mock') {
    const { network } = await import('virtual:msw');
    const { mockApiHandlers } = await import('@/modules/mocks/handlers');
    network.configure({ handlers: mockApiHandlers, onUnhandledFrame: 'bypass' });
    await network.enable();
  }

  const { default: App } = await import('./App.tsx');
  const { router } = await import('./app/routes/router.tsx');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App router={router} />
    </StrictMode>,
  );
}

void bootstrap();
