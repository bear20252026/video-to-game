// Loads every fal-generated asset (textures, GLB models, audio) with a progress callback.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js?v=20261202a';

const TEX = {
  brass: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/brass.jpg',
  floor: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/floor_inlay.jpg',
  hall: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/hall_wall.jpg',
  clock: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/clock_face.jpg',
  handHour: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/hand_hour.webp',
  handMinute: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/hand_minute.webp',
  backplate: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/backplate.jpg',
  wood: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/wood.jpg',
  stone: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/stone.jpg',
  fabric: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/fabric.jpg',
  env: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/env.jpg',
  vault: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/vault_door.jpg',
  rays: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/tex/rays.jpg',
};
const DATA_TEX = new Set([]); // none: every texture is colour data

const MODELS = {
  thief: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/models/thief.glb',
  slab: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/models/slab.glb',
  lever: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/models/lever.glb',
  gem: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/models/gem.glb',
  treasure: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/models/treasure.glb',
};

export const SOUNDS = {
  music: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/music.mp3',
  jump: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/jump.mp3',
  land: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/land.mp3',
  lever: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/lever.mp3',
  leverUp: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/lever_release.mp3',
  gate: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/gate.mp3',
  gem: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/gem.mp3',
  bonk: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/bonk.mp3',
  respawn: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/respawn.mp3',
  swoosh: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/swoosh.mp3',
  bell: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/bell.mp3',
  vault: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/vault.mp3',
  win: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/win.mp3',
  tick: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/tick.mp3',
  bridge: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/bridge.mp3',
  join: 'https://cdn.cloudbear.cloud/v2g/gallery/clockwork-heist/game/assets/audio/join.mp3',
};

export async function loadAssets(renderer, onProgress = () => {}) {
  const total = Object.keys(TEX).length + Object.keys(MODELS).length + Object.keys(SOUNDS).length;
  let done = 0;
  const tick = () => { done++; onProgress(done / total); };
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const tl = new THREE.TextureLoader();
  const tex = {};
  const texJobs = Object.entries(TEX).map(([k, url]) =>
    tl.loadAsync(url).then((t) => {
      t.colorSpace = DATA_TEX.has(k) ? THREE.NoColorSpace : THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, maxAniso);
      tex[k] = t;
    }).catch((e) => { console.warn('texture missing', url, e?.message || e); tex[k] = null; }).finally(tick));

  const gl = new GLTFLoader();
  const models = {};
  const modelJobs = Object.entries(MODELS).map(([k, url]) =>
    gl.loadAsync(url).then((g) => { models[k] = g; })
      .catch((e) => { console.warn('model missing', url, e?.message || e); models[k] = null; }).finally(tick));

  const audio = {};
  const audioJobs = Object.entries(SOUNDS).map(([k, url]) =>
    fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { audio[k] = b; })
      .catch(() => { audio[k] = null; }).finally(tick));

  await Promise.all([...texJobs, ...modelJobs, ...audioJobs]);
  return { tex, models, audio };
}
