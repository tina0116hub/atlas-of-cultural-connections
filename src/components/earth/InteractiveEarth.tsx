import { ArrowUpRight, MousePointer2, RotateCw, X, ZoomIn } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Mesh, Vector3, WebGLRenderer } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EARTH_PLACES, earthPlaceById } from '../../data/earth-places';
import type { EarthPlace } from '../../data/earth-places';
import { loadEntities, loadRelations } from '../../data/loadDataset';
import type { AtlasEntity, AtlasRelation } from '../../types';
import styles from './InteractiveEarth.module.css';

type EarthStatus = 'loading' | 'live' | 'static';

interface RelatedRecord {
  readonly id: string;
  readonly name: string;
  readonly relation: string;
  readonly description: string;
}

interface EarthDetail {
  readonly entity: AtlasEntity | null;
  readonly entities: readonly AtlasEntity[];
  readonly relations: readonly AtlasRelation[];
}

const ASSET_BASE = `${import.meta.env.BASE_URL}images/earth/`;
const CONNECTION = {
  from: 'place:samarkand',
  to: 'place:dunhuang',
  relationId: 'rel:phase08-samarkand-dunhuang',
  label: 'Documented Sogdian-network association — not a route',
};

function latLonToVector3(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

function greatCirclePoints(
  from: EarthPlace,
  to: EarthPlace,
  segments = 64,
): Array<[number, number, number]> {
  const start = latLonToVector3(from.lat, from.lon, 1.025);
  const end = latLonToVector3(to.lat, to.lon, 1.025);
  const startVec = [start.x, start.y, start.z] as const;
  const endVec = [end.x, end.y, end.z] as const;
  const dot = Math.max(-1, Math.min(1, startVec[0] * endVec[0] + startVec[1] * endVec[1] + startVec[2] * endVec[2]));
  const omega = Math.acos(dot);
  const points: Array<[number, number, number]> = [];
  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const sinOmega = Math.sin(omega);
    const a = sinOmega === 0 ? 1 - t : Math.sin((1 - t) * omega) / sinOmega;
    const b = sinOmega === 0 ? t : Math.sin(t * omega) / sinOmega;
    const x = start.x * a + end.x * b;
    const y = start.y * a + end.y * b;
    const z = start.z * a + end.z * b;
    const len = Math.hypot(x, y, z) || 1;
    points.push([(x / len) * 1.025, (y / len) * 1.025, (z / len) * 1.025]);
  }
  return points;
}

function createGlowTexture(THREE: typeof import('three')) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 1, 32, 32, 30);
    gradient.addColorStop(0, 'rgba(226,194,140,0.95)');
    gradient.addColorStop(0.25, 'rgba(226,194,140,0.45)');
    gradient.addColorStop(0.65, 'rgba(95,178,170,0.18)');
    gradient.addColorStop(1, 'rgba(95,178,170,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function dateText(entity: AtlasEntity | null): string {
  if (!entity) return 'Date not yet loaded';
  if (!entity.start_date && !entity.end_date) return 'Date not established';
  const clean = (value: string) => {
    const negative = value.startsWith('-');
    const digits = (negative ? value.slice(1) : value).replace(/^0+/, '') || '0';
    return negative ? `${digits} BCE` : `${digits} CE`;
  };
  if (entity.start_date && entity.end_date) return `${clean(entity.start_date)} – ${clean(entity.end_date)}`;
  return entity.start_date ? `From ${clean(entity.start_date)}` : `Before ${clean(entity.end_date ?? '')}`;
}

function relationLabel(type: string): string {
  return type
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * A focused Three.js Earth for the homepage.
 *
 * Three is imported only after a WebGL capability check, so other pages and
 * homepage text never depend on the 3D chunk. The six positions are display
 * coordinates kept outside the public dataset; descriptions, dates and source
 * records are loaded from the published data when a marker is selected.
 */
export function InteractiveEarth() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<EarthStatus>('loading');
  const [hovered, setHovered] = useState<{ name: string; x: number; y: number } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<EarthDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const selectedRef = useRef<string | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const reducedRef = useRef(false);
  const markersRef = useRef<Mesh[]>([]);
  const autoResumeRef = useRef<number | null>(null);

  const selectedPlace = selectedId ? earthPlaceById(selectedId) : null;
  const selectedEntity = detail?.entity ?? null;

  useEffect(() => {
    selectedRef.current = selectedId;
    for (const marker of markersRef.current) {
      const active = marker.userData.entityId === selectedId;
      marker.scale.setScalar(active ? 1.7 : 1);
      const material = marker.material as { color?: { set: (value: string) => void } };
      material.color?.set(active ? '#f3d59d' : '#e2c28c');
    }
    const controls = controlsRef.current;
    if (!controls) return;
    if (selectedId) {
      controls.autoRotate = false;
    } else if (!reducedRef.current) {
      controls.autoRotate = true;
    }
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      setDetailError(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    setDetailError(null);
    Promise.all([loadEntities(), loadRelations()])
      .then(([entityDataset, relationDataset]) => {
        if (cancelled) return;
        const entity = entityDataset.items.find((item) => item.id === selectedId) ?? null;
        const relations = relationDataset.items.filter(
          (relation) => relation.source_id === selectedId || relation.target_id === selectedId,
        );
        setDetail({ entity, entities: entityDataset.items, relations });
        setDetailLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setDetailError(cause instanceof Error ? cause.message : 'Record could not be loaded');
        setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    let controls: OrbitControls | null = null;
    let renderer: WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedRef.current = reduced;
    const mobile = window.matchMedia('(max-width: 760px)').matches;

    const capabilityCanvas = document.createElement('canvas');
    const gl =
      capabilityCanvas.getContext('webgl2') ??
      capabilityCanvas.getContext('webgl') ??
      capabilityCanvas.getContext('experimental-webgl');
    if (!gl) {
      setStatus('static');
      return;
    }

    let cleanupInteraction = () => {};

    (async () => {
      try {
        const [THREE, { OrbitControls: Controls }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/controls/OrbitControls.js'),
        ]);
        if (disposed) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, mobile ? 0.12 : 0.2, mobile ? -3.35 : -3.05);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.3 : 1.7));
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D Earth with six Silk Road place markers');
        renderer.domElement.setAttribute('role', 'img');
        host.appendChild(renderer.domElement);

        const earthGroup = new THREE.Group();
        scene.add(earthGroup);

        const loader = new THREE.TextureLoader();
        const [map, normalMap, specularMap, cloudMap] = await Promise.all([
          loader.loadAsync(`${ASSET_BASE}earth_atmos_2048.jpg`),
          loader.loadAsync(`${ASSET_BASE}earth_normal_2048.jpg`),
          loader.loadAsync(`${ASSET_BASE}earth_specular_2048.jpg`),
          loader.loadAsync(`${ASSET_BASE}earth_clouds_1024.png`),
        ]);
        if (disposed) return;
        map.colorSpace = THREE.SRGBColorSpace;
        cloudMap.colorSpace = THREE.SRGBColorSpace;

        const earthGeometry = new THREE.SphereGeometry(1, mobile ? 64 : 96, mobile ? 64 : 96);
        const earthMaterial = new THREE.MeshPhongMaterial({
          map,
          normalMap,
          normalScale: new THREE.Vector2(0.72, 0.72),
          specularMap,
          specular: new THREE.Color('#5fb2aa'),
          shininess: 8,
        });
        const earth = new THREE.Mesh(earthGeometry, earthMaterial);
        earthGroup.add(earth);

        const cloudGeometry = new THREE.SphereGeometry(1.007, mobile ? 48 : 72, mobile ? 48 : 72);
        const cloudMaterial = new THREE.MeshPhongMaterial({
          map: cloudMap,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        });
        const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
        earthGroup.add(clouds);

        const atmosphere = new THREE.Mesh(
          new THREE.SphereGeometry(1.055, mobile ? 48 : 64, mobile ? 48 : 64),
          new THREE.ShaderMaterial({
            vertexShader: `
              varying vec3 vNormal;
              void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              varying vec3 vNormal;
              void main() {
                float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
                gl_FragColor = vec4(0.32, 0.66, 0.63, intensity * 0.75);
              }
            `,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true,
            depthWrite: false,
          }),
        );
        earthGroup.add(atmosphere);

        const ambient = new THREE.AmbientLight(0xb8c8d8, 0.62);
        scene.add(ambient);
        const key = new THREE.DirectionalLight(0xffe2b7, 2.35);
        key.position.set(-3.5, 2.2, 2.8);
        scene.add(key);
        const rim = new THREE.PointLight(0x5fb2aa, 2.1, 12);
        rim.position.set(3, 0.2, -3);
        scene.add(rim);

        const starCount = mobile ? 550 : 1300;
        const starPositions = new Float32Array(starCount * 3);
        let seed = 17;
        const random = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        for (let index = 0; index < starCount; index += 1) {
          const radius = 5 + random() * 12;
          const theta = random() * Math.PI * 2;
          const phi = Math.acos(2 * random() - 1);
          starPositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
          starPositions[index * 3 + 1] = radius * Math.cos(phi);
          starPositions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }
        const starGeometry = new THREE.BufferGeometry();
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const stars = new THREE.Points(
          starGeometry,
          new THREE.PointsMaterial({
            color: 0xd9cfb8,
            size: mobile ? 0.018 : 0.022,
            transparent: true,
            opacity: 0.62,
            depthWrite: false,
            sizeAttenuation: true,
          }),
        );
        scene.add(stars);

        const glowTexture = createGlowTexture(THREE);
        const markers: Mesh[] = [];
        const markerGroup = new THREE.Group();
        earthGroup.add(markerGroup);
        for (const place of EARTH_PLACES) {
          const position = latLonToVector3(place.lat, place.lon, 1.016);
          const marker = new THREE.Mesh(
            new THREE.SphereGeometry(mobile ? 0.014 : 0.012, 12, 12),
            new THREE.MeshBasicMaterial({ color: '#e2c28c' }),
          );
          marker.position.set(position.x, position.y, position.z);
          marker.userData.entityId = place.entityId;
          marker.userData.placeName = place.name;
          markerGroup.add(marker);
          markers.push(marker);

          const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: glowTexture,
              color: '#e2c28c',
              transparent: true,
              opacity: 0.8,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          halo.position.set(position.x, position.y, position.z);
          halo.scale.setScalar(mobile ? 0.075 : 0.065);
          markerGroup.add(halo);
        }
        markersRef.current = markers;

        const connectionFrom = earthPlaceById(CONNECTION.from);
        const connectionTo = earthPlaceById(CONNECTION.to);
        if (connectionFrom && connectionTo) {
          const line = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(
              greatCirclePoints(connectionFrom, connectionTo).map(
                ([x, y, z]) => new THREE.Vector3(x, y, z),
              ),
            ),
            new THREE.LineDashedMaterial({
              color: '#5fb2aa',
              transparent: true,
              opacity: 0.45,
              dashSize: 0.025,
              gapSize: 0.022,
            }),
          );
          line.computeLineDistances();
          earthGroup.add(line);
        }

        controls = new Controls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.055;
        controls.enablePan = false;
        controls.minDistance = 2.35;
        controls.maxDistance = 4.6;
        controls.rotateSpeed = 0.55;
        controls.zoomSpeed = 0.62;
        controls.autoRotate = !reduced;
        controls.autoRotateSpeed = 0.32;
        controls.target.set(0, 0, 0);
        controlsRef.current = controls;

        controls.addEventListener('start', () => {
          controls!.autoRotate = false;
          if (autoResumeRef.current) window.clearTimeout(autoResumeRef.current);
        });
        controls.addEventListener('end', () => {
          if (autoResumeRef.current) window.clearTimeout(autoResumeRef.current);
          autoResumeRef.current = window.setTimeout(() => {
            if (!selectedRef.current && !reducedRef.current) controls!.autoRotate = true;
          }, 1800);
        });

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let downX = 0;
        let downY = 0;
        const setPointer = (event: PointerEvent) => {
          const rect = renderer!.domElement.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        };
        const pick = (event: PointerEvent) => {
          setPointer(event);
          raycaster.setFromCamera(pointer, camera);
          return raycaster.intersectObjects(markers, false)[0]?.object as Mesh | undefined;
        };
        const onPointerDown = (event: PointerEvent) => {
          downX = event.clientX;
          downY = event.clientY;
        };
        const onPointerMove = (event: PointerEvent) => {
          if (event.buttons !== 0) {
            setHovered(null);
            return;
          }
          const hit = pick(event);
          if (hit) {
            const rect = renderer!.domElement.getBoundingClientRect();
            setHovered({
              name: String(hit.userData.placeName),
              x: event.clientX - rect.left + 14,
              y: event.clientY - rect.top + 14,
            });
            renderer!.domElement.style.cursor = 'pointer';
          } else {
            setHovered(null);
            renderer!.domElement.style.cursor = 'grab';
          }
        };
        const onPointerLeave = () => setHovered(null);
        const onPointerUp = (event: PointerEvent) => {
          if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return;
          const hit = pick(event);
          if (!hit) return;
          const id = String(hit.userData.entityId);
          selectedRef.current = id;
          setSelectedId(id);
          controls!.autoRotate = false;
        };
        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('pointerleave', onPointerLeave);
        renderer.domElement.addEventListener('pointerup', onPointerUp);
        cleanupInteraction = () => {
          renderer?.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer?.domElement.removeEventListener('pointermove', onPointerMove);
          renderer?.domElement.removeEventListener('pointerleave', onPointerLeave);
          renderer?.domElement.removeEventListener('pointerup', onPointerUp);
        };

        const resize = () => {
          if (!renderer || disposed) return;
          const { clientWidth, clientHeight } = host;
          if (!clientWidth || !clientHeight) return;
          camera.aspect = clientWidth / clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(clientWidth, clientHeight, false);
        };
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);

        const clock = new THREE.Clock();
        const animate = () => {
          frame = requestAnimationFrame(animate);
          const delta = Math.min(clock.getDelta(), 0.05);
          controls!.update();
          if (!reducedRef.current) {
            clouds.rotation.y += delta * 0.012;
            stars.rotation.y += delta * 0.0015;
          }
          // Hide markers on the far hemisphere; they are still in the DOM-free
          // scene but should not appear through the globe.
          const cameraDirection = camera.position.clone().normalize();
          const worldPosition = new THREE.Vector3();
          for (const marker of markers) {
            marker.getWorldPosition(worldPosition);
            marker.visible = worldPosition.normalize().dot(cameraDirection) > 0.08;
          }
          for (const child of markerGroup.children) {
            if (child.type === 'Sprite') {
              const sprite = child as unknown as { getWorldPosition: (target: Vector3) => void; visible: boolean };
              const position = new THREE.Vector3();
              sprite.getWorldPosition(position);
              sprite.visible = position.normalize().dot(cameraDirection) > 0.08;
            }
          }
          renderer!.render(scene, camera);
        };
        setStatus('live');
        animate();

        (controls as OrbitControls & { _earthCleanup?: () => void })._earthCleanup = () => {};
        // Keep TypeScript aware that these are used by the closure.
        void earth;
      } catch {
        if (!disposed) setStatus('static');
      }
    })();

    return () => {
      disposed = true;
      cleanupInteraction();
      if (frame) cancelAnimationFrame(frame);
      if (autoResumeRef.current) window.clearTimeout(autoResumeRef.current);
      resizeObserver?.disconnect();
      controls?.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) host.removeChild(renderer.domElement);
      markersRef.current = [];
      controlsRef.current = null;
    };
  }, []);

  const related: RelatedRecord[] = detail
    ? detail.relations
        .map((relation) => {
          const otherId = relation.source_id === selectedId ? relation.target_id : relation.source_id;
          const other = detail.entities.find((item) => item.id === otherId) ?? null;
          return {
            id: otherId,
            name: other?.name ?? otherId.replace(/^[^:]+:/, '').replaceAll('-', ' '),
            relation: relationLabel(relation.relation_type),
            description: relation.description ?? relation.evidence_note ?? '',
          };
        })
        .filter((record, index, all) => all.findIndex((candidate) => candidate.id === record.id) === index)
    : [];

  const closePanel = () => {
    setSelectedId(null);
    selectedRef.current = null;
  };

  const fallbackStyle = {
    backgroundImage: `url("${ASSET_BASE}earth_atmos_2048.jpg")`,
  };

  if (status === 'static') {
    return (
      <div className={styles.stage}>
        <div className={styles.staticGlobe} style={fallbackStyle} aria-hidden="true" />
        <div className={styles.shade} aria-hidden="true" />
        <div className={styles.fallbackCopy}>
          <span className={styles.eyebrow}>Silk Road / place view</span>
          <p className={styles.fallbackTitle}>The globe needs WebGL.</p>
          <p>Use the place index to open the same sourced records.</p>
          <div className={styles.placeChips}>
            {EARTH_PLACES.map((place) => (
              <button key={place.entityId} type="button" onClick={() => setSelectedId(place.entityId)}>
                {place.name}
              </button>
            ))}
          </div>
        </div>
        {selectedPlace ? (
          <PlacePanel
            place={selectedPlace}
            entity={selectedEntity}
            related={related}
            loading={detailLoading}
            error={detailError}
            onClose={closePanel}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.stage}>
      <div ref={hostRef} className={styles.canvasHost} data-status={status}>
        {status === 'loading' ? (
          <div className={styles.loadingGlobe} style={fallbackStyle} aria-hidden="true" />
        ) : null}
      </div>
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.orbitHint} aria-hidden={status !== 'live'}>
        <span><RotateCw size={13} strokeWidth={1.7} aria-hidden="true" /> drag</span>
        <span><ZoomIn size={13} strokeWidth={1.7} aria-hidden="true" /> scroll to zoom</span>
        <span><MousePointer2 size={13} strokeWidth={1.7} aria-hidden="true" /> select a marker</span>
      </div>
      {hovered && !selectedPlace ? (
        <div className={styles.tooltip} style={{ left: hovered.x, top: hovered.y }}>
          {hovered.name}
        </div>
      ) : null}
      <div className={styles.placeChips} aria-label="Silk Road places">
        {EARTH_PLACES.map((place) => (
          <button
            key={place.entityId}
            type="button"
            data-active={place.entityId === selectedId}
            onClick={() => setSelectedId(place.entityId)}
          >
            {place.name}
          </button>
        ))}
      </div>
      {selectedPlace ? (
        <PlacePanel
          place={selectedPlace}
          entity={selectedEntity}
          related={related}
          loading={detailLoading}
          error={detailError}
          onClose={closePanel}
        />
      ) : null}
    </div>
  );
}

function PlacePanel({
  place,
  entity,
  related,
  loading,
  error,
  onClose,
}: {
  readonly place: EarthPlace;
  readonly entity: AtlasEntity | null;
  readonly related: readonly RelatedRecord[];
  readonly loading: boolean;
  readonly error: string | null;
  readonly onClose: () => void;
}) {
  const coordinateNote = place.coordinateNote;
  const sourceLinks = entity?.source_records ?? [];

  return (
    <aside className={styles.panel} aria-live="polite" aria-label={`${place.name} place details`}>
      <div className={styles.panelTop}>
        <span className={styles.eyebrow}>Silk Road place</span>
        <button type="button" onClick={onClose} aria-label="Close place details">
          <X size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      <h2>{entity?.name ?? place.name}</h2>
      <p className={styles.coord}>{place.lat.toFixed(3)}° N · {place.lon.toFixed(3)}° E</p>
      {loading ? <p className={styles.panelNote}>Reading the published record…</p> : null}
      {error ? <p className={styles.panelError}>{error}</p> : null}
      {entity ? (
        <>
          <p className={styles.panelDate}>{dateText(entity)}</p>
          <p className={styles.panelDescription}>{entity.description}</p>
          <dl className={styles.panelFacts}>
            <div>
              <dt>Region</dt>
              <dd>{entity.editorial_region?.region ?? 'unclassified'}</dd>
            </div>
            <div>
              <dt>Linked objects</dt>
              <dd>None in the current graph</dd>
            </div>
          </dl>
          {related.length ? (
            <>
              <h3>Related records</h3>
              <ul className={styles.relatedList}>
                {related.slice(0, 5).map((record) => (
                  <li key={record.id}>
                    <Link to={`/database?entity=${encodeURIComponent(record.id)}`}>
                      {record.name} <span>{record.relation}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </>
      ) : null}
      <p className={styles.coordNote}>
        Coordinates: <a href={place.coordinateSource} target="_blank" rel="noreferrer">GeoNames</a>. {coordinateNote}
      </p>
      {sourceLinks.length ? (
        <div className={styles.sourceBlock}>
          <h3>Source</h3>
          {sourceLinks.slice(0, 2).map((source) => (
            <a key={source.record_id} href={source.record_url ?? undefined} target="_blank" rel="noreferrer">
              {source.provider} <ArrowUpRight size={12} strokeWidth={1.6} aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : null}
      <div className={styles.panelActions}>
        <Link to="/silk-road">Open Silk Road</Link>
        <Link to={`/database?entity=${encodeURIComponent(place.entityId)}`}>
          Open record <ArrowUpRight size={12} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
