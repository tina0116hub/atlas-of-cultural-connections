import { Info, Maximize, Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { loadEntities, loadManifest, loadRelations } from '../data/loadDataset';
import { REGIONS, TOPICS } from '../data/topics';
import { buildAtlasGraph } from '../features/connections/atlas-graph';
import { ConnectionGraph } from '../features/connections/ConnectionGraph';
import type { GraphHandle } from '../features/connections/ConnectionGraph';
import { DetailPanel } from '../features/connections/DetailPanel';
import { DEMO_GRAPH, DEMO_STATS } from '../features/connections/demo/demo-graph';
import { DEMO_ENTITY_TYPES, DEMO_RELATION_TYPES } from '../features/connections/graph-config';
import {
  computeVisible,
  createDefaultFilters,
  expandNode,
  initialExpanded,
} from '../features/connections/graph-filters';
import type { GraphFilters } from '../features/connections/graph-filters';
import { GraphListView } from '../features/connections/GraphListView';
import { GraphToolbar } from '../features/connections/GraphToolbar';
import type { AtlasEntity, AtlasManifest, AtlasRelation } from '../types';
import styles from './ConnectionsPage.module.css';

type DatasetMode = 'published' | 'demo';

interface PublishedDataset {
  readonly entities: readonly AtlasEntity[];
  readonly relations: readonly AtlasRelation[];
  readonly manifest: AtlasManifest;
}

/** Connection graph over the pilot dataset, with the demo kept as a separate mode. */
export function ConnectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedNode = searchParams.get('node');
  const requestedEdge = searchParams.get('edge');

  const [mode, setMode] = useState<DatasetMode>('demo');
  const [published, setPublished] = useState<PublishedDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filters, setFilters] = useState<GraphFilters>(createDefaultFilters);
  const [expanded, setExpanded] = useState<Set<string>>(() => initialExpanded(DEMO_GRAPH.nodes));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [view, setView] = useState<'graph' | 'list'>('graph');
  const [showLabels, setShowLabels] = useState(true);
  const [railOpen, setRailOpen] = useState(false);
  const graphRef = useRef<GraphHandle>(null);
  const sourceBaseExpansion = useRef<Set<string> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    Promise.all([
      loadManifest(controller.signal),
      loadEntities(controller.signal),
      loadRelations(controller.signal),
    ])
      .then(([manifest, entityDataset, relationDataset]) => {
        if (cancelled) return;
        setPublished({
          manifest,
          entities: entityDataset.items,
          relations: relationDataset.items,
        });
        if (manifest.counts.entities > 0) setMode('published');
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Pilot data could not be loaded');
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const publishedGraph = useMemo(
    () => (published ? buildAtlasGraph(published.entities, published.relations) : null),
    [published],
  );
  const graph = mode === 'published' && publishedGraph ? publishedGraph : DEMO_GRAPH;
  const nodes = graph.nodes;
  const edges = graph.edges;

  // Switching dataset resets selection and expansion: ids are not shared.
  useEffect(() => {
    setExpanded(initialExpanded(nodes));
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setHistory([]);
    sourceBaseExpansion.current = null;
  }, [mode, publishedGraph]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!requestedNode) return;
    if (!nodes.some((node) => node.id === requestedNode)) return;
    setExpanded((current) => expandNode(edges, current, requestedNode));
    setSelectedNodeId(requestedNode);
  }, [requestedNode, nodes, edges]);

  useEffect(() => {
    if (!requestedEdge) return;
    if (!edges.some((edge) => edge.id === requestedEdge)) return;
    setSelectedEdgeId(requestedEdge);
  }, [requestedEdge, edges]);

  const syncUrl = useCallback(
    (nodeId: string | null, edgeId: string | null) => {
      const next = new URLSearchParams(searchParams);
      next.delete('node');
      next.delete('edge');
      if (nodeId) next.set('node', nodeId);
      if (edgeId) next.set('edge', edgeId);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const visible = useMemo(
    () => computeVisible(nodes, edges, expanded, filters),
    [nodes, edges, expanded, filters],
  );

  const selectNode = useCallback(
    (id: string | null) => {
      setSelectedEdgeId(null);
      if (id !== null && selectedNodeId !== null && selectedNodeId !== id) {
        setHistory((stack) => [...stack.slice(-9), selectedNodeId]);
      }
      setSelectedNodeId(id);
      syncUrl(id, null);
    },
    [selectedNodeId, syncUrl],
  );

  const selectEdge = useCallback(
    (id: string | null) => {
      setSelectedNodeId(null);
      setSelectedEdgeId(id);
      syncUrl(null, id);
    },
    [syncUrl],
  );

  const goBack = useCallback(() => {
    const previous = history[history.length - 1] ?? null;
    setHistory((stack) => stack.slice(0, -1));
    setSelectedNodeId(previous);
    setSelectedEdgeId(null);
    syncUrl(previous, null);
  }, [history, syncUrl]);

  const handleExpand = useCallback(
    (id: string) => {
      setExpanded((current) => expandNode(edges, current, id));
      setSelectedNodeId(id);
      setSelectedEdgeId(null);
    },
    [edges],
  );

  const handleFocus = useCallback(
    (id: string) => {
      if (view !== 'graph') {
        setView('graph');
        window.setTimeout(() => graphRef.current?.focusNode(id), 90);
        return;
      }
      graphRef.current?.focusNode(id);
    },
    [view],
  );

  const resetFilters = useCallback(() => {
    setFilters(createDefaultFilters());
    if (sourceBaseExpansion.current) {
      setExpanded(sourceBaseExpansion.current);
      sourceBaseExpansion.current = null;
    }
  }, []);

  /**
   * A source filter narrows the graph by provider. Because the graph is
   * progressively expanded, selecting a provider must also reveal the
   * matching records; otherwise the filter would show only one seeded
   * organisation. Clearing it restores the pre-filter expansion.
   */
  const handleFiltersChange = useCallback(
    (next: GraphFilters) => {
      const enteringSource = filters.provider === 'all' && next.provider !== 'all';
      if (enteringSource) sourceBaseExpansion.current = expanded;
      setFilters(next);

      if (next.provider === 'all') {
        if (sourceBaseExpansion.current) {
          setExpanded(sourceBaseExpansion.current);
          sourceBaseExpansion.current = null;
        }
        return;
      }

      const matching = new Set(
        nodes
          .filter((node) =>
            node.atlasEntity?.source_records.some((record) => record.provider === next.provider),
          )
          .map((node) => node.id),
      );
      setExpanded((current) => {
        const base = sourceBaseExpansion.current ?? current;
        return new Set([...base, ...matching]);
      });
    },
    [filters.provider, expanded, nodes],
  );

  const selectedNode = selectedNodeId ? (nodes.find((node) => node.id === selectedNodeId) ?? null) : null;
  const selectedEdge = selectedEdgeId ? (edges.find((edge) => edge.id === selectedEdgeId) ?? null) : null;

  const isDemo = mode === 'demo';
  const availableTypes = isDemo ? DEMO_ENTITY_TYPES : [...new Set(nodes.map((node) => node.type))];
  const availableRelations = isDemo ? DEMO_RELATION_TYPES : [...new Set(edges.map((edge) => edge.relation))];
  const publishedEntityCount = published?.manifest.counts.entities ?? 0;
  const topics = isDemo
    ? []
    : [...new Set(nodes.flatMap((node) => node.topics ?? []))]
        .map((slug) => ({ slug, label: TOPICS.find((topic) => topic.slug === slug)?.title ?? slug }))
        .sort((a, b) => a.label.localeCompare(b.label));
  const regions = isDemo
    ? []
    : [...new Set(nodes.map((node) => node.regionSlug).filter((slug): slug is string => Boolean(slug)))]
        .map((slug) => ({ slug, label: REGIONS.find((region) => region.slug === slug)?.name ?? slug }))
        .sort((a, b) => a.label.localeCompare(b.label));
  const providers = isDemo
    ? []
    : [...new Set(nodes.flatMap((node) => node.atlasEntity?.source_records.map((record) => record.provider) ?? []))].sort();

  return (
    <div className={styles.page}>
      <div className="container container--wide">
        <header data-reveal className={styles.header}>
          <div className={styles.headerTop}>
            <div>
              <p className="eyebrow eyebrow--accent">Module 03 · Connections</p>
              <h1 className={styles.title}>The shape of exchange</h1>
            </div>
            <p className={styles.metaLine}>
              {isDemo
                ? `${DEMO_STATS.nodes} demo entities · ${DEMO_STATS.edges} demo connections`
                : `${publishedEntityCount} pilot records · ${published?.manifest.counts.relations ?? 0} connections`}
              {' · '}
              <span>{publishedEntityCount} pilot records</span>
            </p>
          </div>
          <div className={styles.headerRow}>
            <p className={styles.lead}>
              A network of documented relationships, where every line states what kind of connection it
              is and how strongly it can be claimed.
            </p>
            <div className={styles.modeSwitch} role="group" aria-label="Dataset">
              <button
                type="button"
                data-active={mode === 'published'}
                aria-pressed={mode === 'published'}
                disabled={publishedEntityCount === 0}
                onClick={() => setMode('published')}
              >
                Pilot
              </button>
              <button
                type="button"
                data-active={mode === 'demo'}
                aria-pressed={mode === 'demo'}
                onClick={() => setMode('demo')}
              >
                Demo
              </button>
            </div>
          </div>
          <p className={styles.demoBanner} role="note">
            <Info size={14} strokeWidth={1.7} aria-hidden="true" />
            {isDemo ? (
              <span>
                <strong>Illustrative demo</strong> — simplified teaching examples, not published data.
              </span>
            ) : (
              <span>
                <strong>Museum-derived pilot network</strong> — {publishedEntityCount} records from Met, Cleveland and Rijksmuseum (T1) · independent human review pending.
              </span>
            )}
          </p>
          {loadError ? <p className={styles.demoBanner}>Pilot data unavailable: {loadError}</p> : null}
          {!isDemo ? (
            <p className={styles.exchangeNotice} role="note">
              <strong>Exchange claims are not in the public graph.</strong> No exchange relations have
              passed human review yet. This view shows collection facts and attribution only; edge hue
              separates the families.
            </p>
          ) : null}
        </header>

        <div data-reveal className={styles.workspace}>
          <div className={styles.railColumn}>
            <button
              type="button"
              className={styles.railToggle}
              aria-expanded={railOpen}
              aria-controls="graph-filters"
              onClick={() => setRailOpen((open) => !open)}
            >
              {railOpen ? 'Hide filters' : 'Filters & legend'}
            </button>
            <aside id="graph-filters" className={styles.rail} data-open={railOpen}>
              <GraphToolbar
                filters={filters}
                onChange={handleFiltersChange}
                onReset={resetFilters}
                visibleCounts={{ nodes: visible.nodes.size, edges: visible.edges.size }}
                totalCounts={{ nodes: nodes.length, edges: edges.length }}
                showLabels={showLabels}
                onToggleLabels={setShowLabels}
                entityTypes={availableTypes}
                relationTypes={availableRelations}
                topics={topics}
                regions={regions}
                providers={providers}
              />
            </aside>
          </div>

          <section className={styles.stageColumn} aria-label="Connection graph workspace">
            <div className={styles.stageBar}>
              <div className={styles.viewSwitch} role="group" aria-label="View mode">
                <button
                  type="button"
                  data-active={view === 'graph'}
                  aria-pressed={view === 'graph'}
                  onClick={() => setView('graph')}
                >
                  Graph
                </button>
                <button
                  type="button"
                  data-active={view === 'list'}
                  aria-pressed={view === 'list'}
                  onClick={() => setView('list')}
                >
                  List
                </button>
              </div>

              {view === 'graph' ? (
                <div className={styles.zoomGroup} role="group" aria-label="Graph zoom">
                  <button
                    type="button"
                    className={styles.zoomButton}
                    onClick={() => graphRef.current?.zoomOut()}
                    aria-label="Zoom out"
                  >
                    <Minus size={14} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={styles.zoomButton}
                    onClick={() => graphRef.current?.zoomIn()}
                    aria-label="Zoom in"
                  >
                    <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={styles.zoomButton}
                    onClick={() => graphRef.current?.fit()}
                    aria-label="Fit graph to view"
                  >
                    <Maximize size={14} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>

            <div className={styles.stage}>
              {view === 'graph' ? (
                <ConnectionGraph
                  ref={graphRef}
                  nodes={nodes}
                  edges={edges}
                  visibleNodes={visible.nodes}
                  visibleEdges={visible.edges}
                  selectedNodeId={selectedNodeId}
                  selectedEdgeId={selectedEdgeId}
                  onSelectNode={selectNode}
                  onSelectEdge={selectEdge}
                  onExpandNode={handleExpand}
                  showLabels={showLabels}
                  datasetKey={mode}
                  isDemo={isDemo}
                />
              ) : (
                <GraphListView
                  nodes={nodes}
                  edges={edges}
                  visibleNodes={visible.nodes}
                  visibleEdges={visible.edges}
                  onSelectNode={selectNode}
                  onSelectEdge={selectEdge}
                />
              )}
            </div>
          </section>

          <aside className={styles.detailColumn} aria-label="Inspector">
            <DetailPanel
              nodes={nodes}
              edges={edges}
              selectedNodeId={selectedNodeId}
              selectedEdgeId={selectedEdgeId}
              canGoBack={history.length > 0}
              isDemo={isDemo}
              onSelectNode={selectNode}
              onExpand={handleExpand}
              onFocus={handleFocus}
              onBack={goBack}
              onClose={() => {
                setSelectedNodeId(null);
                setSelectedEdgeId(null);
                syncUrl(null, null);
              }}
            />
          </aside>
        </div>

        <p className="visually-hidden" role="status">
          {selectedNode
            ? `Selected entity ${selectedNode.label}`
            : selectedEdge
              ? `Selected connection ${selectedEdge.relation}`
              : 'No selection'}
        </p>

        <section data-reveal className={styles.guide} aria-labelledby="graph-guide">
          <h2 id="graph-guide" className={styles.guideTitle}>
            Reading the graph
          </h2>
          <div className={styles.guideGrid}>
            <div>
              <p className={styles.guideLabel}>01 · Evidence is on the edge</p>
              <p>
                Solid lines are verified by a cited source; dashed lines mark disputes; dotted lines
                mark inferences. Colour repeats the grade so the distinction survives greyscale.
              </p>
            </div>
            <div>
              <p className={styles.guideLabel}>02 · Two datasets, never mixed</p>
              <p>
                Pilot records and the teaching demo are separate modes. The demo is never counted
                in the manifest, and pilot mode reports the manifest&apos;s own counts.
              </p>
            </div>
            <div>
              <p className={styles.guideLabel}>03 · What the pilot does not yet show</p>
              <p>
                The pilot links museum objects to their makers, holder and recorded origin.
                Trade, translation and influence relations are not mass-generated without specific
                evidence. See the <Link to="/research">method</Link> and the phase report.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
