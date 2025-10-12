import React from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface ModelViewerProps {
  modelUrl: string;
  style?: any;
  autoRotate?: boolean;
}

export const ModelViewer: React.FC<ModelViewerProps> = ({
  modelUrl,
  style,
  autoRotate = true,
}) => {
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
        <script>
          let scene, camera, renderer, model;
          const autoRotate = ${autoRotate};

          function init() {
            const canvas = document.getElementById('canvas');

            // Scene
            scene = new THREE.Scene();

            // Camera - positioned to show full body
            camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
            camera.position.set(0, 0.9, 2.8);
            camera.lookAt(0, 0.5, 0);

            // Renderer
            renderer = new THREE.WebGLRenderer({
              canvas: canvas,
              antialias: true,
              alpha: true
            });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.setClearColor(0x000000, 0);
            renderer.outputEncoding = THREE.sRGBEncoding;

            // Lights
            const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
            scene.add(ambientLight);

            const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
            directionalLight1.position.set(5, 10, 7.5);
            scene.add(directionalLight1);

            const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
            directionalLight2.position.set(-5, 5, -5);
            scene.add(directionalLight2);

            const pointLight = new THREE.PointLight(0xffffff, 0.5);
            pointLight.position.set(0, 2, 2);
            scene.add(pointLight);

            // Add circular platform
            const platformGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.05, 32);
            const platformMaterial = new THREE.MeshStandardMaterial({
              color: 0x3a7ca5,
              metalness: 0.3,
              roughness: 0.7
            });
            const platform = new THREE.Mesh(platformGeometry, platformMaterial);
            platform.position.y = -1;
            scene.add(platform);

            // Add platform glow ring
            const ringGeometry = new THREE.RingGeometry(0.8, 0.85, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
              color: 0x00d9ff,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.6
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = -Math.PI / 2;
            ring.position.y = -0.97;
            scene.add(ring);

            // Load model
            const loader = new THREE.GLTFLoader();
            loader.load(
              '${modelUrl}',
              function (gltf) {
                model = gltf.scene;

                // Center and scale the model to show full body
                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                // Scale to fit nicely on platform
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 1.6 / maxDim;
                model.scale.setScalar(scale);

                // Position on platform - feet at platform level
                model.position.x = -center.x * scale;
                model.position.y = -box.min.y * scale - 1;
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

          function animate() {
            requestAnimationFrame(animate);

            if (model && autoRotate) {
              model.rotation.y += 0.005;
            }

            renderer.render(scene, camera);
          }

          // Initialize when page loads
          init();
        </script>
      </body>
    </html>
  `;

  return (
    <View style={[styles.container, style]}>
      <WebView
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
        cacheEnabled={false}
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
