import { RouterProvider } from 'react-router-dom';
import { router } from './router';

/** Application root. The router owns layout, pages and error handling. */
export function App() {
  return <RouterProvider router={router} />;
}
