'use client';

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { AdaptiveDpr, Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

export type GazeAim = { yaw: number; pitch: number };

type RiggedCharacterSceneProps = {
  gazeRef: MutableRefObject<GazeAim>;
  gazePreset: GazeAim | null;
  onReady: () => void;
};

type ScrollPose = {
  x: number;
  y: number;
  scale: number;
  rotY: number;
  gaze: GazeAim;
};

type ScrollKeyframe = ScrollPose & {
  progress: number;
};

type ScrollMotion = {
  x: number;
  y: number;
  scale: number;
  rotY: number;
  gazeX: number;
  gazeY: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const quinticInOut = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

gsap.registerPlugin(ScrollTrigger);

function addSoftOutline(
  geometry: THREE.BufferGeometry,
  thickness = 1.016,
  color = '#1a1716',
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.85,
  });
  const outline = new THREE.Mesh(geometry, mat);
  outline.scale.setScalar(thickness);
  return outline;
}

function createSmoothPart(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  outlineThickness = 1.016,
): THREE.Group {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, material);
  group.add(mesh);
  if (outlineThickness > 1) {
    group.add(addSoftOutline(geometry, outlineThickness));
  }
  return group;
}

function buildSmoothCartoonCharacter() {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#cc8f6a',
    roughness: 0.58,
    metalness: 0.02,
    sheen: 0.35,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#ffbfa0'),
    clearcoat: 0.06,
    clearcoatRoughness: 0.7,
  });
  const skinShadowMat = new THREE.MeshPhysicalMaterial({
    color: '#b47855',
    roughness: 0.64,
    metalness: 0.02,
    sheen: 0.25,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color('#e8a382'),
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: '#1b1817',
    roughness: 0.48,
    metalness: 0.05,
    sheen: 0.4,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color('#4a4340'),
    clearcoat: 0.15,
    clearcoatRoughness: 0.5,
  });
  const jacketMat = new THREE.MeshPhysicalMaterial({
    color: '#161515',
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.22,
    sheen: 0.25,
    sheenColor: new THREE.Color('#4a4644'),
  });
  const jacketTrimMat = new THREE.MeshPhysicalMaterial({
    color: '#222020',
    roughness: 0.48,
    metalness: 0.08,
    clearcoat: 0.25,
  });
  const collarMat = new THREE.MeshPhysicalMaterial({
    color: '#5c3824',
    roughness: 0.52,
    metalness: 0.04,
    sheen: 0.3,
    sheenColor: new THREE.Color('#8a5638'),
    clearcoat: 0.15,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#111010', roughness: 0.85, metalness: 0.02 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#463f3a', roughness: 0.78, metalness: 0.04 });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: '#4a281c',
    roughness: 0.32,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });
  const beltMat = new THREE.MeshPhysicalMaterial({ color: '#161514', roughness: 0.4, metalness: 0.1, clearcoat: 0.3 });
  const metalMat = new THREE.MeshStandardMaterial({ color: '#e6e9ed', metalness: 0.92, roughness: 0.16 });
  const emblemMat = new THREE.MeshStandardMaterial({ color: '#d40003', roughness: 0.3, metalness: 0.1, emissive: '#3a0000', emissiveIntensity: 0.35 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#fcfbf7', roughness: 0.2, metalness: 0.0 });
  const irisMat = new THREE.MeshStandardMaterial({ color: '#3b241b', roughness: 0.25, metalness: 0.05 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#090808' });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: '#b67a58',
    roughness: 0.6,
    sheen: 0.25,
    sheenColor: new THREE.Color('#f0ad8c'),
  });
  const browMat = new THREE.MeshStandardMaterial({ color: '#171413', roughness: 0.65 });

  // Lower body / trousers & belt
  const hipsGroup = new THREE.Group();
  root.add(hipsGroup);

  const pelvis = createSmoothPart(new THREE.CapsuleGeometry(0.42, 0.22, 16, 28), pantsMat, 1.024);
  pelvis.scale.set(1.08, 1, 0.82);
  pelvis.position.set(0, -1.62, 0);
  hipsGroup.add(pelvis);

  const legGeo = new THREE.CapsuleGeometry(0.225, 1.15, 14, 24);
  const leftLeg = createSmoothPart(legGeo, pantsMat, 1.016);
  leftLeg.position.set(-0.23, -2.42, 0);
  const rightLeg = createSmoothPart(legGeo, pantsMat, 1.016);
  rightLeg.position.set(0.23, -2.42, 0);
  hipsGroup.add(leftLeg, rightLeg);

  // Brown leather loafers
  const shoeGeo = new THREE.CapsuleGeometry(0.135, 0.24, 12, 20);
  const leftShoe = createSmoothPart(shoeGeo, shoeMat, 1.016);
  leftShoe.rotation.x = Math.PI / 2;
  leftShoe.scale.set(0.95, 1, 0.72);
  leftShoe.position.set(-0.23, -3.14, 0.1);
  const rightShoe = createSmoothPart(shoeGeo, shoeMat, 1.016);
  rightShoe.rotation.x = Math.PI / 2;
  rightShoe.scale.set(0.95, 1, 0.72);
  rightShoe.position.set(0.23, -3.14, 0.1);
  hipsGroup.add(leftShoe, rightShoe);

  const belt = createSmoothPart(new THREE.TorusGeometry(0.42, 0.065, 14, 32), beltMat, 1.022);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.82, 1);
  belt.position.set(0, -1.36, 0);
  hipsGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.06, 8, 14), metalMat);
  buckle.rotation.z = Math.PI / 2;
  buckle.position.set(0, -1.36, 0.4);
  hipsGroup.add(buckle);

  // Upper Torso (Smooth Capsule Bomber Jacket, Shirt, Chain, Arms)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, -1.3, 0);
  root.add(torsoGroup);

  const tee = new THREE.Mesh(new THREE.CapsuleGeometry(0.41, 0.72, 16, 28), shirtMat);
  tee.scale.set(1.04, 1, 0.82);
  tee.position.set(0, 0.74, 0.04);
  torsoGroup.add(tee);

  // Smooth rounded jacket shell
  const jacketBody = createSmoothPart(new THREE.CapsuleGeometry(0.48, 0.78, 18, 32), jacketMat, 1.025);
  jacketBody.scale.set(1.12, 1, 0.84);
  jacketBody.position.set(0, 0.74, -0.02);
  torsoGroup.add(jacketBody);

  // Smooth front jacket panels
  const panelGeo = new THREE.CapsuleGeometry(0.16, 0.92, 14, 24);
  const jacketLeft = createSmoothPart(panelGeo, jacketMat, 1.026);
  jacketLeft.position.set(-0.27, 0.72, 0.24);
  jacketLeft.rotation.set(0, 0.16, -0.05);
  const jacketRight = createSmoothPart(panelGeo, jacketMat, 1.026);
  jacketRight.position.set(0.27, 0.72, 0.24);
  jacketRight.rotation.set(0, -0.16, 0.05);
  torsoGroup.add(jacketLeft, jacketRight);

  // Smooth ribbed hem
  const hem = createSmoothPart(new THREE.TorusGeometry(0.44, 0.075, 14, 32), jacketTrimMat, 1.02);
  hem.rotation.x = Math.PI / 2;
  hem.scale.set(1.1, 0.84, 1);
  hem.position.set(0, 0.08, 0.01);
  torsoGroup.add(hem);

  // Brown leather folded collar
  const collar = createSmoothPart(
    new THREE.TorusGeometry(0.25, 0.075, 14, 28, Math.PI * 1.48),
    collarMat,
    1.016,
  );
  collar.rotation.set(Math.PI * 0.44, 0, Math.PI * 0.76);
  collar.position.set(0, 1.38, 0.05);
  torsoGroup.add(collar);

  const lapelGeo = new THREE.BoxGeometry(0.15, 0.16, 0.045);
  const lapelL = createSmoothPart(lapelGeo, collarMat, 1.014);
  lapelL.position.set(-0.2, 1.29, 0.25);
  lapelL.rotation.set(-0.32, 0.22, 0.38);
  const lapelR = createSmoothPart(lapelGeo, collarMat, 1.014);
  lapelR.position.set(0.2, 1.29, 0.25);
  lapelR.rotation.set(-0.32, -0.22, -0.38);
  torsoGroup.add(lapelL, lapelR);

  // Smooth zipper lines, chest snap buttons & vermilion emblem
  const zipGeo = new THREE.CapsuleGeometry(0.012, 0.95, 6, 10);
  const zipL = new THREE.Mesh(zipGeo, metalMat);
  zipL.position.set(-0.14, 0.7, 0.39);
  const zipR = new THREE.Mesh(zipGeo, metalMat);
  zipR.position.set(0.14, 0.7, 0.39);
  torsoGroup.add(zipL, zipR);

  const snapGeo = new THREE.SphereGeometry(0.02, 12, 10);
  const snapL = new THREE.Mesh(snapGeo, metalMat);
  snapL.scale.set(1, 1, 0.45);
  snapL.position.set(-0.38, 1.06, 0.35);
  const snapR = new THREE.Mesh(snapGeo, metalMat);
  snapR.scale.set(1, 1, 0.45);
  snapR.position.set(0.38, 1.06, 0.35);
  torsoGroup.add(snapL, snapR);

  const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 12), emblemMat);
  emblem.scale.set(1, 1, 0.35);
  emblem.position.set(0.29, 0.96, 0.395);
  torsoGroup.add(emblem);

  // Silver chain & dog-tag pendant
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.01, 10, 32, Math.PI * 1.18), metalMat);
  chain.position.set(0, 1.33, 0.21);
  chain.rotation.set(Math.PI * 0.42, 0, Math.PI * 0.91);
  const pendant = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.068, 0.014), metalMat);
  pendant.position.set(0, 1.13, 0.345);
  torsoGroup.add(chain, pendant);

  // Hanging sunglasses tucked into the tee
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.94, 0.425);
  const lensGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.012, 18);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#0d0d0e',
    roughness: 0.12,
    metalness: 0.2,
    clearcoat: 0.9,
  });
  const lensTop = new THREE.Mesh(lensGeo, lensMat);
  lensTop.rotation.x = Math.PI / 2;
  lensTop.position.set(0, 0.055, 0);
  const lensBottom = new THREE.Mesh(lensGeo, lensMat);
  lensBottom.rotation.x = Math.PI / 2;
  lensBottom.position.set(0, -0.055, 0);
  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.035, 6, 8), jacketTrimMat);
  bridge.position.set(0, 0, 0.005);
  glassesGroup.add(lensTop, lensBottom, bridge);
  torsoGroup.add(glassesGroup);

  // Smooth articulated arms & hands
  const armL = new THREE.Group();
  const armR = new THREE.Group();
  const buildArm = (arm: THREE.Group, side: -1 | 1) => {
    arm.position.set(side * 0.56, 1.24, 0.02);

    const shoulder = createSmoothPart(new THREE.SphereGeometry(0.21, 20, 18), jacketMat, 1.028);
    arm.add(shoulder);

    const upperArm = createSmoothPart(new THREE.CapsuleGeometry(0.155, 0.48, 14, 22), jacketMat, 1.028);
    upperArm.position.set(side * 0.08, -0.31, 0.02);
    upperArm.rotation.z = side * 0.2;
    arm.add(upperArm);

    const forearm = createSmoothPart(new THREE.CapsuleGeometry(0.135, 0.46, 14, 22), jacketMat, 1.028);
    forearm.position.set(side * 0.03, -0.82, 0.14);
    forearm.rotation.set(-0.36, 0, -side * 0.26);
    arm.add(forearm);

    const cuff = createSmoothPart(new THREE.TorusGeometry(0.115, 0.035, 10, 20), jacketTrimMat, 1.022);
    cuff.rotation.set(Math.PI / 2 - 0.36, -side * 0.26, 0);
    cuff.position.set(-side * 0.05, -1.07, 0.24);
    arm.add(cuff);

    const hand = createSmoothPart(new THREE.SphereGeometry(0.092, 16, 14), skinMat, 1.03);
    hand.scale.set(0.88, 1.08, 0.82);
    hand.position.set(-side * 0.08, -1.17, 0.28);
    arm.add(hand);
  };
  buildArm(armL, -1);
  buildArm(armR, 1);
  torsoGroup.add(armL, armR);

  // Neck & Smooth Sculpted Cartoon Head
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.44, 0.04);
  torsoGroup.add(neckGroup);

  const neck = createSmoothPart(new THREE.CapsuleGeometry(0.14, 0.2, 14, 22), skinShadowMat, 1.03);
  neck.position.set(0, 0.12, 0);
  neckGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.33, 0.02);
  neckGroup.add(headGroup);

  // Smooth sculpted head (blended cranium + rounded jaw/chin, zero sharp cones)
  const cranium = createSmoothPart(new THREE.SphereGeometry(0.415, 32, 28), skinMat, 1.025);
  cranium.scale.set(0.93, 1.08, 0.96);
  cranium.position.set(0, 0.32, 0);
  headGroup.add(cranium);

  const chin = createSmoothPart(new THREE.SphereGeometry(0.23, 24, 20), skinMat, 1.016);
  chin.scale.set(0.84, 1.06, 0.86);
  chin.position.set(0, 0.09, 0.06);
  headGroup.add(chin);

  // Smooth Ears
  const earGeo = new THREE.SphereGeometry(0.085, 16, 14);
  const earL = createSmoothPart(earGeo, skinShadowMat, 1.035);
  earL.scale.set(0.45, 1.15, 0.72);
  earL.position.set(-0.375, 0.28, -0.02);
  const earR = createSmoothPart(earGeo, skinShadowMat, 1.035);
  earR.scale.set(0.45, 1.15, 0.72);
  earR.position.set(0.375, 0.28, -0.02);
  headGroup.add(earL, earR);

  // Smooth Nose
  const nose = createSmoothPart(new THREE.CapsuleGeometry(0.028, 0.055, 10, 14), skinMat, 1.012);
  nose.position.set(0, 0.24, 0.382);
  nose.rotation.x = 0.26;
  headGroup.add(nose);

  // Expressive Cartoon Eyes with tracking pupils & blinking lids
  const createEye = (side: -1 | 1) => {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(side * 0.145, 0.33, 0.335);
    eyeSocket.rotation.y = side * 0.14;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 18), scleraMat);
    sclera.scale.set(1.12, 0.86, 0.65);
    eyeSocket.add(sclera);

    const pupilGroup = new THREE.Group();
    pupilGroup.position.set(0, 0, 0.052);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.044, 22), irisMat);
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.024, 20), pupilMat);
    pupil.position.z = 0.002;
    const catch1 = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), catchlightMat);
    catch1.position.set(0.015, 0.016, 0.004);
    const catch2 = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 10), catchlightMat);
    catch2.position.set(-0.013, -0.012, 0.004);
    pupilGroup.add(iris, pupil, catch1, catch2);
    eyeSocket.add(pupilGroup);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      lidMat,
    );
    lid.scale.set(1.14, 0.88, 0.68);
    lid.rotation.x = -Math.PI * 0.38;
    eyeSocket.add(lid);

    const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.14, 6, 10), pupilMat);
    lash.rotation.z = Math.PI / 2 + side * -0.08;
    lash.position.set(0, 0.068, 0.036);
    eyeSocket.add(lash);

    return { eyeSocket, pupilGroup, lid };
  };

  const leftEye = createEye(-1);
  const rightEye = createEye(1);
  headGroup.add(leftEye.eyeSocket, rightEye.eyeSocket);

  // Smooth Capsule Eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.019, 0.14, 8, 12);
  const browL = new THREE.Mesh(browGeo, browMat);
  browL.position.set(-0.145, 0.44, 0.355);
  browL.rotation.set(0, -0.14, Math.PI / 2 + 0.08);
  const browR = new THREE.Mesh(browGeo, browMat);
  browR.position.set(0.145, 0.44, 0.355);
  browR.rotation.set(0, 0.14, Math.PI / 2 - 0.08);
  headGroup.add(browL, browR);

  // Smooth Mustache, Goatee & Smirk
  const stacheGeo = new THREE.CapsuleGeometry(0.01, 0.065, 6, 10);
  const stacheL = new THREE.Mesh(stacheGeo, hairMat);
  stacheL.position.set(-0.042, 0.145, 0.352);
  stacheL.rotation.z = Math.PI / 2 + 0.18;
  const stacheR = new THREE.Mesh(stacheGeo, hairMat);
  stacheR.position.set(0.042, 0.145, 0.352);
  stacheR.rotation.z = Math.PI / 2 - 0.18;
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.075, 6, 10), pupilMat);
  mouth.position.set(0.005, 0.105, 0.345);
  mouth.rotation.z = Math.PI / 2 + 0.06;
  const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), hairMat);
  goatee.scale.set(1.1, 1.35, 0.7);
  goatee.position.set(0, 0.025, 0.315);
  headGroup.add(stacheL, stacheR, mouth, goatee);

  // Smooth Stylized Hair (rounded capsule locks + sculpted crown)
  const hairGroup = new THREE.Group();
  headGroup.add(hairGroup);

  const hairCrown = createSmoothPart(new THREE.SphereGeometry(0.435, 28, 22), hairMat, 1.024);
  hairCrown.scale.set(0.98, 0.95, 1.02);
  hairCrown.position.set(0, 0.44, -0.04);
  hairGroup.add(hairCrown);

  const locks: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number] }> = [
    // Front bangs (smooth rounded locks)
    { pos: [0, 0.62, 0.28], rot: [0.68, 0, 0.1], scale: [0.11, 0.2, 0.1] },
    { pos: [-0.15, 0.6, 0.25], rot: [0.58, -0.2, 0.4], scale: [0.1, 0.19, 0.1] },
    { pos: [0.15, 0.6, 0.25], rot: [0.58, 0.2, -0.4], scale: [0.1, 0.19, 0.1] },
    { pos: [-0.29, 0.52, 0.14], rot: [0.38, -0.35, 0.68], scale: [0.095, 0.18, 0.095] },
    { pos: [0.29, 0.52, 0.14], rot: [0.38, 0.35, -0.68], scale: [0.095, 0.18, 0.095] },
    // Top volume tufts
    { pos: [0.02, 0.81, 0.06], rot: [0.12, 0, -0.18], scale: [0.14, 0.18, 0.14] },
    { pos: [-0.17, 0.77, -0.02], rot: [-0.08, 0, 0.42], scale: [0.13, 0.17, 0.13] },
    { pos: [0.18, 0.77, -0.03], rot: [-0.08, 0, -0.42], scale: [0.13, 0.17, 0.13] },
    // Back & side hair volume
    { pos: [0, 0.65, -0.32], rot: [-0.65, 0, 0], scale: [0.16, 0.2, 0.15] },
    { pos: [-0.21, 0.6, -0.27], rot: [-0.55, 0, 0.42], scale: [0.14, 0.19, 0.14] },
    { pos: [0.21, 0.6, -0.27], rot: [-0.55, 0, -0.42], scale: [0.14, 0.19, 0.14] },
    { pos: [0, 0.36, -0.37], rot: [-1.05, 0, 0], scale: [0.21, 0.22, 0.15] },
    { pos: [-0.34, 0.38, -0.14], rot: [-0.2, 0, 0.85], scale: [0.11, 0.17, 0.11] },
    { pos: [0.34, 0.38, -0.14], rot: [-0.2, 0, -0.85], scale: [0.11, 0.17, 0.11] },
  ];

  const lockGeo = new THREE.CapsuleGeometry(0.7, 1.0, 10, 16);
  locks.forEach(({ pos, rot, scale }) => {
    const lock = createSmoothPart(lockGeo, hairMat, 1.035);
    lock.position.set(...pos);
    lock.rotation.set(...rot);
    lock.scale.set(...scale);
    hairGroup.add(lock);
  });

  return {
    root,
    torsoGroup,
    neckGroup,
    headGroup,
    armL,
    armR,
    pupilL: leftEye.pupilGroup,
    pupilR: rightEye.pupilGroup,
    lidL: leftEye.lid,
    lidR: rightEye.lid,
    browL,
    browR,
  };
}

function CameraRig() {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const mobile = size.width < 720;
    camera.zoom = Math.max(48, Math.min(size.width / (mobile ? 3.15 : 7.0), size.height / 6.65));
    camera.updateProjectionMatrix();
  }, [camera, size.height, size.width]);

  return null;
}

function CartoonCharacter({
  gazeRef,
  gazePreset,
  onReady,
}: RiggedCharacterSceneProps) {
  const { camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const currentAim = useRef({ yaw: 0, pitch: 0 });
  const idleTime = useRef(0);
  const blinkTimer = useRef(2.4);
  const blinkAmount = useRef(0);
  const hoverPop = useRef(0);
  const waveTarget = useRef(0);
  const waveBlend = useRef(0);
  const waveTimer = useRef<number | null>(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  const scrollMotion = useRef<ScrollMotion>({
    x: 0,
    y: -0.95,
    scale: 0.78,
    rotY: 0,
    gazeX: 0,
    gazeY: 0,
  });
  const currentPose = useRef<ScrollMotion>({
    x: 0,
    y: -0.95,
    scale: 0.78,
    rotY: 0,
    gazeX: 0,
    gazeY: 0,
  });

  const rig = useMemo(() => {
    return buildSmoothCartoonCharacter();
  }, []);

  useEffect(() => {
    let scrollTrigger: ScrollTrigger | null = null;

    const buildScrollTimeline = () => {
      scrollTrigger?.kill();
      const documentHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, documentHeight - window.innerHeight);
      const sectionIds = ['top', 'about', 'work', 'details', 'contact'];
      const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter((section): section is HTMLElement => Boolean(section));
      const mobile = window.innerWidth < 720;
      const zoom = Math.max(48, Math.min(window.innerWidth / (mobile ? 3.15 : 7.0), window.innerHeight / 6.65));
      const halfW = window.innerWidth / (2 * zoom);
      const rightX = Math.max(mobile ? 0.78 : 2.35, halfW * 0.68);
      const leftX = -Math.max(mobile ? 0.78 : 2.35, halfW * 0.68);
      const journeyX = Math.max(mobile ? 0.68 : 2.0, halfW * 0.58);

      const poses: ScrollPose[] = mobile
        ? [
          { x: 0, y: -0.78, scale: 0.66, rotY: 0, gaze: { yaw: 0, pitch: 0 } },
          { x: rightX, y: -2.45, scale: 1.05, rotY: -Math.PI * 0.48, gaze: { yaw: 6, pitch: -2 } },
          { x: leftX, y: -2.45, scale: 1.05, rotY: Math.PI * 2 + Math.PI * 0.48, gaze: { yaw: -6, pitch: 0 } },
          { x: journeyX, y: -1.1, scale: 0.82, rotY: Math.PI * 3, gaze: { yaw: 0, pitch: -2 } },
          { x: rightX * 0.78, y: -0.32, scale: 0.68, rotY: Math.PI * 4 - 0.2, gaze: { yaw: -8, pitch: -2 } },
        ]
        : [
          { x: 0, y: -0.95, scale: 0.78, rotY: 0, gaze: { yaw: 0, pitch: 0 } },
          { x: rightX, y: -3.15, scale: 1.38, rotY: -Math.PI * 0.48, gaze: { yaw: 6, pitch: -2 } },
          { x: leftX, y: -3.15, scale: 1.38, rotY: Math.PI * 2 + Math.PI * 0.48, gaze: { yaw: -6, pitch: 0 } },
          { x: journeyX, y: -1.35, scale: 1.02, rotY: Math.PI * 3, gaze: { yaw: 0, pitch: -2 } },
          { x: rightX * 0.92, y: -0.18, scale: 0.9, rotY: Math.PI * 4 - 0.24, gaze: { yaw: -10, pitch: -2 } },
        ];

      const sectionCenters = sections.map((section) => clamp(section.offsetTop / maxScroll, 0, 1));
      const keyframes: ScrollKeyframe[] = [];
      for (let i = 0; i < sectionCenters.length; i += 1) {
        const pose = poses[i];
        const p = sectionCenters[i];
        if (i === 0) {
          const next = sectionCenters[1] ?? 1;
          keyframes.push({ progress: 0, ...pose });
          keyframes.push({ progress: clamp(next * 0.25, 0.02, next), ...pose });
        } else if (i === sectionCenters.length - 1) {
          keyframes.push({ progress: clamp(p - 0.03, 0, 1), ...pose });
          keyframes.push({ progress: 1, ...pose });
        } else {
          const prev = sectionCenters[i - 1];
          const next = sectionCenters[i + 1];
          const holdStart = clamp(p - (p - prev) * 0.12, prev, p);
          const holdEnd = clamp(p + (next - p) * 0.45, p, next);
          keyframes.push({ progress: holdStart, ...pose });
          keyframes.push({ progress: holdEnd, ...pose });
        }
      }
      keyframes.sort((left, right) => left.progress - right.progress);

      const initial = keyframes[0];
      gsap.set(scrollMotion.current, {
        x: initial.x,
        y: initial.y,
        scale: initial.scale,
        rotY: initial.rotY,
        gazeX: initial.gaze.yaw,
        gazeY: initial.gaze.pitch,
      });
      gsap.set(currentPose.current, { ...scrollMotion.current });

      const character = document.querySelector<HTMLElement>('.hero-character');
      if (character) character.style.clipPath = 'none';

      scrollTrigger = ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (trigger) => {
          const progress = trigger.progress;
          let from = keyframes[0];
          let to = keyframes[keyframes.length - 1];
          for (let index = 0; index < keyframes.length - 1; index += 1) {
            if (progress >= keyframes[index].progress && progress <= keyframes[index + 1].progress) {
              from = keyframes[index];
              to = keyframes[index + 1];
              break;
            }
          }
          const segment = Math.max(0.0001, to.progress - from.progress);
          const localProgress = clamp((progress - from.progress) / segment, 0, 1);
          const smooth = quinticInOut(localProgress);
          const lerp = (start: number, end: number) => start + (end - start) * smooth;
          scrollMotion.current.x = lerp(from.x, to.x);
          scrollMotion.current.y = lerp(from.y, to.y);
          scrollMotion.current.scale = lerp(from.scale, to.scale);
          scrollMotion.current.rotY = lerp(from.rotY, to.rotY);
          scrollMotion.current.gazeX = lerp(from.gaze.yaw, to.gaze.yaw);
          scrollMotion.current.gazeY = lerp(from.gaze.pitch, to.gaze.pitch);
        },
      });
      scrollTrigger.update();
      ScrollTrigger.refresh(true);
    };

    const refresh = () => buildScrollTimeline();
    buildScrollTimeline();
    const fontsReady = document.fonts?.ready.then(refresh);
    window.addEventListener('resize', refresh);
    window.addEventListener('load', refresh);

    return () => {
      scrollTrigger?.kill();
      fontsReady?.catch(() => undefined);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('load', refresh);
    };
  }, []);

  useEffect(() => {
    const triggerWave = () => {
      waveTarget.current = 1;
      if (waveTimer.current) window.clearTimeout(waveTimer.current);
      waveTimer.current = window.setTimeout(() => {
        waveTarget.current = 0;
      }, 2600);
      window.dispatchEvent(new CustomEvent('character:wave'));
    };

    const hitTestCharacter = (clientX: number, clientY: number) => {
      const root = rootRef.current;
      if (!root) return false;
      ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(root, true);
      return hits.length > 0;
    };

    const onWindowClick = (event: MouseEvent) => {
      const targetEl = event.target as HTMLElement | null;
      if (targetEl?.closest('a, button, input, textarea, [role="button"], [role="tab"], .cg-pill')) {
        return;
      }
      if (hitTestCharacter(event.clientX, event.clientY)) {
        triggerWave();
      }
    };

    const onWindowPointerMove = (event: PointerEvent) => {
      const targetEl = event.target as HTMLElement | null;
      if (targetEl?.closest('a, button, input, textarea, [role="button"], [role="tab"], .cg-pill')) {
        document.body.style.cursor = '';
        return;
      }
      document.body.style.cursor = hitTestCharacter(event.clientX, event.clientY) ? 'pointer' : '';
    };

    const onExternalWave = () => {
      waveTarget.current = 1;
      if (waveTimer.current) window.clearTimeout(waveTimer.current);
      waveTimer.current = window.setTimeout(() => {
        waveTarget.current = 0;
      }, 2600);
    };

    window.addEventListener('click', onWindowClick);
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('character:trigger-wave', onExternalWave);
    return () => {
      window.removeEventListener('click', onWindowClick);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('character:trigger-wave', onExternalWave);
      if (waveTimer.current) window.clearTimeout(waveTimer.current);
      document.body.style.cursor = '';
    };
  }, [camera, ndc, raycaster]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((_state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    idleTime.current += delta;

    // Natural blinking
    blinkTimer.current -= delta;
    if (blinkTimer.current <= 0) {
      blinkTimer.current = 2.6 + Math.random() * 2.2;
      blinkAmount.current = 1;
    }
    if (blinkAmount.current > 0) {
      blinkAmount.current = Math.max(0, blinkAmount.current - delta * 7.5);
    }
    const blinkCurve = Math.sin(blinkAmount.current * Math.PI);
    const lidRot = -Math.PI * 0.38 + blinkCurve * (Math.PI * 0.42);
    rig.lidL.rotation.x = lidRot;
    rig.lidR.rotation.x = lidRot;

    // Responsive interactive gaze & posture tracking
    const pointerGaze = gazePreset ?? gazeRef.current;
    const target = gazePreset
      ? pointerGaze
      : {
        yaw: pointerGaze.yaw * 1.25 + scrollMotion.current.gazeX * 0.35,
        pitch: pointerGaze.pitch * 1.25 + scrollMotion.current.gazeY * 0.35,
      };
    const targetYaw = THREE.MathUtils.degToRad(target.yaw);
    const targetPitch = THREE.MathUtils.degToRad(target.pitch);
    currentAim.current.yaw = THREE.MathUtils.damp(currentAim.current.yaw, targetYaw, 12, delta);
    currentAim.current.pitch = THREE.MathUtils.damp(currentAim.current.pitch, targetPitch, 12, delta);

    // Responsive head, neck, torso & subtle shoulder sway + hello wave expression
    waveBlend.current = THREE.MathUtils.damp(waveBlend.current, waveTarget.current, 9, delta);
    const w = waveBlend.current;

    rig.headGroup.rotation.y = currentAim.current.yaw * 0.85;
    rig.headGroup.rotation.x = -currentAim.current.pitch * 0.72 - w * 0.08;
    rig.headGroup.rotation.z = -currentAim.current.yaw * 0.16 + w * Math.sin(idleTime.current * 8) * 0.08;
    rig.neckGroup.rotation.y = currentAim.current.yaw * 0.34;
    rig.neckGroup.rotation.x = -currentAim.current.pitch * 0.25;
    rig.torsoGroup.rotation.y = currentAim.current.yaw * 0.22;
    rig.torsoGroup.rotation.z = -currentAim.current.yaw * 0.04;

    const restArmL = Math.sin(idleTime.current * 1.45) * 0.015 + currentAim.current.yaw * 0.04;
    const restArmR = -Math.sin(idleTime.current * 1.45) * 0.015 + currentAim.current.yaw * 0.04;
    const waveShakeR = Math.PI * 0.78 + Math.sin(idleTime.current * 15) * 0.26;

    rig.armL.rotation.z = restArmL;
    rig.armR.rotation.z = THREE.MathUtils.lerp(restArmR, waveShakeR, w);
    rig.armL.rotation.x = 0;
    rig.armR.rotation.x = THREE.MathUtils.lerp(0, -0.18, w);

    // Expressive eyes & reactive eyebrows
    const eyeOffsetX = clamp(currentAim.current.yaw * 0.095, -0.036, 0.036);
    const eyeOffsetY = clamp(currentAim.current.pitch * 0.072, -0.022, 0.022);
    rig.pupilL.position.x = eyeOffsetX;
    rig.pupilL.position.y = eyeOffsetY;
    rig.pupilR.position.x = eyeOffsetX;
    rig.pupilR.position.y = eyeOffsetY;

    hoverPop.current = THREE.MathUtils.damp(hoverPop.current, gazePreset ? 1 : 0, 10, delta);
    const browLift = clamp(currentAim.current.pitch * 0.045, -0.008, 0.018) + hoverPop.current * 0.015 + w * 0.022;
    rig.browL.position.y = 0.44 + browLift;
    rig.browR.position.y = 0.44 + browLift;

    const breath = Math.sin(idleTime.current * 1.45) * 0.014 + w * Math.abs(Math.sin(idleTime.current * 7.5)) * 0.045;
    rig.torsoGroup.position.y = -1.3 + breath;

    // Smooth spline-damped scroll motion
    const dampLambda = 5.2;
    currentPose.current.x = THREE.MathUtils.damp(currentPose.current.x, scrollMotion.current.x, dampLambda, delta);
    currentPose.current.y = THREE.MathUtils.damp(currentPose.current.y, scrollMotion.current.y, dampLambda, delta);
    currentPose.current.scale = THREE.MathUtils.damp(currentPose.current.scale, scrollMotion.current.scale, dampLambda, delta);
    currentPose.current.rotY = THREE.MathUtils.damp(currentPose.current.rotY, scrollMotion.current.rotY, dampLambda, delta);

    root.position.x = currentPose.current.x;
    root.position.y = currentPose.current.y;
    root.rotation.y = currentPose.current.rotY;
    root.scale.setScalar(currentPose.current.scale * (1 + hoverPop.current * 0.018));
  });

  return (
    <group ref={rootRef}>
      <primitive object={rig.root} />
    </group>
  );
}

export function RiggedCharacterScene(props: RiggedCharacterSceneProps) {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 720;
  return (
    <Canvas
      orthographic
      className="hero-character-canvas"
      camera={{ position: [0, 0, 10], near: 0.1, far: 100 }}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      style={{ pointerEvents: 'none' }}
    >
      <CameraRig />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} color="#fffcf7" scale={[6, 6, 1]} position={[-4, 4, 5]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#dbe8ff" scale={[6, 6, 1]} position={[5, 2, 4]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.4} color="#ffffff" scale={4} position={[0, 4, -5]} target={[0, 0, 0]} />
      </Environment>
      <hemisphereLight args={['#ffffff', '#cbc5bc', 0.95]} />
      <directionalLight position={[-3.5, 5.5, 7]} intensity={1.65} color="#fffaf2" />
      <directionalLight position={[4.5, 2, 5]} intensity={0.85} color="#e6efff" />
      <directionalLight position={[0.5, 4.5, -6]} intensity={1.6} color="#ffffff" />
      <Suspense fallback={null}>
        <CartoonCharacter {...props} />
      </Suspense>
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
