import * as T from "three";
import { makeArch, placeTeeth, crownGeometry, gumGeometry } from "./anatomy";

import { deviation, glass, makeTray } from "./tray";
// x, y, roll, framing and vertical translation for each content chapter.
const poses = [
  [0.36, -0.26, 0.205, 1.08, 5.6],
  [0.075, 0.28, -0.075, 0.9, 2.4],
  [-0.48, 0.08, 0.04, 0.94, -1.7],
  [-0.79, -0.29, -0.08, 0.9, -2.5],
  [-0.35, 0.44, 0.11, 0.95, -0.7],
  [0.1, -0.38, -0.09, 1, 2.8],
  [-0.44, 0.15, 0.035, 0.97, -0.7],
  [-0.068, -0.1, 0, 1.01, -0.4],
];
const smooth = T.MathUtils.smoothstep;
export function mount(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1.5, 1, 300);
  camera.position.z = 120;
  const group = new T.Group();
  scene.add(group);
  const model = new T.Group();
  model.rotation.z = Math.PI;
  group.add(model);
  const arch = makeArch(),
    placed = placeTeeth(arch);
  const gum = new T.Mesh(
    gumGeometry(placed, arch),
    new T.MeshPhongMaterial({
      color: 0x2a6088,
      specular: 0x294058,
      shininess: 48,
      side: T.DoubleSide,
    }),
  );
  model.add(gum);
  const enamel = new T.MeshPhongMaterial({
    vertexColors: true,
    specular: 0x41475a,
    shininess: 42,
    side: T.DoubleSide,
  });
  const shell = glass();
  const tray = new T.Mesh(makeTray(arch, placed), shell);
  tray.renderOrder = 10;
  model.add(tray);
  const crowns = new T.Group();
  model.add(crowns);
  enamel.transparent = true;
  gum.material.transparent = true;
  gum.material.color.setHex(0x3e799e);
  gum.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float edgeDepth;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nedgeDepth=position.y;",
      );
    shader.fragmentShader =
      "varying float edgeDepth;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "diffuseColor.a*=smoothstep(-5.4,-1.7,edgeDepth);\n#include <opaque_fragment>",
      );
  };
  crowns.add(gum);
  const units = placed.map(({ spec, matrix }, unitsIndex) => {
    const seat = new T.Group(),
      tooth = new T.Group();
    matrix.decompose(seat.position, seat.quaternion, seat.scale);
    crowns.add(seat);
    seat.add(tooth);
    const crown = new T.Mesh(
      crownGeometry(spec, { colors: true, trim: () => -0.31 }),
      enamel,
    );
    tooth.scale.x = [
      1.01, 1.02, 1.04, 1.07, 1.12, 1.19, 1.23, 1.23, 1.19, 1.12, 1.07, 1.04,
      1.02, 1.01,
    ][unitsIndex];
    tooth.add(crown);
    return tooth;
  });
  // The opposing arch enters only in the final frontal view.
  const lower = new T.Group();
  const opposing = enamel.clone(),
    tissue = gum.material.clone();
  tissue.onBeforeCompile = gum.material.onBeforeCompile;
  const mandibular = placeTeeth(arch, true);
  lower.scale.set(0.912, 1, 0.92);
  lower.add(new T.Mesh(gumGeometry(mandibular, arch), tissue));
  mandibular.forEach(({ spec, matrix }, i) => {
    const crown = new T.Mesh(
      crownGeometry(spec, { colors: true, trim: () => -0.18 }),
      opposing,
    );
    matrix.decompose(crown.position, crown.quaternion, crown.scale);
    crown.scale.x = i >= 5 && i <= 8 ? 1.18 : 1.07;
    lower.add(crown);
  });
  group.add(lower);
  scene.add(new T.HemisphereLight(0xe4f6ff, 0xaac6e8, 1.32));
  for (const [x, y, z, c, i] of [
    [-45, 25, 55, 0xfffcf4, 1.76],
    [40, -35, 15, 0x88ceff, 1.28],
    [5, 30, -30, 0x9bdcff, 2.1],
  ]) {
    const light = new T.DirectionalLight(c, i);
    light.position.set(x, y, z);
    scene.add(light);
  }

  let width = 0,
    height = 0;
  const point = new T.Vector3();
  const axes: number[] = [];
  camera.updateMatrixWorld();
  // Determine frame limits using surface samples in the current pose.
  // Keeps the entire arch visible even on short screens and manual rotation.
  const extent = new T.Box3();
  const projection = new T.Matrix4();
  const ndc = new T.Vector3();
  const parts: T.Mesh[] = [];
  group.traverse((o) => {
    if (o instanceof T.Mesh) parts.push(o);
  });
  function fit() {
    group.position.x = 0;
    group.updateMatrixWorld(true);
    extent.makeEmpty();
    for (const mesh of parts) {
      if (
        mesh === tray
          ? !tray.visible
          : mesh.parent === lower
            ? !lower.visible
            : !crowns.visible
      )
        continue;
      projection
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(mesh.matrixWorld);
      const positions = mesh.geometry.attributes.position;
      for (
        let j = 0;
        j < positions.count;
        j += mesh === tray ? 37 : mesh.geometry === gum.geometry ? 53 : 49
      ) {
        if (mesh === tray) mesh.getVertexPosition(j, ndc);
        else ndc.fromBufferAttribute(positions, j);
        ndc.applyMatrix4(projection);
        if (mesh.parent === lower) ndc.multiplyScalar(opposing.opacity);
        if (mesh !== tray && mesh.parent !== lower)
          ndc.multiplyScalar(enamel.opacity);
        extent.expandByPoint(ndc);
      }
    }
    const { max, min } = extent;
    const dx = (max.x + min.x) / 2,
      dy = (max.y + min.y) / 2;
    const factor = Math.min(1, 1.78 / (max.x - min.x), 1.69 / (max.y - min.y));
    const half = 120 / camera.projectionMatrix.elements[0];
    group.scale.multiplyScalar(factor);
    group.position.x = -dx * half * 0.91 * factor;
    group.position.y =
      (group.position.y - ((dy * half) / camera.aspect) * 0.92) * factor;
  }
  function paint(p: number, turn: number, tilt: number, time: number) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return axes;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      const half = Math.max(36, (24 * w) / h);
      camera.aspect = w / h;
      camera.fov =
        2 * T.MathUtils.radToDeg(Math.atan(half / camera.aspect / 120));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    const a = Math.min(6, Math.floor(p)),
      fraction = smooth(p - a, 0, 1);
    const [pitch, yaw, roll, zoom, lift] = poses[a].map((x, i) =>
      T.MathUtils.lerp(x, poses[a + 1][i], fraction),
    );
    const show = smooth(p, 0.36, 0.95),
      seat = smooth(p, 1.05, 2.18);
    const irregular = 1 - smooth(p, 2, 6.17),
      close = smooth(p, 6.05, 7);
    crowns.visible = show > 0;
    enamel.opacity = show;
    gum.material.opacity = show * 0.94;
    const distance = 16 * (1 - seat);
    crowns.position.y = -distance * 0.59;
    tray.position.y = distance * 0.41 * show;
    tray.morphTargetInfluences![0] = irregular * smooth(p, 0, 1);
    tray.visible = p < 6.73;
    shell.uniforms.strength.value = 1 - smooth(p, 6.05, 6.73);
    shell.uniforms.lightAngle.value = Math.sin(time * 0.6) + turn;
    shell.uniforms.seat.value = seat;
    units.forEach((tooth, i) => {
      const [z, y, angle] = deviation[i];
      tooth.position.set(0, y * irregular, z * irregular * 0.32);
      tooth.rotation.x = z * irregular * 0.075;
      tooth.rotation.y = angle * irregular;
    });
    model.position.y = 8.5 * close;
    lower.visible = close > 0;
    lower.position.set(0, -17 + 8.2 * close, -0.45);
    opposing.opacity = close;
    tissue.opacity = close * 0.94;
    group.rotation.set(
      pitch + tilt + 0.026 * Math.sin(time * 0.55),
      yaw + turn + 0.06 * Math.sin(time * 0.39),
      roll + 0.022 * Math.sin(time * 0.47),
      "ZXY",
    );
    group.scale.setScalar(zoom);
    group.position.y = lift + 0.45 * Math.sin(time * 0.8);
    fit();
    renderer.render(scene, camera);
    // Pin each hotspot to the deformed labial surface in screen space.
    for (let i = 0; i < 14; i++) {
      const index = (i * 32 + 16) * 49 + 5;
      tray.getVertexPosition(index, point);
      point.applyMatrix4(tray.matrixWorld).project(camera);
      axes[2 * i] = (point.x + 1) * w * 0.5;
      axes[2 * i + 1] = (1 - point.y) * h * 0.5;
    }
    return axes;
  }
  return {
    paint,
    dispose() {
      scene.traverse((m) => {
        if (m instanceof T.Mesh) m.geometry.dispose();
      });
      tissue.dispose();
      opposing.dispose();
      gum.material.dispose();
      enamel.dispose();
      shell.dispose();
      renderer.dispose();
    },
  };
}
