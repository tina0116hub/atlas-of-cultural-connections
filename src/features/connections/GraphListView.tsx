import type { DemoEdge, DemoNode } from './demo/demo-graph';
import { EvidenceBadge } from './EvidenceBadge';
import { formatYear, relationLabel } from './graph-config';
import styles from './GraphListView.module.css';

interface GraphListViewProps {
  readonly nodes: readonly DemoNode[];
  readonly edges: readonly DemoEdge[];
  readonly visibleNodes: ReadonlySet<string>;
  readonly visibleEdges: ReadonlySet<string>;
  readonly onSelectNode: (id: string) => void;
  readonly onSelectEdge: (id: string) => void;
}

/**
 * Text alternative to the canvas: the same filtered entities and connections as
 * tables, so the graph is readable with a keyboard or a screen reader.
 */
export function GraphListView({
  nodes,
  edges,
  visibleNodes,
  visibleEdges,
  onSelectNode,
  onSelectEdge,
}: GraphListViewProps) {
  const labelOf = (id: string) => nodes.find((node) => node.id === id)?.label ?? id;
  const visibleNodeList = nodes.filter((node) => visibleNodes.has(node.id));
  const visibleEdgeList = edges
    .filter((edge) => visibleEdges.has(edge.id))
    .slice()
    .sort((a, b) => (a.year ?? 0) - (b.year ?? 0));

  return (
    <div className={styles.wrap}>
      <section className={styles.section} aria-labelledby="list-entities">
        <h2 id="list-entities" className={styles.heading}>
          Entities <span>{visibleNodeList.length}</span>
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Kind</th>
                <th scope="col">Region</th>
                <th scope="col">Dates</th>
              </tr>
            </thead>
            <tbody>
              {visibleNodeList.map((node) => (
                <tr key={node.id}>
                  <td>
                    <button type="button" className={styles.link} onClick={() => onSelectNode(node.id)}>
                      {node.label}
                    </button>
                  </td>
                  <td className={styles.muted}>{node.type.toLowerCase()}</td>
                  <td className={styles.muted}>{node.region}</td>
                  <td className={styles.mono}>
                    {formatYear(node.startYear)}
                    {node.endYear !== null ? `–${formatYear(node.endYear)}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="list-connections">
        <h2 id="list-connections" className={styles.heading}>
          Connections <span>{visibleEdgeList.length}</span>
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">From</th>
                <th scope="col">Relation</th>
                <th scope="col">To</th>
                <th scope="col">Evidence</th>
                <th scope="col">Year</th>
              </tr>
            </thead>
            <tbody>
              {visibleEdgeList.map((edge) => (
                <tr key={edge.id}>
                  <td>{labelOf(edge.source)}</td>
                  <td>
                    <button type="button" className={styles.link} onClick={() => onSelectEdge(edge.id)}>
                      {relationLabel(edge.relation)}
                    </button>
                  </td>
                  <td>{labelOf(edge.target)}</td>
                  <td>
                    <EvidenceBadge status={edge.evidence} compact />
                  </td>
                  <td className={styles.mono}>{formatYear(edge.year)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className={styles.note}>
        List view: the same filters as the canvas, without spatial layout. Selecting a row opens its
        record in the inspector.
      </p>
    </div>
  );
}
