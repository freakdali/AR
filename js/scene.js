// Shared scene code for the editor (index.html) and the viewer (view.html).
// Units: the artwork is 1 unit wide, centred at the origin, facing +Z.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// One Euro filter presets for MindAR. Higher beta = less lag when the phone moves.
export const TRACKING = {
  responsive: {label: 'Responsive (recommended)', filterMinCF: 0.001, filterBeta: 1000, warmupTolerance: 2, missTolerance: 5},
  balanced:   {label: 'Balanced',                 filterMinCF: 0.0005, filterBeta: 100, warmupTolerance: 3, missTolerance: 5},
  steady:     {label: 'Steady (more lag)',        filterMinCF: 0.0001, filterBeta: 10,  warmupTolerance: 5, missTolerance: 5},
};
export function trackingOptions(key){
  const t = TRACKING[key] || TRACKING.responsive;
  return {filterMinCF: t.filterMinCF, filterBeta: t.filterBeta, warmupTolerance: t.warmupTolerance, missTolerance: t.missTolerance};
}

export function makeContentRoot(){
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight(0xffffff, 0x555566, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(0.5, 1, 1.5); g.add(sun);
  return g;
}

export const readT = o => ({p: o.position.toArray(), q: o.quaternion.toArray(), s: o.scale.toArray()});
export function applyT(o, t){
  if (!t) return;
  o.position.fromArray(t.p); o.quaternion.fromArray(t.q); o.scale.fromArray(t.s);
}

export function fitModel(root, size){
  const box = new THREE.Box3().setFromObject(root);
  const dim = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const s = size / Math.max(dim.x, dim.y, dim.z, 1e-6);
  root.position.sub(mid); root.position.y += dim.y / 2;
  const inner = new THREE.Group(); inner.add(root); inner.scale.setScalar(s);
  const holder = new THREE.Group(); holder.add(inner);
  return holder;
}

function plane(tex, aspect){
  return new THREE.Mesh(new THREE.PlaneGeometry(1, aspect),
    new THREE.MeshBasicMaterial({map: tex, transparent: true, side: THREE.DoubleSide, toneMapped: false}));
}

// Video layer. With a known aspect it builds at once (needed on iPhone, which
// loads no video data before a tap); without one it waits for the metadata.
export function videoLayer(url, aspect){
  const v = document.createElement('video');
  v.src = url; v.loop = true; v.muted = true; v.playsInline = true;
  v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto';
  const build = a => {
    const tex = new THREE.VideoTexture(v); tex.colorSpace = THREE.SRGBColorSpace;
    const obj = plane(tex, a); obj.position.z = 0.005;
    return {obj, video: v, aspect: a};
  };
  if (aspect) return Promise.resolve(build(aspect));
  return new Promise((res, rej) => {
    v.addEventListener('loadedmetadata', () => res(build(v.videoHeight / v.videoWidth || 1)), {once: true});
    v.addEventListener('error', () => rej(new Error('This video format cannot be played. Use an MP4 (H.264) file.')), {once: true});
  });
}

const gltf = new GLTFLoader();
export async function modelLayer(url){
  const res = await gltf.loadAsync(url);
  const obj = fitModel(res.scene, 0.5);
  let mixer = null;
  if (res.animations.length){ mixer = new THREE.AnimationMixer(res.scene); res.animations.forEach(a => mixer.clipAction(a).play()); }
  return {obj, tick: dt => mixer?.update(dt)};
}

export function demoAnimLayer(){
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const obj = plane(tex, 1);
  let t = 0;
  return {obj, tick: dt => {
    t += dt; g.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 6; i++){
      const k = (t * 0.5 + i / 6) % 1;
      g.strokeStyle = `rgba(255,79,0,${1 - k})`; g.lineWidth = 14 * (1 - k) + 2;
      g.beginPath(); g.arc(256, 256, 20 + k * 230, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#ff4f00'; g.beginPath(); g.arc(256, 256, 40 + 12 * Math.sin(t * 4), 0, Math.PI * 2); g.fill();
    tex.needsUpdate = true;
  }};
}

export function demoObjLayer(){
  const mesh = new THREE.Mesh(new THREE.TorusKnotGeometry(0.5, 0.17, 160, 24),
    new THREE.MeshStandardMaterial({color: 0xff4f00, metalness: .3, roughness: .35}));
  const obj = fitModel(mesh, 0.4);
  return {obj, tick: dt => { mesh.rotation.y += dt * 0.8; }};
}

// Build a saved layer from project.json; `base` is the project's folder URL.
export async function layerFromSpec(spec, base, v){
  let L;
  if (spec.type === 'video') L = await videoLayer(base + spec.file + (v ? '?v=' + v : ''), spec.aspect);
  else if (spec.type === 'model') L = await modelLayer(base + spec.file + (v ? '?v=' + v : ''));
  else if (spec.type === 'demo-anim') L = demoAnimLayer();
  else L = demoObjLayer();
  applyT(L.obj, spec.t);
  return L;
}
