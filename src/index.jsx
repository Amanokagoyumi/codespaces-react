import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import '@bruceblay/materia-ui/styles.css';
import './styles/skins.css';
import './styles/materia.css';
import './styles/app.css';
import { createRouter } from './routes';

const router = createRouter();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
