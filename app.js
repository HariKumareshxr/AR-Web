// Main JavaScript for AR Web Application

document.addEventListener('DOMContentLoaded', function() {
    // References to DOM elements
    const toggleModelButton = document.getElementById('toggleModel');
    const switchModelButton = document.getElementById('switchModel');
    const markerStatusElement = document.getElementById('marker-status');
    const arScene = document.querySelector('a-scene');
    
    // Get all markers
    const hiroMarker = document.getElementById('hiro-marker');
    const customMarker = document.getElementById('custom-marker');
    const barcodeMarker = document.getElementById('barcode-marker');
    
    // Get all 3D models
    const arBox = hiroMarker.querySelector('a-box');
    const arSphere = customMarker.querySelector('a-sphere');
    const arCylinder = barcodeMarker.querySelector('a-cylinder');
    
    // Track current active marker and model visibility
    let activeMarker = null;
    let modelVisible = true;
    let currentModelType = 'box'; // 'box', 'sphere', or 'cylinder'
    
    // Add loading indicator
    const loadingIndicator = document.createElement('div');
    loadingIndicator.className = 'loading';
    loadingIndicator.innerHTML = 'Loading AR Experience...';
    document.body.appendChild(loadingIndicator);
    
    // Remove loading indicator when scene is loaded
    arScene.addEventListener('loaded', function() {
        loadingIndicator.style.display = 'none';
        console.log('AR scene loaded successfully');
    });
    
    // Function to update marker status display
    function updateMarkerStatus(markerId, isFound) {
        if (isFound) {
            activeMarker = markerId;
            markerStatusElement.textContent = `Marker detected: ${markerId}`;
            markerStatusElement.style.color = '#4CAF50'; // Green color
        } else if (activeMarker === markerId) {
            activeMarker = null;
            markerStatusElement.textContent = 'No marker detected';
            markerStatusElement.style.color = 'white';
        }
    }
    
    // Handle Hiro marker detection events
    hiroMarker.addEventListener('markerFound', function() {
        console.log('Hiro marker detected!');
        updateMarkerStatus('Hiro', true);
    });
    
    hiroMarker.addEventListener('markerLost', function() {
        console.log('Hiro marker lost!');
        updateMarkerStatus('Hiro', false);
    });
    
    // Handle Custom marker detection events
    customMarker.addEventListener('markerFound', function() {
        console.log('Custom marker detected!');
        updateMarkerStatus('Custom', true);
    });
    
    customMarker.addEventListener('markerLost', function() {
        console.log('Custom marker lost!');
        updateMarkerStatus('Custom', false);
    });
    
    // Handle Barcode marker detection events
    barcodeMarker.addEventListener('markerFound', function() {
        console.log('Barcode marker detected!');
        updateMarkerStatus('Barcode', true);
    });
    
    barcodeMarker.addEventListener('markerLost', function() {
        console.log('Barcode marker lost!');
        updateMarkerStatus('Barcode', false);
    });
    
    // Toggle model visibility when button is clicked
    toggleModelButton.addEventListener('click', function() {
        modelVisible = !modelVisible;
        arBox.setAttribute('visible', modelVisible);
        arSphere.setAttribute('visible', modelVisible);
        arCylinder.setAttribute('visible', modelVisible);
        toggleModelButton.textContent = modelVisible ? 'Hide Model' : 'Show Model';
    });
    
    // Switch between different model types
    switchModelButton.addEventListener('click', function() {
        // Cycle through model types: box -> sphere -> cylinder -> box
        if (currentModelType === 'box') {
            currentModelType = 'sphere';
            switchModelButton.textContent = 'Switch to Cylinder';
            // You could add code here to change the model on the active marker
        } else if (currentModelType === 'sphere') {
            currentModelType = 'cylinder';
            switchModelButton.textContent = 'Switch to Box';
        } else {
            currentModelType = 'box';
            switchModelButton.textContent = 'Switch to Sphere';
        }
        
        console.log(`Switched to ${currentModelType} model`);
    });
    
    // Handle device orientation for mobile devices
    window.addEventListener('deviceorientation', function(event) {
        // You can use device orientation data for additional interactions
        if (event.alpha !== null && activeMarker) {
            // Example: Use device tilt to affect the model
            const tiltFactor = Math.min(Math.max(event.beta / 180, -0.5), 0.5);
            
            // Apply tilt effect based on active marker
            if (activeMarker === 'Hiro' && arBox) {
                const scale = 1 + tiltFactor;
                arBox.setAttribute('scale', `${scale} ${scale} ${scale}`);
            }
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', function() {
        // Adjust any UI elements if needed on resize
        const instructions = document.querySelector('.instructions');
        if (window.innerWidth < 600) {
            instructions.style.maxWidth = '90%';
        } else {
            instructions.style.maxWidth = '80%';
        }
    });
    
    // Log any AR.js errors
    arScene.addEventListener('arjs-nft-loaded', function(event) {
        console.log('AR.js NFT loaded:', event);
    });
    
    arScene.addEventListener('arjs-video-loaded', function(event) {
        console.log('AR.js video loaded:', event);
    });
    
    // Log any errors
    arScene.addEventListener('error', function(event) {
        console.error('AR.js error:', event);
        markerStatusElement.textContent = 'Error loading AR experience';
        markerStatusElement.style.color = 'red';
    });
    
    // Check for camera permissions
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(function(stream) {
                console.log('Camera permission granted');
                stream.getTracks().forEach(track => track.stop()); // Stop the stream as AR.js will handle it
            })
            .catch(function(error) {
                console.error('Camera permission denied:', error);
                markerStatusElement.textContent = 'Camera access denied. Please allow camera access.';
                markerStatusElement.style.color = 'red';
            });
    }
});