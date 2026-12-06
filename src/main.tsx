import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { restoreGitHubPagesRedirectPath } from './utils/seoSchema';

restoreGitHubPagesRedirectPath();

createRoot(document.getElementById('root')!).render(<App />);
