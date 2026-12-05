import type cytoscape from 'cytoscape';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { DemoEdge, DemoNode } from './demo/demo-graph';
import { neighbourhood } from './graph-filters';
import styles from './ConnectionGraph.module.css';

type Core = cytoscape.Core;

export interface GraphHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  focusNode: (id: string) => void;
}

interface ConnectionGraphProps {
  readonly nodes: readonly DemoNode[];
  readonly edges: readonly DemoEdge[];
  readonly visibleNodes: ReadonlySet<string>;
  readonly visibleEdges: ReadonlySet<string>;
  readonly selectedNodeId: string | null;
  readonly selectedEdgeId: string | null;
  readonly onSelectNode: (id: string | null) => void;
  readonly onSelectEdge: (id: string | null) => void;
  readonly onExpandNode: (id: string) => void;
  /** When true, relation labels are shown on all visible edges. */
  readonly showLabels: boolean;
  /** Changing this re-creates the canvas (published vs demo datasets). */
  readonly datasetKey: string;
  readonly isDemo: boolean;
}

/**
 * Cytoscape canvas.
 *
 * The library is imported dynamically, so it lives in its own chunk and never
 * touches the homepage bundle. Visibility and selection are applied as classes;
 * the graph instance is created once per mount and survives filter changes.
 */
export const ConnectionGraph = forwardRef<GraphHandle, ConnectionGraphProps>(
  function ConnectionGraph(props, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const cyRef = useRef<Core | null>(null);
    const propsRef = useRef(props);
    const syncRef = useRef<() => void>(() => {});
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [reloadKey, setReloadKey] = useState(0);

    propsRef.current = props;

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const cy = cyRef.current;
        if (!cy) return;
        cy.zoom({
          level: Math.min(2.5, cy.zoom() * 1.25),
          renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
        });
      },
      zoomOut: () => {
        const cy = cyRef.current;
        if (!cy) return;
        cy.zoom({
          level: Math.max(0.25, cy.zoom() / 1.25),
          renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
        });
      },
      fit: () => {
        const cy = cyRef.current;
        if (!cy) return;
        cy.animate({ fit: { eles: cy.elements().not('.is-hidden'), padding: 56 } }, { duration: 280 });
      },
      focusNode: (id: string) => {
        const cy = cyRef.current;
        if (!cy) return;
        const node = cy.getElementById(id);
        if (node.empty()) return;
        cy.animate(
          { center: { eles: node }, zoom: Math.max(cy.zoom(), 1.15) },
          { duration: 320 },
        );
      },
    }));

    useEffect(() => {
      let disposed = false;
      let observer: MutationObserver | null = null;
      let resizeObserver: ResizeObserver | null = null;

      const applyState = () => {
        const cy = cyRef.current;
        if (!cy) return;

        const { visibleNodes, visibleEdges, selectedNodeId, selectedEdgeId, edges, showLabels } =
          propsRef.current;
        const neighbours = selectedNodeId ? neighbourhood(edges, selectedNodeId) : new Set<string>();

        cy.batch(() => {
          cy.nodes().forEach((node) => {
            const id = node.id();
            node.toggleClass('is-hidden', !visibleNodes.has(id));
            node.toggleClass('is-selected', id === selectedNodeId);
            node.toggleClass(
              'is-neighbour',
              selectedNodeId !== null && id !== selectedNodeId && neighbours.has(id),
            );
            node.toggleClass(
              'is-dimmed',
              selectedNodeId !== null && !neighbours.has(id),
            );
          });

          cy.edges().forEach((edge) => {
            const id = edge.id();
            const hidden = !visibleEdges.has(id);
            const incident =
              selectedNodeId !== null &&
              (edge.data('source') === selectedNodeId || edge.data('target') === selectedNodeId);
            const edgeSelected = selectedEdgeId === id;
            edge.toggleClass('is-hidden', hidden);
            edge.toggleClass('is-focus', !hidden && (incident || edgeSelected));
            edge.toggleClass('is-labeled', !hidden && edgeSelected);
            // With a node selected, the inspector already lists every incident
            // relation; keeping all labels on the canvas would only add clutter.
            edge.toggleClass('show-labels', !hidden && showLabels && selectedNodeId === null);
            edge.toggleClass(
              'is-dimmed',
              !hidden &&
                ((selectedNodeId !== null && !incident) ||
                  (selectedEdgeId !== null && !edgeSelected && selectedNodeId === null)),
            );
          });
        });
      };

      syncRef.current = applyState;

      (async () => {
        try {
          const [{ default: cytoscapeLib }, adapter] = await Promise.all([
            import('cytoscape'),
            import('./graph-adapter'),
          ]);
          if (disposed || !containerRef.current) return;

          const palette = adapter.readPalette();
          const cy = cytoscapeLib({
            container: containerRef.current,
            elements: adapter.buildElements(propsRef.current.nodes, propsRef.current.edges),
            style: adapter.buildStyle(palette),
            layout: adapter.LAYOUT_OPTIONS as unknown as cytoscape.LayoutOptions,
            minZoom: 0.25,
            maxZoom: 2.5,
            boxSelectionEnabled: false,
            selectionType: 'single',
          });
          cyRef.current = cy;

          cy.on('tap', 'node', (event) => {
            propsRef.current.onSelectEdge(null);
            propsRef.current.onSelectNode(event.target.id());
          });
          cy.on('tap', 'edge', (event) => {
            propsRef.current.onSelectNode(null);
            propsRef.current.onSelectEdge(event.target.id());
          });
          cy.on('tap', (event) => {
            if (event.target === cy) {
              propsRef.current.onSelectNode(null);
              propsRef.current.onSelectEdge(null);
            }
          });
          cy.on('dbltap', 'node', (event) => {
            propsRef.current.onExpandNode(event.target.id());
          });

          // Zooming in reveals labels even when the toggle is off.
          const updateLabelVisibility = () => {
            cy.edges().toggleClass('zoom-labels', cy.zoom() > 1.35);
          };
          cy.on('zoom', updateLabelVisibility);

          cy.on('mouseover', 'edge', (event) => {
            event.target.addClass('is-hovered');
            if (containerRef.current) containerRef.current.style.cursor = 'pointer';
          });
          cy.on('mouseout', 'edge', (event) => {
            event.target.removeClass('is-hovered');
            if (containerRef.current) containerRef.current.style.cursor = '';
          });
          cy.on('mouseover', 'node', () => {
            if (containerRef.current) containerRef.current.style.cursor = 'pointer';
          });
          cy.on('mouseout', 'node', () => {
            if (containerRef.current) containerRef.current.style.cursor = '';
          });

          cy.ready(() => {
            if (disposed) return;
            applyState();
            updateLabelVisibility();
            // Lay out only the visible subset. Laying out all 219 elements made
            // the 35-node published view sprawl and shrink its labels.
            const visible = cy.elements().not('.is-hidden');
            if (visible.length > 1) {
              cy.layout({
                ...(adapter.LAYOUT_OPTIONS as Record<string, unknown>),
                eles: visible,
              } as unknown as cytoscape.LayoutOptions).run();
            }
            window.setTimeout(() => {
              if (disposed || cy.destroyed()) return;
              cy.resize();
              cy.fit(cy.elements().not('.is-hidden'), 42);
            }, 160);
            setStatus('ready');
          });

          // The canvas must follow palette changes without losing its positions.
          observer = new MutationObserver(() => {
            const nextPalette = adapter.readPalette();
            cy.style(adapter.buildStyle(nextPalette));
          });
          observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
          });

          resizeObserver = new ResizeObserver(() => {
            cy.resize();
          });
          if (containerRef.current) resizeObserver.observe(containerRef.current);
        } catch (error) {
          console.error('Connection graph failed to initialise', error);
          if (!disposed) setStatus('error');
        }
      })();

      return () => {
        disposed = true;
        observer?.disconnect();
        resizeObserver?.disconnect();
        cyRef.current?.destroy();
        cyRef.current = null;
      };
    }, [reloadKey, props.datasetKey]);

    useEffect(() => {
      syncRef.current();
    }, [props.visibleNodes, props.visibleEdges, props.selectedNodeId, props.selectedEdgeId]);

    // A restrained pulse only on the selected relation(s). Unrelated edges are
    // already dimmed by applyState; this is a focus cue, not a whole-canvas
    // animation. Skipped for reduced motion and narrow/mobile viewports.
    useEffect(() => {
      const cy = cyRef.current;
      if (!cy || status !== 'ready') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 720) {
        return;
      }

      let frame = 0;
      let last = 0;
      const tick = (now: number) => {
        if (now - last > 90) {
          const pulse = (Math.sin(now / 850) + 1) / 2;
          cy.edges('.is-focus').style('opacity', 0.72 + pulse * 0.28);
          last = now;
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(frame);
        cy.edges().removeStyle('opacity');
      };
    }, [props.selectedNodeId, props.selectedEdgeId, status]);

    return (
      <div className={styles.wrap}>
        <div
          ref={containerRef}
          className={styles.canvas}
          role="img"
          aria-label={
            props.isDemo
              ? 'Network graph of illustrative cultural connections. A list view with the same content is available.'
              : 'Network graph of machine-checked pilot records. A list view with the same content is available.'
          }
        />

        {status === 'loading' ? (
          <p className={styles.state} role="status">
            Building the network…
          </p>
        ) : null}

        {status === 'error' ? (
          <div className={styles.state} role="alert">
            <p>The graph could not be loaded.</p>
            <button type="button" className={styles.retry} onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </button>
          </div>
        ) : null}

        <p className={styles.watermark} aria-hidden="true">
          {props.isDemo ? 'Illustrative demo' : 'Museum-derived pilot'}
        </p>

        <p className={styles.hint} aria-hidden="true">
          Drag to pan · scroll to zoom · double-click a node to expand its neighbours
        </p>
      </div>
    );
  },
);
