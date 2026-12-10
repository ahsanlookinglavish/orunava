import { useEffect, useRef, type RefObject } from "react";

import type { PointerField } from "@/hooks/use-pointer-parallax";

const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

// A slowly folding sheet of light: domain-warped noise used as a height field,
// lit like glass. Palette mirrors --pearl / --ice / --lavender in styles.css.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) { s += a * noise(p); p = m * p * 2.03 + 17.0; a *= 0.5; }
  return s / 0.875;
}

float height(vec2 p, float t, out vec2 q, out vec2 r) {
  q = vec2(fbm(p * 1.05 + vec2(0.0, t)), fbm(p * 1.05 + vec2(5.2, -t)));
  r = vec2(fbm(p * 0.95 + 2.3 * q + vec2(1.7, 9.2) + t * 0.6),
           fbm(p * 0.95 + 2.3 * q + vec2(8.3, 2.8) - t * 0.45));
  return fbm(p * 0.8 + 2.7 * r);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  p += uPointer * vec2(0.05, -0.05);
  float t = uTime * 0.035;

  vec2 q, r, q2, r2;
  float h = height(p, t, q, r);
  // Finite differences rather than dFdx: smooth at low render resolution.
  float e = 0.012;
  vec2 g = vec2(height(p + vec2(e, 0.0), t, q2, r2) - h,
                height(p + vec2(0.0, e), t, q2, r2) - h) / e;

  vec3 pearl = vec3(0.972, 0.975, 0.998);
  vec3 ice = vec3(0.655, 0.770, 0.992);
  vec3 lavender = vec3(0.800, 0.750, 0.990);
  vec3 deep = vec3(0.455, 0.560, 0.975);

  vec3 col = mix(pearl, ice, smoothstep(0.25, 0.8, h));
  col = mix(col, lavender, smoothstep(0.32, 0.85, r.x) * 0.6);
  col = mix(col, deep, smoothstep(0.5, 0.95, h * (0.6 + q.y)) * 0.5);

  // Light the folds as glass: cool shadows, soft speculars, bright rims.
  vec3 n = normalize(vec3(-g * 0.5, 1.0));
  vec3 l = normalize(vec3(-0.45, 0.6, 0.66));
  float shade = 1.0 - smoothstep(0.25, 1.0, dot(n, l));
  float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 70.0);
  float rim = smoothstep(0.25, 0.9, 1.0 - n.z);
  col = mix(col, col * vec3(0.80, 0.86, 1.0), shade * 0.55);
  col += spec * 0.35 + rim * 0.28;

  // Keep the centre calm and luminous for the logo.
  float d = length(p * vec2(0.72, 1.25));
  col = mix(col, pearl, smoothstep(0.8, 0.1, d) * 0.72);

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 180.0;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(shader));
    return null;
  }
  return shader;
}

/** Full-bleed evolving background. Falls back to the CSS gradient beneath it. */
export function AmbientCanvas({ pointer }: { pointer: RefObject<PointerField> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uPointer = gl.getUniformLocation(program, "uPointer");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;

    const draw = () => {
      const seconds = still ? 0 : (performance.now() - start) / 1000;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, 60 + seconds);
      gl.uniform2f(uPointer, pointer.current.x, pointer.current.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };

    // The image is soft by nature, so render well below screen resolution.
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (still) draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    canvas.dataset["ready"] = "true";
    if (!still) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pointer]);

  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 bg-linear-to-br from-pearl via-ice/60 to-lavender/70"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-0 transition-opacity duration-[1800ms] data-[ready=true]:opacity-100"
      />
    </div>
  );
}
