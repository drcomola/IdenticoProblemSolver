import * as T from "three";
import { placeTeeth, makeArch } from "./anatomy";

type Arch = ReturnType<typeof makeArch>;
type Teeth = ReturnType<typeof placeTeeth>;
const smooth = T.MathUtils.smoothstep;
const lerp = T.MathUtils.lerp;
const { sin, cos, abs, PI } = Math;

// Local deviations in millimetres and radians, illustrative only.
export const deviation = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
  [0.4, 0, 0.03],
  [1.2, 0.35, 0.27],
  [-2.8, -1.15, -0.48],
  [1.55, 0.55, 0.37],
  [-1.4, -0.64, -0.34],
  [2.5, 0.87, 0.49],
  [-0.9, -0.35, -0.2],
  [-0.5, 0, 0.06],
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
];

// One continuous, open mould. Each cross section runs from the outer
// scalloped margin over the incisal edge / cusps to the palatal margin.
export function makeTray(arch: Arch, teeth: Teeth) {
  const N = 32,
    M = 48,
    cols = N * teeth.length;
  const index: number[] = [],
    edge: number[] = [],
    rest: number[] = [],
    crowded: number[] = [];
  const vec = new T.Vector3(),
    normal = new T.Vector3();
  for (let i = 0; i <= cols; i++) {
    const k = Math.min(13, Math.floor(i / N)),
      u = 2 * (i / N - k) - 1;
    const t = teeth[k],
      sp = t.spec,
      L = t.L + t.half * u;
    const center = arch.pointAt(L),
      tan = arch.tangentAt(L);
    normal.set(-tan.z, 0, tan.x);
    const side = abs(u),
      end = (k === 0 && u < 0) || (k === 13 && u > 0);
    const valley = side ** 5;
    const h =
      sp.h +
      0.54 -
      valley * (sp.edge ? 0.9 : 1.04) -
      (t.kind === "canine" ? 1.5 * u * u : 0);
    const neck = sp.h * (0.028 + 0.235 * side ** 2.45);
    const narrowing = end
      ? Math.sqrt(Math.max(0.0005, 1 - u * u))
      : 1 - 0.29 * valley - 0.035 * u * u;
    const d = (sp.d * 0.5 + 0.48) * narrowing;
    const [dz, dy, angle] = deviation[k];
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * PI;
      const q = cos(a);
      // Superelliptic section, with a rounder edge on posterior crowns.
      const yNorm = sin(a) ** 0.72,
        zNorm = Math.sign(q) * abs(q) ** (sp.edge ? 0.52 : 0.6);
      const f = smooth(yNorm, 0.09, 1);
      let z =
        zNorm *
          d *
          (0.86 +
            0.21 * sin(yNorm * PI) -
            f * (sp.edge ? (q < 0 ? 0.45 : 0.31) : 0.04)) +
        sp.lean * sp.d * f;
      let y = lerp(neck, h, yNorm);
      if (sp.bumps.length) {
        for (const b of sp.bumps) {
          const x = (u * t.half - b.x * sp.w) / b.sx,
            v = (z - b.z * sp.d) / b.sz;
          y +=
            b.a * Math.exp(-x * x - v * v) * smooth(yNorm, 0.55, 0.96) * 0.88;
        }
      }
      if (end) y = lerp(neck, y, Math.pow(narrowing, 0.32));
      // Delicate ridge at the trim line to give the sheet visible thickness.
      z +=
        Math.sign(q) * 0.085 * Math.exp(-Math.pow((yNorm - 0.095) / 0.045, 2));
      vec.copy(center).addScaledVector(normal, z);
      vec.y = y;
      rest.push(vec.x, vec.y, vec.z);
      vec
        .addScaledVector(normal, dz - u * t.half * sin(angle))
        .addScaledVector(tan, z * sin(angle));
      crowded.push(vec.x, vec.y + dy, vec.z);
      edge.push(Math.min(j, M - j), Math.min(i, cols - i));
      if (i < cols && j < M) {
        const b = i * (M + 1) + j,
          c = b + M + 1;
        index.push(b, c, b + 1, c, c + 1, b + 1);
      }
    }
  }
  // Smooth neighbouring slices across contacts, preserving the cusps.
  function relax(coords: number[], passes: number) {
    const stride = (M + 1) * 3;
    for (let p = 0; p < passes; p++) {
      const next = coords.slice();
      for (let i = stride; i < coords.length - stride; i++)
        next[i] =
          0.25 * coords[i - stride] +
          0.5 * coords[i] +
          0.25 * coords[i + stride];
      coords = next;
    }
    const g = new T.BufferGeometry();
    g.setIndex(index);
    g.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
    g.computeVertexNormals();
    return g;
  }
  const g = relax(rest, 8),
    start = relax(crowded, 10);
  g.setAttribute("margin", new T.Float32BufferAttribute(edge, 2));
  g.morphAttributes.position = [
    start.getAttribute("position") as T.BufferAttribute,
  ];
  g.morphAttributes.normal = [
    start.getAttribute("normal") as T.BufferAttribute,
  ];
  return g;
}

// Analytic studio softboxes, grazing reflection, rim and refracted fill.
// The shader runs on both sides of the same deforming surface.
export function glass() {
  return new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: {
      strength: { value: 1 },
      lightAngle: { value: 0 },
      seat: { value: 0 },
    },
    vertexShader: `
    #include <common>
    #include <morphtarget_pars_vertex>
    attribute vec2 margin;
    varying vec3 n,v;
    varying vec2 trim;
    void main(){
      #include <morphinstance_vertex>
      #include <beginnormal_vertex>
      #include <morphnormal_vertex>
      #include <begin_vertex>
      #include <morphtarget_vertex>
      vec4 mv=modelViewMatrix*vec4(transformed,1.);
      n=normalMatrix*objectNormal;
      v=-mv.xyz;trim=margin;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    varying vec3 n,v;
    varying vec2 trim;
    uniform float strength,lightAngle,seat;
    float strip(float v,float w,float b){return 1.-smoothstep(w,w+b,abs(v));}
    void main(){
      vec3 N=normalize(n), V=normalize(v);
      if(dot(N,V)<0.)N=-N;
      float c=clamp(dot(N,V),0.,1.);
      float fr=pow(1.-c,3.);
      vec3 r=reflect(-V,N);
      vec3 t=refract(-V,N,.668);
      float rim=1.-smoothstep(.0,1.25,min(trim.x,trim.y));
      float a=lightAngle*.46;
      float x=r.x*cos(a)-r.z*sin(a);
      float u=x+.18*r.y;
      float soft=strip(u+.56,.082,.14)*smoothstep(-.4,.48,r.y);
      float key=strip(u+.68,.016,.028)*smoothstep(-.3,.24,r.y)
              +strip(r.y-.78+.19*x,.027,.063)*(.55+.45*r.z)
              +strip(u-.37,.028,.095)*smoothstep(-.2,.72,r.z);
      float fill=strip(r.y+.53-.18*x,.014,.042)*(.6-.33*x);
      float gold=strip(r.y+.81+.12*x,.009,.038)*smoothstep(-.95,.35,x);
      float caustic=strip(t.x+.19*t.y-.24,.015,.11);
      float gleam=.085+.21*soft+.72*key+.56*fill+.37*gold+.46*rim+.79*fr;
      vec3 rgb=mix(vec3(.012,.065,.17),vec3(.11,.38,.72),.5+.45*r.y);
      rgb+=vec3(.12,.29,.49)*caustic;
      rgb+=vec3(.44,.77,1.)*(soft*.73+fill*.93+fr*1.4+rim*.98);
      rgb+=vec3(1.,.98,.97)*key*1.24+vec3(1.,.65,.35)*gold*1.68;
      float alpha=min(.99,gleam+.105)*(gl_FrontFacing?1.:.76);
      gl_FragColor=vec4(rgb,alpha*strength*(1.-seat*.36));
      #include <colorspace_fragment>
    }`,
  });
}
