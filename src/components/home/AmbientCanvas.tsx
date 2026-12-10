import { useEffect, useRef, type RefObject } from "react";

import tall from "@/assets/glass-field-tall.jpg.asset.json";
import wide from "@/assets/glass-field-wide.jpg.asset.json";
import type { PointerField } from "@/hooks/use-pointer-parallax";

/** Below this viewport shape the tall artwork is used. */
const PORTRAIT_QUERY = "(max-aspect-ratio: 4/5)";

const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

// The glass artwork is treated as a living surface: it flows slowly, bends
// around the cursor like a lens, and is seen again through refracting beads.
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform float uImgAspect;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uBeadScale;
out vec4 outColor;

// xy: position (0..1, y up), z: radius as a fraction of the short side, w: phase.
const vec4 BEADS[7] = vec4[7](
  vec4(0.170, 0.780, 0.036, 0.10),
  vec4(0.115, 0.360, 0.014, 0.40),
  vec4(0.750, 0.740, 0.017, 0.70),
  vec4(0.850, 0.330, 0.013, 0.20),
  vec4(0.865, 0.230, 0.052, 0.90),
  vec4(0.310, 0.150, 0.022, 0.55),
  vec4(0.585, 0.830, 0.011, 0.33)
);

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

// object-fit: cover, with a little bleed so the flow never shows an edge.
vec2 cover(vec2 uv) {
  float ca = uRes.x / uRes.y;
  vec2 s = ca > uImgAspect ? vec2(1.0, uImgAspect / ca) : vec2(ca / uImgAspect, 1.0);
  return (uv - 0.5) * s * 0.92 + 0.5;
}

vec3 scene(vec2 uv) {
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uTime * 0.05;

  vec2 flow = vec2(fbm(p * 1.3 + vec2(0.0, t)), fbm(p * 1.3 + vec2(4.7, -t))) - 0.47;
  float edge = smoothstep(0.12, 0.75, length(p * vec2(0.7, 1.1)));
  vec2 w = uv + flow * 0.04 * (0.3 + edge) + uPointer * vec2(-0.006, 0.006);

  // The cursor carries a soft lens through the glass.
  vec2 pc = uPointer * vec2(0.5 * aspect, -0.5);
  vec2 dpc = p - pc;
  float lens = exp(-dot(dpc, dpc) / 0.03);
  w -= dpc * lens * 0.07 / vec2(aspect, 1.0);

  vec3 col = texture(uTex, cover(w)).rgb;

  // Light drifting across the surface.
  float sheen = fbm(p * 0.9 + flow * 2.0 + vec2(t * 1.6, 0.0));
  col += smoothstep(0.55, 0.92, sheen) * 0.07 + lens * 0.03;

  float luma = dot(col, vec3(0.3, 0.59, 0.11));
  // Deepen the colour and lean the whites toward cool pearl.
  return mix(vec3(luma), col, 1.3) * vec3(0.972, 0.985, 1.03);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float m = min(uRes.x, uRes.y);
  vec3 col = scene(uv);

  for (int i = 0; i < 7; i++) {
    vec4 b = BEADS[i];
    float rad = b.z * uBeadScale;
    vec2 c = b.xy
      + vec2(sin(uTime * 0.21 + b.w * 6.3) * 0.006, cos(uTime * 0.17 + b.w * 9.1) * 0.014)
      + uPointer * vec2(-1.0, 1.0) * b.z * 0.4;
    vec2 d = (uv - c) * uRes / m / rad;
    float len = length(d);
    if (len > 1.8) continue;

    // Soft shadow the bead casts on the glass beneath it.
    float shadow = smoothstep(1.55, 0.45, length(d - vec2(0.14, -0.42)));
    col = mix(col, col * vec3(0.76, 0.82, 0.97), shadow * 0.38);

    if (len < 1.0) {
      float z = sqrt(1.0 - len * len);
      vec3 n = vec3(d, z);
      vec3 bent = refract(vec3(0.0, 0.0, -1.0), n, 0.72);
      vec3 glass = scene(uv + bent.xy * rad * 2.1 * m / uRes);
      glass = mix(glass, vec3(0.80, 0.87, 1.0), 0.08);
      glass = mix(glass, vec3(0.58, 0.67, 0.98), smoothstep(0.55, 1.0, len) * 0.38);
      glass += pow(1.0 - z, 2.6) * 0.6;
      glass += pow(max(dot(n, normalize(vec3(-0.5, 0.62, 0.6))), 0.0), 46.0) * 0.95;
      glass += pow(max(dot(n, normalize(vec3(0.55, -0.6, 0.45))), 0.0), 9.0) * 0.2;
      col = mix(col, glass, smoothstep(1.0, 1.0 - 2.0 / (rad * m), len));
    }
  }

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 200.0;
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

/**
 * Full-bleed living glass background. The still artwork beneath the canvas is
 * the fallback when WebGL is unavailable.
 */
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
    const uImgAspect = gl.getUniformLocation(program, "uImgAspect");
    const uBeadScale = gl.getUniformLocation(program, "uBeadScale");

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const portrait = window.matchMedia(PORTRAIT_QUERY);
    const start = performance.now();
    let frame = 0;
    let ready = false;
    let disposed = false;

    const draw = () => {
      if (!ready) return;
      const seconds = still ? 0 : (performance.now() - start) / 1000;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, 40 + seconds);
      gl.uniform2f(uPointer, pointer.current.x, pointer.current.y);
      gl.uniform1f(uBeadScale, Math.min(canvas.clientWidth, canvas.clientHeight) < 600 ? 1.5 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };

    const loadArtwork = () => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        if (disposed) return;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        gl.uniform1f(uImgAspect, image.naturalWidth / image.naturalHeight);
        ready = true;
        draw();
        canvas.dataset["ready"] = "true";
      };
      image.src = portrait.matches ? tall.url : wide.url;
    };

    // Detailed artwork needs near-native sharpness; cap the cost on dense screens.
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    loadArtwork();
    portrait.addEventListener("change", loadArtwork);
    if (!still) frame = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      portrait.removeEventListener("change", loadArtwork);
    };
  }, [pointer]);

  return (
    <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-pearl via-ice/60 to-lavender/70">
      <picture>
        <source media={PORTRAIT_QUERY} srcSet={tall.url} />
        <img
          src={wide.url}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-[1400ms] data-[ready=true]:opacity-100"
      />
    </div>
  );
}
