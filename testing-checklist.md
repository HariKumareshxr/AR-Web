# AR Application Testing Checklist

Use this checklist to verify that your AR application is working correctly on GitHub Pages.

## Deployment Verification

- [ ] GitHub Pages is enabled in repository settings
- [ ] The site is published at the correct URL (https://[username].github.io/[repository-name]/)
- [ ] All files are properly uploaded to the repository
- [ ] The site loads without any 404 errors

## Mobile Device Testing

- [ ] The application loads on a mobile device
- [ ] Camera access permission is granted
- [ ] The camera feed is visible on screen
- [ ] The UI elements are properly displayed and responsive

## AR Functionality Testing

- [ ] Print or display the marker image (`marker.svg`)
- [ ] Point the camera at the marker
- [ ] The 3D model appears on the marker
- [ ] The model remains stable when the marker is moved
- [ ] The model can be interacted with (if applicable)

## Browser Compatibility

- [ ] Works in Chrome on Android
- [ ] Works in Safari on iOS
- [ ] Works in Firefox (if applicable)

## Performance Testing

- [ ] The application loads quickly
- [ ] The AR tracking is smooth
- [ ] No significant frame rate drops
- [ ] Battery usage is reasonable

## Troubleshooting Common Issues

### If the AR content doesn't appear:

1. Make sure you're accessing the site via HTTPS
2. Ensure camera permissions are granted
3. Check that the marker is fully visible and well-lit
4. Try refreshing the page
5. Verify that JavaScript is enabled in your browser

### If the site doesn't load:

1. Check the GitHub Pages settings to ensure it's properly configured
2. Verify that all files are in the correct location in the repository
3. Check for any JavaScript errors in the browser console

## Next Steps After Successful Testing

- Share the URL with others for additional testing
- Consider adding analytics to track usage
- Gather feedback for improvements
- Update the README with any additional information