import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Helper: Create 3D Heart Geometry
function createHeartGeometry(scale = 1, depth = 0.25) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.25 * scale);
  s.bezierCurveTo(
    0,
    0.45 * scale,
    -0.38 * scale,
    0.55 * scale,
    -0.45 * scale,
    0.22 * scale
  );
  s.bezierCurveTo(
    -0.52 * scale,
    -0.1 * scale,
    -0.18 * scale,
    -0.35 * scale,
    0,
    -0.52 * scale
  );
  s.bezierCurveTo(
    0.18 * scale,
    -0.35 * scale,
    0.52 * scale,
    -0.1 * scale,
    0.45 * scale,
    0.22 * scale
  );
  s.bezierCurveTo(0.38 * scale, 0.55 * scale, 0, 0.45 * scale, 0, 0.25 * scale);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: depth * scale,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.06 * scale,
    bevelThickness: 0.06 * scale,
  });
  geo.center();
  return geo;
}

// Helper: Soft procedural layered cake sponge texture for the sliced inner walls
function createCakeInnerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f9dfa8';
  ctx.fillRect(0, 0, 256, 256);

  // Cream & strawberry filling stripes
  const layers = [
    { y: 0, h: 24, color: '#fff5f8' },
    { y: 68, h: 22, color: '#ff8fab' },
    { y: 90, h: 16, color: '#fff8fc' },
    { y: 158, h: 22, color: '#ff8fab' },
    { y: 180, h: 16, color: '#fff8fc' },
    { y: 234, h: 22, color: '#fff5f8' },
  ];
  layers.forEach((l) => {
    ctx.fillStyle = l.color;
    ctx.fillRect(0, l.y, 256, l.h);
  });

  // Subtle sponge crumbs
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(210,160,90,0.22)' : 'rgba(255,245,220,0.3)';
    ctx.beginPath();
    ctx.arc(
      Math.random() * 256,
      Math.random() * 256,
      Math.random() * 2.5 + 0.6,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: Luxury Velvet & Gold 3D Gift Box (Stage 1)
function buildGiftBox() {
  const group = new THREE.Group();

  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x9b1140,
    roughness: 0.72,
    metalness: 0.12,
  });
  const lidVelvetMat = new THREE.MeshStandardMaterial({
    color: 0xb5174d,
    roughness: 0.68,
    metalness: 0.14,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    roughness: 0.22,
    metalness: 0.88,
    emissive: 0x332100,
    emissiveIntensity: 0.25,
  });

  // Base box
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 1.7), velvetMat);
  box.castShadow = true;
  box.receiveShadow = true;
  group.add(box);

  // Lid
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(1.84, 0.34, 1.84),
    lidVelvetMat
  );
  lid.position.y = 0.74;
  lid.castShadow = true;
  group.add(lid);

  // Vertical Gold Ribbons
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.4, 1.75), goldMat);
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.4, 0.28), goldMat);
  const lidRib1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.37, 1.88),
    goldMat
  );
  lidRib1.position.y = 0.74;
  const lidRib2 = new THREE.Mesh(
    new THREE.BoxGeometry(1.88, 0.37, 0.3),
    goldMat
  );
  lidRib2.position.y = 0.74;
  group.add(rib1, rib2, lidRib1, lidRib2);

  // 3D Ribbon Bow on top
  const bowGroup = new THREE.Group();
  bowGroup.position.y = 0.96;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), goldMat);
  knot.scale.set(1.1, 0.85, 1.1);
  bowGroup.add(knot);

  const loopGeo = new THREE.TorusGeometry(0.32, 0.085, 16, 32);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, goldMat);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * 0.28, 0.14, Math.sin(angle) * 0.28);
    loop.rotation.y = -angle;
    loop.rotation.z = 0.42;
    loop.scale.set(1.1, 0.72, 0.55);
    loop.castShadow = true;
    bowGroup.add(loop);
  }
  group.add(bowGroup);

  // Glowing pedestal ring underneath
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.03, 12, 64),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.45,
    })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -0.82;
  group.add(halo);

  return group;
}

// Helper: Realistic 3D Golden Padlock (Stage 2 ONLY)
function buildGoldenPadlock() {
  const group = new THREE.Group();

  const goldBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf4c430,
    roughness: 0.22,
    metalness: 0.9,
    emissive: 0x3b2600,
    emissiveIntensity: 0.22,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffe484,
    roughness: 0.16,
    metalness: 0.94,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x24140c,
    roughness: 0.4,
    metalness: 0.6,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf7e7b4,
    roughness: 0.15,
    metalness: 0.95,
  });

  // Rounded padlock body using ExtrudeGeometry
  const shape = new THREE.Shape();
  const w = 0.88;
  const h = 0.78;
  const r = 0.2;
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.56,
    bevelEnabled: true,
    bevelSegments: 5,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, goldBodyMat);
  body.castShadow = true;
  group.add(body);

  // Decorative recessed gold bezel & heart keyhole
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.045, 16, 40),
    goldTrimMat
  );
  bezel.position.z = 0.36;
  group.add(bezel);

  const keyholeTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24),
    darkMetalMat
  );
  keyholeTop.rotation.x = Math.PI / 2;
  keyholeTop.position.set(0, 0.08, 0.34);
  group.add(keyholeTop);

  const keyholeSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.28, 0.08),
    darkMetalMat
  );
  keyholeSlot.position.set(0, -0.1, 0.34);
  group.add(keyholeSlot);

  // Shackle pivot group (so it pops up and swings open cleanly)
  const shacklePivot = new THREE.Group();
  shacklePivot.position.set(-0.48, 0.78, 0);

  const shackleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.22, 0),
    new THREE.Vector3(0, 0.52, 0),
    new THREE.Vector3(0.14, 0.92, 0),
    new THREE.Vector3(0.48, 1.06, 0),
    new THREE.Vector3(0.82, 0.92, 0),
    new THREE.Vector3(0.96, 0.52, 0),
    new THREE.Vector3(0.96, -0.22, 0),
  ]);
  const shackleGeo = new THREE.TubeGeometry(shackleCurve, 44, 0.125, 18, false);
  const shackleMesh = new THREE.Mesh(shackleGeo, chromeMat);
  shackleMesh.castShadow = true;
  shacklePivot.add(shackleMesh);
  group.add(shacklePivot);

  return { group, shacklePivot };
}

// Helper: Detailed 3D Red Velvet Rose
function buildVelvetRose(scale = 1) {
  const rose = new THREE.Group();
  rose.scale.setScalar(scale);

  const petalMatOuter = new THREE.MeshStandardMaterial({
    color: 0xb80f2e,
    roughness: 0.55,
    metalness: 0.08,
    side: THREE.DoubleSide,
    emissive: 0x260208,
    emissiveIntensity: 0.25,
  });
  const petalMatInner = new THREE.MeshStandardMaterial({
    color: 0xe61c45,
    roughness: 0.45,
    metalness: 0.08,
    side: THREE.DoubleSide,
    emissive: 0x3b0410,
    emissiveIntensity: 0.28,
  });
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x1e6b35,
    roughness: 0.62,
    metalness: 0.05,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x258543,
    roughness: 0.52,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  // Curved Stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.35, 0),
    new THREE.Vector3(0.06, -0.75, 0.03),
    new THREE.Vector3(-0.04, -0.2, -0.02),
    new THREE.Vector3(0, 0.25, 0),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 24, 0.048, 12, false),
    stemMat
  );
  rose.add(stem);

  // Calyx bulb
  const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), stemMat);
  calyx.scale.set(1, 0.85, 1);
  calyx.position.y = 0.28;
  rose.add(calyx);

  // Sepals
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.34, 8),
      leafMat
    );
    sepal.position.set(Math.cos(a) * 0.16, 0.26, Math.sin(a) * 0.16);
    sepal.rotation.z = -Math.cos(a) * 1.15;
    sepal.rotation.x = Math.sin(a) * 1.15;
    rose.add(sepal);
  }

  // Rose Bloom — Multi-layered organic petals
  const bloom = new THREE.Group();
  bloom.position.y = 0.48;

  // Inner tight bud spiral
  const bud = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 18),
    petalMatInner
  );
  bud.scale.set(0.85, 1.2, 0.85);
  bloom.add(bud);

  const petalLayers = [
    {
      count: 5,
      radius: 0.15,
      tilt: 0.32,
      sx: 0.22,
      sy: 0.32,
      y: 0.02,
      mat: petalMatInner,
    },
    {
      count: 7,
      radius: 0.24,
      tilt: 0.56,
      sx: 0.29,
      sy: 0.38,
      y: 0.0,
      mat: petalMatInner,
    },
    {
      count: 9,
      radius: 0.34,
      tilt: 0.82,
      sx: 0.35,
      sy: 0.42,
      y: -0.04,
      mat: petalMatOuter,
    },
    {
      count: 10,
      radius: 0.43,
      tilt: 1.08,
      sx: 0.38,
      sy: 0.42,
      y: -0.09,
      mat: petalMatOuter,
    },
  ];

  const basePetalGeo = new THREE.SphereGeometry(
    1,
    14,
    14,
    0,
    Math.PI * 1.1,
    0.2,
    Math.PI * 0.65
  );

  petalLayers.forEach((layer, li) => {
    for (let i = 0; i < layer.count; i++) {
      const angle = (i / layer.count) * Math.PI * 2 + li * 0.45;
      const pHolder = new THREE.Group();
      pHolder.rotation.y = angle;

      const petal = new THREE.Mesh(basePetalGeo, layer.mat);
      petal.scale.set(layer.sx, layer.sy, layer.sx * 0.65);
      petal.position.set(0, layer.y, layer.radius);
      petal.rotation.x = layer.tilt;
      petal.castShadow = true;
      pHolder.add(petal);
      bloom.add(pHolder);
    }
  });
  rose.add(bloom);

  // Two leafy branches
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.24, 0.2, 0.38, 0);
  leafShape.quadraticCurveTo(0.24, -0.2, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.015,
    bevelEnabled: false,
  });

  const leaf1 = new THREE.Mesh(leafGeo, leafMat);
  leaf1.position.set(0.03, -0.42, 0.02);
  leaf1.rotation.set(0.25, 0.35, 0.3);
  rose.add(leaf1);

  const leaf2 = new THREE.Mesh(leafGeo, leafMat);
  leaf2.position.set(-0.02, -0.78, -0.02);
  leaf2.rotation.set(-0.2, Math.PI - 0.35, 0.28);
  rose.add(leaf2);

  // Subtle glistening dewdrop pearls on petals
  const dewMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.05,
    metalness: 0.2,
    transparent: true,
    opacity: 0.85,
  });
  const dew1 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), dewMat);
  dew1.position.set(0.28, 0.66, 0.26);
  const dew2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), dewMat);
  dew2.position.set(-0.22, 0.58, 0.31);
  rose.add(dew1, dew2);

  return rose;
}

// Helper: Super Cute Fluffy Organic Ginger-and-White 3D Kitten
// Features: white forehead stripe, big blinking glossy eyes, rosy cheeks, pink ribbon bow, shiny golden bell (ghungroo)
function buildCuteKitten() {
  const root = new THREE.Group();

  const gingerMat = new THREE.MeshStandardMaterial({
    color: 0xe98c44,
    roughness: 0.84,
    metalness: 0.02,
  });
  const gingerDarkMat = new THREE.MeshStandardMaterial({
    color: 0xd1712b,
    roughness: 0.85,
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xfff8f2,
    roughness: 0.82,
    metalness: 0.02,
  });
  const pinkSoftMat = new THREE.MeshStandardMaterial({
    color: 0xff8fab,
    roughness: 0.65,
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xff6b9d,
    transparent: true,
    opacity: 0.45,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x120d14,
    roughness: 0.05,
    metalness: 0.25,
  });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bowMat = new THREE.MeshStandardMaterial({
    color: 0xff4785,
    roughness: 0.38,
    metalness: 0.12,
    emissive: 0x300516,
    emissiveIntensity: 0.2,
  });
  const bellGoldMat = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    roughness: 0.14,
    metalness: 0.94,
    emissive: 0x453200,
    emissiveIntensity: 0.22,
  });

  // Body Group (for breathing animation)
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Plump pear-shaped body
  const torso = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 28),
    gingerMat
  );
  torso.scale.set(0.96, 1.12, 0.92);
  torso.position.y = 0.68;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Fluffy white belly & chest patch
  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 24),
    whiteFurMat
  );
  belly.scale.set(0.86, 1.02, 0.56);
  belly.position.set(0, 0.65, 0.3);
  bodyGroup.add(belly);

  // Fluffy ginger back stripes
  for (let i = 0; i < 3; i++) {
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.45 - i * 0.04, 0.045, 10, 20, Math.PI * 0.65),
      gingerDarkMat
    );
    stripe.position.set(0, 0.85 - i * 0.18, -0.08);
    stripe.rotation.x = Math.PI / 2;
    stripe.rotation.z = Math.PI * 0.18;
    bodyGroup.add(stripe);
  }

  // Head Group (for adorable head tilts)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0.06);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 32, 32),
    gingerMat
  );
  head.scale.set(1.08, 0.95, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Fluffy white cheeks + lower face
  const cheekL = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 20, 20),
    whiteFurMat
  );
  cheekL.scale.set(1.1, 0.85, 0.78);
  cheekL.position.set(-0.24, -0.14, 0.36);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.24;
  headGroup.add(cheekL, cheekR);

  // Cute white muzzle puffs
  const muzzleL = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 18, 18),
    whiteFurMat
  );
  muzzleL.position.set(-0.09, -0.13, 0.48);
  const muzzleR = muzzleL.clone();
  muzzleR.position.x = 0.09;
  const chin = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    whiteFurMat
  );
  chin.position.set(0, -0.22, 0.45);
  headGroup.add(muzzleL, muzzleR, chin);

  // DISTINCT WHITE FOREHEAD STRIPE (Signature cute kitten marking)
  const foreheadStripe = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 18, 18),
    whiteFurMat
  );
  foreheadStripe.scale.set(0.68, 2.3, 0.45);
  foreheadStripe.position.set(0, 0.16, 0.47);
  foreheadStripe.rotation.x = -0.34;
  headGroup.add(foreheadStripe);

  // Soft fur tuft on top of head
  const tuft = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.18, 10),
    gingerMat
  );
  tuft.position.set(0, 0.54, 0.08);
  tuft.rotation.z = -0.15;
  headGroup.add(tuft);

  // Ears (Ginger outer + soft pink inner)
  const makeEar = (side) => {
    const ear = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.21, 0.38, 16),
      gingerMat
    );
    outer.scale.set(1, 1, 0.65);
    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.25, 14),
      pinkSoftMat
    );
    inner.scale.set(1, 1, 0.4);
    inner.position.set(0, -0.02, 0.06);
    ear.add(outer, inner);
    ear.position.set(side * 0.36, 0.44, -0.02);
    ear.rotation.z = -side * 0.36;
    ear.rotation.x = 0.12;
    return ear;
  };
  headGroup.add(makeEar(-1), makeEar(1));

  // Big Glossy Blinking Eyes + Catchlights
  const eyeLeftGroup = new THREE.Group();
  eyeLeftGroup.position.set(-0.22, 0.05, 0.44);
  const eyeRightGroup = new THREE.Group();
  eyeRightGroup.position.set(0.22, 0.05, 0.44);

  [eyeLeftGroup, eyeRightGroup].forEach((eg) => {
    const eyeball = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 22, 22),
      eyeMat
    );
    eyeball.scale.set(0.96, 1.12, 0.72);
    eg.add(eyeball);

    // Big primary catchlight + tiny secondary sparkle
    const spark1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 12),
      catchlightMat
    );
    spark1.position.set(0.035, 0.045, 0.075);
    const spark2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.017, 10, 10),
      catchlightMat
    );
    spark2.position.set(-0.03, -0.035, 0.078);
    eg.add(spark1, spark2);
  });
  headGroup.add(eyeLeftGroup, eyeRightGroup);

  // Cute Tiny Pink Nose
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 14, 14),
    pinkSoftMat
  );
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.06, 0.54);
  headGroup.add(nose);

  // Rosy Cheeks
  const blushL = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 14),
    blushMat
  );
  blushL.scale.set(1.25, 0.65, 0.35);
  blushL.position.set(-0.34, -0.09, 0.42);
  const blushR = blushL.clone();
  blushR.position.x = 0.34;
  headGroup.add(blushL, blushR);

  // Delicate Whiskers
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xffeef2 });
  [-1, 1].forEach((side) => {
    for (let i = -1; i <= 1; i++) {
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.004, 0.3, 6),
        whiskerMat
      );
      w.position.set(side * 0.34, -0.1 + i * 0.045, 0.42);
      w.rotation.z = Math.PI / 2 + side * (i * 0.14);
      w.rotation.y = -side * 0.25;
      headGroup.add(w);
    }
  });

  // PINK RIBBON BOW AROUND NECK + SHINY GOLDEN BELL (GHUNGROO)
  const collarGroup = new THREE.Group();
  collarGroup.position.set(0, 1.05, 0.06);
  bodyGroup.add(collarGroup);

  const collarBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.048, 14, 32),
    bowMat
  );
  collarBand.rotation.x = Math.PI / 2 + 0.12;
  collarGroup.add(collarBand);

  const bowKnot = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 16),
    bowMat
  );
  bowKnot.position.set(0, -0.03, 0.39);
  collarGroup.add(bowKnot);

  // Bow left & right loops
  const bowLoopGeo = new THREE.SphereGeometry(0.11, 16, 16);
  const bowLoopL = new THREE.Mesh(bowLoopGeo, bowMat);
  bowLoopL.scale.set(1.35, 0.85, 0.5);
  bowLoopL.position.set(-0.14, -0.02, 0.39);
  bowLoopL.rotation.z = 0.2;
  const bowLoopR = bowLoopL.clone();
  bowLoopR.position.x = 0.14;
  bowLoopR.rotation.z = -0.2;
  collarGroup.add(bowLoopL, bowLoopR);

  // Ribbon tails
  const tailRibbonGeo = new THREE.BoxGeometry(0.07, 0.19, 0.02);
  const rTailL = new THREE.Mesh(tailRibbonGeo, bowMat);
  rTailL.position.set(-0.08, -0.15, 0.39);
  rTailL.rotation.z = -0.28;
  const rTailR = new THREE.Mesh(tailRibbonGeo, bowMat);
  rTailR.position.set(0.08, -0.15, 0.39);
  rTailR.rotation.z = 0.28;
  collarGroup.add(rTailL, rTailR);

  // SHINY GOLDEN BELL (GHUNGROO) hanging below bow
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0, -0.16, 0.43);

  const bellSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 22, 22),
    bellGoldMat
  );
  const bellRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.092, 0.014, 10, 22),
    bellGoldMat
  );
  bellRim.rotation.x = Math.PI / 2;
  const bellSlit = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.02, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x2b1d00 })
  );
  bellSlit.position.set(0, -0.055, 0.075);
  bellGroup.add(bellSphere, bellRim, bellSlit);
  collarGroup.add(bellGroup);

  // Articulated Chubby Arms (Shoulder pivots so they can hold rose OR spread wide for Thank You!)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.44, 0.94, 0.1);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.125, 0.28, 12, 16),
      gingerMat
    );
    upper.position.y = -0.18;
    upper.castShadow = true;

    const paw = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 16, 16),
      whiteFurMat
    );
    paw.scale.set(1.0, 0.82, 1.15);
    paw.position.set(0, -0.35, 0.05);

    pivot.add(upper, paw);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyGroup.add(leftArm, rightArm);

  // Chubby Legs (for adorable trot animation)
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.3, 0.05);

    const leg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135, 0.22, 10, 14),
      gingerMat
    );
    leg.position.y = -0.12;
    const foot = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 16),
      whiteFurMat
    );
    foot.scale.set(1.0, 0.72, 1.28);
    foot.position.set(0, -0.24, 0.07);

    pivot.add(leg, foot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // Fluffy Curled Tail with White Tip
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.4, -0.45);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.2, -0.28),
    new THREE.Vector3(0.08, 0.56, -0.36),
    new THREE.Vector3(0.14, 0.8, -0.22),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 24, 0.085, 12, false),
    gingerMat
  );
  const tailTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 14, 14),
    whiteFurMat
  );
  tailTip.position.set(0.14, 0.82, -0.2);
  tailPivot.add(tailMesh, tailTip);
  bodyGroup.add(tailPivot);

  // Held mini rose (visible in Stage 3A)
  const heldRose = buildVelvetRose(0.45);
  heldRose.position.set(0.14, 0.78, 0.65);
  heldRose.rotation.set(0.28, 0.2, -0.32);
  bodyGroup.add(heldRose);

  return {
    root,
    bodyGroup,
    headGroup,
    eyeLeftGroup,
    eyeRightGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tailPivot,
    bellGroup,
    heldRose,
  };
}

// Helper: 3D Arched Door for Stage 3A
function buildArchedDoor() {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xd4a348,
    roughness: 0.3,
    metalness: 0.78,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x5c1a36,
    roughness: 0.55,
    metalness: 0.18,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffd6e8,
    transparent: true,
    opacity: 0.45,
  });

  // Left & Right pillars
  const pillarL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 2.7, 0.35),
    frameMat
  );
  pillarL.position.set(-1.12, 1.35, 0);
  const pillarR = pillarL.clone();
  pillarR.position.x = 1.12;
  group.add(pillarL, pillarR);

  // Top arch
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.16, 16, 36, Math.PI),
    frameMat
  );
  arch.position.set(0, 2.65, 0);
  group.add(arch);

  // Warm glowing doorway interior
  const glowBack = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 3.6), glowMat);
  glowBack.position.set(0, 1.8, -0.2);
  group.add(glowBack);

  // Swinging door leaf
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.98, 0, 0);

  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 2.7, 0.14),
    doorMat
  );
  doorPanel.position.set(0.98, 1.35, 0);
  const doorTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.97, 0.97, 0.14, 28, 1, false, 0, Math.PI),
    doorMat
  );
  doorTop.rotation.x = Math.PI / 2;
  doorTop.rotation.z = Math.PI / 2;
  doorTop.position.set(0.98, 2.68, 0);

  const handle = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 14, 14),
    frameMat
  );
  handle.position.set(1.72, 1.35, 0.12);

  doorPivot.add(doorPanel, doorTop, handle);
  group.add(doorPivot);

  return { group, doorPivot };
}

// Helper: Full-Screen Grand 3D Double Royal Gate (Stage 4A & 4B)
function buildRoyalGate() {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    roughness: 0.24,
    metalness: 0.88,
    emissive: 0x3b2600,
    emissiveIntensity: 0.2,
  });
  const royalPanelMat = new THREE.MeshStandardMaterial({
    color: 0x3d0c24,
    roughness: 0.45,
    metalness: 0.3,
  });
  const glowSeamMat = new THREE.MeshBasicMaterial({
    color: 0xffe9a8,
    transparent: true,
    opacity: 0.85,
  });

  // Grand Pillars
  const pillarGeo = new THREE.CylinderGeometry(0.32, 0.38, 5.2, 20);
  const pLeft = new THREE.Mesh(pillarGeo, goldMat);
  pLeft.position.set(-2.35, 2.4, 0);
  const pRight = new THREE.Mesh(pillarGeo, goldMat);
  pRight.position.set(2.35, 2.4, 0);
  group.add(pLeft, pRight);

  // Ornate Arch Crown
  const crownArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.24, 16, 48, Math.PI),
    goldMat
  );
  crownArch.position.set(0, 4.7, 0);
  group.add(crownArch);

  // Glowing golden aura behind gate
  const roomGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 5.8),
    glowSeamMat
  );
  roomGlow.position.set(0, 2.6, -0.35);
  group.add(roomGlow);

  // Left & Right Royal Gate Doors
  const makeDoorLeaf = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 2.05, 0, 0);

    const xOffset = -side * 1.02;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(2.02, 4.75, 0.2),
      royalPanelMat
    );
    panel.position.set(xOffset, 2.38, 0);
    panel.userData = { interactive: 'royal_gate' };
    pivot.add(panel);

    // Gold vertical filigree bars + trim
    const trimTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.04, 0.16, 0.26),
      goldMat
    );
    trimTop.position.set(xOffset, 4.65, 0);
    const trimMid = new THREE.Mesh(
      new THREE.BoxGeometry(2.04, 0.16, 0.26),
      goldMat
    );
    trimMid.position.set(xOffset, 2.4, 0);
    const trimBot = new THREE.Mesh(
      new THREE.BoxGeometry(2.04, 0.18, 0.26),
      goldMat
    );
    trimBot.position.set(xOffset, 0.12, 0);
    pivot.add(trimTop, trimMid, trimBot);

    for (let i = -1; i <= 1; i++) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 4.5, 10),
        goldMat
      );
      bar.position.set(xOffset + i * 0.55, 2.38, 0.12);
      pivot.add(bar);
    }

    // Royal golden ring knocker
    const knocker = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.045, 12, 24),
      goldMat
    );
    knocker.position.set(xOffset - side * 0.62, 2.15, 0.18);
    knocker.userData = { interactive: 'royal_gate' };
    pivot.add(knocker);

    return pivot;
  };

  const leftDoor = makeDoorLeaf(-1);
  const rightDoor = makeDoorLeaf(1);
  group.add(leftDoor, rightDoor);

  // Red royal carpet leading to gate
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 14),
    new THREE.MeshStandardMaterial({
      color: 0x8f1135,
      roughness: 0.85,
    })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, -0.01, 5.5);
  group.add(carpet);

  return { group, leftDoor, rightDoor };
}

// Helper: Giant Magical 3D Candle with Flickering Flame + 3D Smoke Puffs (Stage 5)
function buildGiantCandle() {
  const group = new THREE.Group();

  const goldHolderMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    roughness: 0.25,
    metalness: 0.88,
  });
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0xfff3e2,
    roughness: 0.42,
    metalness: 0.04,
    emissive: 0xffb347,
    emissiveIntensity: 0.14,
  });

  // Ornate golden candle plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 0.95, 0.18, 36),
    goldHolderMat
  );
  plate.position.y = 0.09;
  plate.receiveShadow = true;
  group.add(plate);

  // Giant Wax Pillar
  const wax = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.78, 2.35, 36),
    waxMat
  );
  wax.position.y = 1.35;
  wax.castShadow = true;
  wax.userData = { interactive: 'candle' };
  group.add(wax);

  // Melted Wax Drips along top rim
  const dripAngles = [0.2, 1.1, 2.0, 3.1, 4.2, 5.3];
  dripAngles.forEach((a, idx) => {
    const len = 0.26 + (idx % 3) * 0.16;
    const drip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, len, 8, 12),
      waxMat
    );
    drip.position.set(
      Math.cos(a) * 0.71,
      2.42 - len * 0.45,
      Math.sin(a) * 0.71
    );
    group.add(drip);
  });

  // Wick
  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 0.25, 10),
    new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.9 })
  );
  wick.position.y = 2.6;
  group.add(wick);

  // Multi-layered Flickering Flame
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 2.72, 0);

  const outerFlame = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 18),
    new THREE.MeshBasicMaterial({
      color: 0xff7b00,
      transparent: true,
      opacity: 0.85,
    })
  );
  outerFlame.scale.set(0.75, 1.85, 0.75);
  outerFlame.position.y = 0.22;
  outerFlame.userData = { interactive: 'candle' };

  const innerFlame = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0xfff3a8,
      transparent: true,
      opacity: 0.96,
    })
  );
  innerFlame.scale.set(0.68, 1.55, 0.68);
  innerFlame.position.y = 0.16;

  const flameHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffaa33,
      transparent: true,
      opacity: 0.18,
    })
  );
  flameHalo.position.y = 0.25;

  flameGroup.add(outerFlame, innerFlame, flameHalo);
  group.add(flameGroup);

  // Warm Golden PointLight
  const flameLight = new THREE.PointLight(0xffb84d, 4.8, 14, 1.6);
  flameLight.position.set(0, 3.1, 0.2);
  group.add(flameLight);

  // 3D Smoke Puff Pool (activates when candle is blown out)
  const smokePuffs = [];
  const smokeGeo = new THREE.SphereGeometry(0.14, 14, 14);
  for (let i = 0; i < 18; i++) {
    const smMat = new THREE.MeshStandardMaterial({
      color: 0xe6e6f0,
      transparent: true,
      opacity: 0,
      roughness: 1,
    });
    const puff = new THREE.Mesh(smokeGeo, smMat);
    puff.position.set(0, 2.75, 0);
    puff.userData = {
      age: i * 0.18,
      driftX: (Math.random() - 0.5) * 0.45,
      driftZ: (Math.random() - 0.5) * 0.35,
    };
    group.add(puff);
    smokePuffs.push(puff);
  }

  return { group, flameGroup, flameLight, waxMat, smokePuffs };
}

// Helper: 3-Tier 3D Cake Split into 4 Real Quarters + Draggable Metallic Knife (Stage 6)
function buildThreeTierCakeAndKnife() {
  const root = new THREE.Group();

  const goldStandMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    roughness: 0.2,
    metalness: 0.9,
  });
  const frostingPink = new THREE.MeshStandardMaterial({
    color: 0xffb3c6,
    roughness: 0.42,
    metalness: 0.05,
  });
  const frostingCream = new THREE.MeshStandardMaterial({
    color: 0xfff5f8,
    roughness: 0.38,
    metalness: 0.04,
  });
  const frostingRose = new THREE.MeshStandardMaterial({
    color: 0xff8fab,
    roughness: 0.4,
    metalness: 0.06,
  });
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.15,
  });
  const cherryMat = new THREE.MeshStandardMaterial({
    color: 0xc90e2b,
    roughness: 0.14,
    metalness: 0.15,
  });
  const innerSliceTex = createCakeInnerTexture();
  const innerSliceMat = new THREE.MeshStandardMaterial({
    map: innerSliceTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });

  // Golden Cake Stand
  const standTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.55, 0.12, 44),
    goldStandMat
  );
  standTop.position.y = 0.06;
  standTop.receiveShadow = true;
  const standStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.55, 0.65, 28),
    goldStandMat
  );
  standStem.position.y = -0.32;
  root.add(standTop, standStem);

  // Rotating Cake Assembly containing 4 separable quarter wedges
  const cakeAssembly = new THREE.Group();
  cakeAssembly.position.y = 0.12;
  root.add(cakeAssembly);

  const tiers = [
    { r: 1.32, h: 0.66, y: 0.33, mat: frostingPink, pearls: 7 },
    { r: 0.95, h: 0.56, y: 0.94, mat: frostingCream, pearls: 5 },
    { r: 0.6, h: 0.46, y: 1.45, mat: frostingRose, pearls: 4 },
  ];

  const quarters = [];

  for (let q = 0; q < 4; q++) {
    const startAngle = (q * Math.PI) / 2;
    const midAngle = startAngle + Math.PI / 4;
    const qGroup = new THREE.Group();
    qGroup.userData = {
      midAngle,
      interactive: 'cake',
    };

    tiers.forEach((t, ti) => {
      // Quarter cylinder wedge
      const wedge = new THREE.Mesh(
        new THREE.CylinderGeometry(
          t.r,
          t.r,
          t.h,
          24,
          1,
          false,
          startAngle,
          Math.PI / 2
        ),
        t.mat
      );
      wedge.position.y = t.y;
      wedge.castShadow = true;
      wedge.receiveShadow = true;
      wedge.userData = { interactive: 'cake' };
      qGroup.add(wedge);

      // Two inner cross-section faces so the cut looks like layered cake inside!
      const wallGeo = new THREE.PlaneGeometry(t.r, t.h);

      const wallA = new THREE.Mesh(wallGeo, innerSliceMat);
      wallA.position.set(
        Math.sin(startAngle) * (t.r / 2),
        t.y,
        Math.cos(startAngle) * (t.r / 2)
      );
      wallA.rotation.y = startAngle - Math.PI / 2;
      qGroup.add(wallA);

      const endAngle = startAngle + Math.PI / 2;
      const wallB = new THREE.Mesh(wallGeo, innerSliceMat);
      wallB.position.set(
        Math.sin(endAngle) * (t.r / 2),
        t.y,
        Math.cos(endAngle) * (t.r / 2)
      );
      wallB.rotation.y = endAngle + Math.PI / 2;
      qGroup.add(wallB);

      // Piped Cream Pearls along each tier top rim
      for (let p = 0; p < t.pearls; p++) {
        const a = startAngle + ((p + 0.5) / t.pearls) * (Math.PI / 2);
        const pearl = new THREE.Mesh(
          new THREE.SphereGeometry(0.068, 12, 12),
          pearlMat
        );
        pearl.position.set(
          Math.sin(a) * (t.r - 0.05),
          t.y + t.h / 2 + 0.03,
          Math.cos(a) * (t.r - 0.05)
        );
        qGroup.add(pearl);
      }

      // Glossy red cherries on top tier
      if (ti === 2) {
        const cAngle = startAngle + Math.PI / 4;
        const cherry = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 16, 16),
          cherryMat
        );
        cherry.position.set(
          Math.sin(cAngle) * 0.34,
          t.y + t.h / 2 + 0.1,
          Math.cos(cAngle) * 0.34
        );
        const cStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6),
          new THREE.MeshStandardMaterial({ color: 0x2d6a4f })
        );
        cStem.position.set(
          Math.sin(cAngle) * 0.34,
          t.y + t.h / 2 + 0.22,
          Math.cos(cAngle) * 0.34
        );
        cStem.rotation.z = 0.2;
        qGroup.add(cherry, cStem);
      }
    });

    cakeAssembly.add(qGroup);
    quarters.push(qGroup);
  }

  // Shiny Draggable 3D Metallic Cake Knife
  const knifeGroup = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xeef3f8,
    roughness: 0.12,
    metalness: 0.96,
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xff4d85,
    roughness: 0.3,
    metalness: 0.35,
  });

  // Tapered knife blade
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(1.28, 0.04);
  bladeShape.quadraticCurveTo(1.52, 0.1, 1.56, 0.22);
  bladeShape.lineTo(0, 0.24);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  bladeGeo.center();

  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.x = -0.35;
  blade.userData = { interactive: 'knife' };

  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.3, 0.12),
    goldStandMat
  );
  guard.position.x = 0.45;

  const handle = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.08, 0.65, 10, 14),
    handleMat
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.x = 0.86;
  handle.userData = { interactive: 'knife' };

  knifeGroup.add(blade, guard, handle);
  knifeGroup.position.set(1.35, 2.35, 0.55);
  knifeGroup.rotation.set(0.18, -0.25, -0.32);
  root.add(knifeGroup);

  return { root, cakeAssembly, quarters, knifeGroup };
}

export default function ThreeStage({
  stage,
  lockUnlocked,
  gateOpening,
  candleBlown,
  cakeCut,
  onRoseTap,
  onGateTap,
  onCandleTap,
  onCakeCut,
}) {
  const mountRef = useRef(null);

  // Store reactive props in refs so 60FPS loop stays silky smooth without rebuilding WebGL
  const stateRef = useRef({
    stage,
    lockUnlocked,
    gateOpening,
    candleBlown,
    cakeCut,
  });
  stateRef.current = {
    stage,
    lockUnlocked,
    gateOpening,
    candleBlown,
    cakeCut,
  };

  const callbacksRef = useRef({
    onRoseTap,
    onGateTap,
    onCandleTap,
    onCakeCut,
  });
  callbacksRef.current = {
    onRoseTap,
    onGateTap,
    onCandleTap,
    onCakeCut,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x160714, 0.042);

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 1.4, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ('outputColorSpace' in renderer) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Soft Romantic Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffe6f2, 0x2c112b, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.55);
    keyLight.position.set(4.5, 8.5, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimPink = new THREE.PointLight(0xff4d8d, 2.2, 18);
    rimPink.position.set(-4.5, 3.2, -3.5);
    scene.add(rimPink);

    const rimGold = new THREE.PointLight(0xffcc66, 1.8, 18);
    rimGold.position.set(4.5, 2.8, -2.5);
    scene.add(rimGold);

    // Ambient Floating 3D Hearts & Golden Stardust
    const ambientGroup = new THREE.Group();
    scene.add(ambientGroup);

    const heartGeo = createHeartGeometry(0.28, 0.14);
    const heartColors = [0xff4d85, 0xff8fab, 0xffd166, 0xe61c5d];
    const floatingHearts = [];

    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: heartColors[i % heartColors.length],
        roughness: 0.3,
        metalness: 0.35,
        emissive: heartColors[i % heartColors.length],
        emissiveIntensity: 0.18,
      });
      const h = new THREE.Mesh(heartGeo, mat);
      h.position.set(
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 6.5 + 1.2,
        (Math.random() - 0.5) * 7 - 2.2
      );
      const sc = 0.55 + Math.random() * 0.75;
      h.scale.setScalar(sc);
      h.userData = {
        baseY: h.position.y,
        speed: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
      };
      ambientGroup.add(h);
      floatingHearts.push(h);
    }

    // Soft sparkling stardust points
    const starCount = 240;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 1] = Math.random() * 10 - 1.5;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(starPositions, 3)
    );
    const starMat = new THREE.PointsMaterial({
      color: 0xffe4a3,
      size: 0.065,
      transparent: true,
      opacity: 0.72,
    });
    const stardust = new THREE.Points(starGeo, starMat);
    scene.add(stardust);

    // Build all Stage 3D Objects
    // 1. Gift Box (Stage 1 — NO padlock)
    const giftBox = buildGiftBox();
    giftBox.position.set(0, 0.85, 0);
    scene.add(giftBox);

    // 2. Golden Padlock (Stage 2 ONLY)
    const padlock = buildGoldenPadlock();
    padlock.group.position.set(0, 1.15, 0);
    scene.add(padlock.group);

    // 3A. Arched Door + Cute Fluffy Kitten
    const archedDoor = buildArchedDoor();
    archedDoor.group.position.set(0, -0.45, -1.25);
    scene.add(archedDoor.group);

    const kitten = buildCuteKitten();
    kitten.root.position.set(0, -0.45, -1.2);
    scene.add(kitten.root);

    // 3B. Zoomed 3D Velvet Rose
    const heroRose = buildVelvetRose(1.45);
    heroRose.position.set(0, 0.85, 0);
    heroRose.traverse((c) => {
      if (c.isMesh) c.userData.interactive = 'rose';
    });
    scene.add(heroRose);

    // 4A & 4B. Grand Double Royal Gate
    const royalGate = buildRoyalGate();
    royalGate.group.position.set(0, -1.25, -4.5);
    scene.add(royalGate.group);

    // 5. Giant Magical 3D Candle
    const candle = buildGiantCandle();
    candle.group.position.set(0, -0.95, 0);
    scene.add(candle.group);

    // 6. 3-Tier Cake + Draggable 3D Knife
    const cakeRig = buildThreeTierCakeAndKnife();
    cakeRig.root.position.set(0, -0.55, 0);
    scene.add(cakeRig.root);

    // Dual-Side 3D Celebration Confetti & Hearts Pool (Stage 6)
    const celebrationGroup = new THREE.Group();
    scene.add(celebrationGroup);
    const confettiParticles = [];
    const confettiGeo = new THREE.PlaneGeometry(0.16, 0.1);
    const miniHeartGeo = createHeartGeometry(0.16, 0.08);
    const confettiPalette = [
      0xff4d85, 0xffd166, 0xffffff, 0xff8fab, 0x72efdd, 0xf72585,
    ];

    for (let i = 0; i < 140; i++) {
      const isHeart = i % 3 === 0;
      const mat = new THREE.MeshStandardMaterial({
        color: confettiPalette[i % confettiPalette.length],
        roughness: 0.3,
        metalness: 0.25,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(isHeart ? miniHeartGeo : confettiGeo, mat);
      mesh.visible = false;
      celebrationGroup.add(mesh);
      confettiParticles.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: (Math.random() - 0.5) * 9,
        ry: (Math.random() - 0.5) * 9,
      });
    }

    let celebrationLaunched = false;
    const launchDualSideCelebration = () => {
      celebrationLaunched = true;
      confettiParticles.forEach((p, idx) => {
        p.mesh.visible = true;
        // 3 sources: Left Cannon, Right Cannon, and Top Shower
        const mode = idx % 3;
        if (mode === 0) {
          // Left Cannon shooting toward cake
          p.mesh.position.set(
            -3.8,
            -0.2 + Math.random() * 1.4,
            (Math.random() - 0.5) * 1.5
          );
          p.vx = 3.2 + Math.random() * 2.8;
          p.vy = 4.2 + Math.random() * 3.0;
          p.vz = (Math.random() - 0.5) * 2.0;
        } else if (mode === 1) {
          // Right Cannon shooting toward cake
          p.mesh.position.set(
            3.8,
            -0.2 + Math.random() * 1.4,
            (Math.random() - 0.5) * 1.5
          );
          p.vx = -(3.2 + Math.random() * 2.8);
          p.vy = 4.2 + Math.random() * 3.0;
          p.vz = (Math.random() - 0.5) * 2.0;
        } else {
          // Top Shower onto cake
          p.mesh.position.set(
            (Math.random() - 0.5) * 5.2,
            4.2 + Math.random() * 1.6,
            (Math.random() - 0.5) * 2.4
          );
          p.vx = (Math.random() - 0.5) * 1.4;
          p.vy = -(0.6 + Math.random() * 1.4);
          p.vz = (Math.random() - 0.5) * 1.2;
        }
      });
    };

    // Raycaster & Pointer Interaction (Tap Rose, Tap Gate, Tap Candle, Drag Knife / Tap Cake)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.5);
    const intersectPoint = new THREE.Vector3();

    let isDraggingKnife = false;
    let knifeAnimProgress = 0;

    const getNormalizedCoords = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e) => {
      const { stage: curStage, cakeCut: isCut } = stateRef.current;
      getNormalizedCoords(e);
      raycaster.setFromCamera(pointer, camera);

      if (curStage === 'rose_zoom') {
        const hits = raycaster.intersectObject(heroRose, true);
        if (hits.length > 0) callbacksRef.current.onRoseTap?.();
      } else if (curStage === 'royal_gate') {
        const hits = raycaster.intersectObject(royalGate.group, true);
        if (hits.length > 0) callbacksRef.current.onGateTap?.();
      } else if (curStage === 'candle') {
        const hits = raycaster.intersectObject(candle.group, true);
        if (hits.length > 0) callbacksRef.current.onCandleTap?.();
      } else if (curStage === 'cake' && !isCut) {
        const knifeHits = raycaster.intersectObject(cakeRig.knifeGroup, true);
        if (knifeHits.length > 0) {
          isDraggingKnife = true;
          renderer.domElement.style.cursor = 'grabbing';
          return;
        }
        const cakeHits = raycaster.intersectObject(cakeRig.cakeAssembly, true);
        if (cakeHits.length > 0) {
          callbacksRef.current.onCakeCut?.();
        }
      }
    };

    const handlePointerMove = (e) => {
      const { stage: curStage, cakeCut: isCut } = stateRef.current;
      if (curStage !== 'cake' || isCut || !isDraggingKnife) return;

      getNormalizedCoords(e);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(dragPlane, intersectPoint)) {
        const localX = THREE.MathUtils.clamp(intersectPoint.x, -2.5, 2.5);
        const localY = THREE.MathUtils.clamp(intersectPoint.y + 0.55, 0.4, 3.0);
        cakeRig.knifeGroup.position.x = THREE.MathUtils.lerp(
          cakeRig.knifeGroup.position.x,
          localX,
          0.38
        );
        cakeRig.knifeGroup.position.y = THREE.MathUtils.lerp(
          cakeRig.knifeGroup.position.y,
          localY,
          0.38
        );
        cakeRig.knifeGroup.rotation.z = -0.48;

        // If dragged onto the cake body -> slice cleanly!
        if (Math.abs(localX) < 1.15 && localY < 1.85) {
          isDraggingKnife = false;
          renderer.domElement.style.cursor = 'default';
          callbacksRef.current.onCakeCut?.();
        }
      }
    };

    const handlePointerUp = () => {
      if (isDraggingKnife) {
        isDraggingKnife = false;
        renderer.domElement.style.cursor = 'default';
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Stage transition timers & animation state
    let prevStage = '';
    let stageElapsed = 0;
    let blinkTimer = 0;
    const camTargetPos = new THREE.Vector3(0, 1.3, 6.2);
    const camLookTarget = new THREE.Vector3(0, 0.5, 0);
    const currentLookAt = new THREE.Vector3(0, 0.5, 0);

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const {
        stage: curStage,
        lockUnlocked: unlocked,
        gateOpening: openingGate,
        candleBlown: blown,
        cakeCut: cut,
      } = stateRef.current;

      if (curStage !== prevStage) {
        prevStage = curStage;
        stageElapsed = 0;
        if (curStage !== 'cake') {
          celebrationLaunched = false;
          knifeAnimProgress = 0;
          confettiParticles.forEach((p) => (p.mesh.visible = false));
        }
      }
      stageElapsed += delta;

      // Ambient floating hearts & stardust
      floatingHearts.forEach((h) => {
        h.position.y =
          h.userData.baseY +
          Math.sin(t * h.userData.speed + h.userData.phase) * 0.35;
        h.rotation.y += delta * 0.55;
        h.rotation.z = Math.sin(t * 0.9 + h.userData.phase) * 0.14;
      });
      stardust.rotation.y = t * 0.035;

      // Visibility per stage (STRICT: Padlock ONLY on Stage 2)
      giftBox.visible = curStage === 'welcome';
      padlock.group.visible = curStage === 'lock';
      archedDoor.group.visible = curStage === 'kitten_door';
      kitten.root.visible =
        curStage === 'kitten_door' ||
        curStage === 'kitten_run' ||
        curStage === 'shayari';
      heroRose.visible = curStage === 'rose_zoom';
      royalGate.group.visible =
        curStage === 'kitten_run' || curStage === 'royal_gate';
      candle.group.visible = curStage === 'candle';
      cakeRig.root.visible = curStage === 'cake';

      // Organic Kitten Blinking & Tail Wag
      blinkTimer += delta;
      const blinkCycle = blinkTimer % 3.4;
      const eyeScaleY = blinkCycle > 3.24 ? 0.1 : 1.0;
      kitten.eyeLeftGroup.scale.y = THREE.MathUtils.lerp(
        kitten.eyeLeftGroup.scale.y,
        eyeScaleY,
        0.45
      );
      kitten.eyeRightGroup.scale.y = THREE.MathUtils.lerp(
        kitten.eyeRightGroup.scale.y,
        eyeScaleY,
        0.45
      );
      kitten.tailPivot.rotation.y = Math.sin(t * 3.4) * 0.38;
      kitten.bellGroup.rotation.z = Math.sin(t * 3.8) * 0.12;
      kitten.bodyGroup.scale.y = 1 + Math.sin(t * 2.8) * 0.02;

      // ---- STAGE 1: WELCOME (Luxury Velvet & Gold Gift Box) ----
      if (curStage === 'welcome') {
        camTargetPos.set(0, 1.35, 5.8);
        camLookTarget.set(0, 0.35, 0);
        giftBox.rotation.y = t * 0.52;
        giftBox.position.y = 0.92 + Math.sin(t * 1.9) * 0.14;
        giftBox.rotation.z = Math.sin(t * 1.1) * 0.04;
      }

      // ---- STAGE 2: 3D GOLDEN PADLOCK ----
      else if (curStage === 'lock') {
        camTargetPos.set(0, 1.1, 5.9);
        camLookTarget.set(0, 0.5, 0);
        padlock.group.rotation.y = Math.sin(t * 0.9) * 0.36;
        padlock.group.position.y = 1.2 + Math.sin(t * 1.7) * 0.08;

        const targetShackleY = unlocked ? 1.38 : 0.78;
        const targetShackleRotY = unlocked ? -0.95 : 0;
        padlock.shacklePivot.position.y = THREE.MathUtils.lerp(
          padlock.shacklePivot.position.y,
          targetShackleY,
          delta * 6.5
        );
        padlock.shacklePivot.rotation.y = THREE.MathUtils.lerp(
          padlock.shacklePivot.rotation.y,
          targetShackleRotY,
          delta * 5.2
        );
      }

      // ---- STAGE 3A: 3D DOOR OPENS + FLUFFY KITTEN WITH ROSE ----
      else if (curStage === 'kitten_door') {
        camTargetPos.set(0, 1.15, 5.1);
        camLookTarget.set(0, 0.55, 0);

        const doorTargetRot = -Math.PI * 0.62;
        archedDoor.doorPivot.rotation.y = THREE.MathUtils.lerp(
          archedDoor.doorPivot.rotation.y,
          doorTargetRot,
          delta * 2.4
        );

        const stepZ = THREE.MathUtils.clamp(
          -1.2 + stageElapsed * 1.1,
          -1.2,
          0.55
        );
        kitten.root.position.set(
          0,
          -0.25 + Math.abs(Math.sin(t * 4.5)) * (stepZ < 0.52 ? 0.08 : 0),
          stepZ
        );
        kitten.root.rotation.y = Math.sin(t * 0.9) * 0.12;
        kitten.headGroup.rotation.z = Math.sin(t * 1.8) * 0.12;
        kitten.headGroup.rotation.y = Math.sin(t * 1.1) * 0.14;
        kitten.heldRose.visible = true;

        // Cute arms holding the rose forward
        kitten.leftArm.rotation.set(-0.85, 0, -0.35);
        kitten.rightArm.rotation.set(-0.85, 0, 0.35);
        kitten.leftLeg.rotation.x = stepZ < 0.52 ? Math.sin(t * 9) * 0.45 : 0;
        kitten.rightLeg.rotation.x = stepZ < 0.52 ? -Math.sin(t * 9) * 0.45 : 0;
      }

      // ---- STAGE 3B: 3D ROSE ZOOM & ACCEPT ----
      else if (curStage === 'rose_zoom') {
        camTargetPos.set(0, 1.0, 3.65);
        camLookTarget.set(0, 0.65, 0);

        const zoomScale = THREE.MathUtils.lerp(
          heroRose.scale.x,
          1.55,
          delta * 3.5
        );
        heroRose.scale.setScalar(zoomScale);
        heroRose.rotation.y = t * 0.72;
        heroRose.rotation.z = Math.sin(t * 1.4) * 0.12;
        heroRose.position.y = 0.85 + Math.sin(t * 2.0) * 0.09;
      }

      // ---- STAGE 4A: KITTEN TROTS TOWARD DISTANT ROYAL GATE ----
      else if (curStage === 'kitten_run') {
        camTargetPos.set(0, 1.85, 5.4);
        camLookTarget.set(0, 1.0, -3.5);

        royalGate.group.position.set(0, -0.6, -5.8);
        royalGate.leftDoor.rotation.y = 0;
        royalGate.rightDoor.rotation.y = 0;

        kitten.heldRose.visible = false;
        const runProgress = Math.min(stageElapsed / 3.0, 1);
        const kz = THREE.MathUtils.lerp(2.4, -3.4, runProgress);
        kitten.root.position.set(
          0,
          -0.58 + Math.abs(Math.sin(t * 11)) * 0.16,
          kz
        );
        kitten.root.rotation.y = Math.PI; // facing the royal gate
        kitten.headGroup.rotation.z = Math.sin(t * 8) * 0.08;
        kitten.leftArm.rotation.set(Math.sin(t * 11) * 0.7, 0, -0.15);
        kitten.rightArm.rotation.set(-Math.sin(t * 11) * 0.7, 0, 0.15);
        kitten.leftLeg.rotation.x = -Math.sin(t * 11) * 0.75;
        kitten.rightLeg.rotation.x = Math.sin(t * 11) * 0.75;
      }

      // ---- STAGE 4B: FULL-SCREEN 3D DOUBLE ROYAL GATE ----
      else if (curStage === 'royal_gate') {
        royalGate.group.position.set(0, -1.6, 0);

        if (openingGate) {
          royalGate.leftDoor.rotation.y = THREE.MathUtils.lerp(
            royalGate.leftDoor.rotation.y,
            -Math.PI * 0.58,
            delta * 2.5
          );
          royalGate.rightDoor.rotation.y = THREE.MathUtils.lerp(
            royalGate.rightDoor.rotation.y,
            Math.PI * 0.58,
            delta * 2.5
          );
          // Camera glides inside the surprise room
          camTargetPos.set(0, 0.9, 1.2);
          camLookTarget.set(0, 0.9, -4.5);
        } else {
          royalGate.leftDoor.rotation.y = 0;
          royalGate.rightDoor.rotation.y = 0;
          camTargetPos.set(0, 0.85, 6.2);
          camLookTarget.set(0, 0.75, 0);
        }
      }

      // ---- STAGE 5: GIANT MAGICAL 3D CANDLE ----
      else if (curStage === 'candle') {
        camTargetPos.set(0, 1.35, 5.2);
        camLookTarget.set(0, 0.85, 0);

        if (!blown) {
          candle.flameGroup.visible = true;
          const flicker = 1 + Math.sin(t * 17) * 0.08 + Math.cos(t * 25) * 0.06;
          candle.flameGroup.scale.set(
            1 + Math.sin(t * 13) * 0.07,
            flicker,
            1 + Math.cos(t * 15) * 0.07
          );
          candle.flameGroup.rotation.z = Math.sin(t * 11) * 0.08;
          candle.flameLight.intensity = 4.6 + Math.sin(t * 20) * 0.55;
          candle.waxMat.emissiveIntensity = 0.16;
          candle.smokePuffs.forEach((p) => (p.material.opacity = 0));
        } else {
          candle.flameGroup.visible = false;
          candle.flameLight.intensity = THREE.MathUtils.lerp(
            candle.flameLight.intensity,
            0.2,
            delta * 4
          );
          candle.waxMat.emissiveIntensity = THREE.MathUtils.lerp(
            candle.waxMat.emissiveIntensity,
            0.0,
            delta * 4
          );

          // Rising 3D Smoke Puffs
          candle.smokePuffs.forEach((p) => {
            p.userData.age += delta * 0.85;
            if (p.userData.age > 3.0) p.userData.age = 0;
            const a = p.userData.age;
            p.position.y = 2.75 + a * 0.95;
            p.position.x =
              Math.sin(t * 2.2 + a * 3) * 0.16 + p.userData.driftX * a;
            p.position.z = p.userData.driftZ * a;
            const sc = 0.5 + a * 0.85;
            p.scale.setScalar(sc);
            p.material.opacity =
              a < 0.4
                ? (a / 0.4) * 0.42
                : Math.max(0, (1 - (a - 0.4) / 2.6) * 0.42);
          });
        }
      }

      // ---- STAGE 6: 3-TIER CAKE + DRAGGABLE KNIFE + 4-PIECE SPLIT + DUAL CELEBRATION ----
      else if (curStage === 'cake') {
        camTargetPos.set(0, 1.9, 5.5);
        camLookTarget.set(0, 0.55, 0);

        if (!cut) {
          cakeRig.cakeAssembly.rotation.y += delta * 0.45;
          cakeRig.quarters.forEach((q) => {
            q.position.set(0, 0, 0);
            q.rotation.set(0, 0, 0);
          });
          if (!isDraggingKnife) {
            cakeRig.knifeGroup.position.x = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.position.x,
              1.35 + Math.sin(t * 2.2) * 0.14,
              delta * 4
            );
            cakeRig.knifeGroup.position.y = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.position.y,
              2.25 + Math.cos(t * 2.6) * 0.12,
              delta * 4
            );
            cakeRig.knifeGroup.rotation.z = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.rotation.z,
              -0.35 + Math.sin(t * 2.2) * 0.08,
              delta * 4
            );
          }
        } else {
          // Knife performs crisp slicing drop then glides aside
          knifeAnimProgress = Math.min(knifeAnimProgress + delta * 3.2, 1);
          if (knifeAnimProgress < 0.45) {
            cakeRig.knifeGroup.position.x = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.position.x,
              0,
              delta * 14
            );
            cakeRig.knifeGroup.position.y = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.position.y,
              0.8,
              delta * 14
            );
            cakeRig.knifeGroup.rotation.z = -0.15;
          } else {
            cakeRig.knifeGroup.position.x = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.position.x,
              2.6,
              delta * 4
            );
            cakeRig.knifeGroup.position.y = THREE.MathUtils.lerp(
              cakeRig.knifeGroup.position.y,
              2.4,
              delta * 4
            );
          }

          // Clean 4-Piece Quarter Split!
          cakeRig.cakeAssembly.rotation.y += delta * 0.25;
          cakeRig.quarters.forEach((q) => {
            const angle = q.userData.midAngle;
            const targetX = Math.sin(angle) * 0.42;
            const targetZ = Math.cos(angle) * 0.42;
            q.position.x = THREE.MathUtils.lerp(
              q.position.x,
              targetX,
              delta * 5.2
            );
            q.position.z = THREE.MathUtils.lerp(
              q.position.z,
              targetZ,
              delta * 5.2
            );
          });

          // Launch Dual-Side Celebration Confetti & Hearts
          if (!celebrationLaunched) {
            launchDualSideCelebration();
          }
          confettiParticles.forEach((p) => {
            p.vy -= 4.2 * delta; // gravity
            p.mesh.position.x += p.vx * delta;
            p.mesh.position.y += p.vy * delta;
            p.mesh.position.z += p.vz * delta;
            p.mesh.rotation.x += p.rx * delta;
            p.mesh.rotation.y += p.ry * delta;
          });
        }
      }

      // ---- STAGE 7: ROYAL SCROLL CARD (Soft Romantic Bokeh Backdrop) ----
      else if (curStage === 'card') {
        camTargetPos.set(0, 1.2, 6.6);
        camLookTarget.set(0, 0.8, 0);
      }

      // ---- STAGE 8: SHAYARI + KITTEN WALKS FORWARD & SPREADS BOTH ARMS WIDE ----
      else if (curStage === 'shayari') {
        camTargetPos.set(0, 1.25, 5.2);
        camLookTarget.set(0, 0.85, 0);

        kitten.heldRose.visible = false;
        const walkDone = stageElapsed >= 1.5;
        const walkProgress = Math.min(stageElapsed / 1.5, 1);

        const kz = THREE.MathUtils.lerp(-2.2, 1.05, walkProgress);
        const ky =
          -1.2 +
          (!walkDone
            ? Math.abs(Math.sin(t * 10)) * 0.1
            : Math.sin(t * 2.4) * 0.04);
        kitten.root.position.set(0, ky, kz);
        kitten.root.rotation.y = Math.sin(t * 1.2) * 0.14;
        kitten.headGroup.rotation.z = Math.sin(t * 1.9) * 0.11;

        if (!walkDone) {
          // Cute forward trot
          kitten.leftLeg.rotation.x = Math.sin(t * 10) * 0.55;
          kitten.rightLeg.rotation.x = -Math.sin(t * 10) * 0.55;
          kitten.leftArm.rotation.set(-Math.sin(t * 10) * 0.45, 0, -0.15);
          kitten.rightArm.rotation.set(Math.sin(t * 10) * 0.45, 0, 0.15);
        } else {
          // Warm "Thank You" Pose: Spreads BOTH arms wide open!
          kitten.leftLeg.rotation.x = THREE.MathUtils.lerp(
            kitten.leftLeg.rotation.x,
            0,
            delta * 6
          );
          kitten.rightLeg.rotation.x = THREE.MathUtils.lerp(
            kitten.rightLeg.rotation.x,
            0,
            delta * 6
          );

          kitten.leftArm.rotation.z = THREE.MathUtils.lerp(
            kitten.leftArm.rotation.z,
            -1.95 + Math.sin(t * 3.0) * 0.08,
            delta * 4.5
          );
          kitten.leftArm.rotation.x = THREE.MathUtils.lerp(
            kitten.leftArm.rotation.x,
            -0.35,
            delta * 4.5
          );
          kitten.rightArm.rotation.z = THREE.MathUtils.lerp(
            kitten.rightArm.rotation.z,
            1.95 - Math.sin(t * 3.0) * 0.08,
            delta * 4.5
          );
          kitten.rightArm.rotation.x = THREE.MathUtils.lerp(
            kitten.rightArm.rotation.x,
            -0.35,
            delta * 4.5
          );
        }
      }

      // Smooth 60FPS Camera Transitions
      camera.position.lerp(camTargetPos, delta * 3.2);
      currentLookAt.lerp(camLookTarget, delta * 3.6);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="three-canvas-layer" />;
}
