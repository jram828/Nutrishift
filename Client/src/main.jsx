import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './store/index.js';
import App from '../App.jsx';
import SchedulerPage from './pages/SchedulerPage/index.jsx';
import './app.css';
import SetupPage from './pages/SetUpPage/index.jsx';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import EmployeeShift from './components/EmployeeShift/index.jsx';
import TimeAdmin from './components/TimeAdmin/index.jsx';
import Login from './components/Login/index.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, // layout con barra
    children: [
      { index: true, element: <Navigate to="/login" /> },
      { path: 'setup', element: <SetupPage /> },
      { path: 'scheduler', element: <SchedulerPage /> },
      { path: 'tiempos', element: <EmployeeShift /> },
      { path: 'reportes', element: <TimeAdmin /> },
      // 👇 eliminamos login de aquí
    ],
  },
  // 👇 login definido fuera del layout
  {
    path: '/login',
    element: <Login />,
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);