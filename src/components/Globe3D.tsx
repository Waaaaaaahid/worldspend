"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { COUNTRIES_META, type CountryMeta } from "@/lib/countries-data";
import { ArrowUpRight } from "lucide-react";

export interface GlobeCountryStat {
  countryCode: string;
  totalSpendingUSD: number;
  participants: number;
  transactions: number;
}

interface Globe3DProps {
  countryStats?: GlobeCountryStat[];
}

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Detailed equirectangular [lng, lat] continent & major island polygons for an accurate 3D world map
const WORLD_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 65], [-160, 71], [-140, 70], [-125, 71], [-110, 70], [-95, 68], [-82, 62],
    [-64, 60], [-55, 52], [-66, 45], [-70, 42], [-75, 35], [-80, 25], [-83, 30],
    [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-84, 10], [-78, 8], [-85, 11],
    [-92, 14], [-105, 20], [-112, 28], [-117, 32], [-124, 40], [-125, 49], [-135, 58],
    [-152, 60], [-165, 60],
  ],
  // Greenland
  [[-52, 60], [-42, 60], [-20, 70], [-18, 81], [-45, 83], [-68, 77], [-58, 68]],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-40, -22],
    [-48, -28], [-54, -34], [-62, -40], [-67, -50], [-70, -55], [-75, -50],
    [-73, -38], [-71, -18], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61],
    [15, 69], [28, 71], [42, 67], [58, 69], [60, 55], [48, 45], [38, 45], [29, 41],
    [24, 38], [18, 40], [12, 44], [9, 39], [16, 38], [12, 42], [4, 43], [-3, 36],
  ],
  // UK & Ireland
  [[-6, 50], [1, 51], [1, 53], [-2, 58], [-6, 58], [-5, 54]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32], [33, 31],
    [42, 12], [51, 12], [41, -2], [40, -15], [33, -26], [28, -33], [18, -35],
    [14, -22], [12, -12], [9, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [48, -12], [44, -18]],
  // Asia & Middle East & India
  [
    [27, 41], [36, 37], [35, 30], [43, 13], [55, 22], [59, 25], [67, 24],
    [72, 20], [77, 8], [81, 15], [89, 22], [94, 18], [98, 10], [103, 2],
    [104, 10], [109, 14], [107, 21], [116, 23], [121, 31], [119, 38],
    [126, 36], [129, 35], [130, 42], [141, 46], [142, 55], [160, 60],
    [175, 66], [170, 70], [130, 72], [105, 76], [80, 73], [60, 69],
    [60, 55], [48, 45], [38, 45],
  ],
  // Japan
  [[130, 31], [136, 34], [141, 38], [145, 44], [140, 42], [136, 37], [130, 33]],
  // Indonesia / Borneo / Sumatra
  [[96, 5], [105, -6], [104, -1], [98, 2]],
  [[109, -3], [117, -3], [118, 5], [111, 2]],
  [[119, -5], [125, 1], [122, 1], [119, -2]],
  // Australia & New Zealand
  [
    [114, -22], [122, -17], [131, -12], [136, -15], [142, -11], [146, -18],
    [153, -26], [150, -37], [140, -38], [131, -32], [115, -34], [114, -28],
  ],
  [[167, -46], [173, -41], [178, -37], [174, -35], [172, -41], [166, -45]],
];

function createWorldMapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Deep Cobalt Ocean
  ctx.fillStyle = "#070C18";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const toX = (lng: number) => ((lng + 180) / 360) * canvas.width;
  const toY = (lat: number) => ((90 - lat) / 180) * canvas.height;

  // Subtle Latitude/Longitude Graticule
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;
  for (let lng = -150; lng <= 150; lng += 30) {
    ctx.beginPath();
    ctx.moveTo(toX(lng), 0);
    ctx.lineTo(toX(lng), canvas.height);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    ctx.moveTo(0, toY(lat));
    ctx.lineTo(canvas.width, toY(lat));
    ctx.stroke();
  }

  // Draw Realistic Continents
  ctx.fillStyle = "#11203B";
  ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
  ctx.lineWidth = 2;

  WORLD_POLYGONS.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lng, lat], idx) => {
      const x = toX(lng);
      const y = toY(lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function Globe3D({ countryStats = [] }: Globe3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const markerMapRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const [webglFailed, setWebglFailed] = useState(false);
  const [selected, setSelected] = useState<CountryMeta>(COUNTRIES_META[0]);
  const [hovered, setHovered] = useState<CountryMeta | null>(null);

  const statsMap = new Map(countryStats.map((s) => [s.countryCode, s]));
  const activeCountry = hovered ?? selected;
  const activeStat = statsMap.get(activeCountry.code);

  // Sync marker size & color whenever countryStats updates from backend
  useEffect(() => {
    const map = markerMapRef.current;
    if (map.size === 0) return;

    const maxSpend = Math.max(1, ...countryStats.map((s) => s.totalSpendingUSD));
    const sorted = [...countryStats].sort((a, b) => b.totalSpendingUSD - a.totalSpendingUSD);
    const top5Codes = new Set(sorted.slice(0, 5).map((s) => s.countryCode));

    COUNTRIES_META.forEach((country) => {
      const mesh = map.get(country.code);
      if (!mesh) return;
      const spend = statsMap.get(country.code)?.totalSpendingUSD ?? 0;
      const mat = mesh.material as THREE.MeshBasicMaterial;

      if (spend <= 0) {
        mesh.scale.setScalar(0.55);
        mat.color.set("#475569");
      } else {
        const ratio = Math.sqrt(spend / maxSpend); // 0..1 smooth scaling
        const scale = 0.85 + ratio * 1.35; // 0.85x to 2.2x
        mesh.scale.setScalar(scale);
        mat.color.set(top5Codes.has(country.code) ? "#10B981" : "#38BDF8");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryStats]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const RADIUS = 1.85;

    // 1. Realistic World Map Textured Sphere
    const worldTexture = createWorldMapTexture();
    const coreGeo = new THREE.SphereGeometry(RADIUS, 64, 64);
    const coreMat = new THREE.MeshPhongMaterial({
      map: worldTexture,
      specular: new THREE.Color("#1E293B"),
      shininess: 14,
    });
    globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // 2. Atmospheric Rim Halo
    const atmoGeo = new THREE.SphereGeometry(RADIUS * 1.075, 48, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#38BDF8"),
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // 3. Dual Orbital Rings
    const ringGeo1 = new THREE.TorusGeometry(RADIUS * 1.24, 0.005, 8, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#38BDF8"),
      transparent: true,
      opacity: 0.25,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.25;
    globeGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(RADIUS * 1.33, 0.004, 8, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#10B981"),
      transparent: true,
      opacity: 0.16,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 3.1;
    ring2.rotation.z = 0.4;
    globeGroup.add(ring2);

    // 4. Deep Starfield
    const starPositions: number[] = [];
    for (let s = 0; s < 420; s++) {
      const r = 4.5 + (s % 7) * 0.6;
      const theta = (s * 137.5 * Math.PI) / 180;
      const phi = Math.acos(1 - (2 * (s + 0.5)) / 420);
      starPositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: new THREE.Color("#94A3B8"),
      size: 0.022,
      transparent: true,
      opacity: 0.55,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // 5. Connection Arcs & Animated Data Packets
    const hubs: Array<[string, string]> = [
      ["US", "GB"],
      ["GB", "DE"],
      ["DE", "AE"],
      ["AE", "IN"],
      ["IN", "SG"],
      ["SG", "JP"],
      ["US", "JP"],
      ["US", "BR"],
    ];
    const byCode = new Map(COUNTRIES_META.map((c) => [c.code, c]));
    const arcPackets: Array<{
      curve: THREE.QuadraticBezierCurve3;
      mesh: THREE.Mesh;
      offset: number;
      speed: number;
    }> = [];
    const packetGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#7DD3FC") });

    hubs.forEach(([fromCode, toCode], idx) => {
      const a = byCode.get(fromCode);
      const b = byCode.get(toCode);
      if (!a || !b) return;
      const vA = latLngToVector3(a.lat, a.lng, RADIUS * 1.01);
      const vB = latLngToVector3(b.lat, b.lng, RADIUS * 1.01);
      const mid = vA
        .clone()
        .add(vB)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(RADIUS * 1.24);
      const curve = new THREE.QuadraticBezierCurve3(vA, mid, vB);
      const pts = curve.getPoints(32);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const arcMat = new THREE.LineBasicMaterial({
        color: new THREE.Color("#38BDF8"),
        transparent: true,
        opacity: 0.35,
      });
      globeGroup.add(new THREE.Line(arcGeo, arcMat));

      const packetMesh = new THREE.Mesh(packetGeo, packetMat);
      globeGroup.add(packetMesh);
      arcPackets.push({
        curve,
        mesh: packetMesh,
        offset: idx * 0.14,
        speed: 0.004 + (idx % 3) * 0.0012,
      });
    });

    // 6. Data-Driven Country Markers
    const markerMeshes: THREE.Mesh[] = [];
    const markerGeo = new THREE.SphereGeometry(0.036, 12, 12);
    const maxSpend = Math.max(1, ...countryStats.map((s) => s.totalSpendingUSD));
    const top5Codes = new Set(
      [...countryStats]
        .sort((a, b) => b.totalSpendingUSD - a.totalSpendingUSD)
        .slice(0, 5)
        .map((s) => s.countryCode)
    );

    COUNTRIES_META.forEach((country) => {
      const spend = statsMap.get(country.code)?.totalSpendingUSD ?? 0;
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(
          spend <= 0 ? "#475569" : top5Codes.has(country.code) ? "#10B981" : "#38BDF8"
        ),
      });
      const mesh = new THREE.Mesh(markerGeo, mat);
      const pos = latLngToVector3(country.lat, country.lng, RADIUS * 1.018);
      mesh.position.copy(pos);
      if (spend <= 0) {
        mesh.scale.setScalar(0.55);
      } else {
        const ratio = Math.sqrt(spend / maxSpend);
        mesh.scale.setScalar(0.85 + ratio * 1.35);
      }
      mesh.userData = { country };
      globeGroup.add(mesh);
      markerMeshes.push(mesh);
      markerMapRef.current.set(country.code, mesh);
    });

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);

    // Drag & Touch Rotation + Raycasting
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        globeGroup.rotation.y += dx * 0.0055;
        globeGroup.rotation.x = Math.max(-0.8, Math.min(0.8, globeGroup.rotation.x + dy * 0.004));
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markerMeshes, false);
      if (hits.length > 0) {
        const country = hits[0].object.userData.country as CountryMeta;
        setHovered(country);
        renderer.domElement.style.cursor = "pointer";
      } else {
        setHovered(null);
        renderer.domElement.style.cursor = "grab";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && Math.abs(e.clientX - prevX) < 3 && Math.abs(e.clientY - prevY) < 3) {
        updatePointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(markerMeshes, false);
        if (hits.length > 0) {
          const country = hits[0].object.userData.country as CountryMeta;
          setSelected(country);
        }
      }
      isDragging = false;
    };

    const el = renderer.domElement;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let tick = 0;
    const animate = () => {
      if (!isDragging && !prefersReduced) {
        globeGroup.rotation.y += 0.0018;
        ring1.rotation.z += 0.0012;
        ring2.rotation.y -= 0.0009;
      }
      if (!prefersReduced) {
        tick += 1;
        arcPackets.forEach((p) => {
          const t = (tick * p.speed + p.offset) % 1;
          p.mesh.position.copy(p.curve.getPointAt(t));
        });
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      worldTexture.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (webglFailed) {
    return (
      <div className="relative w-full h-[380px] sm:h-[460px] rounded-lg border border-[#1E293B] bg-[#0D1322] p-6 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#38BDF8]">
            Interactive Country Matrix (2D Fallback)
          </div>
          <p className="text-xs text-[#94A3B8] mt-1">
            Select any country node below to inspect live index telemetry.
          </p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 my-4 overflow-y-auto max-h-[240px]">
          {COUNTRIES_META.slice(0, 16).map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setSelected(c)}
              className={`px-2.5 py-2 text-left rounded border text-xs transition-colors ${
                selected.code === c.code
                  ? "border-[#38BDF8] bg-[#151E32] text-[#F8FAFC]"
                  : "border-[#1E293B] bg-[#060913] text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              {c.flag} {c.code}
            </button>
          ))}
        </div>
        <Link
          href={`/country/${selected.slug}`}
          className="inline-flex items-center justify-between px-4 py-2.5 rounded border border-[#1E293B] bg-[#060913] text-xs hover:border-[#38BDF8]"
        >
          <span>
            {selected.flag} {selected.name}
          </span>
          <span className="text-[#38BDF8] flex items-center gap-1">
            View Country <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[520px] flex items-center justify-center">
      <div ref={mountRef} className="w-full h-full" />

      {/* Floating Telemetry Card */}
      <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-72 bg-[#0D1322]/90 backdrop-blur-md border border-[#1E293B] rounded p-3.5 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{activeCountry.flag}</span>
            <div>
              <div className="text-xs font-semibold text-[#F8FAFC]">{activeCountry.name}</div>
              <div className="text-[10px] font-mono-num text-[#94A3B8]">
                {activeCountry.region} · {activeCountry.code}
              </div>
            </div>
          </div>
          <Link
            href={`/country/${activeCountry.slug}`}
            className="p-1.5 rounded border border-[#1E293B] hover:border-[#38BDF8] text-[#38BDF8] transition-colors"
            title={`Open ${activeCountry.name}`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="mt-3 pt-2.5 border-t border-[#1E293B] grid grid-cols-2 gap-2 text-[11px]">
          <div>
            <div className="text-[#94A3B8]">Verified Spend</div>
            <div className="font-mono-num text-[#F8FAFC] font-medium">
              ${(activeStat?.totalSpendingUSD ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div>
            <div className="text-[#94A3B8]">Transactions</div>
            <div className="font-mono-num text-[#F8FAFC] font-medium">
              {activeStat?.transactions ?? 0}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
