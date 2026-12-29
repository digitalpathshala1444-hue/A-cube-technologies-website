import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OFFICIAL_LOGO_PATH } from '../data/siteData';

interface CubeHeroSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  className?: string;
}

const _tempMat4 = new THREE.Matrix4();
const _tempPos = new THREE.Vector3();
const _tempQuat = new THREE.Quaternion();
const _tempScale = new THREE.Vector3();
const _tempEuler = new THREE.Euler();
const _tempColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createLiquidChromeBump(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const wave = 115 + Math.floor(Math.sin(y * 0.65) * 14 + ((y * 29) % 18));
      ctx.fillStyle = `rgb(${wave},${wave},${wave})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAuraTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
    grad.addColorStop(0.42, 'rgba(124, 58, 237, 0.2)');
    grad.addColorStop(1, 'rgba(2, 3, 6, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 2040 Liquid-Chrome 3D Cube architecture containing the official A³ Cube Technologies logo
 * mounted on a floating holographic plane inside the counter-rotating glass core.
 */
export function CubeHeroScene({ scrollProgressRef, className = '' }: CubeHeroSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 280);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x020306, 0);

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020306, 0.036);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.18, 9.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Cinematic 3-point liquid-chrome lighting rig
    scene.add(new THREE.HemisphereLight(0xbcd4ff, 0x1a0e33, 0.95));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 7, 7);
    scene.add(keyLight);

    const iceRimLight = new THREE.DirectionalLight(0x38bdf8, 3.2);
    iceRimLight.position.set(-7.5, 2.4, 3.2);
    scene.add(iceRimLight);

    const violetRimLight = new THREE.DirectionalLight(0xa855f7, 3.2);
    violetRimLight.position.set(7.5, -2, 3.2);
    scene.add(violetRimLight);

    const dynamicCursorLight = new THREE.PointLight(0x60a5fa, 3.5, 16);
    dynamicCursorLight.position.set(0, 1.5, 5.2);
    scene.add(dynamicCursorLight);

    const disposables: Array<{ dispose: () => void }> = [envTarget];
    const register = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    const bumpTex = register(createLiquidChromeBump());
    bumpTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const auraTex = register(createAuraTexture());

    const liquidChromeMat = register(
      new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        metalness: 0.98,
        roughness: 0.12,
        bumpMap: bumpTex,
        bumpScale: 0.012,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      })
    );

    const obsidianMetalMat = register(
      new THREE.MeshPhysicalMaterial({
        color: 0x0f1626,
        metalness: 0.92,
        roughness: 0.24,
        bumpMap: bumpTex,
        bumpScale: 0.01,
        clearcoat: 0.65,
      })
    );

    const iceBlueMat = register(
      new THREE.MeshPhysicalMaterial({
        color: 0x2563eb,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.42,
        metalness: 0.88,
        roughness: 0.12,
        clearcoat: 1.0,
      })
    );

    const violetRailMat = register(
      new THREE.MeshPhysicalMaterial({
        color: 0x7c3aed,
        emissive: 0xa855f7,
        emissiveIntensity: 0.42,
        metalness: 0.88,
        roughness: 0.12,
        clearcoat: 1.0,
      })
    );

    const glassMat = register(
      new THREE.MeshPhysicalMaterial({
        color: 0x0a1020,
        metalness: 0.12,
        roughness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.16 : 0.9,
        ior: 1.54,
        thickness: 0.28,
        depthWrite: false,
        clearcoat: 1.0,
        side: THREE.DoubleSide,
      })
    );

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 1. Massive outer architectural cube frame
    const outerGroup = new THREE.Group();
    masterGroup.add(outerGroup);

    const half = 1.62;
    const strutGeo = register(new THREE.BoxGeometry(0.11, 0.11, half * 2));
    const railGeo = register(new THREE.BoxGeometry(0.032, 0.032, half * 1.94));
    const edgeDefs: Array<{ pos: [number, number, number]; rot: [number, number, number]; mat: THREE.Material }> = [
      { pos: [-half, -half, 0], rot: [0, 0, 0], mat: iceBlueMat },
      { pos: [half, -half, 0], rot: [0, 0, 0], mat: violetRailMat },
      { pos: [-half, half, 0], rot: [0, 0, 0], mat: iceBlueMat },
      { pos: [half, half, 0], rot: [0, 0, 0], mat: violetRailMat },
      { pos: [0, -half, -half], rot: [0, Math.PI / 2, 0], mat: liquidChromeMat },
      { pos: [0, -half, half], rot: [0, Math.PI / 2, 0], mat: iceBlueMat },
      { pos: [0, half, -half], rot: [0, Math.PI / 2, 0], mat: violetRailMat },
      { pos: [0, half, half], rot: [0, Math.PI / 2, 0], mat: liquidChromeMat },
      { pos: [-half, 0, -half], rot: [Math.PI / 2, 0, 0], mat: iceBlueMat },
      { pos: [half, 0, -half], rot: [Math.PI / 2, 0, 0], mat: violetRailMat },
      { pos: [-half, 0, half], rot: [Math.PI / 2, 0, 0], mat: iceBlueMat },
      { pos: [half, 0, half], rot: [Math.PI / 2, 0, 0], mat: violetRailMat },
    ];

    for (const e of edgeDefs) {
      const strut = new THREE.Mesh(strutGeo, obsidianMetalMat);
      strut.position.set(...e.pos);
      strut.rotation.set(...e.rot);
      outerGroup.add(strut);

      const rail = new THREE.Mesh(railGeo, e.mat);
      rail.position.set(...e.pos);
      rail.rotation.set(...e.rot);
      rail.position.multiplyScalar(1.035);
      outerGroup.add(rail);
    }

    // 8 liquid-chrome dodecahedral corner nodes
    const nodeGeo = register(new THREE.DodecahedronGeometry(0.18, 0));
    const prismGeo = register(new THREE.OctahedronGeometry(0.12, 0));
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const cap = new THREE.Mesh(nodeGeo, liquidChromeMat);
          cap.position.set(sx * half, sy * half, sz * half);
          outerGroup.add(cap);

          const jewel = new THREE.Mesh(prismGeo, sx < 0 ? iceBlueMat : violetRailMat);
          jewel.position.set(sx * (half + 0.085), sy * (half + 0.085), sz * (half + 0.085));
          outerGroup.add(jewel);
        }
      }
    }

    // 6 translucent smoked-glass panels
    const faceGeo = register(new THREE.PlaneGeometry(half * 1.88, half * 1.88));
    const faceDefs: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
      { pos: [0, 0, half - 0.04], rot: [0, 0, 0] },
      { pos: [0, 0, -half + 0.04], rot: [0, Math.PI, 0] },
      { pos: [half - 0.04, 0, 0], rot: [0, Math.PI / 2, 0] },
      { pos: [-half + 0.04, 0, 0], rot: [0, -Math.PI / 2, 0] },
      { pos: [0, half - 0.04, 0], rot: [-Math.PI / 2, 0, 0] },
      { pos: [0, -half + 0.04, 0], rot: [Math.PI / 2, 0, 0] },
    ];
    for (const fd of faceDefs) {
      const f = new THREE.Mesh(faceGeo, glassMat);
      f.position.set(...fd.pos);
      f.rotation.set(...fd.rot);
      f.renderOrder = 2;
      outerGroup.add(f);
    }

    // 2. Inner architectural wireframe prism cage
    const innerCageGeo = register(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.34, 2.34, 2.34)));
    const innerCageMat = register(
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
    );
    const innerCage = new THREE.LineSegments(innerCageGeo, innerCageMat);
    outerGroup.add(innerCage);

    // 3. Official A³ Cube Technologies Logo mounted inside the 3D glass chamber
    const logoGroup = new THREE.Group();
    masterGroup.add(logoGroup);

    const loader = new THREE.TextureLoader();
    let disposed = false;
    loader.load(OFFICIAL_LOGO_PATH, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      register(tex);
      const logoMat = register(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      // Preserve exact 1536:1024 (3:2) aspect ratio so logo is never distorted
      const logoGeo = register(new THREE.PlaneGeometry(2.46, 1.64));
      const logoMesh = new THREE.Mesh(logoGeo, logoMat);
      logoMesh.renderOrder = 3;
      logoGroup.add(logoMesh);
    });

    // 4. Twin liquid-chrome orbital rings framing the cube
    const orbitGroup = new THREE.Group();
    masterGroup.add(orbitGroup);

    const arcBlueGeo = register(new THREE.TorusGeometry(2.54, 0.042, 16, 96, Math.PI * 1.16));
    const arcBlue = new THREE.Mesh(arcBlueGeo, iceBlueMat);
    arcBlue.rotation.set(Math.PI * 0.42, 0.25, -0.35);
    orbitGroup.add(arcBlue);

    const arcVioletGeo = register(new THREE.TorusGeometry(2.54, 0.042, 16, 96, Math.PI * 1.16));
    const arcViolet = new THREE.Mesh(arcVioletGeo, violetRailMat);
    arcViolet.rotation.set(Math.PI * 0.42, 0.25, -0.35 + Math.PI);
    orbitGroup.add(arcViolet);

    const haloGeo = register(new THREE.TorusGeometry(2.96, 0.011, 10, 96));
    const haloMat = register(
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.26 })
    );
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.set(Math.PI * 0.56, -0.22, 0.42);
    orbitGroup.add(halo);

    // 5. Instanced floating metallic micro-cubes
    const satCount = 22;
    const satGeo = register(new THREE.BoxGeometry(0.11, 0.11, 0.11));
    const satMat = register(
      new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.94, roughness: 0.16 })
    );
    const satMesh = new THREE.InstancedMesh(satGeo, satMat, satCount);
    const satAngles: number[] = [];
    const satRadii: number[] = [];
    const satHeights: number[] = [];
    const satScales: number[] = [];
    const colors = [0x38bdf8, 0xa855f7, 0xf1f5f9];
    for (let i = 0; i < satCount; i++) {
      satAngles.push((i / satCount) * Math.PI * 2);
      satRadii.push(2.1 + (i % 3) * 0.36);
      satHeights.push(((i % 5) - 2) * 0.38);
      satScales.push(0.65 + (i % 3) * 0.3);
      _tempColor.setHex(colors[i % colors.length]);
      satMesh.setColorAt(i, _tempColor);
    }
    if (satMesh.instanceColor) satMesh.instanceColor.needsUpdate = true;
    satMesh.frustumCulled = false;
    masterGroup.add(satMesh);

    // 6. Atmospheric particle field
    const starCount = 240;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 6.8 + ((i * 79) % 150) * 0.1;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / starCount));
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 3;
    }
    const starGeo = register(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = register(
      new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.048, transparent: true, opacity: 0.48 })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Grounded soft radial aura
    const auraGeo = register(new THREE.PlaneGeometry(6.8, 6.8));
    const auraMat = register(
      new THREE.MeshBasicMaterial({ map: auraTex, transparent: true, depthWrite: false, opacity: 0.85 })
    );
    const auraPlane = new THREE.Mesh(auraGeo, auraMat);
    auraPlane.position.set(0, -2.5, -0.4);
    auraPlane.rotation.x = -Math.PI / 2;
    scene.add(auraPlane);

    // Pointer parallax, mouse-responsive lighting & drag rotation
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragX = 0;
    let dragY = 0;

    const updateLayout = () => {
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      masterGroup.position.set(0, 0.06, 0);
      masterGroup.scale.setScalar(w >= 640 ? 0.94 : 0.84);
    };
    updateLayout();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      if (isDragging) {
        dragY += (e.clientX - lastX) * 0.008;
        dragX = THREE.MathUtils.clamp(dragX + (e.clientY - lastY) * 0.006, -0.9, 0.9);
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onResize = () => updateLayout();
    const onContextLost = (e: Event) => e.preventDefault();

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    let frameId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let smoothRotX = 0.34;
    let smoothRotY = -0.52;

    const updateSatellites = (t: number) => {
      for (let i = 0; i < satCount; i++) {
        const a = satAngles[i] + t * (0.26 + (i % 3) * 0.08);
        const r = satRadii[i];
        _tempPos.set(Math.cos(a) * r, satHeights[i] + Math.sin(t * 0.9 + i) * 0.22, Math.sin(a) * r);
        _tempEuler.set(t * 0.65 + i, t * 0.45 + i * 0.2, 0);
        _tempQuat.setFromEuler(_tempEuler);
        const s = satScales[i];
        _tempScale.set(s, s, s);
        _tempMat4.compose(_tempPos, _tempQuat, _tempScale);
        satMesh.setMatrixAt(i, _tempMat4);
      }
      satMesh.instanceMatrix.needsUpdate = true;
    };

    const renderFrame = (dt: number) => {
      elapsed += dt;
      const scrollP = scrollProgressRef.current;

      const targetX = 0.34 + pointerY * 0.16 + dragX + scrollP * 0.42;
      const targetY = elapsed * 0.22 + pointerX * 0.26 + dragY + scrollP * 0.85;
      smoothRotX = THREE.MathUtils.damp(smoothRotX, targetX, 4, dt);
      smoothRotY = THREE.MathUtils.damp(smoothRotY, targetY, 4, dt);

      outerGroup.rotation.x = smoothRotX;
      outerGroup.rotation.y = smoothRotY;
      outerGroup.position.y = Math.sin(elapsed * 1.05) * 0.11;

      // Subtle floating counter-tilt for the official A³ logo inside the glass chamber
      logoGroup.position.y = outerGroup.position.y;
      logoGroup.rotation.y = THREE.MathUtils.damp(logoGroup.rotation.y, pointerX * 0.18, 4.5, dt);
      logoGroup.rotation.x = THREE.MathUtils.damp(logoGroup.rotation.x, pointerY * 0.1, 4.5, dt);

      orbitGroup.rotation.y = -elapsed * 0.18 + pointerX * 0.12;
      orbitGroup.rotation.z = Math.sin(elapsed * 0.38) * 0.08 + scrollP * 0.24;

      camera.position.z = THREE.MathUtils.damp(camera.position.z, 9.2 - scrollP * 1.4, 3.5, dt);
      dynamicCursorLight.position.x = THREE.MathUtils.damp(dynamicCursorLight.position.x, pointerX * 4, 4, dt);
      dynamicCursorLight.position.y = THREE.MathUtils.damp(dynamicCursorLight.position.y, -pointerY * 3 + 1, 4, dt);

      stars.rotation.y = elapsed * 0.02 + pointerX * 0.02;
      updateSatellites(elapsed);
      renderer.render(scene, camera);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      renderFrame(dt);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    updateSatellites(0.4);
    renderFrame(0.016);
    container.dataset.sceneReady = 'true';

    if (!prefersReducedMotion) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      data-testid="hero-cube-canvas"
      className={`relative w-full h-full ${className}`}
      aria-hidden="true"
    >
      {webglFailed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <img src={OFFICIAL_LOGO_PATH} alt="" className="w-56 h-auto object-contain" />
        </div>
      )}
    </div>
  );
}
