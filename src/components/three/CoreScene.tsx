import { Canvas, type RootState, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  type Group,
  IcosahedronGeometry,
  type Material,
  type Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PMREMGenerator,
  type Points,
  PointsMaterial,
  SphereGeometry,
  TetrahedronGeometry,
  TorusGeometry,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  CAMERA,
  CORE_COLORS,
  cameraZForScroll,
  createParticlePositions,
  damp,
  hoverStrength,
  ORBITS,
  type OrbitShape,
  type OrbitSpec,
  type OrbitTone,
  PARTICLES,
} from "./coreConfig";

export type CoreSceneProps = {
  /** WebGL context lost: the parent swaps back to the static fallback. */
  onFail: () => void;
  /** First frame rendered: the parent cross-fades the static fallback out. */
  onReady?: () => void;
};

/** Pointer and scroll input, written by window listeners and read every frame (no re-renders). */
type Inputs = { x: number; y: number; hasPointer: boolean; scrollY: number };

type CoreAssets = ReturnType<typeof createAssets>;

/** Every geometry and material the scene uses, created once per mount and disposed on unmount. */
function createAssets() {
  const particles = new BufferGeometry();
  particles.setAttribute(
    "position",
    new BufferAttribute(
      createParticlePositions(PARTICLES.count, PARTICLES.inner, PARTICLES.outer, PARTICLES.seed),
      3,
    ),
  );

  const geometries = {
    core: new IcosahedronGeometry(1, 1),
    shell: new IcosahedronGeometry(1.42, 1),
    halo: new SphereGeometry(1.14, 32, 24),
    particles,
    shapes: {
      octa: new OctahedronGeometry(1, 0),
      box: new BoxGeometry(1.3, 1.3, 1.3),
      tetra: new TetrahedronGeometry(1.2, 0),
      sphere: new SphereGeometry(1, 16, 12),
    } satisfies Record<OrbitShape, BufferGeometry>,
    rings: ORBITS.map((o) => new TorusGeometry(o.radius, 0.0045, 4, 160)),
  };

  const materials = {
    core: new MeshStandardMaterial({
      color: CORE_COLORS.graphite,
      metalness: 0.75,
      roughness: 0.32,
      flatShading: true,
    }),
    shell: new MeshBasicMaterial({
      color: CORE_COLORS.navy,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    }),
    halo: new MeshBasicMaterial({
      color: CORE_COLORS.blue,
      side: BackSide,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
    particles: new PointsMaterial({
      color: CORE_COLORS.navy,
      size: PARTICLES.size,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    }),
    ring: new MeshBasicMaterial({
      color: CORE_COLORS.navy,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    tones: {
      accent: new MeshStandardMaterial({
        color: CORE_COLORS.blue,
        emissive: CORE_COLORS.blue,
        emissiveIntensity: 0.55,
        roughness: 0.45,
        metalness: 0.1,
        flatShading: true,
      }),
      signal: new MeshStandardMaterial({
        color: CORE_COLORS.cyan,
        emissive: CORE_COLORS.cyan,
        emissiveIntensity: 0.3,
        roughness: 0.5,
        metalness: 0.1,
        flatShading: true,
      }),
      metal: new MeshStandardMaterial({
        color: CORE_COLORS.steel,
        metalness: 0.9,
        roughness: 0.25,
        flatShading: true,
      }),
      ink: new MeshBasicMaterial({ color: CORE_COLORS.navy }),
    } satisfies Record<OrbitTone, Material>,
  };

  return { geometries, materials };
}

function disposeAssets({ geometries, materials }: CoreAssets) {
  for (const g of [
    geometries.core,
    geometries.shell,
    geometries.halo,
    geometries.particles,
    ...Object.values(geometries.shapes),
    ...geometries.rings,
  ]) {
    g.dispose();
  }
  for (const m of [
    materials.core,
    materials.shell,
    materials.halo,
    materials.particles,
    materials.ring,
    ...Object.values(materials.tones),
  ]) {
    m.dispose();
  }
}

/** Theme-dependent colors: ink lines and particles flip with the `.dark` class on <html>. */
function applyTheme({ materials }: CoreAssets, dark: boolean) {
  const ink = dark ? CORE_COLORS.frost : CORE_COLORS.navy;
  materials.shell.color.set(ink);
  materials.particles.color.set(ink);
  materials.ring.color.set(ink);
  materials.tones.ink.color.set(ink);
  // Graphite metal reads on frost; on navy the core takes the lifted blue so it does not sink.
  materials.core.color.set(dark ? CORE_COLORS.blueLift : CORE_COLORS.graphite);
}

function useIsDark(): boolean {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setDark(root.classList.contains("dark")));
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

/** True while the container intersects the viewport (with a small margin). */
function useInView(ref: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "80px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Pointer + scroll tracking on window (passive). The canvas itself stays
 * `pointer-events: none`, so it never blocks the hero CTAs or text selection.
 */
function useInputs(): RefObject<Inputs> {
  const inputs = useRef<Inputs>({ x: 0, y: 0, hasPointer: false, scrollY: 0 });
  useEffect(() => {
    const state = inputs.current;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      state.x = e.clientX;
      state.y = e.clientY;
      state.hasPointer = true;
    };
    const onLeave = () => {
      state.hasPointer = false;
    };
    const onScroll = () => {
      state.scrollY = window.scrollY;
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return inputs;
}

/** Studio reflections for the metallic surfaces, rendered once (no drei, no HDR download). */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    scene.environment = env;
    scene.environmentIntensity = 0.9;
    invalidate();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

type OrbitProps = {
  spec: OrbitSpec;
  ring: BufferGeometry;
  ringMaterial: Material;
  geometry: BufferGeometry;
  material: Material;
  energy: RefObject<number>;
};

function Orbit({ spec, ring, ringMaterial, geometry, material, energy }: OrbitProps) {
  const pivot = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const e = energy.current;
    if (pivot.current) pivot.current.rotation.y += dt * spec.speed * (1 + e * 1.4);
    if (body.current) {
      body.current.rotation.x += dt * 0.6;
      body.current.rotation.y += dt * 0.9;
    }
  });
  return (
    <group rotation={[spec.tilt[0], 0, spec.tilt[1]]}>
      <mesh geometry={ring} material={ringMaterial} rotation={[Math.PI / 2, 0, 0]} />
      <group ref={pivot} rotation={[0, spec.phase, 0]}>
        <mesh
          ref={body}
          geometry={geometry}
          material={material}
          position={[spec.radius, 0, 0]}
          scale={spec.size}
        >
          {spec.tone === "accent" ? (
            // Moving cool key light: the blue satellite throws cyan light on the core as it passes.
            <pointLight color={CORE_COLORS.cyan} intensity={2.5} distance={5} decay={2} />
          ) : null}
        </mesh>
      </group>
    </group>
  );
}

type CoreRigProps = {
  assets: CoreAssets;
  inputs: RefObject<Inputs>;
  container: RefObject<HTMLDivElement | null>;
  onReady?: () => void;
};

function CoreRig({ assets, inputs, container, onReady }: CoreRigProps) {
  const { geometries, materials } = assets;
  const rig = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const shell = useRef<Mesh>(null);
  const halo = useRef<Mesh>(null);
  const field = useRef<Points>(null);
  const energy = useRef(0);
  const firstFrame = useRef(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const input = inputs.current;
    const el = container.current;
    const rect = el?.getBoundingClientRect();

    // Hover response, computed from coordinates (the canvas does not take pointer events).
    const hover = rect && input.hasPointer ? hoverStrength(input.x, input.y, rect) : 0;
    energy.current = damp(energy.current, hover, 4, dt);
    const e = energy.current;

    // Mouse parallax: tilt the whole rig towards the pointer.
    if (rig.current) {
      const nx = input.hasPointer ? (input.x / window.innerWidth) * 2 - 1 : 0;
      const ny = input.hasPointer ? (input.y / window.innerHeight) * 2 - 1 : 0;
      rig.current.rotation.y = damp(rig.current.rotation.y, nx * 0.35, 3, dt);
      rig.current.rotation.x = damp(rig.current.rotation.x, ny * 0.22, 3, dt);
    }

    // Slow rotation; hover spins the core up and flares the halo.
    if (core.current) {
      core.current.rotation.y += dt * (0.14 + e * 0.6);
      core.current.rotation.x += dt * 0.05;
      core.current.scale.setScalar(1 + e * 0.07);
    }
    if (shell.current) {
      shell.current.rotation.y -= dt * (0.07 + e * 0.25);
      shell.current.rotation.z += dt * 0.03;
    }
    if (halo.current) halo.current.scale.setScalar(1 + e * 0.12);
    if (field.current) field.current.rotation.y += dt * 0.02;
    materials.halo.opacity = 0.12 + e * 0.12;
    materials.shell.opacity = 0.3 + e * 0.25;

    // Scroll-based camera: dolly out as the hero scrolls away.
    const z = cameraZForScroll(input.scrollY, window.innerHeight);
    state.camera.position.z = damp(state.camera.position.z, z, 4, dt);

    if (!firstFrame.current) {
      firstFrame.current = true;
      onReady?.();
    }
  });

  return (
    <>
      <ambientLight color={CORE_COLORS.frost} intensity={0.35} />
      <directionalLight color={CORE_COLORS.frost} position={[4, 5, 6]} intensity={1.6} />
      <directionalLight color={CORE_COLORS.cyan} position={[-5, -2, -4]} intensity={0.45} />
      <group ref={rig} rotation={[0.18, -0.3, 0]}>
        <mesh ref={halo} geometry={geometries.halo} material={materials.halo} />
        <mesh ref={core} geometry={geometries.core} material={materials.core} />
        <mesh ref={shell} geometry={geometries.shell} material={materials.shell} />
        {ORBITS.map((spec, i) => (
          <Orbit
            key={`${spec.shape}-${spec.radius}`}
            spec={spec}
            ring={geometries.rings[i]}
            ringMaterial={materials.ring}
            geometry={geometries.shapes[spec.shape]}
            material={materials.tones[spec.tone]}
            energy={energy}
          />
        ))}
        <points ref={field} geometry={geometries.particles} material={materials.particles} />
      </group>
    </>
  );
}

/**
 * The live WebGL intelligence core (lazy chunk: the only module that imports three and R3F).
 * Decorative: aria-hidden, pointer-events none. Renders continuously only while on screen.
 */
export default function CoreScene({ onFail, onReady }: CoreSceneProps) {
  const container = useRef<HTMLDivElement>(null);
  const inView = useInView(container);
  const inputs = useInputs();
  const dark = useIsDark();
  const assets = useMemo(createAssets, []);
  const invalidateRef = useRef<(() => void) | null>(null);
  const detachRef = useRef<(() => void) | null>(null);
  const onFailRef = useRef(onFail);

  useEffect(() => {
    onFailRef.current = onFail;
  }, [onFail]);

  useEffect(() => () => disposeAssets(assets), [assets]);

  useEffect(() => {
    applyTheme(assets, dark);
    invalidateRef.current?.();
  }, [assets, dark]);

  // Detach the context-loss listener before R3F tears the renderer down: its unmount calls
  // forceContextLoss(), which must not be reported as a failure.
  useEffect(
    () => () => {
      detachRef.current?.();
      detachRef.current = null;
    },
    [],
  );

  const handleCreated = (state: RootState) => {
    invalidateRef.current = state.invalidate;
    const canvas = state.gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      detachRef.current?.();
      detachRef.current = null;
      onFailRef.current();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    detachRef.current = () => canvas.removeEventListener("webglcontextlost", onLost);
  };

  return (
    <div
      ref={container}
      aria-hidden="true"
      data-core-scene
      className="pointer-events-none absolute inset-0"
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? "always" : "demand"}
        flat
        camera={{ fov: CAMERA.fov, position: [0, 0, CAMERA.z], near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={handleCreated}
        style={{ pointerEvents: "none" }}
      >
        <StudioEnvironment />
        <CoreRig assets={assets} inputs={inputs} container={container} onReady={onReady} />
      </Canvas>
    </div>
  );
}
