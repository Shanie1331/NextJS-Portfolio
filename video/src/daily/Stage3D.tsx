import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The 3D layer of a beat. One canvas per beat that needs it, the camera never moves. */
const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 35, position: [0, 0, 9] }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      <pointLight position={[-4, -2, 4]} intensity={30} color="#60a5fa" />
      {children}
    </ThreeCanvas>
  );
};

const Server: React.FC<{ x: number; delay: number; accent: string; dim?: boolean }> = ({ x, delay, accent, dim }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = interpolate(frame, [delay, delay + 0.6 * fps], [0, 1], clamp);
  return (
    <group position={[x, 0.35 - (1 - rise) * 0.6, 0]} rotation={[0.18, Math.sin(frame / 50) * 0.25 + x * 0.2, 0]} scale={rise * 0.85}>
      <mesh>
        <boxGeometry args={[0.95, 1.05, 0.7]} />
        <meshStandardMaterial color="#2b3554" metalness={0.35} roughness={0.45} />
      </mesh>
      {[0.3, 0, -0.3].map((y, i) => (
        <mesh key={y} position={[0, y, 0.36]}>
          <boxGeometry args={[0.7, 0.06, 0.02]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={dim ? 0.1 : 0.45 + Math.sin(frame / 6 + i * 2) * 0.25}
          />
        </mesh>
      ))}
    </group>
  );
};

const Handset: React.FC<{ y: number; scale?: number; spin?: number; accent: string }> = ({ y, scale = 1, spin = 0, accent }) => (
  <group position={[0, y, 0]} rotation={[0.1, spin, 0]} scale={scale}>
    <mesh>
      <boxGeometry args={[0.52, 0.98, 0.07]} />
      <meshStandardMaterial color="#232b42" metalness={0.6} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0.037]}>
      <boxGeometry args={[0.45, 0.9, 0.005]} />
      <meshStandardMaterial color="#0c1322" emissive={accent} emissiveIntensity={0.08} />
    </mesh>
    {/* A few rows so the screen reads as an app, not a slab. */}
    {[0.3, 0.14, -0.02, -0.18].map((rowY, i) => (
      <mesh key={rowY} position={[i === 0 ? 0 : -0.04, rowY, 0.042]}>
        <boxGeometry args={[i === 0 ? 0.37 : 0.29, i === 0 ? 0.13 : 0.07, 0.004]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={i === 0 ? 0.5 : 0.18} />
      </mesh>
    ))}
  </group>
);

const PACKETS = 14;

/** Requests fly from the phone to the servers. In "shared" mode the later ones are refused and fall back. */
export const ServersScene: React.FC<{ mode: "split" | "shared"; accent: string; seconds: number }> = ({
  mode,
  accent,
  seconds,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = seconds * fps;
  const refusedFrom = 0.42 * total;

  return (
    <Canvas>
      <Server x={-0.85} delay={0} accent={accent} />
      <Server x={0.85} delay={0.15 * fps} accent={accent} />
      <Handset y={-1.3} scale={0.8} accent={accent} />
      {Array.from({ length: PACKETS }, (_, i) => {
        const start = 0.9 * fps + (i * (total - 1.6 * fps)) / PACKETS;
        const t = interpolate(frame, [start, start + 0.7 * fps], [0, 1], clamp);
        if (t <= 0 || t >= 1) return null;
        const refused = mode === "shared" && start > refusedFrom;
        // A refused request turns back two thirds of the way up.
        const reach = refused ? (t < 0.66 ? t : 0.66 - (t - 0.66) * 1.2) : t;
        const side = i % 2 === 0 ? -0.85 : 0.85;
        return (
          <mesh key={i} position={[side * reach, -0.85 + reach * 0.75, 0.3]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial
              color={refused ? "#fb7185" : accent}
              emissive={refused ? "#fb7185" : accent}
              emissiveIntensity={1.6}
            />
          </mesh>
        );
      })}
    </Canvas>
  );
};

/** A phone turning slowly, for product and SDK beats. */
export const PhoneScene: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = interpolate(frame, [0, 0.8 * fps], [0, 1], clamp);
  return (
    <Canvas>
      <Handset y={0.5} scale={1.5 * enter} spin={-0.9 + enter * 0.9 + Math.sin(frame / 38) * 0.5} accent={accent} />
      <mesh position={[0, 0.5, -0.6]} rotation={[Math.PI / 2.3, 0, frame / 90]}>
        <torusGeometry args={[1.15, 0.012, 12, 96]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.9} />
      </mesh>
    </Canvas>
  );
};

/** Slow wireframe shape behind text-only beats, so no screen is flat. */
export const AmbientScene: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  return (
    <Canvas>
      <mesh position={[0, 0.2, -3]} rotation={[frame / 140, frame / 100, 0]}>
        <icosahedronGeometry args={[2.6, 1]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.16} />
      </mesh>
    </Canvas>
  );
};
