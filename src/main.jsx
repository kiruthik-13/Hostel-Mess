import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { firebaseConfigured, missingFirebaseKeys } from './lib/firebase';

const root = createRoot(document.getElementById('root'));

if (firebaseConfigured) {
  import('./App').then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
} else {
  root.render(
    <div className="config-error">
      <div className="config-error__card">
        <h1>Firebase is not configured</h1>
        <p>
          The following environment variables are missing at build time:
        </p>
        <ul>
          {missingFirebaseKeys.map((key) => (
            <li key={key}>
              <code>VITE_FIREBASE_{key.replace(/([A-Z])/g, '_$1').toUpperCase()}</code>
            </li>
          ))}
        </ul>
        <p>
          Add them in <strong>Vercel → Project → Settings → Environment
          Variables</strong>, then <strong>redeploy</strong>.
        </p>
      </div>
    </div>,
  );
}
