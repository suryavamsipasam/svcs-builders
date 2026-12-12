import * as THREE from 'three';
import { createArchitecturalTextures, disposeTextures } from './architecturalTextures';

const WALL_THICKNESS = 0.35;

/** Creates a crisp floating label sprite displaying room name & feet/inch dimensions. */
function createLabelSprite(name, dim) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(13, 36, 29, 0.88)';
  ctx.beginPath();
  ctx.roundRect(12, 16, 360, 96, 18);
  ctx.fill();

  ctx.strokeStyle = '#B69A5A';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 192, 58);

  if (dim) {
    ctx.fillStyle = '#E7C87D';
    ctx.font = 'bold 25px sans-serif';
    ctx.fillText(dim, 192, 94);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(6.0, 2.0, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** Creates a room floor slab with scaled GVT 2x4 or ceramic tile texture. */
function createRoomFloor(room, textures) {
  const geo = new THREE.BoxGeometry(room.w, 0.25, room.d);
  let mat;

  if (room.type === 'toilet' || room.type === 'utility') {
    const tex = textures.bathTile.clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, room.w / 2), Math.max(1, room.d / 2));
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.05 });
  } else if (room.type === 'balcony') {
    mat = new THREE.MeshStandardMaterial({ color: 0xcabca9, roughness: 0.68 });
  } else {
    const tex = textures.gvtFloor.clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, room.w / 4), Math.max(1, room.d / 4));
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: room.type === 'pooja' ? 0xfff5dc : 0xffffff,
      roughness: 0.24,
      metalness: 0.06,
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(room.x + room.w / 2, -0.125, room.z + room.d / 2);
  mesh.receiveShadow = true;
  return mesh;
}

/** Adds indoor false ceiling with warm cove border & glowing LED downlight in walkthrough mode. */
function addRoomCeiling(ceilingGroup, room, wallH) {
  if (room.type === 'balcony') return;
  const cx = room.x + room.w / 2;
  const cz = room.z + room.d / 2;

  const ceilMat = new THREE.MeshStandardMaterial({
    color: 0xf9f7f2,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(room.w, 0.18, room.d), ceilMat);
  ceil.position.set(cx, wallH + 0.09, cz);
  ceilingGroup.add(ceil);

  // Recessed LED light panel in center of room ceiling
  const ledW = Math.min(2.8, room.w * 0.35);
  const ledD = Math.min(2.8, room.d * 0.35);
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(ledW, 0.06, ledD),
    new THREE.MeshBasicMaterial({ color: 0xfff8e6 })
  );
  led.position.set(cx, wallH - 0.02, cz);
  ceilingGroup.add(led);
}

/** Adds an open Indian BT teak main entrance door or painted WPVC internal door. */
function addDoorAssembly(group, x, z, rotY, isMainDoor, wallH, textures) {
  const doorH = Math.min(wallH - 0.3, isMainDoor ? 7.3 : 6.9);
  const doorW = isMainDoor ? 3.5 : 2.9;
  const pivot = new THREE.Group();
  pivot.position.set(x, 0, z);
  pivot.rotation.y = rotY;

  const frameMat = isMainDoor
    ? new THREE.MeshStandardMaterial({ map: textures.teakDoor, roughness: 0.35 })
    : new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.5 });

  const postGeo = new THREE.BoxGeometry(0.24, doorH, 0.44);
  const leftPost = new THREE.Mesh(postGeo, frameMat);
  leftPost.position.set(-doorW / 2, doorH / 2, 0);
  const rightPost = new THREE.Mesh(postGeo, frameMat);
  rightPost.position.set(doorW / 2, doorH / 2, 0);
  const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.3, 0.28, 0.44), frameMat);
  header.position.set(0, doorH + 0.1, 0);
  pivot.add(leftPost, rightPost, header);

  // Hinged door leaf angled open so camera walks smoothly through
  const leafPivot = new THREE.Group();
  leafPivot.position.set(-doorW / 2 + 0.1, 0, 0);
  leafPivot.rotation.y = isMainDoor ? 1.15 : 0.95;

  const leaf = new THREE.Mesh(
    new THREE.BoxGeometry(doorW - 0.15, doorH - 0.1, 0.14),
    frameMat
  );
  leaf.position.set((doorW - 0.15) / 2, (doorH - 0.1) / 2, 0);
  leaf.castShadow = true;
  leafPivot.add(leaf);

  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.45, 0.24),
    new THREE.MeshStandardMaterial({
      color: isMainDoor ? 0xd4af37 : 0xb0bec5,
      metalness: 0.85,
      roughness: 0.2,
    })
  );
  handle.position.set(doorW - 0.45, doorH * 0.48, 0);
  leafPivot.add(handle);

  if (isMainDoor) {
    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.06, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x173d32, roughness: 0.9 })
    );
    matMesh.position.set(0, 0.03, -1.2);
    pivot.add(matMesh);
  }

  pivot.add(leafPivot);
  group.add(pivot);
}

/** Adds UPVC window with sheer curtains and 3-rack safety iron grill bars. */
function addWindowFeature(group, x, y, z, isHorizontal) {
  const winW = 4.4;
  const winH = 4.0;
  const wg = new THREE.Group();
  wg.position.set(x, y, z);
  if (!isHorizontal) wg.rotation.y = Math.PI / 2;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(winW, winH, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xeef2f5, roughness: 0.35 })
  );
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(winW - 0.35, winH - 0.35, 0.46),
    new THREE.MeshStandardMaterial({
      color: 0x99d1f2,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
    })
  );
  wg.add(frame, glass);

  // 3-rack safety iron grill bars
  const grillMat = new THREE.MeshStandardMaterial({ color: 0x2f363d, metalness: 0.7 });
  [-1.0, 0, 1.0].forEach((offsetY) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.3, 0.06, 0.48), grillMat);
    bar.position.y = offsetY;
    wg.add(bar);
  });

  // Soft fabric curtains flanking window
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.85 });
  [-winW / 2 - 0.45, winW / 2 + 0.45].forEach((cx) => {
    const curt = new THREE.Mesh(new THREE.BoxGeometry(0.85, winH + 1.4, 0.26), curtainMat);
    curt.position.set(cx, -0.2, 0.32);
    wg.add(curt);
  });

  group.add(wg);
}

/** Adds walls, doorways, windows, and balcony glass railings around a room. */
function addRoomWalls(group, room, wallMat, glassMat, wallH, textures, entrance) {
  const cx = room.x + room.w / 2;
  const cz = room.z + room.d / 2;

  if (room.type === 'balcony') {
    const railH = 3.2;
    const postMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d6, metalness: 0.8, roughness: 0.2 });
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(room.w, railH, 0.16), glassMat);
    const frontZ = room.z < 0 ? room.z + 0.08 : room.z + room.d - 0.08;
    frontRail.position.set(cx, railH / 2, frontZ);
    group.add(frontRail);

    const topCap = new THREE.Mesh(new THREE.BoxGeometry(room.w + 0.1, 0.14, 0.24), postMat);
    topCap.position.set(cx, railH, frontZ);
    group.add(topCap);

    const sideGeo = new THREE.BoxGeometry(0.16, railH, room.d);
    const leftRail = new THREE.Mesh(sideGeo, glassMat);
    leftRail.position.set(room.x + 0.08, railH / 2, cz);
    const rightRail = new THREE.Mesh(sideGeo, glassMat);
    rightRail.position.set(room.x + room.w - 0.08, railH / 2, cz);
    group.add(leftRail, rightRail);
    return;
  }

  const doors = room.doors || [];
  const windows = room.windows || [];
  const makeWall = (w, d, px, py, pz, customMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), customMat || wallMat);
    mesh.position.set(px, py, pz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  const effectiveWallMat =
    room.type === 'toilet'
      ? new THREE.MeshStandardMaterial({ map: textures.bathTile, roughness: 0.38 })
      : wallMat;

  const addSegmentedWall = (isHorizontal, length, fixedCoord, hasDoor, hasWindow) => {
    const isMainEntranceWall =
      entrance &&
      Math.abs(fixedCoord - entrance.z) < 0.5 &&
      entrance.x > room.x &&
      entrance.x < room.x + room.w;

    if ((!hasDoor && !isMainEntranceWall) || length < 4.5) {
      if (isHorizontal) {
        makeWall(length, WALL_THICKNESS, cx, wallH / 2, fixedCoord, effectiveWallMat);
        if (hasWindow && wallH > 5.5 && length >= 6) {
          addWindowFeature(group, cx, wallH * 0.54, fixedCoord, true);
        }
      } else {
        makeWall(WALL_THICKNESS, length, fixedCoord, wallH / 2, cz, effectiveWallMat);
        if (hasWindow && wallH > 5.5 && length >= 6) {
          addWindowFeature(group, fixedCoord, wallH * 0.54, cz, false);
        }
      }
      return;
    }

    const doorW = isMainEntranceWall ? 3.6 : 3.0;
    const doorPos = isMainEntranceWall ? entrance.x : isHorizontal ? cx : cz;
    const start = isHorizontal ? room.x : room.z;
    const end = start + length;
    const seg1 = Math.max(0.4, doorPos - doorW / 2 - start);
    const seg2 = Math.max(0.4, end - (doorPos + doorW / 2));

    if (isHorizontal) {
      makeWall(seg1, WALL_THICKNESS, start + seg1 / 2, wallH / 2, fixedCoord, effectiveWallMat);
      makeWall(seg2, WALL_THICKNESS, end - seg2 / 2, wallH / 2, fixedCoord, effectiveWallMat);
      if (wallH > 7.2) {
        const lintelH = wallH - (isMainEntranceWall ? 7.3 : 6.9);
        const lintel = new THREE.Mesh(
          new THREE.BoxGeometry(doorW, lintelH, WALL_THICKNESS),
          effectiveWallMat
        );
        lintel.position.set(doorPos, wallH - lintelH / 2, fixedCoord);
        group.add(lintel);
      }
      addDoorAssembly(
        group,
        doorPos,
        fixedCoord,
        isMainEntranceWall ? entrance.rotY : 0,
        isMainEntranceWall,
        wallH,
        textures
      );
    } else {
      makeWall(WALL_THICKNESS, seg1, fixedCoord, wallH / 2, start + seg1 / 2, effectiveWallMat);
      makeWall(WALL_THICKNESS, seg2, fixedCoord, wallH / 2, end - seg2 / 2, effectiveWallMat);
      if (wallH > 7.2) {
        const lintelH = wallH - 6.9;
        const lintel = new THREE.Mesh(
          new THREE.BoxGeometry(WALL_THICKNESS, lintelH, doorW),
          effectiveWallMat
        );
        lintel.position.set(fixedCoord, wallH - lintelH / 2, doorPos);
        group.add(lintel);
      }
      addDoorAssembly(group, fixedCoord, doorPos, Math.PI / 2, false, wallH, textures);
    }
  };

  addSegmentedWall(
    true,
    room.w,
    room.z,
    doors.includes('back') || doors.includes('top'),
    windows.includes('back') || windows.includes('top')
  );
  addSegmentedWall(
    true,
    room.w,
    room.z + room.d,
    doors.includes('front') || doors.includes('bottom'),
    windows.includes('front') || windows.includes('bottom')
  );
  addSegmentedWall(false, room.d, room.x, doors.includes('left'), windows.includes('left'));
  addSegmentedWall(
    false,
    room.d,
    room.x + room.w,
    doors.includes('right'),
    windows.includes('right')
  );
}

/** Places realistic furniture & architectural fixtures inside each room. */
function addRoomFurniture(group, room, wallH, textures) {
  const cx = room.x + room.w / 2;
  const cz = room.z + room.d / 2;

  const box = (w, h, d, colorOrMat, px, py, pz) => {
    const mat =
      typeof colorOrMat === 'number'
        ? new THREE.MeshStandardMaterial({ color: colorOrMat, roughness: 0.55 })
        : colorOrMat;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(px, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  switch (room.furniture) {
    case 'bed-queen':
    case 'bed-double': {
      const bw = Math.min(5.8, room.w * 0.5);
      const bd = Math.min(6.4, room.d * 0.54);
      const flutedMat = new THREE.MeshStandardMaterial({
        map: textures.flutedWood,
        roughness: 0.55,
      });
      box(bw + 2.4, 0.05, bd + 2.0, 0xddd3c5, cx, 0.025, cz + 0.3);
      // Full fluted wood accent wall behind bed (like Master Bedroom render)
      if (wallH > 6) {
        box(bw + 3.6, wallH - 0.3, 0.18, flutedMat, cx, (wallH - 0.3) / 2, cz - bd / 2 - 0.15);
      }
      box(bw + 0.4, 0.7, bd + 0.3, 0x764c30, cx, 0.35, cz);
      box(bw, 0.55, bd, 0xfbf9f6, cx, 0.92, cz);
      box(bw, 0.22, bd * 0.56, 0xcab69b, cx, 1.24, cz + bd * 0.18);
      box(bw + 0.6, 2.8, 0.3, 0x998773, cx, 1.6, cz - bd / 2);
      // Pillows
      box(bw * 0.38, 0.34, 1.1, 0xede5d7, cx - bw * 0.23, 1.32, cz - bd / 2 + 0.9);
      box(bw * 0.38, 0.34, 1.1, 0xede5d7, cx + bw * 0.23, 1.32, cz - bd / 2 + 0.9);
      // Bedside tables + cylindrical lamp shades
      [-bw / 2 - 0.9, bw / 2 + 0.9].forEach((tx) => {
        box(1.1, 1.1, 1.1, 0x6f462c, cx + tx, 0.55, cz - bd / 2 + 0.6);
        const shade = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.44, 0.65, 16),
          new THREE.MeshStandardMaterial({
            color: 0xfff3d4,
            emissive: 0xffd28a,
            emissiveIntensity: 0.45,
          })
        );
        shade.position.set(cx + tx, 1.85, cz - bd / 2 + 0.6);
        group.add(shade);
      });
      // Wardrobe along right wall
      const wardH = wallH > 6 ? 7.2 : 3.8;
      box(1.8, wardH, Math.min(5.2, room.d * 0.42), 0xede7db, room.x + room.w - 1.15, wardH / 2, cz);
      break;
    }

    case 'sofa-set':
    case 'sofa-dining':
    case 'living-dining-long': {
      const sw = Math.min(8.0, room.w * 0.55);
      const sz = cz - room.d * 0.15;
      box(sw + 2.0, 0.05, 6.4, 0xd8d0c2, cx, 0.025, sz + 0.9);
      // Fabric Sofa + cushions + accent pillows
      box(sw, 1.1, 2.7, 0x3b584d, cx, 0.55, sz);
      box(sw, 1.9, 0.55, 0x2f473e, cx, 1.15, sz - 1.1);
      box(0.55, 1.5, 2.7, 0x2f473e, cx - sw / 2 + 0.25, 0.75, sz);
      box(0.55, 1.5, 2.7, 0x2f473e, cx + sw / 2 - 0.25, 0.75, sz);
      box(1.2, 0.7, 0.4, 0xe0be73, cx - sw * 0.25, 1.4, sz - 0.65);
      box(1.2, 0.7, 0.4, 0xe0be73, cx + sw * 0.25, 1.4, sz - 0.65);
      // Coffee table
      box(3.6, 0.85, 2.0, 0x8d6e63, cx, 0.42, sz + 2.6);
      // Wall TV Unit opposite sofa with subtle glowing screen
      const tvZ = Math.min(room.z + room.d - 1.0, sz + 5.6);
      box(5.6, 1.2, 1.1, 0x674229, cx, 0.6, tvZ);
      box(4.6, 2.6, 0.18, 0x111518, cx, 3.4, tvZ + 0.18);
      box(4.3, 2.35, 0.2, 0x203542, cx, 3.4, tvZ + 0.15);

      if (room.furniture !== 'sofa-set') {
        const dz = cz + room.d * 0.22;
        box(5.0, 1.85, 3.2, 0x734b31, cx, 0.92, dz);
        [-2.9, 2.9].forEach((ox) => {
          box(1.1, 1.2, 1.1, 0xc9b69e, cx + ox, 0.6, dz - 0.7);
          box(1.1, 1.2, 1.1, 0xc9b69e, cx + ox, 0.6, dz + 0.7);
        });
      }
      break;
    }

    case 'kitchen-dining':
    case 'kitchen-counter': {
      const granMat = new THREE.MeshStandardMaterial({
        map: textures.blackGranite,
        roughness: 0.18,
        metalness: 0.28,
      });
      const cabMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.42 });
      const backZ = room.z + room.d - 1.25;
      const counterW = room.w * 0.78;
      box(counterW, 2.2, 1.9, cabMat, cx, 1.1, backZ);
      box(counterW + 0.1, 0.16, 2.0, granMat, cx, 2.28, backZ);
      // 4-ft Glazed Backsplash Wall & Upper Cabinets + Chimney
      box(counterW, 2.5, 0.15, 0xd8e2e6, cx, 3.55, backZ + 0.92);
      if (wallH > 5.5) {
        box(counterW * 0.72, 2.0, 1.1, 0x7c583c, cx - 0.5, 5.9, backZ + 0.4);
        box(1.6, 1.4, 1.3, 0x2a2f33, cx + counterW * 0.18, 5.2, backZ + 0.35);
      }
      box(1.9, 0.1, 1.3, 0xbec9d1, cx - counterW * 0.22, 2.38, backZ);
      box(0.15, 0.7, 0.15, 0xdce4ea, cx - counterW * 0.22, 2.75, backZ + 0.5);
      box(2.0, 0.12, 1.4, 0x111111, cx + counterW * 0.18, 2.4, backZ);
      box(
        2.0,
        Math.min(wallH - 0.5, 5.6),
        2.0,
        0xcfd6dc,
        room.x + 1.3,
        Math.min(wallH - 0.5, 5.6) / 2,
        room.z + 1.4
      );

      if (room.furniture === 'kitchen-dining') {
        box(4.4, 1.8, 2.8, 0x734b31, cx, 0.9, cz - 1.6);
        [-2.6, 2.6].forEach((ox) => {
          box(1.0, 1.1, 1.0, 0xc9b69e, cx + ox, 0.55, cz - 1.6);
        });
      }
      break;
    }

    case 'bath': {
      box(1.3, 1.1, 1.7, 0xffffff, cx - room.w * 0.22, 0.55, cz);
      box(1.3, 1.1, 0.55, 0xfafafa, cx - room.w * 0.22, 1.45, cz - 0.6);
      box(1.7, 1.9, 1.2, 0xf0f2f5, cx + room.w * 0.22, 0.95, cz - room.d * 0.18);
      if (wallH > 5.5) {
        box(1.5, 2.2, 0.1, 0x99cce8, cx + room.w * 0.22, 4.2, cz - room.d * 0.18 - 0.55);
      }
      break;
    }

    case 'washer': {
      box(2.1, 2.3, 2.1, 0xeef2f4, cx, 1.15, cz);
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.12, 20),
        new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.6 })
      );
      drum.rotation.x = Math.PI / 2;
      drum.position.set(cx, 1.25, cz + 1.06);
      group.add(drum);
      break;
    }

    case 'pooja': {
      const mandirMat = new THREE.MeshStandardMaterial({ map: textures.teakDoor, roughness: 0.4 });
      box(2.8, 4.8, 1.6, mandirMat, cx, 2.4, cz + 0.6);
      box(1.8, 2.4, 0.15, 0xffda66, cx, 3.1, cz - 0.15);
      box(0.45, 0.55, 0.45, 0xd4af37, cx, 2.0, cz - 0.4);
      break;
    }

    case 'plants': {
      const corners = [room.x + 1.5, room.x + room.w - 1.5];
      corners.forEach((px) => {
        const pot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.6, 0.45, 1.2, 12),
          new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.7 })
        );
        pot.position.set(px, 0.6, cz);
        const foliage = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8 })
        );
        foliage.position.set(px, 1.75, cz);
        group.add(pot, foliage);
      });
      break;
    }

    default:
      break;
  }
}

/**
 * Builds the complete Three.js group for a unit layout.
 */
export function buildApartment3D(layout, options = {}) {
  const isWalk = Boolean(options.walkthroughMode);
  const wallH = isWalk ? 8.4 : 4.8;
  const textures = createArchitecturalTextures();

  const root = new THREE.Group();
  const labelsGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f1,
    roughness: 0.68,
    metalness: 0.03,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x5b8fb9,
    transparent: true,
    opacity: 0.5,
    roughness: 0.12,
    metalness: 0.25,
  });

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  layout.rooms.forEach((room) => {
    minX = Math.min(minX, room.x);
    maxX = Math.max(maxX, room.x + room.w);
    minZ = Math.min(minZ, room.z);
    maxZ = Math.max(maxZ, room.z + room.d);

    root.add(createRoomFloor(room, textures));
    addRoomWalls(root, room, wallMat, glassMat, wallH, textures, layout.entrance);
    addRoomFurniture(root, room, wallH, textures);
    if (isWalk) {
      addRoomCeiling(ceilingGroup, room, wallH);
    }

    const label = createLabelSprite(room.name, room.dim);
    label.position.set(room.x + room.w / 2, wallH + 1.1, room.z + room.d / 2);
    labelsGroup.add(label);
  });

  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const width = maxX - minX;
  const depth = maxZ - minZ;

  // Base plinth slab + outdoor road/green lawn surrounding context
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 3.0, 0.6, depth + 3.0),
    new THREE.MeshStandardMaterial({ color: 0x20352d, roughness: 0.85 })
  );
  plinth.position.set(centerX, -0.55, centerZ);
  plinth.receiveShadow = true;
  root.add(plinth);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ color: 0xc5d1b8, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(centerX, -0.88, centerZ);
  root.add(ground);

  root.add(ceilingGroup);
  root.add(labelsGroup);
  root.position.set(-centerX, 0, -centerZ);

  return {
    root,
    labelsGroup,
    ceilingGroup,
    textures,
    centerOffset: { x: centerX, z: centerZ },
    boundingRadius: Math.max(width, depth),
  };
}

/** Disposes geometries, materials, and textures in a Three.js object tree. */
export function disposeObject3D(obj, textures) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
  disposeTextures(textures);
}
