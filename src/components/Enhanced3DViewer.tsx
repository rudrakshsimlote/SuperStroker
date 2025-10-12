import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, PanResponder, Animated } from 'react-native';
import { WebView } from 'react-native-webview';
import { Asset } from 'expo-asset';

interface Enhanced3DViewerProps {
  modelUrl: any; // Can be require() or URL string
  style?: any;
  autoRotate?: boolean;
  enableInteraction?: boolean;
  cameraDistance?: number;
}

export const Enhanced3DViewer: React.FC<Enhanced3DViewerProps> = ({
  modelUrl,
  style,
  autoRotate = false,
  enableInteraction = true,
  cameraDistance = 2.8,
}) => {
  const rotation = useRef({ x: 0, y: 0 }).current;
  const zoom = useRef(1).current;
  const [webViewKey, setWebViewKey] = useState(0);
  const [resolvedModelUrl, setResolvedModelUrl] = useState<string>('');

  // Resolve local asset to URI
  useEffect(() => {
    const resolveAsset = async () => {
      if (typeof modelUrl === 'string') {
        setResolvedModelUrl(modelUrl);
      } else {
        // It's a require() - resolve to local URI
        const asset = Asset.fromModule(modelUrl);
        await asset.downloadAsync();
        setResolvedModelUrl(asset.localUri || asset.uri);
      }
    };
    resolveAsset();
  }, [modelUrl]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => enableInteraction,
      onMoveShouldSetPanResponder: () => enableInteraction,
      onPanResponderMove: (evt, gestureState) => {
        // Update rotation based on gesture
        const rotationSpeed = 0.01;
        rotation.y += gestureState.dx * rotationSpeed;
        rotation.x += gestureState.dy * rotationSpeed;

        // Send rotation update to WebView
        // This would require message passing to WebView
      },
      onPanResponderRelease: () => {
        // Optional: add momentum or snap back
      },
    })
  ).current;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <style>
          body {
            margin: 0;
            padding: 0;
            overflow: hidden;
            background: transparent;
            touch-action: none;
          }
          #canvas {
            width: 100%;
            height: 100%;
            display: block;
          }
        </style>
      </head>
      <body>
        <canvas id="canvas"></canvas>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
        <script>
          let scene, camera, renderer, model, controls;
          const autoRotate = ${autoRotate};
          const enableInteraction = ${enableInteraction};
          const cameraDistance = ${cameraDistance};
          let isDragging = false;

          function init() {
            const canvas = document.getElementById('canvas');

            // Scene
            scene = new THREE.Scene();

            // Camera - positioned to show full body (no platform)
            camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
            camera.position.set(0, 0.6, cameraDistance);
            camera.lookAt(0, 0.6, 0);

            // Renderer with better quality
            renderer = new THREE.WebGLRenderer({
              canvas: canvas,
              antialias: true,
              alpha: true,
              powerPreference: "high-performance"
            });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.setClearColor(0x000000, 0);
            renderer.outputEncoding = THREE.sRGBEncoding;
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;

            // Enhanced Lighting Setup
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
            scene.add(ambientLight);

            // Key light
            const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
            keyLight.position.set(5, 10, 7.5);
            keyLight.castShadow = true;
            keyLight.shadow.mapSize.width = 2048;
            keyLight.shadow.mapSize.height = 2048;
            scene.add(keyLight);

            // Fill light
            const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
            fillLight.position.set(-5, 5, -5);
            scene.add(fillLight);

            // Rim light for depth
            const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
            rimLight.position.set(0, 5, -10);
            scene.add(rimLight);

            // Point light for highlights
            const pointLight = new THREE.PointLight(0xffffff, 0.5);
            pointLight.position.set(0, 2, 2);
            scene.add(pointLight);

            // NO PLATFORM - Character only as requested

            // Orbit Controls (if interaction enabled)
            if (enableInteraction) {
              controls = new THREE.OrbitControls(camera, renderer.domElement);
              controls.enableDamping = true;
              controls.dampingFactor = 0.05;
              controls.minDistance = 1.5;
              controls.maxDistance = 5;
              controls.maxPolarAngle = Math.PI / 1.5;
              controls.target.set(0, 0.6, 0);
              controls.autoRotate = false;
              controls.autoRotateSpeed = 2.0;
            }

            // Load model with progress
            const loader = new THREE.GLTFLoader();
            loader.load(
              '${resolvedModelUrl}',
              function (gltf) {
                model = gltf.scene;

                // Enable shadows
                model.traverse((child) => {
                  if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                  }
                });

                // Center and scale the model to show full body
                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                // Scale to fit nicely on platform
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 1.6 / maxDim;
                model.scale.setScalar(scale);

                // Position model centered (no platform needed)
                model.position.x = -center.x * scale;
                model.position.y = -center.y * scale;
                model.position.z = -center.z * scale;

                scene.add(model);
              },
              function (xhr) {
                console.log((xhr.loaded / xhr.total * 100) + '% loaded');
              },
              function (error) {
                console.error('Error loading model:', error);
              }
            );

            // Handle window resize
            window.addEventListener('resize', onWindowResize, false);

            // Start animation
            animate();
          }

          function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
          }

          let time = 0;
          function animate() {
            requestAnimationFrame(animate);
            time += 0.016; // ~60fps

            // Auto-rotate model (not camera)
            if (model && autoRotate && !isDragging) {
              model.rotation.y += 0.005;
            }

            // Update controls if enabled
            if (controls && enableInteraction) {
              controls.update();
            }

            renderer.render(scene, camera);
          }

          // Touch event tracking
          if (enableInteraction) {
            document.addEventListener('touchstart', () => isDragging = true);
            document.addEventListener('touchend', () => isDragging = false);
            document.addEventListener('mousedown', () => isDragging = true);
            document.addEventListener('mouseup', () => isDragging = false);
          }

          // Initialize when page loads
          init();
        </script>
      </body>
    </html>
  `;

  if (!resolvedModelUrl) {
    return <View style={[styles.container, style]} />;
  }

  return (
    <View style={[styles.container, style]} {...(enableInteraction ? panResponder.panHandlers : {})}>
      <WebView
        key={webViewKey}
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        bounces={false}
        scalesPageToFit={false}
        androidLayerType="hardware"
        originWhitelist={['*']}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        cacheEnabled={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  webview: {
    backgroundColor: 'transparent',
  },
});
