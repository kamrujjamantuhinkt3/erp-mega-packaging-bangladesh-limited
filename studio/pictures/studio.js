// A small photo studio: one shadow-casting lamp, moved a little for every exposure, and all the
// exposures added up. That gives a big soft lamp, a soft sky, contact shadows and clean edges.
import * as THREE from 'three';
export { THREE };

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export function makeStudio(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = true;
  const gl = renderer.getContext(); gl.getExtension('EXT_float_blend');

  // what shiny things reflect: a white room with a large lamp on the left and a strip on the right
  const room = new THREE.Scene(); room.background = new THREE.Color(0.2, 0.22, 0.26);
  const panel = (w, h, x, y, z, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  panel(8, 6, -8, 8, 4, 4.6); panel(2.6, 9, 10, 4, 1, 2.6); panel(11, 2.4, 0, 9, -7, 2.4); panel(40, 40, 0, -9, 0, 0.42);
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(room, 0.02, 0.1, 100).texture;

  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = (fragment, uniforms, extra = {}) => { const s = new THREE.Scene(); const m = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v;' + fragment, ...extra }); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return { s, m }; };
  const add = quad('uniform sampler2D t; uniform float w; void main(){ gl_FragColor = vec4(min(texture2D(t, v).rgb, vec3(6.)) * w, w); }', { t: { value: null }, w: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  const out = quad(`uniform sampler2D t; uniform float sat; uniform float gain;
    float s(float x){ return x <= .0031308 ? 12.92*x : 1.055*pow(x, 1./2.4) - .055; }
    float shoulder(float x){ const float k = .82; return x <= k ? x : k + (1.-k) * (1. - exp(-(x-k)/(1.-k))); }
    void main(){ vec4 a = texture2D(t, v); vec3 c = a.rgb / a.a * gain; float l = dot(c, vec3(.2126,.7152,.0722)); c = max(mix(vec3(l), c, sat), 0.);
      gl_FragColor = vec4(s(shoulder(c.r)), s(shoulder(c.g)), s(shoulder(c.b)), 1.); }`, { t: { value: null }, sat: { value: 1.06 }, gain: { value: 1.1 } });

  let W = 0, H = 0, rtScene, rtAcc;
  function size(w, h) { if (w === W && h === H) return; W = w; H = h; renderer.setPixelRatio(1); renderer.setSize(w, h, true); rtScene?.dispose(); rtAcc?.dispose();
    rtScene = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace }); rtAcc = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }

  // set: { scene, camera, focus: Vector3, radius, lens, key: {dir:[x,y,z], soft, power}, sky }
  function shoot(set, samples = 192) {
    const [FW, FH, OX, OY] = set.part || [W, H, 0, 0];   // the whole picture, and where this part of it starts
    const { scene, camera, focus, radius = 7, lens = 0.02, key = {}, sky = 0.31 } = set;
    const kd = new THREE.Vector3(...(key.dir || [-0.56, 0.88, 0.7])).normalize(); const soft = key.soft ?? 0.2; const keyPart = key.power ?? 0.66;
    if (!set.lamp) {
      const lamp = set.lamp = new THREE.DirectionalLight(0xffffff, 1); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048);
      Object.assign(lamp.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: 0.1, far: radius * 6 }); lamp.shadow.camera.updateProjectionMatrix();
      lamp.shadow.bias = -0.0002; lamp.shadow.normalBias = 0.003; lamp.shadow.radius = 1.4; scene.add(lamp, lamp.target);
      const bounce = new THREE.HemisphereLight(0x000000, 0xdfe8f5, 0.9); scene.add(bounce);
    }
    scene.environment = env; const lamp = set.lamp; const mid = set.center || focus; lamp.target.position.copy(mid);
    camera.aspect = FW / FH; camera.updateProjectionMatrix();
    const home = camera.position.clone(); const look = set.look || focus; if (!set.fixed) camera.lookAt(look); camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const focusD = focus.clone().sub(home).length();
    const a = new THREE.Vector3(1, 0, 0).cross(kd).normalize(), b = kd.clone().cross(a);
    renderer.setRenderTarget(rtAcc); renderer.setClearColor(0, 0); renderer.clear();
    const nKey = Math.round(samples * 0.42);
    for (let i = 0; i < samples; i++) {
      const u = halton(i + 1, 2), v = halton(i + 1, 3); const dir = new THREE.Vector3();
      if (i < nKey) { const r = Math.sqrt(halton(i + 1, 2)) * soft, t = 6.28318 * halton(i + 1, 3); dir.copy(kd).addScaledVector(a, r * Math.cos(t)).addScaledVector(b, r * Math.sin(t)).normalize(); lamp.color.setRGB(1, 0.985, 0.955); lamp.intensity = keyPart * Math.PI / kd.y * samples / nKey; }
      else { const j = i - nKey + 1; const y = halton(j, 2) * 0.97 + 0.03, t = 6.28318 * halton(j, 3), r = Math.sqrt(1 - y * y); dir.set(r * Math.cos(t), y, r * Math.sin(t)); lamp.color.setRGB(0.955, 0.985, 1.03); lamp.intensity = sky * 2 * Math.PI * samples / (samples - nKey); }
      lamp.position.copy(mid).addScaledVector(dir, radius * 3);
      const jx = halton(i + 1, 5) - 0.5, jy = halton(i + 1, 7) - 0.5; camera.setViewOffset(FW, FH, OX + jx * 1.15, OY + jy * 1.15, W, H);
      if (lens) { const lr = Math.sqrt(halton(i + 1, 11)) * lens, lt = 6.28318 * halton(i + 1, 13); camera.position.copy(home).addScaledVector(right, lr * Math.cos(lt)).addScaledVector(up, lr * Math.sin(lt));
        // keep the plane of focus still: turn the camera by the same small shift
        camera.lookAt(look); }
      renderer.setRenderTarget(rtScene); renderer.setClearColor(set.clear ?? 0xffffff, 1); renderer.clear(); renderer.render(scene, camera);
      add.m.uniforms.t.value = rtScene.texture; add.m.uniforms.w.value = 1; renderer.autoClear = false; renderer.setRenderTarget(rtAcc); renderer.render(add.s, quadCam); renderer.autoClear = true;
    }
    camera.position.copy(home); camera.clearViewOffset(); 
    out.m.uniforms.t.value = rtAcc.texture; renderer.setRenderTarget(null); renderer.render(out.s, quadCam);  gl.finish();
  }
  return { renderer, size, shoot, env, out };
}
