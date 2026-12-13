import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ErrorPage } from '../pages/ErrorPage';
import { WorkbenchPage } from '../features/workbench/WorkbenchPage';

/**
 * A single-workbench product.
 *
 * The graph is the homepage; old module URLs redirect here so existing bookmarks
 * do not 404. React Router owns in-app history; GitHub Pages serves the copied
 * index.html fallback for direct route loads.
 */
export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <WorkbenchPage />,
      errorElement: <ErrorPage />,
    },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
  {
    basename: import.meta.env.BASE_URL.replace(/\/$/, '') || undefined,
  },
);
