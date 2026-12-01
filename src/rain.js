import { WebGLRenderer, Scene, OrthographicCamera, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, AdditiveBlending } from 'three';

const VERT = `
attribute float speed;
attribute float size;
uniform float uTime;
uniform float uDpr;
void main() {
  float y = fract(position.y - uTime * speed);
  float x = fract(position.x + y * 0.12);
  gl_Position = vec4(x * 2.2 - 1.1, y * 2.2 - 1.1, 0.0, 1.0);
  gl_PointSize = size * uDpr;
}`;

const FRAG = `
void main() {
  vec2 c = gl_PointCoord;
  float xl = 0.5 + (0.5 - c.y) * 0.22;
  float d = abs(c.x - xl);
  float a = smoothstep(0.07, 0.0, d) * smoothstep(0.0, 0.9, c.y);
  if (a < 0.02) discard;
  gl_FragColor = vec4(0.88, 0.95, 1.0, a * 0.85);
}`;

export function createRain(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const count = window.innerWidth < 700 ? 420 : 900;
  const pos = new Float32Array(count * 3);
  const speed = new Float32Array(count);
  const size = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = Math.random();
    pos[i * 3 + 1] = Math.random();
    speed[i] = 0.45 + Math.random() * 0.5;
    size[i] = 14 + Math.random() * 22;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geometry.setAttribute('speed', new Float32BufferAttribute(speed, 1));
  geometry.setAttribute('size', new Float32BufferAttribute(size, 1));
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uTime: { value: 0 }, uDpr: { value: dpr } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const resize = () => renderer.setSize(canvas.clientWidth || 1, canvas.clientHeight || 1, false);
  new ResizeObserver(resize).observe(canvas);
  resize();

  let raf = 0;
  let last = 0;
  const frame = (t) => {
    material.uniforms.uTime.value += Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  return {
    start() {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
