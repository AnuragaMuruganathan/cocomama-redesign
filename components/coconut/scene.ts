/**
 * Procedural 3D coconut for the home page story. Nothing is downloaded: the shape is
 * built from noise in JavaScript and the husk fibres are drawn per pixel in GLSL.
 *
 * The coconut is cut into two halves along a jagged crack line that both halves share,
 * so it looks whole when closed. The bottom half holds a pool of coconut oil that
 * ripples when the pointer moves or taps over it.
 *
 * setProgress(p) drives the scroll choreography (0 = hero, 1 = end of the story);
 * the scene eases toward it every frame, so scroll scrubbing never looks steppy.
 */
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  Euler,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  type Material,
} from "three";

/* ───────────── noise and shape ───────────── */

function hash3(x: number, y: number, z: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}
const fade = (t: number) => t * t * (3 - 2 * t);
function vnoise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), xf), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), xf), yf),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), xf), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), xf), yf),
    zf,
  );
}

const TAU = Math.PI * 2;
const TEETH = 9;
const tri = (x: number) => 2 * Math.abs(2 * (x - Math.floor(x + 0.5))) - 1;
/** Height of the crack line (on the unit sphere) at longitude phi. */
const crackY = (phi: number) =>
  0.07 * tri((phi * TEETH) / TAU + 0.12 * vnoise(Math.cos(phi) * 2, Math.sin(phi) * 2, 0.5)) + 0.03 * Math.sin(phi * 2 + 0.7);

const SX = 1, SY = 1.1, SZ = 0.97;
type V3 = [number, number, number];
/** Shape of the shell. The fibres are drawn by the shader, so the geometry only needs the broad form. */
function radius(x: number, y: number, z: number, lumpy: boolean) {
  let r = 1 + 0.07 * Math.max(0, y) ** 3; // a slightly pointed top, where the eyes are
  r *= 1 + 0.018 * Math.cos(3 * Math.atan2(z, x)) * (1 - y * y); // three faint ridges
  if (lumpy) r *= 1 + 0.045 * vnoise(x * 1.6 + 3, y * 1.6, z * 1.6) + 0.02 * vnoise(x * 4, y * 4 + 7, z * 4);
  return r;
}
function surface(d: V3, scale: number, lumpy: boolean): V3 {
  const r = radius(d[0], d[1], d[2], lumpy) * scale;
  return [d[0] * r * SX, d[1] * r * SY, d[2] * r * SZ];
}
const dirAt = (theta: number, phi: number): V3 => [Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)];

/** Polar angle of the crack line for each column, shared by both halves and both rims. */
function crackTable(nu: number) {
  const t = new Float32Array(nu + 1);
  for (let u = 0; u <= nu; u++) t[u] = Math.acos(Math.max(-1, Math.min(1, crackY((u / nu) * TAU))));
  return t;
}

/** One half of a shell surface, from its pole to the shared crack line. */
function halfShell(top: boolean, scale: number, lumpy: boolean, nu: number, nv: number, crack: Float32Array) {
  const row = nu + 1;
  const pos = new Float32Array(row * (nv + 1) * 3);
  let k = 0;
  for (let v = 0; v <= nv; v++) {
    // pack rows toward the crack, where the edge needs the detail
    const t = v / nv;
    const tt = top ? 1 - (1 - t) ** 1.25 : t ** 1.25;
    for (let u = 0; u <= nu; u++) {
      const thc = crack[u];
      const theta = top ? tt * thc : thc + tt * (Math.PI - thc);
      const p = surface(dirAt(Math.max(1e-4, Math.min(Math.PI - 1e-4, theta)), (u / nu) * TAU), scale, lumpy);
      pos[k++] = p[0];
      pos[k++] = p[1];
      pos[k++] = p[2];
    }
  }
  const idx = new Uint32Array(nu * nv * 6);
  k = 0;
  for (let v = 0; v < nv; v++) {
    for (let u = 0; u < nu; u++) {
      const a = v * row + u, b = a + 1, d = a + row, c = d + 1;
      idx[k++] = a; idx[k++] = b; idx[k++] = d;
      idx[k++] = b; idx[k++] = c; idx[k++] = d;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setIndex(new BufferAttribute(idx, 1));
  g.computeVertexNormals();
  // weld the normals along the wrap-around seam, and point the pole straight out
  const n = g.getAttribute("normal").array as Float32Array;
  for (let v = 0; v <= nv; v++) {
    const i = v * row * 3, j = (v * row + nu) * 3;
    const x = n[i] + n[j], y = n[i + 1] + n[j + 1], z = n[i + 2] + n[j + 2];
    const l = Math.hypot(x, y, z) || 1;
    n[i] = n[j] = x / l;
    n[i + 1] = n[j + 1] = y / l;
    n[i + 2] = n[j + 2] = z / l;
  }
  const pole = top ? 0 : nv;
  for (let u = 0; u <= nu; u++) {
    const i = (pole * row + u) * 3;
    n[i] = 0;
    n[i + 1] = top ? 1 : -1;
    n[i + 2] = 0;
  }
  return g;
}

/** The broken edge: dark shell on the outside, white coconut meat on the inside. */
function rim(top: boolean, nu: number, inner: number, crack: Float32Array) {
  const stops = [0, 0.16, 0.22, 1];
  const shell = [0.035, 0.012, 0.004];
  const meat = [0.95, 0.9, 0.8];
  const pos: number[] = [], col: number[] = [];
  for (let s = 0; s < stops.length; s++) {
    for (let u = 0; u <= nu; u++) {
      const d = dirAt(crack[u], (u / nu) * TAU);
      const o = surface(d, 1, true), i = surface(d, inner, false);
      const f = stops[s];
      pos.push(o[0] + (i[0] - o[0]) * f, o[1] + (i[1] - o[1]) * f, o[2] + (i[2] - o[2]) * f);
      col.push(...(s < 2 ? shell : meat));
    }
  }
  const idx: number[] = [];
  const row = nu + 1;
  for (let s = 0; s < stops.length - 1; s++) {
    for (let u = 0; u < nu; u++) {
      const a = s * row + u, b = a + 1, d = a + row, c = d + 1;
      if (top) idx.push(a, d, b, b, d, c);
      else idx.push(a, b, d, b, c, d);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A round pool of oil made of rings, so ripples can bend it smoothly. */
function pool(r: number, rings: number, segs: number) {
  const pos: number[] = [0, 0, 0];
  for (let i = 1; i <= rings; i++) {
    const rr = (i / rings) * r;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * TAU;
      pos.push(Math.cos(a) * rr, 0, Math.sin(a) * rr);
    }
  }
  const idx: number[] = [];
  for (let s = 0; s < segs; s++) idx.push(0, 1 + ((s + 1) % segs), 1 + s);
  for (let i = 1; i < rings; i++) {
    const a0 = 1 + (i - 1) * segs, b0 = 1 + i * segs;
    for (let s = 0; s < segs; s++) {
      const s1 = (s + 1) % segs;
      idx.push(a0 + s, a0 + s1, b0 + s, a0 + s1, b0 + s1, b0 + s);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ───────────── husk shader ───────────── */

const NOISE_GLSL = /* glsl */ `
vec3 cm_mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 cm_mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 cm_perm(vec4 x){return cm_mod289(((x*34.0)+10.0)*x);}
vec4 cm_tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float cm_snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=cm_mod289(i);
  vec4 p=cm_perm(cm_perm(cm_perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=cm_tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
vec3 cm_bump(vec3 sp, vec3 sn, float h){
  vec3 sx=dFdx(sp); vec3 sy=dFdy(sp);
  vec3 r1=cross(sy,sn); vec3 r2=cross(sn,sx);
  float det=dot(sx,r1);
  vec2 dh=vec2(dFdx(h),dFdy(h));
  vec3 grad=sign(det)*(dh.x*r1+dh.y*r2);
  return normalize(abs(det)*sn-grad);
}`;

function huskMaterial() {
  const m = new MeshStandardMaterial({ roughness: 0.86, metalness: 0, color: 0xffffff });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCm = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vCm;\n${NOISE_GLSL}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 dp = normalize(vCm / vec3(${SX.toFixed(2)}, ${SY.toFixed(2)}, ${SZ.toFixed(2)}));
        float fib = cm_snoise(vec3(dp.x * 40.0, dp.y * 2.4, dp.z * 40.0));
        float fib2 = cm_snoise(vec3(dp.x * 90.0 + 3.1, dp.y * 8.0, dp.z * 90.0));
        float blot = cm_snoise(dp * 2.3) * 0.5 + 0.5;
        float hair = smoothstep(0.25, 0.95, fib2);
        float cmPatch = smoothstep(0.1, 0.8, cm_snoise(dp * 3.6 + 11.0));
        vec3 cDark = vec3(0.028, 0.009, 0.003);
        vec3 cMid = vec3(0.190, 0.058, 0.016);
        vec3 cTan = vec3(0.420, 0.190, 0.070);
        vec3 col = mix(cDark, cMid, smoothstep(-0.7, 0.6, fib));
        col = mix(col, cTan, hair * 0.55);
        col = mix(col, col * vec3(1.35, 1.2, 1.05) + vec3(0.03, 0.012, 0.004), cmPatch * 0.6);
        col *= mix(0.68, 1.12, blot);
        float eyes = 0.0;
        for (int i = 0; i < 3; i++) {
          float a = float(i) * 2.0944 + 0.4;
          vec3 e = normalize(vec3(cos(a) * 0.32, 0.95, sin(a) * 0.32));
          eyes = max(eyes, 1.0 - smoothstep(0.045, 0.075, distance(dp, e)));
        }
        col = mix(col, vec3(0.012, 0.004, 0.002), eyes);
        diffuseColor.rgb = col;
        float cmH = fib * 0.55 + fib2 * 0.45 - eyes * 1.4;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        "#include <normal_fragment_maps>\nnormal = cm_bump(-vViewPosition, normal, cmH * 0.018);",
      );
  };
  return m;
}

/* ───────────── choreography ───────────── */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Positions are fractions of the stage (x: -0.5…0.5 from the centre, y: up), size is a fraction of the stage height. */
type Layout = {
  hero: { x: number; y: number; size: number };
  mid: { x: number; y: number; size: number };
  end: { x: number; y: number; size: number };
  /** How far the halves part in the last scene (narrow screens part them less). */
  spread: number;
};
const WIDE: Layout = {
  hero: { x: 0.21, y: 0, size: 0.56 },
  mid: { x: 0.02, y: -0.04, size: 0.5 },
  end: { x: 0.2, y: -0.02, size: 0.44 },
  spread: 1,
};
const TALL: Layout = {
  hero: { x: 0, y: -0.24, size: 0.3 },
  mid: { x: 0, y: -0.14, size: 0.34 },
  end: { x: 0.02, y: -0.2, size: 0.27 },
  spread: 0.72,
};

export type CoconutScene = {
  setProgress: (p: number) => void;
  dispose: () => void;
};

/** Coconut height in model units, used to turn a size fraction into a scale. */
const MODEL_H = 2.28;

/** Hand the main thread back between build steps, so no single task blocks input for long. */
const pause = () => new Promise<void>((r) => setTimeout(r, 0));

export async function createCoconutScene(
  host: HTMLElement,
  opts: { headerPx: () => number; onReady?: () => void; still?: boolean; cancelled?: () => boolean },
): Promise<CoconutScene | null> {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  // No environment map: it costs about a second of main-thread work on a phone,
  // and the husk is rough enough that the direct lights below carry the look.
  

  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 1.25, 9);
  camera.lookAt(0, 0, 0);

  const key = new DirectionalLight(0xffe6c4, 2.6);
  key.position.set(-4, 6, 5);
  scene.add(key);
  const rimLight = new DirectionalLight(0xffd29a, 1.4);
  rimLight.position.set(5, 2, -4);
  scene.add(rimLight);
  scene.add(new HemisphereLight(0xfff3e0, 0x6b3a1a, 1.25));
  // Low back light: a warm glint on the oil and a rim along the husk.
  const glint = new DirectionalLight(0xfff0d0, 2.2);
  glint.position.set(-0.8, 1.6, -7);
  scene.add(glint);

  // Geometry detail: the fibres live in the shader, so the mesh can stay light.
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const NU = small ? 126 : 180, NV = small ? 40 : 56;
  const INNER = 0.86;
  const crack = crackTable(NU);

  const husk = huskMaterial();
  const meat = new MeshStandardMaterial({ color: 0xfff7ea, emissive: 0x4a3a28, emissiveIntensity: 0.55, roughness: 0.55, side: DoubleSide });
  const edge = new MeshStandardMaterial({ vertexColors: true, emissive: 0x2e2418, emissiveIntensity: 0.6, roughness: 0.7, side: DoubleSide });
  const oil = new MeshStandardMaterial({ color: 0xf0cd86, emissive: 0x5a3c12, emissiveIntensity: 0.45, roughness: 0.1, metalness: 0, side: DoubleSide });

  const coco = new Group();
  const topHalf = new Group();
  const botHalf = new Group();
  const innerRows = Math.round(NV * 0.6);
  await pause();
  topHalf.add(new Mesh(halfShell(true, 1, true, NU, NV, crack), husk));
  await pause();
  botHalf.add(new Mesh(halfShell(false, 1, true, NU, NV, crack), husk));
  await pause();
  topHalf.add(new Mesh(halfShell(true, INNER, false, NU, innerRows, crack), meat));
  botHalf.add(new Mesh(halfShell(false, INNER, false, NU, innerRows, crack), meat));
  topHalf.add(new Mesh(rim(true, NU, INNER, crack), edge));
  botHalf.add(new Mesh(rim(false, NU, INNER, crack), edge));
  await pause();

  // Oil sits a little below the crack; its edge tucks under the white wall.
  const LEVEL = -0.2;
  const poolR = INNER * Math.sqrt(1 - (LEVEL / (INNER * SY)) ** 2) * 1.02;
  const poolGeo = pool(poolR, small ? 26 : 40, small ? 72 : 112);
  const poolBase = (poolGeo.getAttribute("position").array as Float32Array).slice();
  const oilMesh = new Mesh(poolGeo, oil);
  oilMesh.position.y = LEVEL;
  botHalf.add(oilMesh);
  coco.add(topHalf, botHalf);
  scene.add(coco);

  // Soft contact shadow (a radial gradient), so the coconut sits on the paper.
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const sctx = sc.getContext("2d")!;
  const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(47,21,5,0.55)");
  grad.addColorStop(0.55, "rgba(47,21,5,0.18)");
  grad.addColorStop(1, "rgba(47,21,5,0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new CanvasTexture(sc);
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = new Mesh(new PlaneGeometry(1, 1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const freeGpu = () => {
    scene.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt: Material) => mt.dispose());
      }
    });
    shadowTex.dispose();
    renderer.dispose();
  };

  // Compile the shaders without blocking the page (parallel compile where supported).
  await renderer.compileAsync(scene, camera);
  if (opts.cancelled?.()) {
    freeGpu();
    return null;
  }
  host.appendChild(canvas);

  /* ── sizing ── */
  let W = 1, H = 1, viewH = 1, viewW = 1;
  const dist = camera.position.length();
  const resize = () => {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    viewH = 2 * dist * Math.tan((camera.fov * Math.PI) / 360);
    viewW = viewH * camera.aspect;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  /* ── interaction ── */
  let target = 0, prog = 0;
  let spin = 0;
  let dragYaw = 0, dragPitch = 0, velYaw = 0, velPitch = 0, dragging = false;
  let lastX = 0, lastY = 0;
  const hover = new Vector2(0, 0), hoverS = new Vector2(0, 0);
  const ray = new Raycaster();
  const ndc = new Vector2();
  type Ripple = { x: number; z: number; t0: number; a: number };
  const ripples: Ripple[] = [];
  let lastRippleAt = 0;

  const toNdc = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    hover.set(ndc.x, ndc.y);
  };
  const hitOil = (strength: number, now: number) => {
    if (prog < 0.3) return false;
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(oilMesh, false)[0];
    if (!hit) return false;
    const local = oilMesh.worldToLocal(hit.point.clone());
    ripples.push({ x: local.x, z: local.z, t0: now, a: strength });
    if (ripples.length > 7) ripples.shift();
    return true;
  };
  const onDown = (e: PointerEvent) => {
    toNdc(e);
    if (hitOil(0.05, performance.now() / 1000)) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("is-grabbing");
  };
  const onMove = (e: PointerEvent) => {
    toNdc(e);
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velYaw = dx * 0.012;
      velPitch = dy * 0.006;
      dragYaw += velYaw;
      dragPitch = Math.max(-0.7, Math.min(0.7, dragPitch + velPitch));
    } else if (e.pointerType === "mouse") {
      const now = performance.now() / 1000;
      if (now - lastRippleAt > 0.12 && hitOil(0.018, now)) lastRippleAt = now;
    }
  };
  const onUp = (e: PointerEvent) => {
    dragging = false;
    canvas.classList.remove("is-grabbing");
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  };
  const onLeave = () => hover.set(0, 0);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  /* ── frame ── */
  const q = new Quaternion(), e3 = new Euler();
  const place = (g: Group, x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
    g.position.set(x, y, z);
    g.quaternion.copy(q.setFromEuler(e3.set(rx, ry, rz)));
  };

  let raf = 0, visible = true, last = performance.now() / 1000, readySent = false;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last);
    last = now;

    prog += (target - prog) * Math.min(1, dt * 7);
    const p = prog;
    const L = W / H > 1.05 ? WIDE : TALL;
    const a = smooth(0.06, 0.26, p); // hero → centre
    const o = smooth(0.26, 0.42, p); // crack open
    const s = smooth(0.68, 0.88, p); // halves part for the last scene

    // idle turn only before the visitor starts scrolling
    if (!opts.still) spin += dt * 0.32 * (1 - smooth(0, 0.03, p));
    spin = Math.atan2(Math.sin(spin), Math.cos(spin));

    // drag inertia, then drift back to the choreography
    if (!dragging) {
      dragYaw += velYaw;
      velYaw *= 0.92;
      velPitch *= 0.9;
      const home = Math.round(dragYaw / TAU) * TAU;
      dragYaw += (home - dragYaw) * Math.min(1, dt * 1.2);
      dragPitch += (0 - dragPitch) * Math.min(1, dt * 2);
    }
    hoverS.lerp(hover, Math.min(1, dt * 4));

    // the stage's visible height at the top of the page excludes the header
    const hdr = opts.headerPx() / H;
    const heroY = L.hero.y + hdr / 2;
    const cx = mix(mix(L.hero.x, L.mid.x, a), L.end.x, s);
    const cy = mix(mix(heroY, L.mid.y, a), L.end.y, s);
    const size = mix(mix(L.hero.size, L.mid.size, a), L.end.size, s);
    const scale = (size * viewH) / MODEL_H;

    coco.position.set(cx * viewW, cy * viewH, 0);
    coco.scale.setScalar(scale);
    const yaw = spin * (1 - a) + dragYaw + hoverS.x * 0.22;
    const pitch = mix(0.12, 0.42, a) - s * 0.12 + dragPitch - hoverS.y * 0.12;
    const roll = mix(-0.42, 0, a);
    coco.quaternion.copy(q.setFromEuler(e3.set(pitch, yaw, roll, "YXZ")));

    // halves: lift the top, then part them so both insides show
    place(
      topHalf,
      mix(0.18 * o, 1.05 * L.spread, s), mix(1.0 * o, 0.62, s), mix(-0.12 * o, 0.1, s),
      mix(-0.62 * o, -2.25, s), mix(0, 0.35, s), mix(0.22 * o, 0.42, s),
    );
    place(botHalf, mix(0, -0.62 * L.spread, s), mix(0, -0.12, s), 0, mix(0.12 * o, 0.38, s), mix(0, -0.25, s), 0);

    // contact shadow under the coconut; it softens as the halves rise
    shadow.position.set(coco.position.x, coco.position.y - scale * 1.18 * SY, 0);
    const sw = scale * (2.4 + s * 1.2);
    shadow.scale.set(sw, sw * 0.55, 1);
    shadowMat.opacity = 0.9 - o * 0.25;

    // oil: gentle slosh plus any ripples from the pointer
    if (o > 0.02) {
      const attr = poolGeo.getAttribute("position") as BufferAttribute;
      const arr = attr.array as Float32Array;
      while (ripples.length && now - ripples[0].t0 > 4) ripples.shift();
      for (let i = 0; i < arr.length; i += 3) {
        const x = poolBase[i], z = poolBase[i + 2];
        const rr = Math.hypot(x, z) / poolR;
        let h = 0.004 * Math.sin(x * 3.1 + now * 1.3) * Math.cos(z * 2.7 + now * 1.1);
        for (const r of ripples) {
          const t = now - r.t0;
          const dd = Math.hypot(x - r.x, z - r.z);
          const front = t * 0.55 + 0.04;
          if (dd < front) h += r.a * Math.exp(-1.7 * t) * Math.sin(dd * 26 - t * 9) * (1 - dd / (front + 0.3));
        }
        arr[i + 1] = h * (1 - rr ** 8);
      }
      attr.needsUpdate = true;
      poolGeo.computeVertexNormals();
    }
    oilMesh.visible = o > 0.01;

    renderer.render(scene, camera);
    if (!readySent) {
      readySent = true;
      opts.onReady?.();
    }
  };
  raf = requestAnimationFrame(tick);

  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    last = performance.now() / 1000;
  });
  io.observe(host);

  return {
    setProgress(p: number) {
      target = clamp01(p);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      freeGpu();
      canvas.remove();
    },
  };
}

