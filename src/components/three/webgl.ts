import type * as THREE from "three";

/**
 * React Three Fiber calls `renderer.forceContextLoss()` when a <Canvas> unmounts. Chrome runs that
 * synchronously and waits on the GPU process — profiling showed multi-second main-thread stalls when
 * leaving the home page. We release GPU resources ourselves and let the browser reclaim the context
 * when the detached canvas is garbage-collected (Chrome also evicts idle contexts past its limit).
 */
export function enableFastUnmount(gl: THREE.WebGLRenderer) {
  gl.forceContextLoss = () => {
    gl.renderLists.dispose();
  };
}
