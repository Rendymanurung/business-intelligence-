import * as THREE from "three";

export function getScenePalette(theme) {
  const isLight = theme === "light";
  return {
    isLight,
    canvasBgHex: isLight ? 0xf3ebd9 : 0x160c08,
    basePlateHex: isLight ? 0xffffff : 0x2c1a10,
    baseRimHex: isLight ? 0x925e03 : 0xca8a04,
    gridHex: isLight ? 0xc5b093 : 0x6b4735,
    globeSea: isLight ? "#f7f1e3" : "#180d08",
    globeLand: isLight ? "#dfcfb0" : "#3a2215",
    globeStroke: isLight ? "#925e03" : "#ca8a04",
    globeGrid: isLight ? "rgba(125, 96, 72, 0.35)" : "rgba(202, 138, 4, 0.22)",
    spriteBg: isLight ? "rgba(255, 255, 255, 0.92)" : "rgba(26, 15, 10, 0.88)",
    spriteBorder: isLight ? "#925e03" : "#8b6f56",
    spriteText: isLight ? "#1a0f0a" : "#f5e6d3",
    regionColors: {
      NA: isLight ? 0x9a6700 : 0xca8a04,
      EU: isLight ? 0x6b21a8 : 0xa855f7,
      JP: isLight ? 0xb91c1c : 0xef4444,
      Other: isLight ? 0x5c3d2e : 0xbfa98a,
    },
    regionCss: {
      NA: isLight ? "#9a6700" : "#ca8a04",
      EU: isLight ? "#6b21a8" : "#a855f7",
      JP: isLight ? "#b91c1c" : "#ef4444",
      Other: isLight ? "#5c3d2e" : "#bfa98a",
    },
  };
}

export function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

// Simplified stylized continent outlines in equirectangular [lon, lat] space.
const CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 65], [-140, 70], [-95, 72], [-75, 62], [-55, 50], [-68, 44],
    [-80, 26], [-90, 21], [-84, 10], [-95, 16], [-106, 22], [-118, 33],
    [-125, 48], [-142, 60], [-162, 56],
  ],
  // South America
  [
    [-80, 10], [-62, 10], [-50, 1], [-35, -6], [-40, -22], [-54, -34],
    [-68, -54], [-75, -45], [-71, -18], [-81, -4],
  ],
  // Europe
  [
    [-10, 36], [-9, 44], [2, 51], [8, 58], [18, 70], [32, 70], [42, 58],
    [38, 45], [26, 40], [16, 38], [6, 43], [0, 38],
  ],
  // Africa
  [
    [-17, 15], [-12, 33], [10, 37], [32, 31], [43, 12], [51, 12], [41, -10],
    [33, -26], [20, -35], [14, -22], [9, 4], [-5, 5],
  ],
  // Asia mainland
  [
    [36, 42], [44, 58], [65, 72], [115, 74], [168, 66], [160, 56], [136, 48],
    [122, 38], [120, 24], [106, 10], [100, 14], [90, 22], [78, 8], [68, 22],
    [52, 26], [35, 31],
  ],
  // Japan archipelago
  [
    [130, 32], [135, 34], [140, 36], [145, 44], [141, 45], [138, 39], [132, 35],
  ],
  // Indonesia / Maritime SEA
  [
    [96, 5], [106, -6], [118, -8], [126, -4], [116, 4], [104, 1],
  ],
  // Australia
  [
    [114, -22], [130, -12], [142, -11], [153, -27], [147, -38], [132, -33], [115, -34],
  ],
  // Greenland
  [
    [-52, 60], [-22, 70], [-24, 82], [-56, 78],
  ],
];

function createGlobeTexture(palette, track) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = palette.globeSea;
  ctx.fillRect(0, 0, width, height);

  // Graticule lines every 15 degrees
  ctx.strokeStyle = palette.globeGrid;
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Stylized continent silhouettes
  ctx.fillStyle = palette.globeLand;
  ctx.strokeStyle = palette.globeStroke;
  ctx.lineWidth = 1.6;
  for (const poly of CONTINENT_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Emphasized equator meridian
  ctx.strokeStyle = palette.globeStroke;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return track(texture);
}

function createTextSprite(label, palette, scaleX = 1.45, scaleY = 0.42, track) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Rounded pill background
  const r = 14;
  ctx.fillStyle = palette.spriteBg;
  ctx.strokeStyle = palette.spriteBorder;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.spriteText;
  ctx.font = "600 28px 'IM Fell English', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1, canvas.width - 28);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  track(texture);

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  track(material);

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scaleX, scaleY, 1);
  return sprite;
}

export function buildMatrixScene({
  matrixData,
  palette,
  selectedGenres,
  selectedDecade,
}) {
  const root = new THREE.Group();
  const disposables = [];
  const animatedBars = [];
  const interactiveMeshes = [];

  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  const { genres, decades, cells, maxCellSales } = matrixData;
  if (genres.length === 0 || decades.length === 0) {
    return { root, disposables, animatedBars, interactiveMeshes };
  }

  const stepX = 1.18;
  const stepZ = 1.65;
  const boardW = genres.length * stepX + 1.4;
  const boardD = decades.length * stepZ + 1.6;
  const offsetX = ((genres.length - 1) * stepX) / 2;
  const offsetZ = ((decades.length - 1) * stepZ) / 2;

  // Base ledger slab
  const slabGeo = track(new THREE.BoxGeometry(boardW, 0.28, boardD));
  const slabMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.basePlateHex,
      roughness: 0.78,
      metalness: 0.12,
    })
  );
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.position.y = -0.14;
  slab.receiveShadow = true;
  root.add(slab);

  // Decorative gold frame border around base slab
  const edgesGeo = track(new THREE.EdgesGeometry(slabGeo));
  const edgesMat = track(
    new THREE.LineBasicMaterial({ color: palette.baseRimHex, transparent: true, opacity: 0.65 })
  );
  const slabEdges = new THREE.LineSegments(edgesGeo, edgesMat);
  slabEdges.position.copy(slab.position);
  root.add(slabEdges);

  // Subtle floor grid lines matching cells
  const gridPoints = [];
  for (let gx = 0; gx <= genres.length; gx += 1) {
    const x = gx * stepX - offsetX - stepX / 2;
    gridPoints.push(
      new THREE.Vector3(x, 0.01, -offsetZ - stepZ / 2),
      new THREE.Vector3(x, 0.01, offsetZ + stepZ / 2)
    );
  }
  for (let gz = 0; gz <= decades.length; gz += 1) {
    const z = gz * stepZ - offsetZ - stepZ / 2;
    gridPoints.push(
      new THREE.Vector3(-offsetX - stepX / 2, 0.01, z),
      new THREE.Vector3(offsetX + stepX / 2, 0.01, z)
    );
  }
  const gridGeo = track(new THREE.BufferGeometry().setFromPoints(gridPoints));
  const gridMat = track(
    new THREE.LineBasicMaterial({ color: palette.gridHex, transparent: true, opacity: 0.45 })
  );
  root.add(new THREE.LineSegments(gridGeo, gridMat));

  // Build unit-height pillar geometry scaled along Y during growth animation
  const barBaseGeo = track(new THREE.BoxGeometry(0.76, 1, 0.92));
  const maxHeight = 5.4;
  const hasAnySelection = selectedGenres.length > 0 || selectedDecade !== "ALL";

  for (const cell of cells) {
    const ratio = maxCellSales > 0 ? cell.globalSales / maxCellSales : 0;
    const targetHeight = Math.max(0.18, Math.pow(ratio, 0.72) * maxHeight);

    const isHighlighted =
      (selectedGenres.length === 0 || selectedGenres.includes(cell.genre)) &&
      (selectedDecade === "ALL" || selectedDecade === cell.decade);

    const baseColor = palette.regionColors[cell.dominantRegion] || palette.regionColors.Other;
    const mat = track(
      new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.42,
        metalness: 0.22,
        emissive: hasAnySelection && isHighlighted ? baseColor : 0x000000,
        emissiveIntensity: hasAnySelection && isHighlighted ? 0.25 : 0,
        transparent: hasAnySelection && !isHighlighted,
        opacity: hasAnySelection && !isHighlighted ? 0.28 : 0.96,
      })
    );

    const mesh = new THREE.Mesh(barBaseGeo, mat);
    const px = cell.xIdx * stepX - offsetX;
    const pz = cell.zIdx * stepZ - offsetZ;
    mesh.position.set(px, 0.01, pz);
    mesh.scale.set(1, 0.01, 1);
    mesh.userData = {
      type: "matrixCell",
      cell,
      baseEmissive: hasAnySelection && isHighlighted ? 0.25 : 0,
      baseColor,
      targetHeight,
    };

    root.add(mesh);
    animatedBars.push(mesh);
    interactiveMeshes.push(mesh);
  }

  // Axis Sprites along X (Genres) and Z (Decades)
  genres.forEach((genreName, idx) => {
    const shortGenre = genreName.length > 10 ? `${genreName.slice(0, 9)}.` : genreName;
    const sprite = createTextSprite(shortGenre, palette, 1.15, 0.34, track);
    sprite.position.set(idx * stepX - offsetX, 0.35, offsetZ + stepZ * 0.78);
    root.add(sprite);
  });

  decades.forEach((decadeName, idx) => {
    const sprite = createTextSprite(decadeName, palette, 1.15, 0.36, track);
    sprite.position.set(-offsetX - stepX * 1.05, 0.35, idx * stepZ - offsetZ);
    root.add(sprite);
  });

  return { root, disposables, animatedBars, interactiveMeshes };
}

export function buildGlobeScene({
  globeData,
  palette,
  selectedDominantRegion,
}) {
  const root = new THREE.Group();
  const disposables = [];
  const animatedBeacons = [];
  const floatingCrystals = [];
  const interactiveMeshes = [];

  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  const radius = 2.35;

  // Cartographic globe sphere
  const sphereGeo = track(new THREE.SphereGeometry(radius, 52, 36));
  const texture = createGlobeTexture(palette, track);
  const sphereMat = track(
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.72,
      metalness: 0.14,
    })
  );
  const globe = new THREE.Mesh(sphereGeo, sphereMat);
  root.add(globe);

  // Subtle decorative gold orbital halo ring
  const ringGeo = track(new THREE.TorusGeometry(radius + 0.55, 0.014, 12, 96));
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: palette.baseRimHex,
      transparent: true,
      opacity: 0.35,
    })
  );
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.25;
  ring.rotation.y = Math.PI / 9;
  root.add(ring);

  const { nodes, maxRegionSales } = globeData;
  const upVec = new THREE.Vector3(0, 1, 0);
  const unitCylGeo = track(new THREE.CylinderGeometry(0.11, 0.16, 1, 8));
  const crystalGeo = track(new THREE.OctahedronGeometry(0.16, 0));
  const baseHaloGeo = track(new THREE.RingGeometry(0.17, 0.27, 24));

  const positions = new Map();

  for (const node of nodes) {
    const surfacePos = latLonToVector3(node.lat, node.lon, radius);
    const normal = surfacePos.clone().normalize();
    positions.set(node.key, surfacePos);

    const ratio = maxRegionSales > 0 ? node.sales / maxRegionSales : 0;
    const targetHeight = node.sales > 0 ? 0.35 + Math.pow(ratio, 0.78) * 1.95 : 0.12;
    const isHighlighted =
      selectedDominantRegion === "ALL" || selectedDominantRegion === node.key;
    const colorHex = palette.regionColors[node.key] || palette.regionColors.Other;

    // Beacon holder aligned along normal
    const holder = new THREE.Group();
    holder.position.copy(surfacePos);
    holder.quaternion.setFromUnitVectors(upVec, normal);

    // Base halo ring flush with globe surface
    const haloMat = track(
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isHighlighted ? 0.85 : 0.25,
      })
    );
    const halo = new THREE.Mesh(baseHaloGeo, haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.015;
    holder.add(halo);

    // Rising octagonal beacon column
    const colMat = track(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.35,
        metalness: 0.28,
        emissive: colorHex,
        emissiveIntensity: selectedDominantRegion === node.key ? 0.42 : isHighlighted ? 0.18 : 0.04,
        transparent: !isHighlighted,
        opacity: isHighlighted ? 0.94 : 0.28,
      })
    );
    const colMesh = new THREE.Mesh(unitCylGeo, colMat);
    colMesh.scale.set(1, 0.01, 1);
    colMesh.position.y = 0.01;
    colMesh.userData = {
      type: "globeRegion",
      node,
      targetHeight,
      baseColor: colorHex,
      baseEmissive: selectedDominantRegion === node.key ? 0.42 : isHighlighted ? 0.18 : 0.04,
    };
    holder.add(colMesh);

    // Hovering diamond crystal cap
    const crystalMat = track(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: isHighlighted ? 0.45 : 0.1,
        roughness: 0.25,
        metalness: 0.5,
      })
    );
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = targetHeight + 0.24;
    crystal.userData = colMesh.userData;
    holder.add(crystal);

    // Floating region sprite label
    const labelSprite = createTextSprite(`${node.key}`, palette, 0.72, 0.24, track);
    labelSprite.position.y = targetHeight + 0.58;
    holder.add(labelSprite);

    root.add(holder);
    animatedBeacons.push({ colMesh, crystal, labelSprite, targetHeight });
    floatingCrystals.push(crystal);
    interactiveMeshes.push(colMesh, crystal);
  }

  // Curved trade/flow arcs connecting the highest-volume region to the others
  const leaderNode = nodes.reduce((best, cur) => (cur.sales > best.sales ? cur : best), nodes[0]);
  const leaderPos = positions.get(leaderNode?.key);
  if (leaderPos && leaderNode.sales > 0) {
    for (const node of nodes) {
      if (node.key === leaderNode.key || node.sales <= 0) continue;
      const endPos = positions.get(node.key);
      if (!endPos) continue;
      const midPoint = leaderPos
        .clone()
        .add(endPos)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(radius + 0.78);
      const curve = new THREE.QuadraticBezierCurve3(leaderPos, midPoint, endPos);
      const arcPoints = curve.getPoints(36);
      const arcGeo = track(new THREE.BufferGeometry().setFromPoints(arcPoints));
      const arcMat = track(
        new THREE.LineBasicMaterial({
          color: palette.regionColors[node.key] || palette.baseRimHex,
          transparent: true,
          opacity: 0.55,
        })
      );
      root.add(new THREE.Line(arcGeo, arcMat));
    }
  }

  return { root, disposables, animatedBeacons, floatingCrystals, interactiveMeshes };
}
