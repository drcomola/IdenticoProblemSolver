/**
 * Procedural model of an upper dental arch with a clear aligner.
 *
 * Units are millimetres. X = left/right, Y = occlusal (crowns point up, as a
 * study model on a table), Z = front. The arch is centred on its pivot.
 *
 * ILLUSTRATIVE GEOMETRY: not a scan, not a treatment plan. The definitive
 * model should come from an anonymised STL (see artifacts/homepage-preview).
 */

import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Tooth specifications                                                */
/* ------------------------------------------------------------------ */

type Kind = "central" | "lateral" | "canine" | "pm1" | "pm2" | "m1" | "m2";

/** Cusp (a > 0) or groove (a < 0): an anisotropic bump on the occlusal table. */
type Bump = { x: number; z: number; a: number; sx: number; sz: number };

type Spec = {
  w: number; // mesio-distal width
  d: number; // labio-lingual depth
  h: number; // crown height
  e: number; // superellipse exponent of the outline (lower = squarer)
  tc: number; // parameter where the occlusal cap starts
  hc: number; // share of the height reached at tc
  xTop: number; // width ratio near the top
  px: number; // cap roundness along the width
  pz: number; // cap roundness along the depth
  lean: number; // labial lean of the incisal edge, as a share of d
  zLab: number; // labial depth ratio near the top
  zLin: number; // lingual depth ratio near the top (small = shovel-shaped incisor)
  linTaper: number; // lingual convergence of the outline
  bulge: number; // height of contour
  cing: number; // cingulum on the lingual cervical third
  edge: number; // curvature of the incisal edge, in mm at the corners
  bumps: Bump[];
};

const SPECS: Record<Kind, Spec> = {
  central: {
    w: 8.6,
    d: 7.0,
    h: 10.8,
    e: 0.9,
    tc: 0.88,
    hc: 0.95,
    xTop: 1.02,
    px: 6,
    pz: 2,
    lean: 0.2,
    zLab: 0.58,
    zLin: 0.1,
    linTaper: 0.2,
    bulge: 0.05,
    cing: 0.24,
    edge: 0.5,
    bumps: [],
  },
  lateral: {
    w: 6.6,
    d: 6.2,
    h: 9.4,
    e: 0.9,
    tc: 0.86,
    hc: 0.94,
    xTop: 0.97,
    px: 4.4,
    pz: 2,
    lean: 0.18,
    zLab: 0.58,
    zLin: 0.12,
    linTaper: 0.22,
    bulge: 0.05,
    cing: 0.22,
    edge: 0.7,
    bumps: [],
  },
  canine: {
    w: 7.6,
    d: 8.0,
    h: 10.4,
    e: 0.92,
    tc: 0.6,
    hc: 0.7,
    xTop: 0.8,
    px: 1.45,
    pz: 1.7,
    lean: 0.1,
    zLab: 0.7,
    zLin: 0.46,
    linTaper: 0.16,
    bulge: 0.08,
    cing: 0.2,
    edge: 0,
    bumps: [],
  },
  pm1: {
    w: 7.0,
    d: 9.2,
    h: 8.2,
    e: 0.84,
    tc: 0.72,
    hc: 0.8,
    xTop: 0.92,
    px: 2.6,
    pz: 2.4,
    lean: 0,
    zLab: 0.8,
    zLin: 0.8,
    linTaper: 0.06,
    bulge: 0.09,
    cing: 0,
    edge: 0,
    bumps: [
      { x: 0, z: 0.25, a: 1.9, sx: 2.4, sz: 1.9 },
      { x: 0, z: -0.25, a: 1.2, sx: 2.3, sz: 1.8 },
      { x: 0, z: 0, a: -0.9, sx: 3.0, sz: 0.9 },
    ],
  },
  pm2: {
    w: 6.6,
    d: 9.0,
    h: 7.6,
    e: 0.84,
    tc: 0.72,
    hc: 0.8,
    xTop: 0.92,
    px: 2.6,
    pz: 2.4,
    lean: 0,
    zLab: 0.8,
    zLin: 0.8,
    linTaper: 0.06,
    bulge: 0.09,
    cing: 0,
    edge: 0,
    bumps: [
      { x: 0, z: 0.25, a: 1.5, sx: 2.3, sz: 1.8 },
      { x: 0, z: -0.25, a: 1.3, sx: 2.3, sz: 1.8 },
      { x: 0, z: 0, a: -0.8, sx: 2.8, sz: 0.9 },
    ],
  },
  m1: {
    w: 10.2,
    d: 11.0,
    h: 7.2,
    e: 0.76,
    tc: 0.74,
    hc: 0.82,
    xTop: 0.94,
    px: 3,
    pz: 2.8,
    lean: 0,
    zLab: 0.84,
    zLin: 0.84,
    linTaper: 0,
    bulge: 0.1,
    cing: 0,
    edge: 0,
    bumps: [
      { x: 0.24, z: 0.25, a: 1.6, sx: 2.2, sz: 2.2 },
      { x: -0.24, z: 0.25, a: 1.6, sx: 2.2, sz: 2.2 },
      { x: 0.24, z: -0.25, a: 1.4, sx: 2.2, sz: 2.2 },
      { x: -0.24, z: -0.25, a: 1.7, sx: 2.4, sz: 2.4 },
      { x: 0, z: 0, a: -1.0, sx: 3.6, sz: 1.0 },
      { x: 0, z: 0.3, a: -0.6, sx: 0.9, sz: 2.2 },
      { x: 0, z: -0.3, a: -0.5, sx: 0.9, sz: 2.0 },
    ],
  },
  m2: {
    w: 9.2,
    d: 10.8,
    h: 6.6,
    e: 0.76,
    tc: 0.74,
    hc: 0.82,
    xTop: 0.94,
    px: 3,
    pz: 2.8,
    lean: 0,
    zLab: 0.84,
    zLin: 0.84,
    linTaper: 0,
    bulge: 0.1,
    cing: 0,
    edge: 0,
    bumps: [
      { x: 0.23, z: 0.25, a: 1.4, sx: 2.1, sz: 2.1 },
      { x: -0.23, z: 0.25, a: 1.4, sx: 2.1, sz: 2.1 },
      { x: 0.23, z: -0.25, a: 1.2, sx: 2.1, sz: 2.1 },
      { x: -0.23, z: -0.25, a: 1.3, sx: 2.2, sz: 2.2 },
      { x: 0, z: 0, a: -0.9, sx: 3.2, sz: 1.0 },
      { x: 0, z: 0.3, a: -0.5, sx: 0.9, sz: 2.0 },
    ],
  },
};

/** From the midline towards the back, one side. */
const HALF: Kind[] = ["central", "lateral", "canine", "pm1", "pm2", "m1", "m2"];

/* ------------------------------------------------------------------ */
/* Crown surface                                                       */
/* ------------------------------------------------------------------ */

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const spow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

/**
 * Point of the crown surface in tooth-local space.
 * t runs from the cervical line (0) to the tip (1); negative values continue
 * into the root trunk. theta goes around the tooth (π/2 = labial/buccal,
 * -π/2 = lingual). `inflate` offsets the surface outward (aligner shell).
 */
function crownPoint(
  sp: Spec,
  t: number,
  theta: number,
  inflate: number,
  out: THREE.Vector3,
) {
  const c = Math.cos(theta);
  const sn = Math.sin(theta);
  const lab = 0.5 + 0.5 * sn; // 1 on the labial side, 0 on the lingual side
  const s = t > sp.tc ? (t - sp.tc) / (1 - sp.tc) : 0;

  const cerv = 0.78 + 0.22 * smooth(0, 0.38, t);
  const contour =
    1 + sp.bulge * Math.sin(Math.PI * Math.min(1, Math.max(0, t / 0.75)));
  const capX =
    s > 0 ? Math.pow(Math.max(0, 1 - Math.pow(s, sp.px)), 1 / sp.px) : 1;
  const capZ =
    s > 0 ? Math.pow(Math.max(0, 1 - Math.pow(s, sp.pz)), 1 / sp.pz) : 1;

  const zTop = lerp(sp.zLin, sp.zLab, lab);
  // Cingulum: a rounded prominence on the lingual cervical third of front teeth.
  const cingulum =
    1 + sp.cing * (1 - lab) * Math.exp(-Math.pow((t - 0.22) / 0.14, 2));
  const rz =
    cerv * contour * lerp(1, zTop, smooth(0.18, 1, t)) * cingulum * capZ;
  const rx =
    cerv *
    lerp(1, sp.xTop, smooth(0.5, 1, t)) *
    (1 - sp.linTaper * Math.pow(1 - lab, 1.5)) *
    capX;

  const x = ((sp.w / 2) * rx + inflate) * spow(c, sp.e);
  const zRaw = ((sp.d / 2) * rz + inflate) * spow(sn, sp.e);

  let y =
    t <= sp.tc
      ? sp.h * sp.hc * (t / sp.tc)
      : sp.h * (sp.hc + (1 - sp.hc) * Math.sin((s * Math.PI) / 2));
  if (s > 0) {
    if (sp.bumps.length) {
      let b = 0;
      for (const k of sp.bumps) {
        const dx = (x - k.x * sp.w) / k.sx;
        const dz = (zRaw - k.z * sp.d) / k.sz;
        b += k.a * Math.exp(-(dx * dx + dz * dz));
      }
      y += b * smooth(0, 0.35, s);
    }
    // Incisal edge: slightly lower at the corners than in the middle.
    if (sp.edge)
      y -=
        sp.edge * Math.pow(Math.abs(x) / (sp.w / 2), 2.2) * smooth(0, 0.5, s);
    y += inflate * smooth(0, 1, s);
  }

  const z = zRaw + sp.lean * sp.d * smooth(0, 1, Math.max(0, t));
  return out.set(x, y, z);
}

const CERVICAL = new THREE.Color("#E6D6BD");
const BODY = new THREE.Color("#F1EBDF");
const INCISAL = new THREE.Color("#E3E9EE");

export function crownGeometry(
  sp: Spec,
  opts: {
    inflate?: number;
    trim?: (theta: number) => number;
    colors?: boolean;
  } = {},
) {
  const { inflate = 0, trim = () => 0, colors = false } = opts;
  const nTheta = 40;
  const nT = 28;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const v = new THREE.Vector3();
  const tint = new THREE.Color();
  for (let j = 0; j <= nT; j++) {
    for (let i = 0; i < nTheta; i++) {
      const theta = (i / nTheta) * Math.PI * 2;
      const t = lerp(trim(theta), 1, j / nT);
      crownPoint(sp, t, theta, inflate, v);
      pos.push(v.x, v.y, v.z);
      if (colors) {
        // Warmer at the neck, cooler and slightly translucent towards the edge.
        tint
          .copy(CERVICAL)
          .lerp(BODY, smooth(0, 0.4, t))
          .lerp(INCISAL, smooth(0.78, 1, t) * 0.8);
        col.push(tint.r, tint.g, tint.b);
      }
    }
  }
  for (let j = 0; j < nT; j++) {
    for (let i = 0; i < nTheta; i++) {
      const a = j * nTheta + i;
      const b = j * nTheta + ((i + 1) % nTheta);
      const c = (j + 1) * nTheta + i;
      const d = (j + 1) * nTheta + ((i + 1) % nTheta);
      idx.push(a, c, b, b, c, d);
    }
  }
  // Close the tip with a fan on the last ring's centroid.
  const last = nT * nTheta;
  let cx = 0,
    cy = 0,
    cz = 0;
  for (let i = 0; i < nTheta; i++) {
    cx += pos[(last + i) * 3];
    cy += pos[(last + i) * 3 + 1];
    cz += pos[(last + i) * 3 + 2];
  }
  const centre = pos.length / 3;
  pos.push(cx / nTheta, cy / nTheta, cz / nTheta);
  if (colors) col.push(INCISAL.r, INCISAL.g, INCISAL.b);
  for (let i = 0; i < nTheta; i++)
    idx.push(last + i, centre, last + ((i + 1) % nTheta));

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (colors) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ */
/* Arch                                                                */
/* ------------------------------------------------------------------ */

const HW = 27; // half width at the last molar
const DEPTH = 44; // incisors to last molars
const POWER = 2.2;
export const PIVOT_Z = 20; // arch centre, subtracted so the model spins on itself

const archPoint = (s: number) =>
  new THREE.Vector3(
    HW * s,
    0,
    DEPTH * (1 - Math.pow(Math.abs(s), POWER)) - PIVOT_Z,
  );

const archTangent = (s: number) =>
  new THREE.Vector3(
    HW,
    0,
    -DEPTH * POWER * Math.pow(Math.abs(s), POWER - 1) * Math.sign(s),
  ).normalize();

/** The arch addressed by signed arc length from the midline (mm). */
export function makeArch() {
  const N = 600;
  const table: number[] = [0];
  let prev = archPoint(0);
  for (let i = 1; i <= N; i++) {
    const p = archPoint(i / N);
    table.push(table[i - 1] + p.distanceTo(prev));
    prev = p;
  }
  const total = table[N];
  const sAt = (len: number) => {
    let lo = 0,
      hi = N;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (table[mid] < len) lo = mid;
      else hi = mid;
    }
    const f = (len - table[lo]) / Math.max(1e-6, table[hi] - table[lo]);
    return (lo + f) / N;
  };
  const tangentAt = (L: number) => {
    const side = L < 0 ? -1 : 1;
    return archTangent(side * sAt(Math.min(Math.abs(L), total)));
  };
  const pointAt = (L: number) => {
    const side = L < 0 ? -1 : 1;
    const len = Math.abs(L);
    if (len <= total) return archPoint(side * sAt(len));
    // Past the last molar: continue straight along the end tangent.
    return archPoint(side).addScaledVector(
      archTangent(side),
      side * (len - total),
    );
  };
  return { total, pointAt, tangentAt };
}

type Arch = ReturnType<typeof makeArch>;

type Placed = {
  kind: Kind;
  spec: Spec;
  matrix: THREE.Matrix4;
  normal: THREE.Vector3;
  /** Signed arc length of the tooth centre, and half its mesio-distal span. */
  L: number;
  half: number;
};

export function placeTeeth(arch: Arch, lower = false): Placed[] {
  const size = (k: Kind) =>
    lower
      ? {
          central: 5.4,
          lateral: 5.9,
          canine: 6.7,
          pm1: 7,
          pm2: 7.2,
          m1: 11,
          m2: 10.1,
        }[k]
      : SPECS[k].w;
  const sumW = HALF.reduce((acc, k) => acc + size(k), 0);
  const k = arch.total / sumW;
  const build = (side: 1 | -1) => {
    let run = 0;
    const list: Placed[] = [];
    for (const kind of HALF) {
      const base = { ...SPECS[kind], w: size(kind) };
      if (lower && (kind === "central" || kind === "lateral")) {
        base.h = 9.4;
        base.lean = 0.08;
      }
      const spec: Spec = { ...base, w: base.w * k * 0.985 }; // tiny embrasure between crowns
      const L = side * (run + (base.w * k) / 2);
      run += base.w * k;
      const p = arch.pointAt(L);
      const t = arch.tangentAt(L);
      const n = new THREE.Vector3(-t.z, 0, t.x); // outward (labial / buccal)
      const m = new THREE.Matrix4()
        .makeBasis(t, new THREE.Vector3(0, 1, 0), n)
        .setPosition(p);
      list.push({
        kind,
        spec,
        matrix: m,
        normal: n,
        L,
        half: (base.w * k) / 2,
      });
    }
    return list;
  };
  // Order: right second molar … right central | left central … left second molar.
  return [...build(-1).reverse(), ...build(1)];
}

/* ------------------------------------------------------------------ */
/* Gingiva                                                             */
/* ------------------------------------------------------------------ */

/**
 * Soft tissue swept along the arch. Each cross-section is a closed profile:
 * labial wall with root eminence, free gingival margin hugging the tooth neck,
 * interdental crest, palatal margin and palatal slope. The margin is scalloped:
 * lowest at the middle of each tooth, rising into a papilla at every contact.
 */
export function gumGeometry(placed: Placed[], arch: Arch) {
  const EXT = 5.5; // tissue behind the last molar
  const STEP = 0.45;
  const RING = 30;
  const pos: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  let rings = 0;

  for (let L = -arch.total - EXT; L <= arch.total + EXT + 1e-6; L += STEP) {
    const p = arch.pointAt(L);
    const t = arch.tangentAt(L);
    const n = new THREE.Vector3(-t.z, 0, t.x);

    let best = placed[0];
    let bestGap = Infinity;
    for (const pl of placed) {
      const gap = Math.abs(L - pl.L) - pl.half;
      if (gap < bestGap) {
        bestGap = gap;
        best = pl;
      }
    }
    const sp = best.spec;
    const a = Math.min(1, Math.abs((L - best.L) / best.half)); // 0 mid-tooth … 1 at the contact
    const over = Math.max(0, Math.abs(L) - arch.total) / EXT; // 0 … 1 behind the last molar
    const end = 1 - smooth(0, 1, over);

    // Half depth of the tooth neck at this position along the tooth.
    const neck =
      (sp.d / 2) *
      0.78 *
      Math.pow(Math.max(0, 1 - Math.pow(a, 2 / sp.e)), sp.e / 2);
    // The tissue follows the necks but never dives deep between them: the
    // interdental groove stays shallow, as in healthy gingiva.
    const neckMid = (sp.d / 2) * 0.78;
    const offL = Math.max(neckMid * 0.74, neck + 0.4) * (0.35 + 0.65 * end);
    const offP =
      Math.max(neckMid * 0.7, neck * (1 - sp.linTaper * 0.5) + 0.4) *
      (0.35 + 0.65 * end);
    const yM = sp.h * 0.24 * Math.pow(a, 2.4) * end - 3.5 * (1 - end); // scalloped margin
    const eminence = 0.32 * (1 - a * a) * end; // root prominence under each crown
    const base = -5.2;

    const profile: [number, number][] = [
      [offL + 2.3 * end + 0.7, base],
      [offL + 1.9 * end + 0.6, -4.8],
      [offL + 0.95 + eminence, -2.2],
      [offL + 0.45, yM - 0.9],
      [offL + 0.05, yM - 0.12],
      [offL - 0.55, yM],
      [0, yM - 0.25],
      [-offP + 0.55, yM],
      [-offP - 0.05, yM - 0.12],
      [-offP - 0.5, yM - 1.0],
      [-offP - 1.7 * end - 0.5, -3.0],
      [-offP - 2.9 * end - 0.7, -5.6],
      [-offP - 3.3 * end - 0.8, base],
    ];
    const curve = new THREE.CatmullRomCurve3(
      profile.map(([r, y]) =>
        p.clone().addScaledVector(n, r).addScaledVector(up, y),
      ),
      true,
      "centripetal",
    );
    const ring = curve.getSpacedPoints(RING);
    for (let j = 0; j < RING; j++) pos.push(ring[j].x, ring[j].y, ring[j].z);
    rings++;
  }

  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < RING; j++) {
      const a = i * RING + j;
      const b = i * RING + ((j + 1) % RING);
      const c = (i + 1) * RING + j;
      const d = (i + 1) * RING + ((j + 1) % RING);
      idx.push(a, c, b, b, c, d);
    }
  }
  // Close both ends.
  for (const r of [0, rings - 1]) {
    let cx = 0,
      cy = 0,
      cz = 0;
    for (let j = 0; j < RING; j++) {
      cx += pos[(r * RING + j) * 3];
      cy += pos[(r * RING + j) * 3 + 1];
      cz += pos[(r * RING + j) * 3 + 2];
    }
    const centre = pos.length / 3;
    pos.push(cx / RING, cy / RING, cz / RING);
    for (let j = 0; j < RING; j++) {
      const a = r * RING + j;
      const b = r * RING + ((j + 1) % RING);
      if (r === 0) idx.push(centre, a, b);
      else idx.push(centre, b, a);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
