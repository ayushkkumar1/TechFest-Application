import * as THREE from 'three';
import gsap from 'gsap';

export class ThreeScene {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x030307, 0.008);
    
    // Camera setup
    this.camera = new THREE.PerspectiveCamera(60, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 0, 80);
    this.cameraZ = 80;
    
    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Particle count & target configurations
    this.particleCount = 2000;
    this.particleSystem = null;
    this.connectingLines = null;
    
    // Morphed positions lists
    this.positions = {
      sphere: new Float32Array(this.particleCount * 3),
      torus: new Float32Array(this.particleCount * 3),
      helix: new Float32Array(this.particleCount * 3),
      wave: new Float32Array(this.particleCount * 3),
      tracks: new Float32Array(this.particleCount * 3)
    };
    
    // Animation progress weights (0 to 1) for each transition
    this.morphWeights = {
      toTracks: 0,  // sphere -> tracks
      toTorus: 0,   // tracks -> torus
      toHelix: 0,   // torus -> helix
      toWave: 0     // helix -> wave
    };
    
    // Interactive mouse targets
    this.mouse = new THREE.Vector2();
    this.targetMouse = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Points.threshold = 1.5;
    
    // Core geometry
    this.geometry = null;
    
    // FPS tracking variables
    this.lastTime = performance.now();
    this.frameCount = 0;
    this.fpsValEl = document.getElementById('fps-val');
    this.coordValEl = document.getElementById('coord-val');

    // Floating Interactive 3D Nodes (mesh spheres representing event nodes)
    this.interactiveNodes = [];
    
    this.init();
  }
  
  init() {
    this.generateTargetShapes();
    this.createParticles();
    this.createInteractiveNodes();
    this.setupLights();
    this.addEventListeners();
    this.tick();
  }
  
  generateTargetShapes() {
    const N = this.particleCount;
    
    // 1. Sphere
    for (let i = 0; i < N; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 25 + Math.random() * 4; // Sphere radius + noise
      
      this.positions.sphere[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      this.positions.sphere[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      this.positions.sphere[i * 3 + 2] = r * Math.cos(phi);
    }
    
    // 2. Tracks (4 separate clusters)
    const clusterCenters = [
      new THREE.Vector3(-30, 15, 0),  // AI (Top Left)
      new THREE.Vector3(30, 15, 0),   // Robotics (Top Right)
      new THREE.Vector3(-30, -15, 0), // Cybersec (Bottom Left)
      new THREE.Vector3(30, -15, 0)   // Biotech (Bottom Right)
    ];
    for (let i = 0; i < N; i++) {
      const clusterIdx = i % 4;
      const center = clusterCenters[clusterIdx];
      // Random position in a spherical cloud around the center
      const r = Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      
      this.positions.tracks[i * 3] = center.x + r * Math.sin(phi) * Math.cos(theta);
      this.positions.tracks[i * 3 + 1] = center.y + r * Math.sin(phi) * Math.sin(theta);
      this.positions.tracks[i * 3 + 2] = center.z + r * Math.cos(phi);
    }
    
    // 3. Torus
    const R = 24; // major radius
    const r = 8;  // minor radius
    for (let i = 0; i < N; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 2;
      
      this.positions.torus[i * 3] = (R + r * Math.cos(phi)) * Math.cos(theta);
      this.positions.torus[i * 3 + 1] = (R + r * Math.cos(phi)) * Math.sin(theta);
      this.positions.torus[i * 3 + 2] = r * Math.sin(phi);
    }
    
    // 4. Double Helix
    const helixHeight = 60;
    const turns = 4;
    for (let i = 0; i < N; i++) {
      const strand = i % 2;
      const fraction = i / N;
      const angle = fraction * turns * Math.PI * 2 + (strand * Math.PI);
      const radius = 12;
      const noise = (Math.random() - 0.5) * 2;
      
      this.positions.helix[i * 3] = (radius + noise) * Math.cos(angle);
      this.positions.helix[i * 3 + 1] = (fraction * helixHeight) - (helixHeight / 2);
      this.positions.helix[i * 3 + 2] = (radius + noise) * Math.sin(angle);
    }
    
    // 5. Wave / Grid
    const cols = Math.floor(Math.sqrt(N));
    const rows = Math.floor(N / cols);
    const spacingX = 2.5;
    const spacingZ = 2.5;
    const offsetX = (cols * spacingX) / 2;
    const offsetZ = (rows * spacingZ) / 2;
    
    let k = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (k >= N) break;
        const x = i * spacingX - offsetX;
        const z = j * spacingZ - offsetZ;
        const y = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 6; // Simple wave offset
        
        this.positions.wave[k * 3] = x;
        this.positions.wave[k * 3 + 1] = y - 10; // offset downwards
        this.positions.wave[k * 3 + 2] = z;
        k++;
      }
    }
    // Fill remainder
    for (; k < N; k++) {
      this.positions.wave[k * 3] = (Math.random() - 0.5) * 100;
      this.positions.wave[k * 3 + 1] = -10 + (Math.random() - 0.5) * 5;
      this.positions.wave[k * 3 + 2] = (Math.random() - 0.5) * 100;
    }
  }
  
  createParticles() {
    this.geometry = new THREE.BufferGeometry();
    
    // Initialize starting position array with Sphere coordinates
    const initialPositions = new Float32Array(this.particleCount * 3);
    initialPositions.set(this.positions.sphere);
    
    this.geometry.setAttribute('position', new THREE.BufferAttribute(initialPositions, 3));
    
    // Colors: base neon colors mapped to particles
    const colors = new Float32Array(this.particleCount * 3);
    const colorTeal = new THREE.Color(0x00f0ff);
    const colorPink = new THREE.Color(0xff007a);
    const colorPurple = new THREE.Color(0xbd00ff);
    
    for (let i = 0; i < this.particleCount; i++) {
      let mixedColor;
      const ratio = i / this.particleCount;
      if (ratio < 0.33) {
        mixedColor = colorTeal.clone().lerp(colorPurple, ratio * 3);
      } else if (ratio < 0.66) {
        mixedColor = colorPurple.clone().lerp(colorPink, (ratio - 0.33) * 3);
      } else {
        mixedColor = colorPink.clone().lerp(colorTeal, (ratio - 0.66) * 3);
      }
      
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }
    
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    // Create custom texture via Canvas for glow effect
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(0.5, 'rgba(0, 240, 255, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    
    // Particle Material
    const material = new THREE.PointsMaterial({
      size: 1.4,
      vertexColors: true,
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    
    this.particleSystem = new THREE.Points(this.geometry, material);
    this.scene.add(this.particleSystem);
  }
  
  createInteractiveNodes() {
    // Add glowing wireframe nodes floating in 3D space.
    // They will be positioned in the "Events" torus region and user can hover them.
    const nodeGeometry = new THREE.IcosahedronGeometry(3, 1);
    
    const colors = [0x00f0ff, 0xbd00ff, 0xff007a, 0x39ff14];
    const eventIds = ['hackathon', 'robowars', 'ctf', 'biohybrid'];
    
    // We will place them in space. We'll show/hide them depending on scroll phase.
    // Let's place them around a circular pattern
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const radius = 24;
      
      const wireMaterial = new THREE.MeshBasicMaterial({
        color: colors[i],
        wireframe: true,
        transparent: true,
        opacity: 0.0 // starts invisible, fades in during scroll
      });
      
      const mesh = new THREE.Mesh(nodeGeometry, wireMaterial);
      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0
      );
      
      // Floating offset properties
      mesh.userData = {
        eventId: eventIds[i],
        color: colors[i],
        angle: angle,
        basePos: mesh.position.clone(),
        bounceSpeed: 1 + Math.random(),
        originalOpacity: 0.6,
        pulseVal: 0
      };
      
      this.scene.add(mesh);
      this.interactiveNodes.push(mesh);
    }
  }
  
  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);
    
    const directionalLight1 = new THREE.DirectionalLight(0x00f0ff, 1.2);
    directionalLight1.position.set(20, 40, 20);
    this.scene.add(directionalLight1);
    
    const directionalLight2 = new THREE.DirectionalLight(0xff007a, 0.8);
    directionalLight2.position.set(-20, -40, -20);
    this.scene.add(directionalLight2);
  }
  
  addEventListeners() {
    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
  }
  
  onWindowResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
  
  onMouseMove(event) {
    // Normalised mouse coordinates (-1 to 1) for raycasting and parallax
    this.targetMouse.x = (event.clientX / this.width) * 2 - 1;
    this.targetMouse.y = -(event.clientY / this.height) * 2 + 1;
    
    if (this.coordValEl) {
      this.coordValEl.textContent = `X: ${this.targetMouse.x.toFixed(2)} / Y: ${this.targetMouse.y.toFixed(2)}`;
    }
  }
  
  tick() {
    requestAnimationFrame(this.tick.bind(this));
    
    const time = performance.now() * 0.001;
    
    // FPS counter calculation
    this.frameCount++;
    const currentTime = performance.now();
    if (currentTime - this.lastTime >= 1000) {
      if (this.fpsValEl) {
        this.fpsValEl.textContent = this.frameCount.toString();
      }
      this.frameCount = 0;
      this.lastTime = currentTime;
    }
    
    // Smooth mouse coordinates interpolation (lerp)
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.08;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.08;
    
    // Mouse Parallax effect on camera
    const parallaxX = this.mouse.x * 12;
    const parallaxY = this.mouse.y * 12;
    this.camera.position.x += (parallaxX - this.camera.position.x) * 0.05;
    this.camera.position.y += (parallaxY - this.camera.position.y) * 0.05;
    this.camera.position.z += (this.cameraZ - this.camera.position.z) * 0.05;
    this.camera.lookAt(0, 0, 0);
    
    // Morph positions calculation in JS
    if (this.geometry) {
      const positionsAttr = this.geometry.getAttribute('position');
      const posArray = positionsAttr.array;
      const N = this.particleCount;
      
      const wTracks = this.morphWeights.toTracks;
      const wTorus = this.morphWeights.toTorus;
      const wHelix = this.morphWeights.toHelix;
      const wWave = this.morphWeights.toWave;
      
      for (let i = 0; i < N; i++) {
        const i3 = i * 3;
        
        // Target shape 1: Sphere
        const sX = this.positions.sphere[i3];
        const sY = this.positions.sphere[i3 + 1];
        const sZ = this.positions.sphere[i3 + 2];
        
        // Target shape 2: Tracks
        const tX = this.positions.tracks[i3];
        const tY = this.positions.tracks[i3 + 1];
        const tZ = this.positions.tracks[i3 + 2];
        
        // Target shape 3: Torus
        const torX = this.positions.torus[i3];
        const torY = this.positions.torus[i3 + 1];
        const torZ = this.positions.torus[i3 + 2];
        
        // Target shape 4: Helix
        const hX = this.positions.helix[i3];
        const hY = this.positions.helix[i3 + 1];
        const hZ = this.positions.helix[i3 + 2];
        
        // Target shape 5: Wave
        const wX = this.positions.wave[i3];
        const wY = this.positions.wave[i3 + 1];
        const wZ = this.positions.wave[i3 + 2];
        
        // Linear morph equations:
        // Morph step 1: Sphere -> Tracks
        let x = sX + (tX - sX) * wTracks;
        let y = sY + (tY - sY) * wTracks;
        let z = sZ + (tZ - sZ) * wTracks;
        
        // Morph step 2: Tracks -> Torus
        x = x + (torX - x) * wTorus;
        y = y + (torY - y) * wTorus;
        z = z + (torZ - z) * wTorus;
        
        // Morph step 3: Torus -> Helix
        x = x + (hX - x) * wHelix;
        y = y + (hY - y) * wHelix;
        z = z + (hZ - z) * wHelix;
        
        // Morph step 4: Helix -> Wave
        x = x + (wX - x) * wWave;
        y = y + (wY - y) * wWave;
        z = z + (wZ - z) * wWave;
        
        // Dynamic noise offsets based on which state we are morphing towards
        // Wave state gets custom wave math animation in real-time
        if (wWave > 0.01) {
          y += Math.sin(time * 2.0 + x * 0.1) * 3.5 * wWave;
          z += Math.cos(time * 1.5 + y * 0.15) * 2.0 * wWave;
        } else {
          // Subtle breathing animation for sphere/torus/helix
          const noiseFactor = 0.5 + (0.5 * Math.sin(time * 1.5 + i));
          x += Math.sin(time + i) * 0.2 * noiseFactor;
          y += Math.cos(time * 0.8 + i) * 0.2 * noiseFactor;
          z += Math.sin(time * 1.2 + i) * 0.2 * noiseFactor;
        }
        
        posArray[i3] = x;
        posArray[i3 + 1] = y;
        posArray[i3 + 2] = z;
      }
      positionsAttr.needsUpdate = true;
    }
    
    // Rotate particle system slowly
    if (this.particleSystem) {
      // Rotation varies depending on state: faster on Torus, slower on helix
      const rotSpeed = 0.05 + (0.1 * this.morphWeights.toTorus) - (0.02 * this.morphWeights.toWave);
      this.particleSystem.rotation.y = time * rotSpeed;
      this.particleSystem.rotation.x = time * 0.02;
    }
    
    // Animate interactive mesh nodes
    this.interactiveNodes.forEach((mesh, index) => {
      // Gentle floating animation
      const bounce = Math.sin(time * mesh.userData.bounceSpeed + mesh.userData.angle) * 1.2;
      mesh.position.y = mesh.userData.basePos.y + bounce;
      
      // Self rotation
      mesh.rotation.y += 0.015;
      mesh.rotation.x += 0.008;
      
      // Update glowing pulses
      mesh.userData.pulseVal = 0.5 + 0.5 * Math.sin(time * 3 + index);
      // Fade in nodes during Torus view (Events)
      // When toTorus is active (1) and toHelix is not (0), set opacity
      const visibilityFactor = Math.max(0, this.morphWeights.toTorus - this.morphWeights.toHelix);
      mesh.material.opacity = visibilityFactor * (mesh.userData.originalOpacity + mesh.userData.pulseVal * 0.2);
    });
    
    // Raycaster hover interaction (active only when Events are visible)
    const visibilityFactor = Math.max(0, this.morphWeights.toTorus - this.morphWeights.toHelix);
    if (visibilityFactor > 0.1) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.interactiveNodes);
      
      let hoveredNode = null;
      if (intersects.length > 0) {
        hoveredNode = intersects[0].object;
      }
      
      this.interactiveNodes.forEach(mesh => {
        if (mesh === hoveredNode) {
          // Hover state
          document.getElementById('custom-cursor').classList.add('hover');
          mesh.material.color.setHex(0xffffff); // glow white on hover
          mesh.scale.set(1.15, 1.15, 1.15);
          
          // Trigger custom event so JS can auto-select the card on hover
          const hoverEvent = new CustomEvent('node-hover', { detail: mesh.userData.eventId });
          window.dispatchEvent(hoverEvent);
        } else {
          // Restore default state
          mesh.material.color.setHex(mesh.userData.color);
          mesh.scale.set(1.0, 1.0, 1.0);
        }
      });
      
      if (!hoveredNode) {
        document.getElementById('custom-cursor').classList.remove('hover');
      }
    }
    
    this.renderer.render(this.scene, this.camera);
  }
}
