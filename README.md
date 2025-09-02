# Web-Based AR Experience

This is a simple web-based Augmented Reality (AR) application that uses AR.js and A-Frame to create an interactive AR experience in the browser.

## Features

- Marker-based AR using the Hiro marker
- 3D object rendering in AR
- Mobile-friendly interface
- Interactive controls

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari)
- A device with a camera (for AR functionality)
- An internet connection (to load the libraries)

### Running the Application

#### Option 1: GitHub Pages (Recommended for Mobile Access)

This application is hosted on GitHub Pages and can be accessed at: [https://YOUR-USERNAME.github.io/AR-Application](https://YOUR-USERNAME.github.io/AR-Application)

1. Simply visit the URL on your mobile device
2. Allow camera access when prompted
3. Print the marker image (`marker.svg`) or display it on another screen
4. Point your device's camera at the marker to see the AR content

#### Option 2: Local Server

1. Host these files on a web server (local or remote)
   - For local testing, you can use tools like [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) in VS Code
   - Or use Python's built-in server: `python -m http.server`

2. Access the application through HTTPS (required for camera access)
   - If using a local server, you may need to accept security warnings

3. Print the marker image (`marker.svg`) or display it on another screen

4. Point your device's camera at the marker to see the AR content

## How It Works

This application uses:

- **AR.js**: A JavaScript library for Augmented Reality on the web
- **A-Frame**: A web framework for building 3D/AR/VR experiences

The application detects a special marker (Hiro marker) through your camera and overlays 3D content on top of it in real-time.

## Customizing the AR Experience

To customize the 3D model:

1. Open `index.html`
2. Find the `<a-marker>` section
3. Replace the `<a-box>` with your own A-Frame entities or 3D models

Example for using a custom 3D model:

```html
<a-marker preset="hiro">
    <a-entity
        position="0 0.5 0"
        rotation="0 0 0"
        scale="0.05 0.05 0.05"
        gltf-model="path/to/your/model.gltf">
    </a-entity>
</a-marker>
```

## Troubleshooting

- **Camera not working**: Make sure you're accessing the site via HTTPS
- **AR not showing**: Ensure the marker is fully visible and well-lit
- **Performance issues**: Try using a device with better processing capabilities

## Deployment on GitHub Pages

This application can be easily deployed on GitHub Pages for free hosting and mobile access:

1. Create a GitHub repository for your AR application
   - Go to [GitHub](https://github.com) and sign in or create an account
   - Click the '+' icon in the top-right corner and select 'New repository'
   - Name your repository (e.g., 'AR-Application')
   - Choose 'Public' visibility
   - Click 'Create repository'

2. Upload your code to the repository
   - Follow GitHub's instructions to push your code using Git commands
   - Or use GitHub Desktop or the web interface to upload files

3. Enable GitHub Pages
   - Go to your repository's 'Settings' tab
   - Scroll down to the 'GitHub Pages' section
   - Under 'Source', select 'main' branch
   - Click 'Save'

4. Access your deployed application
   - Your site will be published at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME`
   - It may take a few minutes for the site to be published

## Resources

- [AR.js Documentation](https://ar-js-org.github.io/AR.js-Docs/)
- [A-Frame Documentation](https://aframe.io/docs/)
- [More AR Markers](https://github.com/AR-js-org/AR.js/tree/master/data/images)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)