import { createRoot, events, extend, type ReconcilerRoot } from "@react-three/fiber";
import { Component, useEffect, useInsertionEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  SphereGeometry,
} from "three";

/* Every Three.js element the scene writes as a tag. A tag that isn't listed here won't work. */
extend({
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  SphereGeometry,
});

/** Reports an error in the scene, so the page can carry on without it. */
class ErrorReporter extends Component<{ onError: (error: unknown) => void; children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface StageProps {
  dpr: number;
  children: ReactNode;
}

/**
 * Does the job of React Three Fiber's `Canvas`, which would bring all of Three.js with it instead
 * of only the parts the scene uses.
 *
 * @param props The pixel density to draw at, and the scene.
 * @returns The canvas, filling its container.
 */
export function Stage({ dpr, children }: StageProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<ReconcilerRoot<HTMLCanvasElement> | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0, top: 0, left: 0 });
  const [error, setError] = useState<{ cause: unknown } | null>(null);
  if (error) throw error.cause;

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setSize({ width: contentRect.width, height: contentRect.height, top: 0, left: 0 }));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (size.width === 0 || size.height === 0) return;
    const fail = (cause: unknown) => setError({ cause });
    try {
      root.current ??= createRoot(canvas.current!);
      root.current
        .configure({
          events,
          dpr,
          size,
          camera: { near: 1, far: 220 },
          onCreated: (state) => state.events.connect?.(box.current),
        })
        .catch(fail);
      root.current.render(<ErrorReporter onError={fail}>{children}</ErrorReporter>);
    } catch (cause) {
      fail(cause);
    }
  });

  /* Unlike other effects, this one's cleanup doesn't run early in strict mode, which would lose the canvas. */
  useInsertionEffect(
    () => () => {
      root.current?.unmount();
      root.current = null;
    },
    [],
  );

  return (
    <div ref={box} className="world">
      <canvas ref={canvas} />
    </div>
  );
}
