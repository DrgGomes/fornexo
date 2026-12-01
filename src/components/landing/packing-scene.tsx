"use client";

// Cena da expedição: três pessoas numa bancada. Ana separa o produto da prateleira,
// Léo fecha e passa a fita, Bia cola a etiqueta e bipa. A esteira anda com a rolagem
// (para em cada posto enquanto cada um trabalha) e as caixas prontas vão para a gaiola.

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
const io = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BENCH_Y = 430;
const ST = [330, 590, 850]; // postos A, B, C
const S = 260;
const PRODUCTS = ["#F41C52", "#C6FF3D", "#5CE1E6", "#B9A6FF", "#FFE066", "#FF8A5B", "#3DDC97", "#FF6BB5"];

/** Braço com 2 ossos (IK): do ombro até a mão no alvo. */
function arm(sx: number, sy: number, hx: number, hy: number, flip: number) {
  const L1 = 52, L2 = 50;
  const dx = hx - sx, dy = hy - sy;
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5);
  const a = Math.atan2(dy, dx);
  const cosB = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
  const b = Math.acos(cl(cosB, -1, 1)) * flip;
  const ex = sx + Math.cos(a + b) * L1, ey = sy + Math.sin(a + b) * L1;
  const tx = sx + Math.cos(a) * d, ty = sy + Math.sin(a) * d;
  return { ex, ey, tx, ty };
}

function Person(props: {
  x: number;
  skin: string;
  hair: string;
  shirt: string;
  apron: string;
  hairStyle: 0 | 1 | 2;
  handR: [number, number];
  handL: [number, number];
  lean?: number;
  blink?: boolean;
  focus?: number;
}) {
  const { x, skin, hair, shirt, apron, hairStyle, handR, handL } = props;
  const lean = props.lean ?? 0;
  const hx = x + lean * 10;
  const headY = 232;
  const shY = 292;
  const R = arm(x + 30 + lean * 6, shY, handR[0], handR[1], -1);
  const L = arm(x - 30 + lean * 6, shY, handL[0], handL[1], 1);
  const look = cl((handR[0] - x) / 120, -1, 1) * 4;
  return (
    <g>
      {/* corpo */}
      <path d={`M${x - 44 + lean * 6} ${BENCH_Y + 4} C${x - 46} ${shY + 10} ${x - 30 + lean * 6} ${shY - 8} ${x + lean * 6} ${shY - 8} C${x + 30 + lean * 6} ${shY - 8} ${x + 46} ${shY + 10} ${x + 44 + lean * 6} ${BENCH_Y + 4} Z`} fill={shirt} />
      <path d={`M${x - 26 + lean * 6} ${shY + 6} L${x + 26 + lean * 6} ${shY + 6} L${x + 30 + lean * 6} ${BENCH_Y + 4} L${x - 30 + lean * 6} ${BENCH_Y + 4} Z`} fill={apron} />
      <rect x={x - 9 + lean * 6} y={shY + 20} width="18" height="5" rx="2.5" fill="#0b0b0f" opacity="0.35" />
      {/* pescoço e cabeça */}
      <rect x={hx - 8} y={headY + 18} width="16" height="22" rx="6" fill={skin} />
      <circle cx={hx} cy={headY} r="27" fill={skin} />
      {hairStyle === 0 && <path d={`M${hx - 28} ${headY - 2} C${hx - 30} ${headY - 34} ${hx + 26} ${headY - 40} ${hx + 29} ${headY - 4} C${hx + 18} ${headY - 18} ${hx - 6} ${headY - 22} ${hx - 28} ${headY - 2} Z`} fill={hair} />}
      {hairStyle === 1 && (
        <g fill={hair}>
          <path d={`M${hx - 29} ${headY + 6} C${hx - 34} ${headY - 36} ${hx + 32} ${headY - 40} ${hx + 30} ${headY + 4} C${hx + 22} ${headY - 16} ${hx - 18} ${headY - 18} ${hx - 29} ${headY + 6} Z`} />
          <circle cx={hx - 4} cy={headY - 34} r="13" />
        </g>
      )}
      {hairStyle === 2 && <path d={`M${hx - 30} ${headY + 22} C${hx - 40} ${headY - 30} ${hx + 36} ${headY - 44} ${hx + 31} ${headY + 20} L${hx + 24} ${headY + 2} C${hx + 10} ${headY - 16} ${hx - 14} ${headY - 16} ${hx - 24} ${headY + 2} Z`} fill={hair} />}
      <circle cx={hx - 9 + look} cy={headY + 2} r="3" fill="#15151b" />
      <circle cx={hx + 9 + look} cy={headY + 2} r="3" fill="#15151b" />
      <path d={`M${hx - 7 + look} ${headY + 13} Q${hx + look} ${headY + 18} ${hx + 7 + look} ${headY + 13}`} stroke="#15151b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* braços */}
      <g stroke={shirt} strokeWidth="17" strokeLinecap="round" fill="none">
        <path d={`M${x - 30 + lean * 6} ${shY} L${L.ex} ${L.ey}`} />
        <path d={`M${x + 30 + lean * 6} ${shY} L${R.ex} ${R.ey}`} />
      </g>
      <g stroke={skin} strokeWidth="13" strokeLinecap="round" fill="none">
        <path d={`M${L.ex} ${L.ey} L${L.tx} ${L.ty}`} />
        <path d={`M${R.ex} ${R.ey} L${R.tx} ${R.ty}`} />
      </g>
      <circle cx={L.tx} cy={L.ty} r="8.5" fill={skin} />
      <circle cx={R.tx} cy={R.ty} r="8.5" fill={skin} />
    </g>
  );
}

function Tag({ x, y, color, text }: { x: number; y: number; color: string; text: string }) {
  const w = text.length * 7.4 + 22;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0l13 6.6-5.8 1.4L4.6 14z" fill={color} stroke="#0b0b0f" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="12" y="12" width={w} height="22" rx="11" fill={color} />
      <text x={12 + w / 2} y="27" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0b0b0f" fontFamily="'JetBrains Mono', monospace">
        {text}
      </text>
    </g>
  );
}

function Box({ cx, color, product, flaps, tape, label, bip, opacity }: { cx: number; color: string; product: number; flaps: number; tape: number; label: number; bip: number; opacity: number }) {
  const w = 116, h = 78;
  const x = cx - w / 2, y = BENCH_Y - h;
  const fl = (1 - flaps) * 0.95; // abas abertas -> fechadas
  return (
    <g opacity={opacity}>
      {/* produto caindo dentro */}
      {product > 0 && product < 1 && <rect x={cx - 26} y={lerp(y - 70, y + 8, product)} width="52" height="36" rx="7" fill={color} stroke="#0b0b0f" strokeWidth="3" />}
      {/* abas de trás */}
      <path d={`M${x} ${y} L${x + w} ${y} L${x + w - 8} ${y - 28 * fl} L${x + 8} ${y - 28 * fl} Z`} fill="#b07a45" stroke="#0b0b0f" strokeWidth="3" strokeLinejoin="round" />
      {product >= 1 && flaps < 0.6 && <rect x={cx - 26} y={y - 4} width="52" height="20" rx="6" fill={color} stroke="#0b0b0f" strokeWidth="3" />}
      <rect x={x} y={y} width={w} height={h} rx="5" fill="#c98f55" stroke="#0b0b0f" strokeWidth="3" />
      {/* aba da frente */}
      <path d={`M${x} ${y} L${x + w} ${y} L${x + w + 4} ${y + 24 * (1 - fl) - 22 * fl} L${x - 4} ${y + 24 * (1 - fl) - 22 * fl} Z`} fill="#d9a066" stroke="#0b0b0f" strokeWidth="3" strokeLinejoin="round" opacity={flaps > 0.02 ? 1 : 0.0} />
      {tape > 0 && <rect x={x - 2} y={y - 2} width={(w + 4) * tape} height="12" fill="#e8d9a8" stroke="#0b0b0f" strokeWidth="2" opacity="0.95" />}
      {label > 0 && (
        <g transform={`translate(${cx - 34} ${lerp(y - 60, y + 22, io(label))}) rotate(${(1 - label) * -14})`}>
          <rect width="68" height="44" rx="4" fill="#fbfbf8" stroke="#0b0b0f" strokeWidth="2.5" />
          <rect x="6" y="6" width="56" height="8" fill="#ff7a3d" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <rect key={i} x={8 + i * 5} y="19" width={i % 3 ? 2 : 3.4} height="18" fill="#15151b" />
          ))}
        </g>
      )}
      {bip > 0 && bip < 1 && (
        <g opacity={Math.sin(bip * Math.PI)}>
          <rect x={x - 6} y={y + 40} width={w + 12} height="3" fill="#ff3e5f" />
          <text x={cx} y={y - 18} textAnchor="middle" fontSize="18" fontWeight="800" fill="#C6FF3D" fontFamily="'JetBrains Mono', monospace">
            BIP ✓
          </text>
        </g>
      )}
    </g>
  );
}

export function PackingScene({ u }: { u: number }) {
  const n = Math.floor(u);
  const f = u - n; // fase dentro do passo
  const move = io(seg(f, 0.6, 1)); // a esteira anda no fim de cada passo
  const xu = n + move;
  const act = seg(f, 0, 0.58); // tempo de trabalho no posto

  // boxes k, k parado no posto A quando floor(u) = k
  const boxes = [] as React.ReactNode[];
  for (let k = n - 4; k <= n + 1; k++) {
    if (k < -1) continue;
    const e = xu - k; // em postos
    const cx = ST[0] + e * S;
    const age = u - k; // tempo desde chegar no posto A
    if (cx > 1060) continue;
    const opacity = cl((cx - 170) / 90);
    const product = age < 0 ? 0 : age < 1 ? cl(seg(age, 0.3, 0.5)) : 1;
    const flaps = age < 1 ? 0 : cl(seg(age, 1.02, 1.25));
    const tape = age < 1 ? 0 : cl(seg(age, 1.26, 1.5));
    const label = age < 2 ? 0 : cl(seg(age, 2.2, 2.4));
    const bip = age < 2 ? 0 : seg(age, 2.42, 2.58);
    boxes.push(<Box key={k} cx={cx} color={PRODUCTS[((k % 8) + 8) % 8]} product={product} flaps={flaps} tape={tape} label={label} bip={bip} opacity={opacity} />);
  }
  const totalShipped = Math.max(0, n - 2 + (f > 0.6 ? 1 : 0));
  const cageBoxes = Math.min(9, totalShipped);

  // Ana (A): prateleira -> caixa
  const shelfY = [190, 255, 320][((n % 3) + 3) % 3];
  const aReach = seg(act, 0, 0.3);
  const aCarry = seg(act, 0.3, 0.55);
  const aRest: [number, number] = [ST[0] - 50, BENCH_Y - 6];
  const aHand: [number, number] =
    act <= 0 || f > 0.6
      ? aRest
      : aCarry > 0
        ? [lerp(272, ST[0] + 2, io(aCarry)), lerp(shelfY + 18, BENCH_Y - 92, io(aCarry))]
        : [lerp(aRest[0], 272, io(aReach)), lerp(aRest[1], shelfY + 18, io(aReach))];
  const carrying = aCarry > 0 && aCarry < 1 && f <= 0.6;
  const carryColor = PRODUCTS[((n % 8) + 8) % 8];

  // Léo (B): fecha as abas e passa a fita
  const bFold = seg(f, 0.02, 0.25);
  const bTape = seg(f, 0.26, 0.5);
  const bx = ST[1];
  const bHandR: [number, number] = f > 0.6 ? [bx + 44, BENCH_Y - 6] : bTape > 0 ? [lerp(bx - 58, bx + 62, bTape), BENCH_Y - 86] : [lerp(bx + 44, bx + 40, bFold), lerp(BENCH_Y - 6, BENCH_Y - 100 + bFold * 14, Math.sin(bFold * Math.PI) * 0.6 + bFold * 0.4)];
  const bHandL: [number, number] = f > 0.6 ? [bx - 44, BENCH_Y - 6] : [lerp(bx - 44, bx - 46, bFold), lerp(BENCH_Y - 6, BENCH_Y - 96 + bFold * 10, Math.min(1, bFold * 1.6))];

  // Bia (C): pega a etiqueta na impressora, cola e bipa
  const cx0 = ST[2];
  const cGrab = seg(f, 0.04, 0.22);
  const cStick = seg(f, 0.22, 0.4);
  const cBip = seg(f, 0.42, 0.58);
  const printer: [number, number] = [cx0 + 112, BENCH_Y - 96];
  const cHandR: [number, number] = f > 0.6 ? [cx0 + 44, BENCH_Y - 6] : cStick > 0 ? [lerp(printer[0], cx0 + 4, io(cStick)), lerp(printer[1], BENCH_Y - 44, io(cStick))] : [lerp(cx0 + 44, printer[0], io(cGrab)), lerp(BENCH_Y - 6, printer[1], io(cGrab))];
  const cHandL: [number, number] = cBip > 0 && cBip < 1 ? [cx0 - 30, BENCH_Y - 60] : [cx0 - 44, BENCH_Y - 6];
  const labelOut = f <= 0.6 ? seg(f, 0, 0.2) * (cStick > 0 ? 0 : 1) : 0;

  return (
    <svg viewBox="90 40 1110 520" role="img" aria-label="Equipe numa bancada: uma pessoa separa o produto da prateleira, outra fecha e passa a fita na caixa, e a terceira cola a etiqueta e bipa o pacote, que vai para a gaiola de enviados." className="block h-auto w-full">
      <defs>
        <linearGradient id="fxFloor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1a1a22" />
          <stop offset="1" stopColor="#0b0b0f" />
        </linearGradient>
      </defs>
      <rect x="0" y="520" width="1200" height="80" fill="url(#fxFloor)" />
      {/* prateleira */}
      <g>
        <rect x="112" y="140" width="12" height="390" fill="#2c2c36" />
        <rect x="300" y="140" width="12" height="390" fill="#2c2c36" />
        {[224, 289, 354, 450].map((y) => (
          <rect key={y} x="112" y={y} width="200" height="10" rx="3" fill="#3a3a46" />
        ))}
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((c) => {
            const pick = row === ((n % 3) + 3) % 3 && c === 3 && f > 0.15 && f < 0.6;
            return <rect key={`${row}-${c}`} x={132 + c * 42} y={[190, 255, 320][row]} width="34" height="34" rx="6" fill={PRODUCTS[(row * 4 + c) % 8]} opacity={pick ? 0 : 0.92} stroke="#0b0b0f" strokeWidth="2.5" />;
          }),
        )}
      </g>
      {/* impressora de etiquetas */}
      <g>
        <rect x={printer[0] - 34} y={BENCH_Y - 64} width="70" height="58" rx="10" fill="#2c2c36" stroke="#0b0b0f" strokeWidth="3" />
        <rect x={printer[0] - 22} y={BENCH_Y - 70} width="46" height="8" rx="3" fill="#15151b" />
        {labelOut > 0 && (
          <g transform={`translate(${printer[0] - 20} ${BENCH_Y - 70 - 40 * labelOut})`}>
            <rect width="42" height={40 * labelOut} fill="#fbfbf8" stroke="#0b0b0f" strokeWidth="2" />
            <rect x="4" y="4" width="34" height="5" fill="#ff7a3d" />
          </g>
        )}
        <circle cx={printer[0] + 22} cy={BENCH_Y - 26} r="5" fill={f < 0.25 ? "#C6FF3D" : "#3a3a46"} />
      </g>
      {/* pessoas (atrás da bancada) */}
      <Person x={ST[0] - 10} skin="#8d5a3b" hair="#1b120c" shirt="#F41C52" apron="#2a1018" hairStyle={1} handR={[ST[0] + 50, BENCH_Y - 6]} handL={aHand} lean={aReach > 0 && aCarry === 0 ? -0.8 : 0} />
      {carrying && <rect x={aHand[0] - 22} y={aHand[1] - 14} width="44" height="30" rx="6" fill={carryColor} stroke="#0b0b0f" strokeWidth="3" />}
      <Person x={ST[1]} skin="#f0c29b" hair="#6b3d1f" shirt="#5CE1E6" apron="#123238" hairStyle={0} handR={bHandR} handL={bHandL} />
      {bTape > 0 && bTape < 1 && f <= 0.6 && <rect x={bHandR[0] - 10} y={bHandR[1] - 12} width="26" height="20" rx="5" fill="#FFE066" stroke="#0b0b0f" strokeWidth="2.5" />}
      <Person x={ST[2] - 6} skin="#c98b66" hair="#2b1a12" shirt="#C6FF3D" apron="#283312" hairStyle={2} handR={cHandR} handL={cHandL} />
      {cBip > 0 && cBip < 1 && (
        <g transform={`translate(${cHandL[0] - 16} ${cHandL[1] - 24}) rotate(-18)`}>
          <rect width="34" height="24" rx="5" fill="#15151b" stroke="#0b0b0f" strokeWidth="2" />
          <rect x="6" y="20" width="10" height="20" rx="3" fill="#15151b" />
          <rect x="30" y="8" width="8" height="6" fill="#ff3e5f" />
        </g>
      )}
      {/* bancada / esteira */}
      <rect x="250" y={BENCH_Y} width="800" height="26" rx="6" fill="#3a3a46" stroke="#0b0b0f" strokeWidth="3" />
      {Array.from({ length: 20 }).map((_, i) => (
        <circle key={i} cx={270 + i * 40} cy={BENCH_Y + 13} r="6" fill="#23232c" stroke="#55556a" strokeWidth="2" transform={`rotate(${xu * 220} ${270 + i * 40} ${BENCH_Y + 13})`} strokeDasharray="6 4" />
      ))}
      <rect x="270" y={BENCH_Y + 26} width="14" height="94" fill="#2c2c36" />
      <rect x="1016" y={BENCH_Y + 26} width="14" height="94" fill="#2c2c36" />
      {boxes}
      {/* gaiola de enviados */}
      <g>
        <rect x="1070" y="300" width="112" height="220" rx="8" fill="none" stroke="#55556a" strokeWidth="3" />
        {Array.from({ length: cageBoxes }).map((_, i) => (
          <g key={i} transform={`translate(${1080 + (i % 2) * 48} ${484 - Math.floor(i / 2) * 40})`}>
            <rect width="44" height="36" rx="4" fill="#c98f55" stroke="#0b0b0f" strokeWidth="2.5" />
            <rect x="8" y="10" width="28" height="16" rx="2" fill="#fbfbf8" />
          </g>
        ))}
        {[1088, 1112, 1136, 1160].map((x) => (
          <line key={x} x1={x} y1="300" x2={x} y2="520" stroke="#55556a" strokeWidth="2" opacity="0.6" />
        ))}
        <text x="1126" y="290" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3DDC97" fontFamily="'JetBrains Mono', monospace">
          ENVIADOS
        </text>
      </g>
      {/* crachás como os cursores do enxame */}
      <Tag x={ST[0] + 22} y={168} color="#F41C52" text="Ana · separação" />
      <Tag x={ST[1] + 22} y={168} color="#5CE1E6" text="Léo · embalagem" />
      <Tag x={ST[2] + 16} y={168} color="#C6FF3D" text="Bia · etiqueta" />
      {/* contadores */}
      <g fontFamily="'JetBrains Mono', monospace" fontWeight="700">
        <text x="300" y="70" fontSize="13" fill="#8b8b96">NA FILA</text>
        <text x="300" y="104" fontSize="34" fill="#F4F4F0">{Math.max(0, 128 - Math.round(totalShipped * 18.3))}</text>
        <text x="480" y="70" fontSize="13" fill="#8b8b96">EXPEDIDOS HOJE</text>
        <text x="480" y="104" fontSize="34" fill="#C6FF3D">{Math.min(128, Math.round(totalShipped * 18.3))}</text>
        <text x="720" y="70" fontSize="13" fill="#8b8b96">PAPEL NA MESA</text>
        <text x="720" y="104" fontSize="34" fill="#F41C52">0</text>
      </g>
    </svg>
  );
}
