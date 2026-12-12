import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Creates procedural architectural textures matching SVC's Royal Residency specs. */
export function createArchitecturalTextures() {
  // 1. Cream/Ivory GVT 2x4 Vitrified Marble Tile Texture
  const gvtCanvas = makeCanvas(256, 256);
  const gctx = gvtCanvas.getContext('2d');
  gctx.fillStyle = '#f3ede1';
  gctx.fillRect(0, 0, 256, 256);
  gctx.strokeStyle = 'rgba(186, 174, 152, 0.4)';
  gctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    gctx.beginPath();
    gctx.moveTo((i * 43) % 256, 0);
    gctx.bezierCurveTo(70, 90, 175, 165, (i * 79 + 110) % 256, 256);
    gctx.stroke();
  }
  gctx.strokeStyle = '#d3cab9';
  gctx.lineWidth = 2;
  gctx.strokeRect(0, 0, 256, 128);
  gctx.strokeRect(0, 128, 256, 128);
  gctx.beginPath();
  gctx.moveTo(128, 0);
  gctx.lineTo(128, 256);
  gctx.stroke();

  const gvtFloor = new THREE.CanvasTexture(gvtCanvas);
  gvtFloor.wrapS = THREE.RepeatWrapping;
  gvtFloor.wrapT = THREE.RepeatWrapping;
  gvtFloor.colorSpace = THREE.SRGBColorSpace;

  // 2. Bathroom Ceramic Tile Texture
  const bathCanvas = makeCanvas(128, 128);
  const bctx = bathCanvas.getContext('2d');
  bctx.fillStyle = '#e7edf0';
  bctx.fillRect(0, 0, 128, 128);
  bctx.strokeStyle = '#c5d0d5';
  bctx.lineWidth = 2;
  for (let x = 0; x <= 128; x += 32) {
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.lineTo(x, 128);
    bctx.stroke();
  }
  for (let y = 0; y <= 128; y += 32) {
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(128, y);
    bctx.stroke();
  }
  const bathTile = new THREE.CanvasTexture(bathCanvas);
  bathTile.wrapS = THREE.RepeatWrapping;
  bathTile.wrapT = THREE.RepeatWrapping;
  bathTile.colorSpace = THREE.SRGBColorSpace;

  // 3. Indian BT Polished Teak Wood Grain
  const teakCanvas = makeCanvas(128, 256);
  const tctx = teakCanvas.getContext('2d');
  tctx.fillStyle = '#754122';
  tctx.fillRect(0, 0, 128, 256);
  tctx.strokeStyle = 'rgba(42, 20, 8, 0.35)';
  tctx.lineWidth = 2;
  for (let x = 6; x < 128; x += 9) {
    tctx.beginPath();
    tctx.moveTo(x, 0);
    tctx.bezierCurveTo(x + 4, 80, x - 4, 170, x + 2, 256);
    tctx.stroke();
  }
  tctx.strokeStyle = '#4a2611';
  tctx.lineWidth = 4;
  tctx.strokeRect(18, 22, 92, 92);
  tctx.strokeRect(18, 134, 92, 98);
  const teakDoor = new THREE.CanvasTexture(teakCanvas);
  teakDoor.colorSpace = THREE.SRGBColorSpace;

  // 4. Black Granite Kitchen Platform
  const granCanvas = makeCanvas(128, 128);
  const grctx = granCanvas.getContext('2d');
  grctx.fillStyle = '#1b1d20';
  grctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 200; i++) {
    grctx.fillStyle = i % 3 === 0 ? 'rgba(210,215,220,0.28)' : 'rgba(110,115,120,0.32)';
    grctx.fillRect((i * 37) % 128, (i * 61) % 128, 2, 2);
  }
  const blackGranite = new THREE.CanvasTexture(granCanvas);
  blackGranite.wrapS = THREE.RepeatWrapping;
  blackGranite.wrapT = THREE.RepeatWrapping;
  blackGranite.colorSpace = THREE.SRGBColorSpace;

  // 5. Warm Fluted Wood Headboard / Accent Wall Texture
  const flutedCanvas = makeCanvas(128, 128);
  const fctx = flutedCanvas.getContext('2d');
  fctx.fillStyle = '#8b5732';
  fctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    fctx.fillStyle = 'rgba(40, 20, 8, 0.28)';
    fctx.fillRect(x, 0, 3, 128);
    fctx.fillStyle = 'rgba(220, 175, 130, 0.14)';
    fctx.fillRect(x + 3, 0, 2, 128);
  }
  const flutedWood = new THREE.CanvasTexture(flutedCanvas);
  flutedWood.wrapS = THREE.RepeatWrapping;
  flutedWood.wrapT = THREE.RepeatWrapping;
  flutedWood.colorSpace = THREE.SRGBColorSpace;

  return { gvtFloor, bathTile, teakDoor, blackGranite, flutedWood };
}

export function disposeTextures(texMap) {
  if (!texMap) return;
  Object.values(texMap).forEach((tex) => {
    if (tex && tex.dispose) tex.dispose();
  });
}
