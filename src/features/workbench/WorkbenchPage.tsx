import {
  ChevronDown,
  ExternalLink,
  Globe2,
  Maximize2,
  Minus,
  PanelRight,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { loadEntities, loadRelations } from '../../data/loadDataset';
import {
  RELATION_DEFINITIONS,
  buildArtifactGraph,
} from './artifacts';
import type {
  Artifact,
  ArtifactRelation,
  ArtifactRelationKind,
  ObjectTypeKey,
} from './artifacts';
import { ArtifactGraph } from './ArtifactGraph';
import type { ArtifactGraphHandle } from './ArtifactGraph';
import { LanguageProvider, RELATION_UI, useLanguage } from './i18n';
import styles from './Workbench.module.css';

interface FilterState {
  themes: readonly string[];
  countries: readonly string[];
  civilizations: readonly string[];
  objectTypes: readonly ObjectTypeKey[];
  museums: readonly string[];
}

const EMPTY_FILTERS: FilterState = {
  themes: [],
  countries: [],
  civilizations: [],
  objectTypes: [],
  museums: [],
};

const ALL_KINDS = Object.keys(RELATION_DEFINITIONS) as ArtifactRelationKind[];
// Keep the initial network readable: museum membership is available as a
// toggle, but it is not drawn by default because it creates long structural
// chains across otherwise unrelated civilizations.
const DEFAULT_KINDS = new Set<ArtifactRelationKind>(
  ALL_KINDS.filter((kind) => kind !== 'SAME_MUSEUM'),
);

interface Option {
  readonly key: string;
  readonly label: string;
  readonly count: number;
}

function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function useWorkbenchData() {
  const [data, setData] = useState<{ artifacts: Artifact[]; relations: ArtifactRelation[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    Promise.all([loadEntities(controller.signal), loadRelations(controller.signal)])
      .then(([entities, relations]) => {
        if (cancelled) return;
        const graph = buildArtifactGraph(entities.items, relations.items);
        setData({ artifacts: [...graph.artifacts], relations: [...graph.relations] });
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : '数据加载失败');
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retry]);

  return { data, error, retry: () => setRetry((value) => value + 1) };
}

function OptionGroup({
  title,
  options,
  selected,
  onToggle,
  onClear,
  allLabel,
  clearLabel,
  open = true,
  countLabel,
}: {
  readonly title: string;
  readonly options: readonly Option[];
  readonly selected: readonly string[];
  readonly onToggle: (value: string) => void;
  readonly onClear: () => void;
  readonly allLabel: string;
  readonly clearLabel: string;
  readonly open?: boolean;
  readonly countLabel: string;
}) {
  if (options.length === 0) return null;
  return (
    <details className={styles.filterGroup} open={open}>
      <summary className={styles.filterSummary}>
        <span>{title}</span>
        <span>
          {selected.length ? `${selected.length} ${countLabel}` : options.length}
          <ChevronDown size={12} strokeWidth={1.6} aria-hidden="true" />
        </span>
      </summary>
      <div className={styles.filterOptions}>
        <button
          type="button"
          className={styles.filterOption}
          data-active={selected.length === 0}
          aria-pressed={selected.length === 0}
          onClick={onClear}
        >
          {allLabel}
        </button>
        {options.map((option) => {
          const active = selected.includes(option.key);
          return (
            <button
              key={option.key}
              type="button"
              className={styles.filterOption}
              data-active={active}
              aria-pressed={active}
              onClick={() => onToggle(option.key)}
              title={`${option.label} · ${option.count}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {selected.length > 0 ? (
        <button type="button" className={styles.clearInline} onClick={onClear}>
          {clearLabel}
        </button>
      ) : null}
    </details>
  );
}

function ArtifactImage({ artifact, hero = false }: { readonly artifact: Artifact; readonly hero?: boolean }) {
  const [failed, setFailed] = useState(false);
  const src = failed || !artifact.image ? null : artifact.thumb;
  if (!src) {
    return (
      <span className={hero ? `${styles.hero} ${styles.imageFallback}` : styles.thumbFallback} role="img" aria-label={artifact.titleZh || artifact.name}>
        {(artifact.titleZh || artifact.name).slice(0, 2)}
      </span>
    );
  }
  return (
    <img
      className={hero ? styles.hero : styles.detailThumb}
      src={src}
      alt={artifact.titleZh || artifact.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function DetailPanel({
  artifact,
  relation,
  artifacts,
  relations,
  onSelectArtifact,
  onSelectRelation,
  onClose,
}: {
  readonly artifact: Artifact | null;
  readonly relation: ArtifactRelation | null;
  readonly artifacts: readonly Artifact[];
  readonly relations: readonly ArtifactRelation[];
  readonly onSelectArtifact: (id: string, keepVisible?: boolean) => void;
  readonly onSelectRelation: (id: string) => void;
  readonly onClose: () => void;
}) {
  const { copy, lang, relLabel } = useLanguage();
  const byId = useMemo(() => new Map(artifacts.map((item) => [item.id, item])), [artifacts]);

  if (relation) {
    const source = byId.get(relation.source);
    const target = byId.get(relation.target);
    return (
      <div className={styles.detailInner}>
        <div className={styles.detailHead}>
          <span className={styles.kicker}>{copy.related}</span>
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label={copy.close}>
            <X size={14} />
          </button>
        </div>
        <h2 className={styles.detailTitle}>{relLabel(relation.kind)}</h2>
        <p className={styles.detailSub}>{relation.value} · {relation.groupSize} {copy.sourceCount}</p>
        <div className={styles.relationPair}>
          <button type="button" onClick={() => source && onSelectArtifact(source.id, true)}>
            {source?.name ?? relation.source}
            {source?.accession ? <span className={styles.relationAccession}> · {source.accession}</span> : null}
          </button>
          <span aria-hidden="true">↔</span>
          <button type="button" onClick={() => target && onSelectArtifact(target.id, true)}>
            {target?.name ?? relation.target}
            {target?.accession ? <span className={styles.relationAccession}> · {target.accession}</span> : null}
          </button>
        </div>
        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>{copy.basis}</dt>
            <dd>{relation.value}</dd>
          </div>
          <div className={styles.fact}>
            <dt>{copy.artifacts}</dt>
            <dd>{relation.groupSize}</dd>
          </div>
        </dl>
      </div>
    );
  }

  if (!artifact) {
    return (
      <div className={styles.emptyDetail}>
        <span className={styles.kicker}>{copy.selectArtifact}</span>
        <h2>{copy.detailEmpty}</h2>
        <p>{copy.detailHint}</p>
        <div className={styles.legend}>
          {ALL_KINDS.map((kind) => (
            <span className={styles.legendItem} key={kind}>
              <span className={styles.legendLine} style={{ '--legend-color': RELATION_UI[kind].color } as CSSProperties} />
              {RELATION_UI[kind][lang]}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const incident = relations.filter((item) => item.source === artifact.id || item.target === artifact.id);
  const show = (label: string, value: string | null | undefined) =>
    value ? (
      <div className={styles.fact}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ) : null;

  return (
    <div className={styles.detailInner}>
      <div className={styles.detailHead}>
        <span className={styles.kicker}>{artifact.entityType === 'WORK' ? 'WORK / ' : 'OBJECT / '}{copy.selectArtifact}</span>
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label={copy.close}>
          <X size={14} />
        </button>
      </div>
      <ArtifactImage artifact={artifact} hero />
      <p className={styles.imageCaption}>
        {artifact.sourceLabel} · {artifact.entity.media[0]?.license.license_id ?? 'licence recorded'}
      </p>
      {!artifact.image && artifact.museumId === 'org:art-institute-of-chicago' ? (
        <p className={styles.imageNote}>
          AIC 图片因授权审查暂不公开展示；可打开官方页面查看馆方图片。
        </p>
      ) : null}
      <h2 className={styles.detailTitle}>{lang === 'zh' && artifact.titleZh ? artifact.titleZh : artifact.name}</h2>
      {lang === 'zh' && artifact.titleZh ? (
        <p className={styles.originalTitle}>
          馆方原名：{artifact.name} · 中文译名为项目辅助译名（{artifact.titleZhSource}）
        </p>
      ) : null}
      <p className={styles.detailSub}>
        {artifact.objectTypeLabel[lang]} · {artifact.civilization[lang]}
      </p>

      <dl className={styles.facts}>
        {show(copy.type, artifact.objectTypeLabel[lang])}
        {show(copy.civilization, artifact.civilization[lang])}
        {show(copy.country, lang === 'zh' ? artifact.countryZh : artifact.country)}
        {show(copy.date, artifact.dateLabel)}
        {show(copy.material, artifact.material)}
        {show(copy.museum, artifact.museum[lang])}
        {show(copy.accession, artifact.accession)}
        {show(copy.source, artifact.sourceLabel)}
      </dl>

      {artifact.sourceUrl ? (
        <a className={styles.sourceLink} href={artifact.sourceUrl} target="_blank" rel="noreferrer">
          <ExternalLink size={13} />
          {copy.openOfficial}
        </a>
      ) : null}

      <div className={styles.sectionRule}>
        <h3 className={styles.sectionTitle}>{copy.officialDescription}</h3>
        {artifact.officialDescription ? (
          <p className={styles.officialText}>{artifact.officialDescription}</p>
        ) : (
          <p className={styles.metaNote}>{copy.noOfficialDescription}</p>
        )}
      </div>

      <div className={styles.sectionRule}>
        <h3 className={styles.sectionTitle}>
          {copy.related} <span>{incident.length}</span>
        </h3>
        {incident.length === 0 ? (
          <p className={styles.metaNote}>{copy.noRelations}</p>
        ) : (
          <div className={styles.relationList}>
            {incident.slice(0, 40).map((item) => {
              const otherId = item.source === artifact.id ? item.target : item.source;
              const other = byId.get(otherId);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={styles.relationRow}
                  onClick={() => onSelectRelation(item.id)}
                >
                  <span
                    className={styles.relationMark}
                    style={{ background: RELATION_UI[item.kind].color }}
                    aria-hidden="true"
                  />
                  <span className={styles.relationMain}>
                    <span className={styles.relationKind}>{relLabel(item.kind)}</span>
                    <span className={styles.relationOther}>
                      {other?.name ?? otherId}
                      {other?.accession ? <span className={styles.relationAccession}> · {other.accession}</span> : null}
                    </span>
                    <span className={styles.relationBasis}>{item.value}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function WorkbenchInner() {
  const { copy, lang, toggle: toggleLang, relLabel } = useLanguage();
  const { data, error, retry } = useWorkbenchData();
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [query, setQuery] = useState('');
  const [activeKinds, setActiveKinds] = useState<Set<ArtifactRelationKind>>(() => new Set(DEFAULT_KINDS));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [selectedRelationId, setSelectedRelationId] = useState<string | null>(null);
  const [railOpen, setRailOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const graphRef = useRef<ArtifactGraphHandle>(null);
  const fitTimer = useRef<number | null>(null);

  const artifacts = data?.artifacts ?? [];
  const relations = data?.relations ?? [];
  const byId = useMemo(() => new Map(artifacts.map((item) => [item.id, item])), [artifacts]);

  const representativeIds = useMemo(() => {
    const degree = new Map<string, number>();
    for (const relation of relations) {
      degree.set(relation.source, (degree.get(relation.source) ?? 0) + 1);
      degree.set(relation.target, (degree.get(relation.target) ?? 0) + 1);
    }
    const byDegree = (a: Artifact, b: Artifact) =>
      (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) ||
      a.name.localeCompare(b.name) ||
      a.id.localeCompare(b.id);

    const selected = new Set<string>();
    // The overview must be image-bearing. AIC has 308 records but no cleared
    // local images, so it remains available under 显示全部/筛选, not in the
    // default 120. Met and Cleveland supply the default image-bearing pool.
    const imageArtifacts = artifacts.filter((artifact) => Boolean(artifact.image));
    const pool = imageArtifacts.length >= 120 ? imageArtifacts : artifacts;
    const museumIds = [...new Set(pool.map((artifact) => artifact.museumId ?? 'unknown'))].sort();
    const perMuseum = Math.ceil(120 / Math.max(1, museumIds.length));
    for (const museumId of museumIds) {
      const museumArtifacts = pool
        .filter((artifact) => (artifact.museumId ?? 'unknown') === museumId)
        .sort(byDegree);
      const museumSelected = new Set<string>();

      // 1) One strong object for every display type represented in this museum.
      const byType = new Map<string, Artifact[]>();
      for (const artifact of museumArtifacts) {
        const group = byType.get(artifact.objectType) ?? [];
        group.push(artifact);
        byType.set(artifact.objectType, group);
      }
      for (const group of [...byType.values()].sort((a, b) => b.length - a.length)) {
        const best = [...group].sort(byDegree)[0];
        if (best) museumSelected.add(best.id);
        if (museumSelected.size >= perMuseum) break;
      }

      // 2) Fill with one representative per cultural source, not by name alone.
      if (museumSelected.size < perMuseum) {
        const byCulture = new Map<string, Artifact[]>();
        for (const artifact of museumArtifacts) {
          const group = byCulture.get(artifact.civilizationKey) ?? [];
          group.push(artifact);
          byCulture.set(artifact.civilizationKey, group);
        }
        const rankedCultures = [...byCulture.entries()].sort(
          (a, b) =>
            Math.max(...b[1].map((item) => degree.get(item.id) ?? 0)) -
              Math.max(...a[1].map((item) => degree.get(item.id) ?? 0)) ||
            b[1].length - a[1].length ||
            a[0].localeCompare(b[0]),
        );
        for (const [, group] of rankedCultures) {
          const best = [...group].sort(byDegree)[0];
          if (best) museumSelected.add(best.id);
          if (museumSelected.size >= perMuseum) break;
        }
      }

      // 3) Deterministic degree fill if a museum has fewer cultures/types.
      for (const artifact of museumArtifacts) {
        if (museumSelected.size >= perMuseum) break;
        museumSelected.add(artifact.id);
      }
      for (const id of museumSelected) selected.add(id);
    }
    return selected;
  }, [artifacts, relations]);

  const focusedView =
    !showAll &&
    !query.trim() &&
    !Object.values(filters).some((values) => (values as readonly string[]).length > 0);
  const sourceArtifacts = focusedView
    ? artifacts.filter((artifact) => representativeIds.has(artifact.id))
    : showAll
      ? artifacts
      : artifacts.filter((artifact) => Boolean(artifact.image));

  const options = useMemo(() => {
    const make = (
      values: { key: string; label: string }[],
      count: (key: string) => number,
    ): Option[] =>
      [...new Map(values.map((item) => [item.key, item])).values()]
        .map((item) => ({ ...item, count: count(item.key) }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    const themeValues = artifacts.flatMap((artifact) =>
      artifact.themes.map((theme, index) => ({
        key: theme,
        label: artifact.themeLabels[index]?.[lang] ?? theme,
      })),
    );
    const countryValues = artifacts
      .filter((artifact) => artifact.country)
      .map((artifact) => ({ key: artifact.country!, label: lang === 'zh' ? artifact.countryZh ?? artifact.country! : artifact.country! }));
    const civValues = artifacts.map((artifact) => ({
      key: artifact.cultureGroup,
      label: artifact.cultureGroup,
    }));
    const typeValues = artifacts.map((artifact) => ({ key: artifact.objectType, label: artifact.objectTypeLabel[lang] }));
    const museumValues = artifacts.map((artifact) => ({ key: artifact.museumId ?? 'unknown', label: artifact.museum[lang] }));

    return {
      themes: make(themeValues, (key) => artifacts.filter((artifact) => artifact.themes.includes(key)).length),
      countries: make(countryValues, (key) => artifacts.filter((artifact) => artifact.country === key).length),
      civilizations: make(civValues, (key) => artifacts.filter((artifact) => artifact.cultureGroup === key).length).sort((a, b) => {
        if (a.key === '未标注') return 1;
        if (b.key === '未标注') return -1;
        return new Intl.Collator('zh-Hans-CN', { usage: 'sort' }).compare(a.label, b.label);
      }) as Option[],
      objectTypes: make(typeValues, (key) => artifacts.filter((artifact) => artifact.objectType === key).length) as Option[],
      museums: make(museumValues, (key) => artifacts.filter((artifact) => (artifact.museumId ?? 'unknown') === key).length),
    };
  }, [artifacts, lang]);

  const visibleNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = new Set(
      sourceArtifacts
        .filter((artifact) => {
          if (filters.themes.length && !filters.themes.some((theme) => artifact.themes.includes(theme))) return false;
          if (filters.countries.length && (!artifact.country || !filters.countries.includes(artifact.country))) return false;
          if (filters.civilizations.length && !filters.civilizations.includes(artifact.cultureGroup)) return false;
          if (filters.objectTypes.length && !filters.objectTypes.includes(artifact.objectType)) return false;
          if (filters.museums.length && (!artifact.museumId || !filters.museums.includes(artifact.museumId))) return false;
          if (!q) return true;
          const haystack = [
            artifact.name,
            artifact.titleZh,
            artifact.objectTypeLabel.zh,
            artifact.objectTypeLabel.en,
            artifact.civilization.zh,
            artifact.civilization.en,
            artifact.cultureGroup,
            artifact.cultureDisplayZh,
            artifact.civilizationRaw ?? '',
            artifact.museum.zh,
            artifact.museum.en,
            artifact.country ?? '',
            artifact.countryZh ?? '',
            artifact.material ?? '',
            artifact.accession ?? '',
            ...artifact.themeLabels.flatMap((label) => [label.zh, label.en]),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        })
        .map((artifact) => artifact.id),
    );
    // A relation-panel jump may point outside the current overview/filter
    // subset. Only that explicitly pinned target is kept visible; normal
    // filter changes still clear an out-of-scope selection.
    if (pinnedId) visible.add(pinnedId);
    return visible;
  }, [artifacts, sourceArtifacts, filters, query, pinnedId]);

  const visibleRelations = useMemo(
    () =>
      new Set(
        relations
          .filter(
            (relation) =>
              activeKinds.has(relation.kind) &&
              visibleNodes.has(relation.source) &&
              visibleNodes.has(relation.target),
          )
          .map((relation) => relation.id),
      ),
    [relations, activeKinds, visibleNodes],
  );

  useEffect(() => {
    const byKind = Object.fromEntries(
      ALL_KINDS.map((kind) => [kind, relations.filter((relation) => relation.kind === kind).length]),
    );
    (globalThis as unknown as { __ATLAS_STATS__?: unknown }).__ATLAS_STATS__ = {
      artifacts: artifacts.length,
      relations: relations.length,
      byKind,
      museums: new Set(artifacts.map((artifact) => artifact.museumId).filter(Boolean)).size,
    };
  }, [artifacts, relations]);

  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;
  const selectedRelation = selectedRelationId
    ? (relations.find((relation) => relation.id === selectedRelationId) ?? null)
    : null;

  const selectNode = useCallback((id: string | null, keepVisible = false) => {
    setSelectedId(id);
    setPinnedId(keepVisible ? id : null);
    setSelectedRelationId(null);
    if (id && window.innerWidth <= 860) setDetailOpen(true);
  }, []);

  const selectRelation = useCallback((id: string | null) => {
    setSelectedRelationId(id);
    setSelectedId(null);
    setPinnedId(null);
    if (id && window.innerWidth <= 860) setDetailOpen(true);
  }, []);

  useEffect(() => {
    if (selectedId && !visibleNodes.has(selectedId)) {
      setSelectedId(null);
      setPinnedId(null);
      setSelectedRelationId(null);
    }
  }, [selectedId, visibleNodes]);

  useEffect(() => {
    // A new filter/search changes the meaningful graph scope; release any
    // temporary relation-jump pin.
    setPinnedId(null);
  }, [filters, query, showAll]);

  useEffect(() => {
    if (fitTimer.current) window.clearTimeout(fitTimer.current);
    fitTimer.current = window.setTimeout(() => graphRef.current?.fit(), 120);
    return () => {
      if (fitTimer.current) window.clearTimeout(fitTimer.current);
    };
  }, [visibleNodes, visibleRelations]);

  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setQuery('');
    setActiveKinds(new Set(DEFAULT_KINDS));
    setShowAll(false);
    setSelectedId(null);
    setPinnedId(null);
    setSelectedRelationId(null);
  };

  const relationLabels = useMemo(
    () =>
      Object.fromEntries(ALL_KINDS.map((kind) => [kind, relLabel(kind)])) as Record<ArtifactRelationKind, string>,
    [relLabel],
  );

  if (error) {
    return (
      <div className={styles.workbench}>
        <div className={styles.errorPanel}>
          <p>{copy.loadError}</p>
          <p>{error}</p>
          <button type="button" onClick={retry}>{copy.retry}</button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.workbench}>
        <div className={styles.loadingPanel} role="status">{copy.loading}</div>
      </div>
    );
  }

  return (
    <div className={styles.workbench}>
      <header className={styles.topbar}>
        <div className={styles.brandBlock}>
          <span className={styles.brand}>{copy.brand}</span>
          <span className={styles.subtitle}>{copy.subtitle}</span>
        </div>
        <label className={styles.searchWrap}>
          <Search size={15} strokeWidth={1.7} aria-hidden="true" />
          <span className="visually-hidden">{copy.searchLabel}</span>
          <input
            className={styles.search}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchLabel}
          />
          {query ? (
            <button type="button" className={styles.clearSearch} onClick={() => setQuery('')} aria-label={copy.clear}>
              <X size={13} />
            </button>
          ) : null}
        </label>
        <div className={styles.topActions}>
          <button
            type="button"
            className={`${styles.filterButton} ${styles.mobileToggle}`}
            onClick={() => setRailOpen((open) => !open)}
            aria-expanded={railOpen}
          >
            <SlidersHorizontal size={14} />
            <span className={styles.mobileToggleLabel}>{copy.mobileFilters}</span>
          </button>
          <button type="button" className={styles.langButton} onClick={toggleLang} aria-label={copy.language}>
            <Globe2 size={13} />
            {copy.language}
          </button>
          <button
            type="button"
            className={`${styles.filterButton} ${styles.mobileToggle}`}
            onClick={() => setDetailOpen((open) => !open)}
            aria-expanded={detailOpen}
            aria-label={copy.mobileDetail}
          >
            <PanelRight size={14} />
            <span className={styles.mobileToggleLabel}>{copy.mobileDetail}</span>
          </button>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.rail} data-open={railOpen} aria-label={copy.filters}>
          <div className={styles.railHead}>
            <h1 className={styles.railTitle}>{copy.filters}</h1>
            <span className={styles.railCount}>
              {visibleNodes.size}/{artifacts.length}
            </span>
          </div>
          <OptionGroup
            title={copy.theme}
            options={options.themes}
            selected={filters.themes}
            onToggle={(value) => setFilters((current) => ({ ...current, themes: toggle(current.themes, value) }))}
            onClear={() => setFilters((current) => ({ ...current, themes: [] }))}
            allLabel={copy.all}
            clearLabel={copy.clear}
            countLabel={copy.selected}
          />
          <OptionGroup
            title={copy.country}
            options={options.countries}
            selected={filters.countries}
            onToggle={(value) => setFilters((current) => ({ ...current, countries: toggle(current.countries, value) }))}
            onClear={() => setFilters((current) => ({ ...current, countries: [] }))}
            allLabel={copy.all}
            clearLabel={copy.clear}
            countLabel={copy.selected}
          />
          <OptionGroup
            title={copy.civilization}
            options={options.civilizations}
            selected={filters.civilizations}
            onToggle={(value) => setFilters((current) => ({ ...current, civilizations: toggle(current.civilizations, value) }))}
            onClear={() => setFilters((current) => ({ ...current, civilizations: [] }))}
            allLabel={copy.all}
            clearLabel={copy.clear}
            countLabel={copy.selected}
          />
          <OptionGroup
            title={copy.objectType}
            options={options.objectTypes}
            selected={filters.objectTypes as readonly string[]}
            onToggle={(value) =>
              setFilters((current) => ({
                ...current,
                objectTypes: toggle(current.objectTypes, value as ObjectTypeKey),
              }))
            }
            onClear={() => setFilters((current) => ({ ...current, objectTypes: [] }))}
            allLabel={copy.all}
            clearLabel={copy.clear}
            countLabel={copy.selected}
          />
          <OptionGroup
            title={copy.museum}
            options={options.museums}
            selected={filters.museums}
            onToggle={(value) => setFilters((current) => ({ ...current, museums: toggle(current.museums, value) }))}
            onClear={() => setFilters((current) => ({ ...current, museums: [] }))}
            allLabel={copy.all}
            clearLabel={copy.clear}
            countLabel={copy.selected}
          />
          <div className={styles.railFooter}>
            <button type="button" className={styles.resetButton} onClick={reset}>
              {copy.resetAll}
            </button>
          </div>
        </aside>

        <main className={styles.stage} aria-label={copy.graph}>
          <div className={styles.stageBar}>
            <div className={styles.relationChips}>
              {ALL_KINDS.map((kind) => {
                const active = activeKinds.has(kind);
                return (
                  <button
                    key={kind}
                    type="button"
                    className={styles.relationChip}
                    style={{ '--chip-color': RELATION_UI[kind].color } as CSSProperties}
                    data-active={active}
                    aria-pressed={active}
                    onClick={() =>
                      setActiveKinds((current) => {
                        const next = new Set(current);
                        if (next.has(kind)) next.delete(kind);
                        else next.add(kind);
                        return next;
                      })
                    }
                  >
                    <span className={styles.relationDot} aria-hidden="true" />
                    {relLabel(kind)}
                  </button>
                );
              })}
              <span className={styles.graphMeta}>
                {visibleNodes.size} {copy.artifacts} · {visibleRelations.size} {copy.relations}
              </span>
              {!showAll && !focusedView ? (
                <span className={styles.imageOnlyNote} title={lang === 'zh' ? 'AIC 308 件图片未公开；点击“显示全部”可查看完整 1,000 件记录。' : '308 AIC images are withheld; use Show all to view all 1,000 records.'}>
                  {lang === 'zh' ? '仅显示有图文物' : 'Image-bearing only'}
                </span>
              ) : null}
            </div>
            <div className={styles.viewModeWrap}>
              <button
                type="button"
                className={styles.viewMode}
                data-active={showAll}
                onClick={() =>
                  setShowAll((value) => {
                    const next = !value;
                    setActiveKinds(new Set(next ? ALL_KINDS : DEFAULT_KINDS));
                    return next;
                  })
                }
              >
                {showAll ? copy.showFocus : `${copy.showAll} · ${artifacts.length}`}
              </button>
            </div>
            <div className={styles.graphTools}>
              <button type="button" className={styles.toolButton} onClick={() => graphRef.current?.zoomOut()} aria-label={copy.zoomOut}>
                <Minus size={14} />
              </button>
              <button type="button" className={styles.toolButton} onClick={() => graphRef.current?.zoomIn()} aria-label={copy.zoomIn}>
                <Plus size={14} />
              </button>
              <button type="button" className={styles.toolButton} onClick={() => graphRef.current?.fit()} aria-label={copy.fit}>
                <Maximize2 size={14} />
              </button>
            </div>
          </div>
          <div className={styles.graphWrap}>
            <ArtifactGraph
              ref={graphRef}
              artifacts={artifacts}
              relations={relations}
              visibleNodeIds={visibleNodes}
              visibleRelationIds={visibleRelations}
              selectedId={selectedId}
              selectedRelationId={selectedRelationId}
              relationLabels={relationLabels}
              hint={copy.networkHint}
              onSelectNode={selectNode}
              onSelectRelation={selectRelation}
              empty={visibleNodes.size === 0}
              emptyText={copy.empty}
              emptyHint={copy.emptyHint}
            />
          </div>
        </main>

        <aside className={styles.detail} data-open={detailOpen} aria-label={copy.detailEmpty}>
          <DetailPanel
            artifacts={artifacts}
            relations={relations}
            artifact={selected}
            relation={selectedRelation}
            onSelectArtifact={selectNode}
            onSelectRelation={selectRelation}
            onClose={() => {
              setSelectedId(null);
              setPinnedId(null);
              setSelectedRelationId(null);
              setDetailOpen(false);
            }}
          />
        </aside>
      </div>
    </div>
  );
}

export function WorkbenchPage() {
  return (
    <LanguageProvider>
      <WorkbenchInner />
    </LanguageProvider>
  );
}
