import * as THREE from 'three';
import { VRButton } from './VRButton.js';
import { XRControllerModelFactory } from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/webxr/XRControllerModelFactory.js';


let scene, camera, renderer, listener, audioLoader;
let sceneConfig;
let currentSceneIndex = 0;
let currentPOIIndex = 0;
let idleTimeout;
let currentLanguage;
let sound;

let raycaster, intersected;
const tempMatrix = new THREE.Matrix4();
let controller1, controller2;
let controllerGrip1, controllerGrip2;

let gazeTarget = null;
let gazeTimer = 0;

const interactiveObjects = [];
let infoPanel = null;
const fadeOverlay = document.getElementById('fade-overlay');

async function init() {
    // Fetch scene configuration
    try {
        const response = await fetch('assets/scenes.json');
        sceneConfig = await response.json();
        currentLanguage = sceneConfig.settings.default_language;
    } catch (error) {
        console.error('Error loading scene configuration:', error);
        return;
    }

    // Initialize scene, camera, and renderer
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky blue background
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true });

    // Audio
    listener = new THREE.AudioListener();
    camera.add(listener);
    audioLoader = new THREE.AudioLoader();
    sound = new THREE.Audio(listener);

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true;
    document.body.appendChild(renderer.domElement);
    document.body.appendChild(VRButton.createButton(renderer));

    // Load the first scene
    loadScene(sceneConfig.scenes[currentSceneIndex]);

    // Setup for interactions
    if (sceneConfig.settings.interaction_type === 'interactive') {
        setupInteractions();
    }

    createLanguageMenu();

    // Animation loop
    renderer.setAnimationLoop(animate);

    // Handle window resizing
    window.addEventListener('resize', onWindowResize, false);

    console.log("app.js loaded and Three.js scene initialized.");
}

function loadScene(sceneData) {
    // Clear existing objects
    interactiveObjects.forEach(obj => scene.remove(obj));
    interactiveObjects.length = 0;
    if(infoPanel) scene.remove(infoPanel);
    infoPanel = null;


    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 20, 0);
    scene.add(directionalLight);

    // Add a floor
    const floorGeometry = new THREE.PlaneGeometry(50, 50);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);


    // Add POIs as interactive teleport markers
    sceneData.pois.forEach(poi => {
        const geometry = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 32);
        const material = new THREE.MeshStandardMaterial({ color: 0x0000ff, transparent: true, opacity: 0.7 });
        const marker = new THREE.Mesh(geometry, material);
        marker.position.set(poi.position.x, 0.05, poi.position.z);

        marker.userData.poi = poi; // Store POI data in the mesh
        marker.userData.isTeleportMarker = true;
        scene.add(marker);
        interactiveObjects.push(marker);
    });

    // Set initial camera position
    currentPOIIndex = 0;
    if (sceneData.pois.length > 0) {
        teleportTo(sceneData.pois[0]);
    } else {
        camera.position.set(0, 1.6, 5);
    }

    if (sceneConfig.settings.interaction_type === 'non-interactive') {
        startNonInteractiveMode();
    }
}

function setupInteractions() {
    raycaster = new THREE.Raycaster();

    // Controllers
    controller1 = renderer.xr.getController(0);
    controller1.addEventListener('selectstart', onSelectStart);
    scene.add(controller1);

    controller2 = renderer.xr.getController(1);
    controller2.addEventListener('selectstart', onSelectStart);
    scene.add(controller2);

    const controllerModelFactory = new XRControllerModelFactory();

    controllerGrip1 = renderer.xr.getControllerGrip(0);
    controllerGrip1.add(controllerModelFactory.createControllerModel(controllerGrip1));
    scene.add(controllerGrip1);

    controllerGrip2 = renderer.xr.getControllerGrip(1);
    controllerGrip2.add(controllerModelFactory.createControllerModel(controllerGrip2));
    scene.add(controllerGrip2);

    const lineGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
    const line = new THREE.Line(lineGeometry);
    line.scale.z = 5;
    controller1.add(line.clone());
    controller2.add(line.clone());
}

function onSelectStart(event) {
    const controller = event.target;
    tempMatrix.identity().extractRotation(controller.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);

    const intersects = raycaster.intersectObjects(interactiveObjects);

    if (intersects.length > 0) {
        const intersectedObject = intersects[0].object;
        if (intersectedObject.userData.isTeleportMarker) {
            fadeAndTeleport(intersectedObject.userData.poi);
        } else if (intersectedObject.userData.isLanguageButton) {
            currentLanguage = intersectedObject.userData.lang;
            // Re-create info panel with new language
            teleportTo(sceneConfig.scenes[currentSceneIndex].pois[currentPOIIndex]);
        }
    }
}

function handleGaze() {
    raycaster.setFromCamera({ x: 0, y: 0 }, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects);

    if (intersects.length > 0) {
        const intersectedObject = intersects[0].object;
        if (gazeTarget !== intersectedObject) {
            resetGaze();
            gazeTarget = intersectedObject;
            gazeTarget.material.color.set(0xff0000); // Highlight
        }

        gazeTimer += 1 / 60; // Assuming 60fps
        const progress = Math.min(gazeTimer / (sceneConfig.settings.gaze_time / 1000), 1);
        if (gazeTarget.material.opacity) {
            gazeTarget.material.opacity = 0.7 + 0.3 * progress;
        }

        if (gazeTimer >= sceneConfig.settings.gaze_time / 1000) {
             if (gazeTarget.userData.isTeleportMarker) {
                fadeAndTeleport(gazeTarget.userData.poi);
            } else if (gazeTarget.userData.isLanguageButton) {
                currentLanguage = gazeTarget.userData.lang;
                // Re-create info panel with new language
                teleportTo(sceneConfig.scenes[currentSceneIndex].pois[currentPOIIndex]);
            }
            resetGaze();
        }
    } else {
        resetGaze();
    }
}

function resetGaze() {
    if (gazeTarget) {
        if (gazeTarget.userData.isTeleportMarker) {
            gazeTarget.material.color.set(0x0000ff); // Reset color
            gazeTarget.material.opacity = 0.7;
        } else if (gazeTarget.userData.isLanguageButton) {
            gazeTarget.material.color.set(0xffffff);
        }
    }
    gazeTarget = null;
    gazeTimer = 0;
}


function startNonInteractiveMode() {
    clearTimeout(idleTimeout);
    idleTimeout = setTimeout(moveToNextPOI, sceneConfig.settings.idle_time);
}

function moveToNextPOI() {
    const currentSceneData = sceneConfig.scenes[currentSceneIndex];
    currentPOIIndex = (currentPOIIndex + 1) % currentSceneData.pois.length;
    const nextPoi = currentSceneData.pois[currentPOIIndex];
    fadeAndTeleport(nextPoi, () => {
        startNonInteractiveMode();
    });
}

function fadeAndTeleport(poi, onComplete) {
    fade(1, 500, () => {
        teleportTo(poi);
        fade(0, 500, onComplete);
    });
}

function teleportTo(poi) {
    currentPOIIndex = sceneConfig.scenes[currentSceneIndex].pois.findIndex(p => p.id === poi.id);
    const pos = poi.position;
    camera.position.set(pos.x, pos.y, pos.z);

    // Play audio
    if (sound.isPlaying) sound.stop();
    const audioInfo = poi.info[currentLanguage].audio;
    if (audioInfo) {
        audioLoader.load(audioInfo, function(buffer) {
            sound.setBuffer(buffer);
            sound.setLoop(false);
            sound.setVolume(0.5);
            sound.play();
        });
    }

    // Create info panel
    createInfoPanel(poi);
}

function createInfoPanel(poi) {
    if (infoPanel) {
        scene.remove(infoPanel);
        infoPanel = null;
    }

    const poiInfo = poi.info[currentLanguage];
    if (!poiInfo) return;

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const canvasWidth = 512;
    const canvasHeight = 512; // Increased height for image
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Background
    context.fillStyle = 'rgba(0, 0, 0, 0.7)';
    context.fillRect(0, 0, canvasWidth, canvasHeight);

    // Title
    context.fillStyle = 'white';
    context.font = 'bold 30px Arial';
    context.fillText(poiInfo.title, 20, 50);

    // Text
    context.font = '24px Arial';
    wrapText(context, poiInfo.text, 20, 100, canvasWidth - 40, 30);

    // Image
    const img = new Image();
    img.onload = function() {
        context.drawImage(img, 20, 200, canvasWidth - 40, 292); // Adjust position and size
        texture.needsUpdate = true;
    };
    img.src = poi.image;


    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
    const geometry = new THREE.PlaneGeometry(2, 2);
    infoPanel = new THREE.Mesh(geometry, material);

    scene.add(infoPanel);
}


function createLanguageMenu() {
    const languages = Object.keys(sceneConfig.languages);
    const menuHeight = languages.length * 0.3;

    languages.forEach((lang, index) => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 128;
        context.fillStyle = 'rgba(0, 0, 0, 0.7)';
        context.fillRect(0, 0, 256, 128);
        context.fillStyle = 'white';
        context.font = '40px Arial';
        context.fillText(sceneConfig.languages[lang], 40, 80);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.MeshBasicMaterial({ map: texture });
        const geometry = new THREE.PlaneGeometry(1, 0.5);
        const button = new THREE.Mesh(geometry, material);

        button.position.set(-3, 1.5 - index * 0.6, -3);
        button.userData.isLanguageButton = true;
        button.userData.lang = lang;

        scene.add(button);
        interactiveObjects.push(button);
    });
}


function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            context.fillText(line, x, y);
            line = words[n] + ' ';
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    context.fillText(line, x, y);
}

function fade(targetOpacity, duration, callback) {
    const startOpacity = parseFloat(fadeOverlay.style.opacity);
    let startTime = null;

    function animateFade(currentTime) {
        if (!startTime) startTime = currentTime;
        const progress = (currentTime - startTime) / duration;
        const currentOpacity = startOpacity + (targetOpacity - startOpacity) * Math.min(progress, 1);
        fadeOverlay.style.opacity = currentOpacity;

        if (progress < 1) {
            requestAnimationFrame(animateFade);
        } else {
            if (callback) callback();
        }
    }
    requestAnimationFrame(animateFade);
}

function animate() {
    if (sceneConfig.settings.interaction_type === 'interactive') {
        handleGaze();
    }
    // Make info panel follow camera smoothly
    if (infoPanel) {
        const targetPosition = camera.position.clone().add(new THREE.Vector3(0, 0, -3).applyQuaternion(camera.quaternion));
        infoPanel.position.lerp(targetPosition, 0.1);
        infoPanel.quaternion.slerp(camera.quaternion, 0.1);
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

init();