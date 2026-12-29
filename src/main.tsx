import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { TauriTopBarShell } from './components/TauriTopBarShell.tsx';
import { TauriDockShell } from './components/TauriDockShell.tsx';
import { getTauriShellMode } from './utils/tauriBridge.ts';
import './index.css';

const shellMode = getTauriShellMode();

createRoot(document.getElementById('root')!).render(
  shellMode === 'topbar' ? (
    <TauriTopBarShell />
  ) : shellMode === 'dock' ? (
    <TauriDockShell />
  ) : (
    <App />
  )
);
