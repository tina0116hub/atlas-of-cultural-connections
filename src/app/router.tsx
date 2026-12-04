import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { ErrorPage } from '../pages/ErrorPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';

/**
 * Route table.
 *
 * `/connections` is lazy-loaded (its demo data and Cytoscape canvas should never
 * weigh on the homepage bundle). The other module pages share one layout and
 * state their status honestly. Unknown paths fall through to a real 404 page.
 *
 * The router uses HTML5 history. A static host must serve index.html for
 * unknown paths (see docs/architecture/TECHNICAL_ARCHITECTURE.md); `vite dev`
 * and `vite preview` already do this.
 */
export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppLayout />,
      errorElement: <ErrorPage />,
      children: [
        { index: true, element: <HomePage /> },
        {
          path: 'explore',
          lazy: async () => {
            const { ExplorePage } = await import('../pages/ExplorePage');
            return { Component: ExplorePage };
          },
        },
        {
          path: 'silk-road',
          lazy: async () => {
            const { SilkRoadPage } = await import('../pages/SilkRoadPage');
            return { Component: SilkRoadPage };
          },
        },
        {
          path: 'database',
          lazy: async () => {
            const { DatabasePage } = await import('../pages/DatabasePage');
            return { Component: DatabasePage };
          },
        },
        {
          path: 'connections',
          lazy: async () => {
            const { ConnectionsPage } = await import('../pages/ConnectionsPage');
            return { Component: ConnectionsPage };
          },
          HydrateFallback: () => null,
        },
        {
          path: 'museum',
          lazy: async () => {
            const { MuseumPage } = await import('../pages/MuseumPage');
            return { Component: MuseumPage };
          },
        },
        {
          path: 'timeline',
          lazy: async () => {
            const { TimelinePage } = await import('../pages/TimelinePage');
            return { Component: TimelinePage };
          },
        },
        {
          path: 'research',
          lazy: async () => {
            const { ResearchPage } = await import('../pages/ResearchPage');
            return { Component: ResearchPage };
          },
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  {
    // Vite's BASE_URL is `/repository/` on GitHub Pages and `/` locally.
    basename: import.meta.env.BASE_URL.replace(/\/$/, '') || undefined,
  },
);
