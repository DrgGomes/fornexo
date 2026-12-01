// Cena 3D do hero: uma nuvem de papéis de pedido (pedidos, etiquetas, prints de
// WhatsApp, comprovantes de PIX, post-its) girando num redemoinho. Com o scroll,
// cada papel voa com a sua própria mola e pousa numa pilha arrumada (por tipo) em
// volta de um celular, que sobe e acende com o painel do Fornexo.
import * as THREE from "three";

type Opts = { mobile: boolean; reduced: boolean };

const TYPES = [
  { name: "pedido", w: 0.78, h: 1.04 },
  { name: "etiqueta", w: 0.86, h: 0.92 },
  { name: "zap", w: 1.18, h: 0.62 },
  { name: "pix", w: 0.56, h: 1.12 },
  { name: "postit", w: 0.7, h: 0.7 },
  { name: "notificacao", w: 1.25, h: 0.46 },
  { name: "nota", w: 0.8, h: 1.06 },
  { name: "lista", w: 0.66, h: 1.0 },
] as const;

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Desenha os 8 tipos de papel num atlas 4×2. Texto sempre ilegível (barras). */
function makeAtlas() {
  const C = 512;
  const cv = document.createElement("canvas");
  cv.width = C * 4;
  cv.height = C * 2;
  const g = cv.getContext("2d")!;
  const r = rng(7);
  const bars = (x: number, y: number, w: number, n: number, gap: number, color = "#c9cbd3", hgt = 14) => {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const ww = w * (0.45 + r() * 0.55);
      g.beginPath();
      g.roundRect(x, y + i * gap, ww, hgt, hgt / 2);
      g.fill();
    }
  };
  const barcode = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = "#1a1b22";
    let cx = x;
    while (cx < x + w) {
      const bw = 2 + Math.floor(r() * 6);
      if (r() > 0.35) g.fillRect(cx, y, bw, h);
      cx += bw + 2 + Math.floor(r() * 4);
    }
  };
  const qr = (x: number, y: number, s: number) => {
    const n = 11;
    const q = s / n;
    g.fillStyle = "#1a1b22";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (r() > 0.52) g.fillRect(x + i * q, y + j * q, q, q);
    for (const [a, b] of [[0, 0], [n - 3, 0], [0, n - 3]]) {
      g.fillRect(x + a * q, y + b * q, q * 3, q * 3);
      g.fillStyle = "#fbfbf8";
      g.fillRect(x + (a + 0.7) * q, y + (b + 0.7) * q, q * 1.6, q * 1.6);
      g.fillStyle = "#1a1b22";
      g.fillRect(x + (a + 1.1) * q, y + (b + 1.1) * q, q * 0.8, q * 0.8);
    }
  };
  const paper = (ox: number, oy: number, color = "#fbfbf8") => {
    g.fillStyle = color;
    g.fillRect(ox, oy, C, C);
    // fibra leve
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(0,0,0,${r() * 0.035})`;
      g.fillRect(ox + r() * C, oy + r() * C, 1 + r() * 2, 1);
    }
    g.strokeStyle = "rgba(0,0,0,0.12)";
    g.lineWidth = 6;
    g.strokeRect(ox + 3, oy + 3, C - 6, C - 6);
  };
  const cell = (i: number) => [(i % 4) * C, Math.floor(i / 4) * C] as const;

  // 0 pedido
  {
    const [x, y] = cell(0);
    paper(x, y);
    g.fillStyle = "#F41C52";
    g.fillRect(x + 36, y + 40, 120, 30);
    bars(x + 36, y + 96, 300, 1, 0, "#1a1b22", 26);
    bars(x + 36, y + 150, 420, 6, 34);
    g.fillStyle = "#e6e7ec";
    g.fillRect(x + 36, y + 370, C - 72, 2);
    bars(x + 36, y + 390, 200, 2, 34);
    barcode(x + 300, y + 392, 170, 70);
  }
  // 1 etiqueta de envio
  {
    const [x, y] = cell(1);
    paper(x, y);
    g.strokeStyle = "#1a1b22";
    g.lineWidth = 8;
    g.strokeRect(x + 26, y + 26, C - 52, C - 52);
    g.fillStyle = "#ff7a3d";
    g.fillRect(x + 26, y + 26, C - 52, 54);
    barcode(x + 50, y + 104, C - 100, 120);
    qr(x + 50, y + 260, 170);
    bars(x + 250, y + 262, 200, 5, 34);
  }
  // 2 balão de WhatsApp (com alfa)
  {
    const [x, y] = cell(2);
    g.clearRect(x, y, C, C);
    g.fillStyle = "#d9fdd3";
    g.beginPath();
    g.roundRect(x + 20, y + 20, C - 40, C - 70, 60);
    g.fill();
    g.beginPath();
    g.moveTo(x + 60, y + C - 60);
    g.lineTo(x + 30, y + C - 14);
    g.lineTo(x + 120, y + C - 56);
    g.fill();
    bars(x + 70, y + 90, 360, 4, 70, "#7fa98a", 30);
    g.fillStyle = "#53bdeb";
    g.fillRect(x + C - 130, y + C - 108, 70, 14);
  }
  // 3 comprovante PIX (térmico)
  {
    const [x, y] = cell(3);
    g.clearRect(x, y, C, C);
    g.fillStyle = "#f7f7f2";
    g.beginPath();
    g.moveTo(x + 10, y + 10);
    g.lineTo(x + C - 10, y + 10);
    g.lineTo(x + C - 10, y + C - 40);
    for (let i = 0; i < 12; i++) {
      const xx = x + C - 10 - (i + 0.5) * ((C - 20) / 12);
      g.lineTo(xx, y + C - 10);
      g.lineTo(xx - (C - 20) / 24, y + C - 40);
    }
    g.lineTo(x + 10, y + C - 40);
    g.closePath();
    g.fill();
    g.fillStyle = "#32bcad";
    g.beginPath();
    g.arc(x + C / 2, y + 80, 40, 0, Math.PI * 2);
    g.fill();
    bars(x + 80, y + 150, 350, 1, 0, "#1a1b22", 34);
    bars(x + 60, y + 220, 390, 6, 36);
  }
  // 4 post-it
  {
    const [x, y] = cell(4);
    paper(x, y, "#ffe066");
    g.strokeStyle = "#3b3200";
    g.lineWidth = 9;
    g.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(x + 60, y + 120 + i * 80);
      for (let k = 0; k < 8; k++) g.lineTo(x + 60 + k * 45, y + 120 + i * 80 + (r() - 0.5) * 26);
      g.stroke();
    }
  }
  // 5 notificação (escura)
  {
    const [x, y] = cell(5);
    g.clearRect(x, y, C, C);
    g.fillStyle = "#1c1c24";
    g.beginPath();
    g.roundRect(x + 14, y + 14, C - 28, C - 28, 70);
    g.fill();
    g.fillStyle = "#25d366";
    g.beginPath();
    g.roundRect(x + 50, y + 150, 120, 120, 30);
    g.fill();
    bars(x + 200, y + 160, 250, 1, 0, "#f4f4f0", 34);
    bars(x + 200, y + 230, 260, 2, 44, "#6b6b78", 24);
    g.fillStyle = "#F41C52";
    g.beginPath();
    g.arc(x + C - 70, y + 90, 26, 0, Math.PI * 2);
    g.fill();
  }
  // 6 nota / romaneio com tabela
  {
    const [x, y] = cell(6);
    paper(x, y, "#f6f7fb");
    bars(x + 36, y + 40, 220, 1, 0, "#1a1b22", 28);
    g.strokeStyle = "#b8bcc8";
    g.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.moveTo(x + 36, y + 110 + i * 42);
      g.lineTo(x + C - 36, y + 110 + i * 42);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(x + 300, y + 110);
    g.lineTo(x + 300, y + 404);
    g.stroke();
    bars(x + 48, y + 122, 220, 7, 42, "#d4d6de", 16);
    bars(x + 316, y + 122, 140, 7, 42, "#d4d6de", 16);
  }
  // 7 lista de separação com checks
  {
    const [x, y] = cell(7);
    paper(x, y);
    for (let i = 0; i < 8; i++) {
      g.strokeStyle = "#1a1b22";
      g.lineWidth = 5;
      g.strokeRect(x + 44, y + 50 + i * 54, 30, 30);
      if (r() > 0.5) {
        g.strokeStyle = "#F41C52";
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(x + 48, y + 64 + i * 54);
        g.lineTo(x + 60, y + 76 + i * 54);
        g.lineTo(x + 84, y + 44 + i * 54);
        g.stroke();
      }
    }
    bars(x + 100, y + 56, 340, 8, 54);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  return tex;
}

const VERT = /* glsl */ `
  attribute vec2 aCell;
  attribute vec2 aParams; // bend, seed
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vN;
  varying float vFog;
  void main() {
    vec3 p = position;
    float bend = aParams.x;
    float seed = aParams.y;
    float wave = sin(uTime * 1.7 + seed * 6.2831 + p.y * 3.2) * 0.05 * abs(bend) * 3.0;
    p.z += (p.y * p.y - 0.2) * bend + (p.x * p.x) * bend * 0.35 + wave;
    vec3 n = normalize(vec3(-p.x * bend * 0.7, -2.0 * p.y * bend, 1.0));
    mat4 m = modelMatrix * instanceMatrix;
    vec4 wp = m * vec4(p, 1.0);
    vN = normalize(mat3(m) * n);
    vUv = (aCell + uv) * vec2(0.25, 0.5);
    vec4 mv = viewMatrix * wp;
    vFog = smoothstep(9.0, 22.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uBg;
  varying vec2 vUv;
  varying vec3 vN;
  varying float vFog;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.5) discard;
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) { n = -n; c.rgb = mix(c.rgb, vec3(0.93, 0.93, 0.95), 0.72); }
    vec3 L = normalize(vec3(-0.45, 0.85, 0.55));
    float d = max(dot(n, L), 0.0);
    float rim = pow(1.0 - abs(n.z), 2.0);
    vec3 col = c.rgb * (0.66 + 0.46 * d) + vec3(0.96, 0.11, 0.32) * rim * 0.08;
    col = mix(col, uBg, vFog * 0.3);
    gl_FragColor = vec4(col, 1.0);
  }
`;

type ScreenState = { light: number; count: number };

/** Desenha a tela do celular (painel do Fornexo) num canvas. */
function drawScreen(g: CanvasRenderingContext2D, W: number, H: number, s: ScreenState) {
  g.fillStyle = "#0c0c10";
  g.fillRect(0, 0, W, H);
  if (s.light <= 0.001) return;
  g.globalAlpha = s.light;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#17171f");
  grad.addColorStop(1, "#0e0e12");
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const f = (w: number, px: number, fam = '"Space Grotesk Variable", "Inter Variable", sans-serif') => `${w} ${px}px ${fam}`;
  // barra de status
  g.fillStyle = "#8b8b96";
  g.font = f(600, 22, '"Inter Variable", sans-serif');
  g.fillText("9:41", 40, 54);
  g.fillRect(W - 92, 38, 50, 20);
  // marca
  g.fillStyle = "#F41C52";
  g.beginPath();
  g.roundRect(40, 92, 40, 40, 11);
  g.fill();
  g.fillStyle = "#f4f4f0";
  g.font = f(700, 34);
  g.fillText("fornexo", 94, 124);
  // pedidos hoje
  const k = easeOut(cl(s.count));
  g.fillStyle = "#9a9aa6";
  g.font = f(600, 24, '"Inter Variable", sans-serif');
  g.fillText("Pedidos de hoje", 40, 200);
  g.fillStyle = "#f4f4f0";
  g.font = f(700, 108);
  g.fillText(String(Math.round(128 * k)), 36, 300);
  g.fillStyle = "#C6FF3D";
  g.font = f(700, 26, '"Inter Variable", sans-serif');
  g.fillText(`R$ ${(9840 * k).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} em PIX`, 40, 344);
  // barras por hora
  const hs = [0.35, 0.55, 0.42, 0.8, 0.66, 1];
  for (let i = 0; i < hs.length; i++) {
    const bh = 120 * hs[i] * easeOut(cl(s.count * 1.4 - i * 0.08));
    g.fillStyle = i === hs.length - 1 ? "#F41C52" : "#2c2c36";
    g.beginPath();
    g.roundRect(40 + i * 72, 500 - bh, 52, bh, 10);
    g.fill();
  }
  // lançamentos
  const rows = [
    ["#2041 · Loja da Ju", "Separado", "#B9A6FF"],
    ["PIX confirmado · R$ 389,90", "Pago", "#C6FF3D"],
    ["Etiqueta Shopee · #2044", "Pronta", "#F41C52"],
    ["#2038 · Revendedor 12", "Enviado", "#3DDC97"],
  ] as const;
  for (let i = 0; i < rows.length; i++) {
    const t = easeOut(cl(s.count * 1.6 - 0.25 - i * 0.18));
    if (t <= 0) continue;
    const y = 548 + i * 104 + (1 - t) * 30;
    g.globalAlpha = s.light * t;
    g.fillStyle = "#1d1d26";
    g.beginPath();
    g.roundRect(30, y, W - 60, 88, 22);
    g.fill();
    g.fillStyle = "#f4f4f0";
    g.font = f(600, 22, '"Inter Variable", sans-serif');
    g.fillText(rows[i][0], 54, y + 52);
    g.font = f(700, 19, '"Inter Variable", sans-serif');
    const tw = g.measureText(rows[i][1]).width + 28;
    g.fillStyle = rows[i][2];
    g.beginPath();
    g.roundRect(W - 54 - tw, y + 26, tw, 36, 18);
    g.fill();
    g.fillStyle = "#0e0e10";
    g.fillText(rows[i][1], W - 40 - tw, y + 51);
  }
  g.globalAlpha = 1;
}

export function createPapersScene(canvas: HTMLCanvasElement, opts: Opts) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.75 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

  const root = new THREE.Group();
  scene.add(root);

  // ---------- papéis ----------
  const N = opts.mobile ? 190 : 420;
  const AIR = opts.mobile ? 22 : 46; // continuam no ar no estado organizado
  const geo = new THREE.PlaneGeometry(1, 1, 2, 12);
  const cellAttr = new Float32Array(N * 2);
  const paramAttr = new Float32Array(N * 2);
  const r = rng(42);

  type P = {
    type: number;
    size: number;
    a: number; rad: number; y: number; w: number; tilt: THREE.Euler; spin: THREE.Vector3;
    order: THREE.Vector3; orderQ: THREE.Quaternion; air: boolean;
    delay: number; k: number; x: number; v: number; arc: number;
  };
  const papers: P[] = [];
  for (let i = 0; i < N; i++) {
    const type = Math.floor(r() * TYPES.length);
    const near = r() < 0.12;
    papers.push({
      type,
      size: near ? 0.95 + r() * 0.35 : 0.55 + r() * 0.35,
      a: r() * Math.PI * 2,
      rad: 1.1 + Math.pow(r(), 0.7) * 3.4,
      y: (r() - 0.5) * 4.6,
      w: 0.12 + r() * 0.22,
      tilt: new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28),
      spin: new THREE.Vector3((r() - 0.5) * 0.8, (r() - 0.5) * 0.8, (r() - 0.5) * 0.6),
      order: new THREE.Vector3(),
      orderQ: new THREE.Quaternion(),
      air: false,
      delay: 0,
      k: 55 + r() * 75,
      x: 0,
      v: 0,
      arc: 0.6 + r() * 1.6,
    });
    cellAttr[i * 2] = type % 4;
    cellAttr[i * 2 + 1] = type < 4 ? 1 : 0;
    paramAttr[i * 2] = (r() - 0.5) * 0.5;
    paramAttr[i * 2 + 1] = r();
  }
  geo.setAttribute("aCell", new THREE.InstancedBufferAttribute(cellAttr, 2));
  geo.setAttribute("aParams", new THREE.InstancedBufferAttribute(paramAttr, 2));

  // estado organizado: pilhas por tipo em volta do celular, no chão
  const FLOOR = -1.55;
  const STACKS = 16;
  const stackPos: THREE.Vector3[] = [];
  const stackYaw: number[] = [];
  for (let j = 0; j < STACKS; j++) {
    const ang = (j / STACKS) * Math.PI * 2 + Math.PI / STACKS;
    const rx = 3.35 + (j % 2) * 0.35;
    const rz = 2.25 + (j % 2) * 0.3;
    stackPos.push(new THREE.Vector3(Math.cos(ang) * rx, FLOOR, Math.sin(ang) * rz));
    stackYaw.push(-ang + Math.PI / 2 + (r() - 0.5) * 0.25);
  }
  // ordena por tipo para cada pilha ter um tipo só
  const idx = papers.map((_, i) => i);
  const airIdx = new Set<number>();
  while (airIdx.size < AIR) airIdx.add(Math.floor(r() * N));
  const grounded = idx.filter((i) => !airIdx.has(i)).sort((a, b) => papers[a].type - papers[b].type);
  const perStack = Math.ceil(grounded.length / STACKS);
  const heights = new Array(STACKS).fill(0);
  grounded.forEach((pi, n) => {
    const s = Math.min(STACKS - 1, Math.floor(n / perStack));
    const p = papers[pi];
    p.size = 0.62; // pilhas arrumadas: mesmo tamanho
    p.order.copy(stackPos[s]).add(new THREE.Vector3((r() - 0.5) * 0.06, heights[s] * 0.032 + 0.02, (r() - 0.5) * 0.06));
    heights[s]++;
    p.orderQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, stackYaw[s] + (r() - 0.5) * 0.08, "XYZ"));
  });
  airIdx.forEach((pi) => {
    const p = papers[pi];
    p.air = true;
    const ang = r() * Math.PI * 2;
    const rad = 5.2 + r() * 2.4;
    p.order.set(Math.cos(ang) * rad * 1.1, 0.4 + (r() - 0.3) * 4.2, Math.sin(ang) * rad * 0.55 - 1.5);
    p.orderQ.setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6));
  });
  // ordem de saída: um a um, os de perto primeiro e espalhados
  const order = idx.slice().sort(() => r() - 0.5);
  order.forEach((pi, n) => (papers[pi].delay = 0.1 + (n / N) * 0.42));

  const atlas = makeAtlas();
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    uniforms: { uMap: { value: atlas }, uTime: { value: 0 }, uBg: { value: new THREE.Color("#0b0b0f") } },
  });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(mesh);

  // sombra de contato sob as pilhas
  const shCv = document.createElement("canvas");
  shCv.width = shCv.height = 256;
  const shg = shCv.getContext("2d")!;
  const rg = shg.createRadialGradient(128, 128, 10, 128, 128, 128);
  rg.addColorStop(0, "rgba(0,0,0,0.75)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  shg.fillStyle = rg;
  shg.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 7.5),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCv), transparent: true, depthWrite: false, opacity: 0 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = FLOOR - 0.01;
  root.add(shadow);

  // ---------- celular ----------
  const phone = new THREE.Group();
  const bodyMat = new THREE.MeshBasicMaterial({ color: "#1b1b22", transparent: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.4, 0.16), bodyMat);
  phone.add(body);
  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.2, 4.4, 0.16)),
    new THREE.LineBasicMaterial({ color: "#F41C52", transparent: true, opacity: 0 }),
  );
  phone.add(edge);
  const scCv = document.createElement("canvas");
  scCv.width = 560;
  scCv.height = 1120;
  const scg = scCv.getContext("2d")!;
  const scTex = new THREE.CanvasTexture(scCv);
  scTex.colorSpace = THREE.SRGBColorSpace;
  scTex.anisotropy = 4;
  const screenMat = new THREE.MeshBasicMaterial({ map: scTex, transparent: true });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 4.04), screenMat);
  screen.position.z = 0.085;
  phone.add(screen);
  root.add(phone);
  let lastScreen = "";
  let fontsReady = false;
  void Promise.all([
    document.fonts.load('700 40px "Space Grotesk Variable"'),
    document.fonts.load('600 20px "Inter Variable"'),
  ])
    .catch(() => undefined)
    .then(() => {
      fontsReady = true;
      lastScreen = "";
    });

  // ---------- layout ----------
  let W = 1, H = 1;
  const chaosCenter = new THREE.Vector3();
  const orderCenter = new THREE.Vector3();
  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const narrow = W < 760;
    if (narrow) {
      camera.position.set(0, 3.6, 17.5);
      camera.lookAt(0, -1.3, 0);
      chaosCenter.set(0, -2.1, 0);
      orderCenter.set(0, -2.6, 0);
    } else {
      camera.position.set(0, 3.4, 13.8);
      camera.lookAt(0, -0.4, 0);
      const k = cl((W / H - 1.2) / 0.8);
      chaosCenter.set(2.4 + k * 1.3, 0.2, 0);
      orderCenter.set(2.2 + k * 1.2, -0.1, 0);
    }
    camera.updateProjectionMatrix();
  }
  resize();

  // ---------- quadro ----------
  let progress = 0;
  let pointer = 0, pointerY = 0, rotY = 0, rotX = 0;
  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const qc = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const e = new THREE.Euler();
  const tmp = new THREE.Vector3();
  const vortexTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.32, 0, -0.38));
  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;
  const narrowZone = () => W < 760;

  function frame() {
    const dt = Math.min(clock.getDelta(), 1 / 30);
    const t = clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    const P = progress;
    rotY += ((opts.reduced ? 0 : pointer * 0.22) - rotY) * 0.05;
    rotX += ((opts.reduced ? 0 : pointerY * 0.08) - rotX) * 0.05;
    const settle = seg(P, 0.1, 0.62);
    root.position.lerpVectors(chaosCenter, orderCenter, easeInOut(settle));
    root.rotation.set(rotX, rotY * (1 - settle * 0.6) + (opts.reduced ? 0 : Math.sin(t * 0.2) * 0.04 * (1 - settle)), 0);

    for (let i = 0; i < N; i++) {
      const p = papers[i];
      // alvo pela rolagem, com mola criticamente amortecida
      const target = opts.reduced ? (P > 0.45 ? 1 : 0) : easeInOut(seg(P, p.delay, p.delay + 0.2));
      if (opts.reduced) {
        p.x += (target - p.x) * 0.12;
      } else {
        const acc = p.k * (target - p.x) - 2 * Math.sqrt(p.k) * p.v;
        p.v += acc * dt;
        p.x += p.v * dt;
      }
      const s = p.x;
      const sClamped = cl(s);
      // caos: redemoinho inclinado
      const ang = p.a + t * p.w * (opts.reduced ? 0 : 1);
      tmp.set(Math.cos(ang) * p.rad, p.y + Math.sin(t * 0.6 + p.a) * 0.18, Math.sin(ang) * p.rad * 0.85);
      tmp.applyQuaternion(vortexTilt);
      e.set(p.tilt.x + t * p.spin.x, p.tilt.y + t * p.spin.y, p.tilt.z + t * p.spin.z);
      qc.setFromEuler(e);
      pos.lerpVectors(tmp, p.order, s);
      pos.y += Math.sin(sClamped * Math.PI) * p.arc;
      if (p.air) pos.y += Math.sin(t * 0.7 + p.a) * 0.12 * sClamped;
      q.slerpQuaternions(qc, p.orderQ, sClamped);
      if (p.air) {
        e.set(t * 0.2 + p.a, t * 0.15, 0);
        q.multiply(qc.setFromEuler(new THREE.Euler(e.x * 0.2 * sClamped, e.y * 0.2 * sClamped, 0)));
      }
      const T = TYPES[p.type];
      // tamanho: na nuvem varia; na pilha uniforme
      const baseSize = papers[i].air ? 0.75 : 0.62;
      const sz = THREE.MathUtils.lerp(p.size || 0.7, baseSize, sClamped) * (1 + Math.max(0, s - 1) * -0.6);
      const landing = !p.air && s > 0.9 ? 1 - Math.min(0.12, Math.abs(p.v) * 0.04) : 1;
      sc.set(T.w * sz, T.h * sz * landing, 1);
      m4.compose(pos, q, sc);
      // empurra para longe do texto (coordenadas de tela)
      const pushW = p.air ? 1 : 1 - sClamped * sClamped * sClamped;
      if (pushW > 0.001) {
        tmp.copy(pos).applyMatrix4(root.matrixWorld).project(camera);
        if (narrowZone()) {
          const top = -0.08;
          if (tmp.y > top) {
            const push = (tmp.y - top) * 11 * pushW;
            m4.elements[13] -= push;
          }
        } else {
          const left = 0.02;
          if (tmp.x < left) {
            const push = (left - tmp.x) * 7.5 * pushW;
            m4.elements[12] += push;
          }
        }
      }
      mesh.setMatrixAt(i, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    root.updateMatrixWorld();

    // sombra das pilhas
    (shadow.material as THREE.MeshBasicMaterial).opacity = 0.7 * seg(P, 0.25, 0.6);

    // celular: aparece deitado no meio, sobe e acende
    const ph0 = easeOut(seg(P, 0.5, 0.66));
    const ph1 = easeInOut(seg(P, 0.64, 0.86));
    const ph2 = seg(P, 0.74, 0.98);
    phone.visible = ph0 > 0.001;
    phone.scale.setScalar(0.7 + ph0 * 0.3);
    bodyMat.opacity = ph0;
    (edge.material as THREE.LineBasicMaterial).opacity = ph0 * (0.35 + ph1 * 0.5);
    phone.position.set(0, FLOOR + 0.1 + ph1 * 1.95, ph1 * 0.9);
    phone.rotation.set(-Math.PI / 2 + ph1 * (Math.PI / 2 - 0.22), 0, ph1 * -0.08 + (1 - ph1) * 0.3);
    screenMat.opacity = ph0;
    const key = `${fontsReady}|${ph1.toFixed(2)}|${ph2.toFixed(3)}`;
    if (key !== lastScreen) {
      lastScreen = key;
      drawScreen(scg, scCv.width, scCv.height, { light: ph1, count: ph2 });
      scTex.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  function loop() {
    if (!running) return;
    frame();
    raf = requestAnimationFrame(loop);
  }

  return {
    setProgress(p: number) {
      progress = p;
      if (!running) frame();
    },
    point(x: number, y: number) {
      pointer = x;
      pointerY = y;
    },
    resize() {
      resize();
      if (!running) frame();
    },
    start() {
      if (running) return;
      running = true;
      clock.getDelta();
      loop();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      frame();
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      geo.dispose();
      mat.dispose();
      atlas.dispose();
      scTex.dispose();
      renderer.dispose();
    },
  };
}
