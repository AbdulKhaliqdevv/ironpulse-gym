import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* Image-based lighting generated in code, so no HDR file is downloaded. */
function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = 1.25;
    return () => {
      scene.environment = null;
      tex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

const metal = { color: "#4a515f", metalness: 0.9, roughness: 0.34 };
const chrome = { color: "#d7dce4", metalness: 1, roughness: 0.14 };
const volt = { color: "#b9e51f", metalness: 0.15, roughness: 0.55, emissive: "#6f8f00", emissiveIntensity: 0.25 };

function Hex({ x, radius, length, mat }) {
  return (
    <mesh position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[radius, radius, length, 6]} />
      <meshStandardMaterial {...mat} />
    </mesh>
  );
}
function Round({ x, radius, length, mat }) {
  return (
    <mesh position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[radius, radius, length, 48]} />
      <meshStandardMaterial {...mat} />
    </mesh>
  );
}

function Dumbbell({ pointer, drag, still }) {
  const group = useRef();
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    if (!still) drag.current.spin += dt * 0.4;
    drag.current.spin += drag.current.velocity;
    drag.current.velocity *= 0.92;
    g.rotation.y = drag.current.spin;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.current.y * 0.35, 0.06);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, 0.32 + pointer.current.x * 0.12, 0.06);
    g.position.y = still ? 0 : Math.sin(t * 1.1) * 0.1;
  });
  return (
    <group ref={group} scale={0.74}>
      {/* handle with a rubber grip */}
      <Round x={0} radius={0.13} length={2.6} mat={chrome} />
      <Round x={0} radius={0.165} length={1.3} mat={{ color: "#101216", metalness: 0.2, roughness: 0.85 }} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Round x={s * 1.4} radius={0.24} length={0.16} mat={chrome} />
          <Hex x={s * 1.78} radius={0.98} length={0.56} mat={metal} />
          <Hex x={s * 2.36} radius={0.78} length={0.42} mat={volt} />
          <Round x={s * 2.7} radius={0.26} length={0.14} mat={chrome} />
        </group>
      ))}
    </group>
  );
}

/* Small floating shards for depth. */
function Shards({ count, still }) {
  const refs = useRef([]);
  const data = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        pos: [(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, -1.5 - Math.random() * 3],
        scale: 0.06 + Math.random() * 0.14,
        speed: 0.2 + Math.random() * 0.6,
        offset: i * 1.7,
      })),
    [count]
  );
  useFrame((state) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.rotation.x = t * data[i].speed + data[i].offset;
      m.rotation.y = t * data[i].speed * 0.7;
      m.position.y = data[i].pos[1] + Math.sin(t * data[i].speed + data[i].offset) * 0.25;
    });
  });
  return (
    <>
      {data.map((d, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={d.pos} scale={d.scale}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 3 === 0 ? "#ff5a1f" : "#d4ff3a"} metalness={0.4} roughness={0.35} emissive={i % 3 === 0 ? "#ff5a1f" : "#d4ff3a"} emissiveIntensity={0.35} />
        </mesh>
      ))}
    </>
  );
}

export default function HeroScene({ active, still, small, onReady }) {
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef({ spin: -0.6, velocity: 0, down: false, lastX: 0 });

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.current.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (drag.current.down) {
      drag.current.velocity = (e.clientX - drag.current.lastX) * 0.004;
      drag.current.lastX = e.clientX;
    }
  };

  return (
    <div
      className="scene3d"
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerDown={(e) => {
        drag.current.down = true;
        drag.current.lastX = e.clientX;
      }}
      onPointerUp={() => (drag.current.down = false)}
      onPointerLeave={() => {
        drag.current.down = false;
        pointer.current.x = 0;
        pointer.current.y = 0;
      }}
    >
      <Canvas
        camera={{ position: [0, 0.2, 7.6], fov: 36 }}
        dpr={[1, small ? 1.2 : 1.6]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={active ? "always" : "never"}
        onCreated={() => requestAnimationFrame(() => onReady?.())}
      >
        <Environment />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <directionalLight position={[-5, 2, -3]} intensity={3} color="#ff5a1f" />
        <directionalLight position={[4, -2, -2]} intensity={2} color="#d4ff3a" />
        <Dumbbell pointer={pointer} drag={drag} still={still} />
        <Shards count={small ? 6 : 12} still={still} />
      </Canvas>
    </div>
  );
}
