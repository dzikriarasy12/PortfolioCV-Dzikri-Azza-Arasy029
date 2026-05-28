/**
 * grainient.js — Pure smooth gradient background, zero texture.
 * ogl WebGL2 via importmap CDN.
 */
import { Renderer, Program, Mesh, Triangle } from 'ogl';

/* ── Palettes ────────────────────────────────────────────────────── */
const PALETTES = {
  dark: {
    // Deep teal-black → rich teal mid → bright teal accent
    color1: '#010c0f',
    color2: '#063030',
    color3: '#00b8b8',
  },
  light: {
    // Pure icy white → soft steel blue → deep navy
    color1: '#f0f8fc',
    color2: '#8cb8d0',
    color3: '#1a4a6e',
  },
};

/* ── Vertex ──────────────────────────────────────────────────────── */
const vertex = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

/* ── Fragment — pure smooth gradient, no noise texture ───────────── */
const fragment = `#version 300 es
precision highp float;

uniform vec2  iResolution;
uniform float iTime;
uniform vec3  uColor1;
uniform vec3  uColor2;
uniform vec3  uColor3;

out vec4 fragColor;

// Smooth 2D gradient — NO hash/noise, purely analytic smooth functions
// Uses only sin/cos for large-scale organic but perfectly smooth motion

void main() {
  vec2 uv = gl_FragCoord.xy / iResolution.xy;
  float ratio = iResolution.x / iResolution.y;

  float t = iTime * 0.04; // very slow

  // ── Smooth animated UV distortion — no noise, only smooth trig ──
  // Large slow sine waves create gentle undulation without any texture
  float wx = sin(uv.y * 1.2 + t * 0.7) * 0.06
           + sin(uv.y * 0.6 + t * 0.4) * 0.04;
  float wy = cos(uv.x * 1.0 + t * 0.5) * 0.05
           + cos(uv.x * 0.5 + t * 0.3) * 0.03;

  vec2 tuv = uv + vec2(wx, wy);

  // ── Diagonal gradient axis ──
  // Blend along a gently rotating diagonal
  float angle = 0.42 + sin(t * 0.15) * 0.08; // very slow angle drift
  float gx = tuv.x * cos(angle) + tuv.y * sin(angle);
  float gy = tuv.y * cos(angle) - tuv.x * sin(angle);

  // Smooth blend 0→1 across the diagonal, wide transition zone
  float blend1 = smoothstep(-0.35, 0.85, gx);
  float blend2 = smoothstep(-0.1,  1.05, gy * 0.6 + gx * 0.4);

  // Three-color blend: color3 → color2 → color1
  vec3 col = mix(uColor3, uColor2, blend1);
  col      = mix(col,     uColor1, blend2 * 0.6);

  // ── Soft radial bloom — large, perfectly smooth ──
  vec2 bloomPos = vec2(
    0.55 + sin(t * 0.22) * 0.08,
    0.38 + cos(t * 0.18) * 0.06
  );
  float bloomR = length(uv - bloomPos);
  float bloom  = 1.0 - smoothstep(0.0, 1.1, bloomR);
  // In dark mode color1 is near-black; bloom toward mid color2 for teal glow
  col = mix(col, uColor2 * 1.35, bloom * bloom * 0.28);

  // ── Second ambient glow — bottom-left corner ──
  float b2 = 1.0 - smoothstep(0.0, 0.95, length(uv - vec2(0.15, 0.75)));
  col = mix(col, uColor3 * 1.2, b2 * b2 * 0.18);

  // ── Soft vignette — pure analytic, no noise ──
  vec2 vig = uv * 2.0 - 1.0;
  vig.x *= ratio;
  float vigF = 1.0 - dot(vig, vig) * 0.18;
  col *= vigF;

  // ── Final: soft lift (no hard contrast), gentle gamma ──
  // Lifted shadows — no crushed blacks, preserves smoothness
  col = col * 0.92 + 0.04;

  // Subtle saturation boost to keep colors rich
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, 1.05);

  // Gentle gamma
  col = pow(max(col, 0.0), vec3(1.0 / 1.1));
  col = clamp(col, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}`;

/* ── Helpers ─────────────────────────────────────────────────────── */
function hexToRgb(hex) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!r) return [1, 1, 1];
  return [parseInt(r[1],16)/255, parseInt(r[2],16)/255, parseInt(r[3],16)/255];
}
function lerpColor(a, b, t) {
  return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
}

/* ── Bootstrap ───────────────────────────────────────────────────── */
(function init() {
  const container = document.getElementById('grainient-bg');
  if (!container) return;

  const renderer = new Renderer({
    webgl: 2, alpha: false, antialias: false,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
  });
  const gl = renderer.gl;
  container.appendChild(gl.canvas);

  const geometry = new Triangle(gl);
  const program  = new Program(gl, {
    vertex, fragment,
    uniforms: {
      iTime:       { value: 0 },
      iResolution: { value: new Float32Array([1, 1]) },
      uColor1:     { value: new Float32Array(3) },
      uColor2:     { value: new Float32Array(3) },
      uColor3:     { value: new Float32Array(3) },
    },
  });
  const mesh = new Mesh(gl, { geometry, program });

  const setSize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    program.uniforms.iResolution.value[0] = gl.drawingBufferWidth;
    program.uniforms.iResolution.value[1] = gl.drawingBufferHeight;
  };
  window.addEventListener('resize', setSize, { passive: true });
  setSize();

  /* ── Color transition ── */
  let currentTheme  = document.documentElement.getAttribute('data-theme') || 'dark';
  let fromPalette   = PALETTES[currentTheme] || PALETTES.dark;
  let toPalette     = fromPalette;
  let transProgress = 1.0;
  let transStart    = 0;
  const TRANS_DUR   = 1400;

  function applyColors(t) {
    const c1 = lerpColor(hexToRgb(fromPalette.color1), hexToRgb(toPalette.color1), t);
    const c2 = lerpColor(hexToRgb(fromPalette.color2), hexToRgb(toPalette.color2), t);
    const c3 = lerpColor(hexToRgb(fromPalette.color3), hexToRgb(toPalette.color3), t);
    program.uniforms.uColor1.value.set(c1);
    program.uniforms.uColor2.value.set(c2);
    program.uniforms.uColor3.value.set(c3);
  }
  applyColors(1.0);

  new MutationObserver(() => {
    const newTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    if (newTheme === currentTheme) return;
    const snap  = u => Array.from(program.uniforms[u].value);
    const toHex = rgb => '#' + rgb.map(v => Math.round(v*255).toString(16).padStart(2,'0')).join('');
    fromPalette   = { color1: toHex(snap('uColor1')), color2: toHex(snap('uColor2')), color3: toHex(snap('uColor3')) };
    toPalette     = PALETTES[newTheme] || PALETTES.dark;
    currentTheme  = newTheme;
    transProgress = 0;
    transStart    = performance.now();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ── Render loop ── */
  const t0 = performance.now();
  let raf = 0;

  function loop(ts) {
    program.uniforms.iTime.value = (ts - t0) * 0.001;
    if (transProgress < 1.0) {
      transProgress = Math.min((ts - transStart) / TRANS_DUR, 1.0);
      const e = transProgress < 0.5
        ? 4 * transProgress ** 3
        : 1 - (-2 * transProgress + 2) ** 3 / 2;
      applyColors(e);
    }
    renderer.render({ scene: mesh });
    raf = requestAnimationFrame(loop);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (raf === 0)  { raf = requestAnimationFrame(loop); }
  });

  raf = requestAnimationFrame(loop);
})();