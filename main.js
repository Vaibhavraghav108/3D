// ============================================
// Settings / Configuration
// ============================================
let settings = {
  gridColor: 0x666666, // Subtle gray like reference
  gridOpacity: 0.5,
  gridDivisions: 15,   // More divisions for finer grid
  parallaxSensitivity: 3,
  parallaxSmoothing: 0.1,
  rotationSpeed: 0.005,
  modelScale: 1.0,  // Model size multiplier
  roomDepth: 35,    // Room depth - controls center square size
  autoRotate: true, // Auto rotate model
  modelPosX: 0,     // Model X position offset
  modelPosY: 0,     // Model Y position offset
  modelPosZ: -2     // Model Z position offset (default pushed back)
};

// ============================================
// Face Tracking Variables
// ============================================
const video = document.getElementById("video");
const faceCanvas = document.getElementById("face-canvas");
const faceCtx = faceCanvas.getContext("2d");
let face = { x: 0, y: 0, z: 0 };
let faceDetected = false;

// Face mesh connection indices for drawing spider web effect
const FACE_MESH_TESSELATION = [
  // Outer face contour
  [10, 338], [338, 297], [297, 332], [332, 284], [284, 251], [251, 389], [389, 356],
  [356, 454], [454, 323], [323, 361], [361, 288], [288, 397], [397, 365], [365, 379],
  [379, 378], [378, 400], [400, 377], [377, 152], [152, 148], [148, 176], [176, 149],
  [149, 150], [150, 136], [136, 172], [172, 58], [58, 132], [132, 93], [93, 234],
  [234, 127], [127, 162], [162, 21], [21, 54], [54, 103], [103, 67], [67, 109], [109, 10],
  // Eyes
  [33, 7], [7, 163], [163, 144], [144, 145], [145, 153], [153, 154], [154, 155],
  [155, 133], [133, 173], [173, 157], [157, 158], [158, 159], [159, 160], [160, 161],
  [161, 246], [246, 33],
  [362, 382], [382, 381], [381, 380], [380, 374], [374, 373], [373, 390], [390, 249],
  [249, 263], [263, 466], [466, 388], [388, 387], [387, 386], [386, 385], [385, 384],
  [384, 398], [398, 362],
  // Nose
  [168, 6], [6, 197], [197, 195], [195, 5], [5, 4], [4, 1], [1, 19], [19, 94], [94, 2],
  // Lips
  [61, 146], [146, 91], [91, 181], [181, 84], [84, 17], [17, 314], [314, 405],
  [405, 321], [321, 375], [375, 291], [291, 61],
  [78, 95], [95, 88], [88, 178], [178, 87], [87, 14], [14, 317], [317, 402],
  [402, 318], [318, 324], [324, 308], [308, 78],
  // Cross connections for spider web effect
  [168, 6], [6, 4], [4, 1], [1, 2], [168, 197], [168, 5],
  [33, 133], [362, 263], [61, 291], [78, 308],
  [10, 151], [151, 9], [9, 8], [8, 168],
  [107, 66], [66, 105], [105, 63], [63, 70],
  [336, 296], [296, 334], [334, 293], [293, 300]
];

// ============================================
// MediaPipe Face Mesh Setup
// ============================================
const faceMesh = new FaceMesh({
  locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
  }
});

faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});

// Draw face mesh on canvas
function drawFaceMesh(landmarks) {
  faceCanvas.width = faceCanvas.offsetWidth;
  faceCanvas.height = faceCanvas.offsetHeight;
  
  faceCtx.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
  
  // Draw connections (spider web lines)
  faceCtx.strokeStyle = '#00ff88';
  faceCtx.lineWidth = 1;
  faceCtx.globalAlpha = 0.7;
  
  for (const [start, end] of FACE_MESH_TESSELATION) {
    if (landmarks[start] && landmarks[end]) {
      const x1 = landmarks[start].x * faceCanvas.width;
      const y1 = landmarks[start].y * faceCanvas.height;
      const x2 = landmarks[end].x * faceCanvas.width;
      const y2 = landmarks[end].y * faceCanvas.height;
      
      faceCtx.beginPath();
      faceCtx.moveTo(x1, y1);
      faceCtx.lineTo(x2, y2);
      faceCtx.stroke();
    }
  }
  
  // Draw key landmark points
  faceCtx.fillStyle = '#00ffff';
  faceCtx.globalAlpha = 0.9;
  
  const keyPoints = [1, 4, 5, 6, 33, 133, 362, 263, 61, 291, 199, 168]; // Key face points
  for (const idx of keyPoints) {
    if (landmarks[idx]) {
      const x = landmarks[idx].x * faceCanvas.width;
      const y = landmarks[idx].y * faceCanvas.height;
      faceCtx.beginPath();
      faceCtx.arc(x, y, 2, 0, Math.PI * 2);
      faceCtx.fill();
    }
  }
}

faceMesh.onResults((results) => {
  if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
    faceDetected = true;
    const landmarks = results.multiFaceLandmarks[0];
    
    // Draw the face mesh overlay
    drawFaceMesh(landmarks);
    
    // Use nose tip (index 1) for tracking
    const nose = landmarks[1];
    
    // Convert to -1 to 1 range and amplify
    face.x = (nose.x - 0.5) * 2;
    face.y = (0.5 - nose.y) * 2;
    face.z = nose.z * 5; // Amplify depth
  } else {
    faceDetected = false;
    // Clear canvas when no face detected
    faceCtx.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
  }
});

// Start camera
const cam = new Camera(video, {
  onFrame: async () => {
    await faceMesh.send({ image: video });
  },
  width: 640,
  height: 480
});

cam.start().then(() => {
  console.log('Camera started successfully');
}).catch((err) => {
  console.error('Camera error:', err);
});

// ============================================
// Three.js Scene Setup
// ============================================
const canvas = document.getElementById("canvas");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0a); // Very dark background like reference

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;

// ============================================
// Create Grid Room (Orange/Red wireframe cube) - Like reference image
// ============================================
function createGridRoom() {
  const roomGroup = new THREE.Group();
  
  // Room dimensions - proportional like the reference
  const roomWidth = 16;  // X (left-right)
  const roomHeight = 10;  // Y (up-down) 
  const roomDepth = settings.roomDepth;  // Z (front-back) - deeper room makes back wall appear smaller
  const gridDivisions = settings.gridDivisions;
  const gridColor = settings.gridColor;
  
  // Edge material (brighter - for room edges/corners)
  const edgeMaterial = new THREE.LineBasicMaterial({ 
    color: gridColor,
    linewidth: 2
  });
  
  // Grid material (for inner lines - slightly transparent)
  const gridMaterial = new THREE.LineBasicMaterial({ 
    color: gridColor,
    transparent: true,
    opacity: settings.gridOpacity * 0.8
  });
  
  const halfW = roomWidth / 2;
  const halfH = roomHeight / 2;
  const halfD = roomDepth / 2;
  
  const stepX = roomWidth / gridDivisions;
  const stepY = roomHeight / gridDivisions;
  const stepZ = roomDepth / gridDivisions;
  
  // Helper function to create a line
  function createLine(points, material) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    return new THREE.Line(geometry, material);
  }
  
  // ========== FLOOR (y = -halfH) ==========
  for (let i = 0; i <= gridDivisions; i++) {
    const posX = -halfW + i * stepX;
    const posZ = -halfD + i * stepZ;
    const mat = (i === 0 || i === gridDivisions) ? edgeMaterial : gridMaterial;
    
    // Lines along X (from left to right)
    roomGroup.add(createLine([
      new THREE.Vector3(-halfW, -halfH, posZ),
      new THREE.Vector3(halfW, -halfH, posZ)
    ], mat));
    
    // Lines along Z (from back to front)
    roomGroup.add(createLine([
      new THREE.Vector3(posX, -halfH, -halfD),
      new THREE.Vector3(posX, -halfH, halfD)
    ], mat));
  }
  
  // ========== CEILING (y = halfH) ==========
  for (let i = 0; i <= gridDivisions; i++) {
    const posX = -halfW + i * stepX;
    const posZ = -halfD + i * stepZ;
    const mat = (i === 0 || i === gridDivisions) ? edgeMaterial : gridMaterial;
    
    roomGroup.add(createLine([
      new THREE.Vector3(-halfW, halfH, posZ),
      new THREE.Vector3(halfW, halfH, posZ)
    ], mat));
    
    roomGroup.add(createLine([
      new THREE.Vector3(posX, halfH, -halfD),
      new THREE.Vector3(posX, halfH, halfD)
    ], mat));
  }
  
  // ========== BACK WALL (z = -halfD) ==========
  for (let i = 0; i <= gridDivisions; i++) {
    const posX = -halfW + i * stepX;
    const posY = -halfH + i * stepY;
    const mat = (i === 0 || i === gridDivisions) ? edgeMaterial : gridMaterial;
    
    // Horizontal lines
    roomGroup.add(createLine([
      new THREE.Vector3(-halfW, posY, -halfD),
      new THREE.Vector3(halfW, posY, -halfD)
    ], mat));
    
    // Vertical lines
    roomGroup.add(createLine([
      new THREE.Vector3(posX, -halfH, -halfD),
      new THREE.Vector3(posX, halfH, -halfD)
    ], mat));
  }
  
  // ========== FRONT WALL (z = halfD) - partial frame ==========
  // Just the frame/edges for the front (so you see into the room)
  roomGroup.add(createLine([
    new THREE.Vector3(-halfW, -halfH, halfD),
    new THREE.Vector3(-halfW, halfH, halfD)
  ], edgeMaterial));
  
  roomGroup.add(createLine([
    new THREE.Vector3(halfW, -halfH, halfD),
    new THREE.Vector3(halfW, halfH, halfD)
  ], edgeMaterial));
  
  roomGroup.add(createLine([
    new THREE.Vector3(-halfW, halfH, halfD),
    new THREE.Vector3(halfW, halfH, halfD)
  ], edgeMaterial));
  
  roomGroup.add(createLine([
    new THREE.Vector3(-halfW, -halfH, halfD),
    new THREE.Vector3(halfW, -halfH, halfD)
  ], edgeMaterial));
  
  // ========== LEFT WALL (x = -halfW) ==========
  for (let i = 0; i <= gridDivisions; i++) {
    const posY = -halfH + i * stepY;
    const posZ = -halfD + i * stepZ;
    const mat = (i === 0 || i === gridDivisions) ? edgeMaterial : gridMaterial;
    
    // Horizontal lines (along Z)
    roomGroup.add(createLine([
      new THREE.Vector3(-halfW, posY, -halfD),
      new THREE.Vector3(-halfW, posY, halfD)
    ], mat));
    
    // Vertical lines
    roomGroup.add(createLine([
      new THREE.Vector3(-halfW, -halfH, posZ),
      new THREE.Vector3(-halfW, halfH, posZ)
    ], mat));
  }
  
  // ========== RIGHT WALL (x = halfW) ==========
  for (let i = 0; i <= gridDivisions; i++) {
    const posY = -halfH + i * stepY;
    const posZ = -halfD + i * stepZ;
    const mat = (i === 0 || i === gridDivisions) ? edgeMaterial : gridMaterial;
    
    roomGroup.add(createLine([
      new THREE.Vector3(halfW, posY, -halfD),
      new THREE.Vector3(halfW, posY, halfD)
    ], mat));
    
    roomGroup.add(createLine([
      new THREE.Vector3(halfW, -halfH, posZ),
      new THREE.Vector3(halfW, halfH, posZ)
    ], mat));
  }
  
  return roomGroup;
}

let gridRoom = createGridRoom();
scene.add(gridRoom);
console.log('Grid room added to scene');

// ============================================
// Lighting
// ============================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const frontLight = new THREE.DirectionalLight(0xffffff, 1);
frontLight.position.set(0, 5, 10);
scene.add(frontLight);

const backLight = new THREE.DirectionalLight(0xffffff, 0.5);
backLight.position.set(0, 5, -10);
scene.add(backLight);

const leftLight = new THREE.DirectionalLight(0xf5a623, 0.3);
leftLight.position.set(-10, 0, 0);
scene.add(leftLight);

const rightLight = new THREE.DirectionalLight(0xf5a623, 0.3);
rightLight.position.set(10, 0, 0);
scene.add(rightLight);

// ============================================
// Load 3D Model
// ============================================
const loader = new THREE.GLTFLoader();
let model = null;
let currentModelName = "inverted_spear_of_heaven.glb";

// Room dimensions for boundary checking
const ROOM_WIDTH = 16;
const ROOM_HEIGHT = 10;

// Calculate max scale that keeps model inside room boundaries
function getMaxModelScale(model) {
  if (!model || !model.userData.baseScale || !model.userData.originalSize) return 3.0;
  
  const originalSize = model.userData.originalSize;
  const baseScale = model.userData.baseScale;
  
  // Calculate the final size at scale = 1.0 (base scale applied)
  const baseWidth = originalSize.x * baseScale;
  const baseHeight = originalSize.y * baseScale;
  const baseDepth = originalSize.z * baseScale;
  
  // Room boundaries - use half dimensions since model is centered
  // Leave 20% margin on each side
  const halfRoomWidth = (ROOM_WIDTH / 2) * 0.75;
  const halfRoomHeight = (ROOM_HEIGHT / 2) * 0.75;
  const halfRoomDepth = ((settings.roomDepth - 4) / 2) * 0.75;
  
  // Max scale multipliers for each dimension (half size because model is centered)
  const maxScaleX = (halfRoomWidth * 2) / baseWidth;
  const maxScaleY = (halfRoomHeight * 2) / baseHeight;
  const maxScaleZ = (halfRoomDepth * 2) / baseDepth;
  
  // Return the minimum to ensure model fits in all dimensions
  return Math.min(maxScaleX, maxScaleY, maxScaleZ, 3.0); // Cap at 3.0x max
}

function loadModel(modelName) {
  console.log('Starting to load model:', modelName);
  
  // Remove existing model if any
  if (model) {
    scene.remove(model);
    model = null;
  }
  
  loader.load(
    "models/" + modelName,
    (gltf) => {
      console.log('Model loaded successfully!');
      model = gltf.scene;
      currentModelName = modelName;
      
      // Center the model properly
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      // Scale to fit nicely inside the room (base scale)
      const maxDim = Math.max(size.x, size.y, size.z);
      const baseScale = 4 / maxDim;
      model.userData.baseScale = baseScale; // Store base scale for later adjustments
      model.userData.originalSize = size.clone(); // Store original size for boundary checking
      
      // Calculate max allowed scale and clamp current setting
      const maxScale = getMaxModelScale(model);
      const clampedScale = Math.min(settings.modelScale, maxScale);
      model.scale.setScalar(baseScale * clampedScale);
      
      // Update the slider max value based on this model
      const modelScaleInput = document.getElementById('model-scale');
      const modelScaleVal = document.getElementById('model-scale-val');
      if (modelScaleInput) {
        modelScaleInput.max = Math.floor(maxScale * 10);
        modelScaleInput.value = Math.min(modelScaleInput.value, modelScaleInput.max);
        modelScaleVal.textContent = (modelScaleInput.value / 10).toFixed(1) + 'x';
      }
      
      // Recalculate bounding box after scaling
      const scaledBox = new THREE.Box3().setFromObject(model);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
      
      // Calculate base position (centered)
      const baseX = -scaledCenter.x;
      const baseY = -scaledCenter.y;
      const baseZ = -scaledCenter.z;
      
      // Store base position for offset adjustments
      model.userData.basePosition = { x: baseX, y: baseY, z: baseZ };
      
      // Position model with user-defined offsets
      model.position.set(
        baseX + settings.modelPosX,
        baseY + settings.modelPosY,
        baseZ + settings.modelPosZ
      );
      
      // Enable shadows on all meshes
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      
      scene.add(model);
      console.log('Model added to scene, scale:', baseScale);
    },
    (progress) => {
      if (progress.total > 0) {
        const percent = (progress.loaded / progress.total * 100).toFixed(1);
        console.log('Loading model:', percent + '%');
      }
    },
    (error) => {
      console.error('Error loading model:', error);
      alert('Failed to load model: ' + modelName + '\nMake sure the file exists in the models folder.');
    }
  );
}

// Load initial model
loadModel(currentModelName);

// ============================================
// Smooth Camera Target (for smooth movement)
// ============================================
let targetCameraPos = { x: 0, y: 0, z: 8 };
let currentCameraPos = { x: 0, y: 0, z: 8 };

function updateCamera() {
  // Set target based on face position
  const sensitivity = settings.parallaxSensitivity;
  const depthSensitivity = 1.5;
  
  if (faceDetected) {
    targetCameraPos.x = face.x * sensitivity;
    targetCameraPos.y = face.y * sensitivity * 0.7; // Less vertical movement
    targetCameraPos.z = 8 + face.z * depthSensitivity;
  }
  
  // Smooth interpolation (lerp)
  const smoothing = settings.parallaxSmoothing;
  currentCameraPos.x += (targetCameraPos.x - currentCameraPos.x) * smoothing;
  currentCameraPos.y += (targetCameraPos.y - currentCameraPos.y) * smoothing;
  currentCameraPos.z += (targetCameraPos.z - currentCameraPos.z) * smoothing;
  
  // Apply to camera
  camera.position.x = currentCameraPos.x;
  camera.position.y = currentCameraPos.y;
  camera.position.z = currentCameraPos.z;
  
  // Always look at center
  camera.lookAt(0, 0, 0);
}

// ============================================
// Handle Window Resize
// ============================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================
// Animation Loop
// ============================================
function animate() {
  requestAnimationFrame(animate);
  
  // Update camera based on face tracking
  updateCamera();
  
  // Auto rotate model if enabled
  if (model && settings.autoRotate) {
    model.rotation.y += settings.rotationSpeed;
  }
  
  renderer.render(scene, camera);
}

console.log('Starting animation loop...');
animate();

// ============================================
// Rotation Sidebar Controller
// ============================================
const rotationSidebar = document.getElementById('rotation-sidebar');
const rotationTrack = document.getElementById('rotation-track');
const rotationTrackFill = document.getElementById('rotation-track-fill');
const rotationHandle = document.getElementById('rotation-handle');
const rotationValueDisplay = document.getElementById('rotation-value');

let isDraggingRotation = false;
let manualRotationAngle = 0;

function updateRotationSidebar(angle) {
  // Normalize angle to 0-360 range
  const normalizedAngle = ((angle % 360) + 360) % 360;
  const percentage = (normalizedAngle / 360) * 100;
  
  rotationTrackFill.style.height = percentage + '%';
  rotationHandle.style.bottom = percentage + '%';
  rotationValueDisplay.textContent = Math.round(normalizedAngle) + '°';
}

function handleRotationDrag(clientY) {
  const trackRect = rotationTrack.getBoundingClientRect();
  
  // Calculate position from bottom (0) to top (1)
  let relY = 1 - ((clientY - trackRect.top) / trackRect.height);
  relY = Math.max(0, Math.min(1, relY));
  
  // Convert to degrees (0-360)
  manualRotationAngle = relY * 360;
  
  // Update visual
  updateRotationSidebar(manualRotationAngle);
  
  // Apply to model
  if (model) {
    model.rotation.y = (manualRotationAngle * Math.PI) / 180;
  }
}

rotationTrack.addEventListener('mousedown', (e) => {
  isDraggingRotation = true;
  handleRotationDrag(e.clientY);
});

rotationHandle.addEventListener('mousedown', (e) => {
  isDraggingRotation = true;
  e.stopPropagation();
});

document.addEventListener('mousemove', (e) => {
  if (isDraggingRotation) {
    handleRotationDrag(e.clientY);
  }
});

document.addEventListener('mouseup', () => {
  isDraggingRotation = false;
});

// Touch support
rotationTrack.addEventListener('touchstart', (e) => {
  isDraggingRotation = true;
  handleRotationDrag(e.touches[0].clientY);
  e.preventDefault();
});

rotationHandle.addEventListener('touchstart', (e) => {
  isDraggingRotation = true;
  e.preventDefault();
});

document.addEventListener('touchmove', (e) => {
  if (isDraggingRotation) {
    handleRotationDrag(e.touches[0].clientY);
  }
});

document.addEventListener('touchend', () => {
  isDraggingRotation = false;
});

// Show/hide sidebar based on auto-rotate setting
function toggleRotationSidebar() {
  if (settings.autoRotate) {
    rotationSidebar.classList.remove('visible');
  } else {
    rotationSidebar.classList.add('visible');
    // Sync sidebar with current model rotation
    if (model) {
      manualRotationAngle = (model.rotation.y * 180) / Math.PI;
      updateRotationSidebar(manualRotationAngle);
    }
  }
}

// ============================================
// Settings Modal UI
// ============================================
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const modalClose = document.getElementById('modal-close');
const applyBtn = document.getElementById('apply-settings');
const resetBtn = document.getElementById('reset-settings');

// Input elements
const gridColorInput = document.getElementById('grid-color');
const gridOpacityInput = document.getElementById('grid-opacity');
const gridDivisionsInput = document.getElementById('grid-divisions');
const parallaxSensitivityInput = document.getElementById('parallax-sensitivity');
const parallaxSmoothingInput = document.getElementById('parallax-smoothing');
const rotationSpeedInput = document.getElementById('rotation-speed');
const modelScaleInput = document.getElementById('model-scale');
const roomDepthInput = document.getElementById('room-depth');
const modelNameInput = document.getElementById('model-name');
const loadModelBtn = document.getElementById('load-model-btn');
const autoRotateInput = document.getElementById('auto-rotate');
const modelPosXInput = document.getElementById('model-pos-x');
const modelPosYInput = document.getElementById('model-pos-y');
const modelPosZInput = document.getElementById('model-pos-z');

// Value display elements
const gridOpacityVal = document.getElementById('grid-opacity-val');
const gridDivisionsVal = document.getElementById('grid-divisions-val');
const parallaxSensitivityVal = document.getElementById('parallax-sensitivity-val');
const parallaxSmoothingVal = document.getElementById('parallax-smoothing-val');
const rotationSpeedVal = document.getElementById('rotation-speed-val');
const modelScaleVal = document.getElementById('model-scale-val');
const roomDepthVal = document.getElementById('room-depth-val');
const modelPosXVal = document.getElementById('model-pos-x-val');
const modelPosYVal = document.getElementById('model-pos-y-val');
const modelPosZVal = document.getElementById('model-pos-z-val');

// Load model button handler
loadModelBtn.addEventListener('click', () => {
  const modelName = modelNameInput.value.trim();
  if (modelName) {
    loadModel(modelName);
  } else {
    alert('Please enter a model filename (e.g., model.glb)');
  }
});

// Fullscreen button
const fullscreenBtn = document.getElementById('fullscreen-btn');

fullscreenBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(err => {
      console.log('Error attempting fullscreen:', err);
    });
  } else {
    document.exitFullscreen();
  }
});

// Update fullscreen icon on change
document.addEventListener('fullscreenchange', () => {
  const icon = fullscreenBtn.querySelector('svg');
  if (document.fullscreenElement) {
    icon.innerHTML = '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>';
  } else {
    icon.innerHTML = '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>';
  }
});

// Open/Close modal
settingsBtn.addEventListener('click', () => {
  settingsModal.classList.remove('hidden');
});

modalClose.addEventListener('click', () => {
  settingsModal.classList.add('hidden');
});

settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) {
    settingsModal.classList.add('hidden');
  }
});

// Update value displays in real-time
gridOpacityInput.addEventListener('input', () => {
  gridOpacityVal.textContent = gridOpacityInput.value + '%';
});

gridDivisionsInput.addEventListener('input', () => {
  gridDivisionsVal.textContent = gridDivisionsInput.value;
});

parallaxSensitivityInput.addEventListener('input', () => {
  parallaxSensitivityVal.textContent = parallaxSensitivityInput.value;
});

parallaxSmoothingInput.addEventListener('input', () => {
  parallaxSmoothingVal.textContent = parallaxSmoothingInput.value;
});

rotationSpeedInput.addEventListener('input', () => {
  rotationSpeedVal.textContent = rotationSpeedInput.value;
});

// Auto-rotate toggle - show/hide sidebar immediately
autoRotateInput.addEventListener('change', () => {
  settings.autoRotate = autoRotateInput.checked;
  toggleRotationSidebar();
});

modelScaleInput.addEventListener('input', () => {
  const maxScale = model ? getMaxModelScale(model) : 3.0;
  const desiredScale = modelScaleInput.value / 10;
  const clampedScale = Math.min(desiredScale, maxScale);
  modelScaleVal.textContent = clampedScale.toFixed(1) + 'x';
  
  // Live preview of model scale
  if (model && model.userData.baseScale) {
    model.scale.setScalar(model.userData.baseScale * clampedScale);
  }
});

roomDepthInput.addEventListener('input', () => {
  roomDepthVal.textContent = roomDepthInput.value;
});

modelPosXInput.addEventListener('input', () => {
  const val = modelPosXInput.value / 10;
  modelPosXVal.textContent = val.toFixed(1);
  if (model) {
    model.position.x = model.userData.basePosition.x + val;
  }
});

modelPosYInput.addEventListener('input', () => {
  const val = modelPosYInput.value / 10;
  modelPosYVal.textContent = val.toFixed(1);
  if (model) {
    model.position.y = model.userData.basePosition.y + val;
  }
});

modelPosZInput.addEventListener('input', () => {
  const val = modelPosZInput.value / 10;
  modelPosZVal.textContent = val.toFixed(1);
  if (model) {
    model.position.z = model.userData.basePosition.z + val;
  }
});

// ============================================
// Position Pad Controller
// ============================================
const positionPad = document.getElementById('position-pad');
const positionCrosshair = document.getElementById('position-crosshair');
const resetPositionBtn = document.getElementById('reset-position');

let isDraggingPad = false;

function updateCrosshairPosition(x, y) {
  // x and y are in range -1 to 1
  const padRect = positionPad.getBoundingClientRect();
  const padWidth = padRect.width;
  const padHeight = padRect.height;
  
  // Convert -1 to 1 range to pixel position
  const pixelX = ((x + 1) / 2) * padWidth;
  const pixelY = ((1 - y) / 2) * padHeight; // Invert Y so up is positive
  
  positionCrosshair.style.left = pixelX + 'px';
  positionCrosshair.style.top = pixelY + 'px';
  positionCrosshair.style.transform = 'translate(-50%, -50%)';
}

function handlePadMove(clientX, clientY) {
  const padRect = positionPad.getBoundingClientRect();
  
  // Calculate position relative to pad center
  let relX = (clientX - padRect.left) / padRect.width;
  let relY = (clientY - padRect.top) / padRect.height;
  
  // Clamp to 0-1 range
  relX = Math.max(0, Math.min(1, relX));
  relY = Math.max(0, Math.min(1, relY));
  
  // Convert to -5 to 5 range (matching slider range of -50 to 50 divided by 10)
  const posX = (relX - 0.5) * 10; // -5 to 5
  const posY = (0.5 - relY) * 10; // -5 to 5 (inverted for Y)
  
  // Update slider values
  modelPosXInput.value = posX * 10;
  modelPosYInput.value = posY * 10;
  
  // Update display values
  modelPosXVal.textContent = posX.toFixed(1);
  modelPosYVal.textContent = posY.toFixed(1);
  
  // Update crosshair visual position
  updateCrosshairPosition(posX / 5, posY / 5);
  
  // Update model position in real-time
  if (model && model.userData.basePosition) {
    model.position.x = model.userData.basePosition.x + posX;
    model.position.y = model.userData.basePosition.y + posY;
  }
}

positionPad.addEventListener('mousedown', (e) => {
  isDraggingPad = true;
  handlePadMove(e.clientX, e.clientY);
});

document.addEventListener('mousemove', (e) => {
  if (isDraggingPad) {
    handlePadMove(e.clientX, e.clientY);
  }
});

document.addEventListener('mouseup', () => {
  isDraggingPad = false;
});

// Touch support for mobile
positionPad.addEventListener('touchstart', (e) => {
  isDraggingPad = true;
  const touch = e.touches[0];
  handlePadMove(touch.clientX, touch.clientY);
  e.preventDefault();
});

document.addEventListener('touchmove', (e) => {
  if (isDraggingPad) {
    const touch = e.touches[0];
    handlePadMove(touch.clientX, touch.clientY);
  }
});

document.addEventListener('touchend', () => {
  isDraggingPad = false;
});

// Reset position button
resetPositionBtn.addEventListener('click', () => {
  modelPosXInput.value = 0;
  modelPosYInput.value = 0;
  modelPosXVal.textContent = '0.0';
  modelPosYVal.textContent = '0.0';
  
  // Reset crosshair to center
  updateCrosshairPosition(0, 0);
  
  // Reset model position
  if (model && model.userData.basePosition) {
    model.position.x = model.userData.basePosition.x;
    model.position.y = model.userData.basePosition.y;
  }
});

// Sync crosshair with slider changes
modelPosXInput.addEventListener('input', () => {
  const valX = modelPosXInput.value / 10;
  const valY = modelPosYInput.value / 10;
  updateCrosshairPosition(valX / 5, valY / 5);
});

modelPosYInput.addEventListener('input', () => {
  const valX = modelPosXInput.value / 10;
  const valY = modelPosYInput.value / 10;
  updateCrosshairPosition(valX / 5, valY / 5);
});

// Apply settings
applyBtn.addEventListener('click', () => {
  // Get values from inputs
  const hexColor = gridColorInput.value;
  settings.gridColor = parseInt(hexColor.replace('#', ''), 16);
  settings.gridOpacity = gridOpacityInput.value / 100;
  settings.gridDivisions = parseInt(gridDivisionsInput.value);
  settings.parallaxSensitivity = parseInt(parallaxSensitivityInput.value);
  settings.parallaxSmoothing = parseInt(parallaxSmoothingInput.value) / 100;
  settings.rotationSpeed = parseInt(rotationSpeedInput.value) / 1000;
  settings.modelScale = parseInt(modelScaleInput.value) / 10;
  settings.roomDepth = parseInt(roomDepthInput.value);
  settings.autoRotate = autoRotateInput.checked;
  settings.modelPosX = parseInt(modelPosXInput.value) / 10;
  settings.modelPosY = parseInt(modelPosYInput.value) / 10;
  settings.modelPosZ = parseInt(modelPosZInput.value) / 10;
  
  // Toggle rotation sidebar based on auto-rotate setting
  toggleRotationSidebar();
  
  // Update model position if model is loaded
  if (model && model.userData.basePosition) {
    model.position.set(
      model.userData.basePosition.x + settings.modelPosX,
      model.userData.basePosition.y + settings.modelPosY,
      model.userData.basePosition.z + settings.modelPosZ
    );
  }
  
  // Update model scale if model is loaded (clamped to room boundaries)
  if (model && model.userData.baseScale) {
    const maxScale = getMaxModelScale(model);
    const clampedScale = Math.min(settings.modelScale, maxScale);
    model.scale.setScalar(model.userData.baseScale * clampedScale);
    settings.modelScale = clampedScale; // Store actual applied scale
    
    // Update slider max and display
    modelScaleInput.max = Math.floor(maxScale * 10);
    modelScaleInput.value = Math.floor(clampedScale * 10);
    modelScaleVal.textContent = clampedScale.toFixed(1) + 'x';
  }
  
  // Rebuild grid room
  scene.remove(gridRoom);
  gridRoom = createGridRoom();
  scene.add(gridRoom);
  
  console.log('Settings applied:', settings);
  settingsModal.classList.add('hidden');
});

// Reset to defaults
resetBtn.addEventListener('click', () => {
  settings = {
    gridColor: 0x666666,
    gridOpacity: 0.5,
    gridDivisions: 15,
    parallaxSensitivity: 3,
    parallaxSmoothing: 0.1,
    rotationSpeed: 0.005,
    modelScale: 1.0,
    roomDepth: 35,
    autoRotate: true,
    modelPosX: 0,
    modelPosY: 0,
    modelPosZ: -2
  };
  
  // Update input values
  gridColorInput.value = '#666666';
  gridOpacityInput.value = 50;
  gridDivisionsInput.value = 15;
  parallaxSensitivityInput.value = 3;
  parallaxSmoothingInput.value = 10;
  rotationSpeedInput.value = 5;
  modelScaleInput.value = 10;
  roomDepthInput.value = 35;
  autoRotateInput.checked = true;
  modelPosXInput.value = 0;
  modelPosYInput.value = 0;
  modelPosZInput.value = -20;
  
  // Hide rotation sidebar since auto-rotate is on
  toggleRotationSidebar();
  
  // Update displays
  gridOpacityVal.textContent = '50%';
  gridDivisionsVal.textContent = '15';
  parallaxSensitivityVal.textContent = '3';
  parallaxSmoothingVal.textContent = '10';
  rotationSpeedVal.textContent = '5';
  roomDepthVal.textContent = '35';
  modelPosXVal.textContent = '0.0';
  modelPosYVal.textContent = '0.0';
  modelPosZVal.textContent = '-2.0';
  
  // Reset crosshair to center
  updateCrosshairPosition(0, 0);
  
  // Reset model position if loaded
  if (model && model.userData.basePosition) {
    model.position.set(
      model.userData.basePosition.x + settings.modelPosX,
      model.userData.basePosition.y + settings.modelPosY,
      model.userData.basePosition.z + settings.modelPosZ
    );
  }
  
  // Update model scale if model is loaded (clamped to room boundaries)
  if (model && model.userData.baseScale) {
    const maxScale = getMaxModelScale(model);
    const clampedScale = Math.min(1.0, maxScale);
    model.scale.setScalar(model.userData.baseScale * clampedScale);
    settings.modelScale = clampedScale;
    
    // Update slider
    modelScaleInput.max = Math.floor(maxScale * 10);
    modelScaleInput.value = Math.floor(clampedScale * 10);
    modelScaleVal.textContent = clampedScale.toFixed(1) + 'x';
  } else {
    modelScaleVal.textContent = '1.0x';
  }
  
  // Rebuild grid room
  scene.remove(gridRoom);
  gridRoom = createGridRoom();
  scene.add(gridRoom);
  
  console.log('Settings reset to defaults');
});