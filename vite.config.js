import {defineConfig} from 'vite';

// Keep stable engine dependencies separate from frequently updated gameplay.
// The title still lazy-loads the gameplay entry, so these are not title assets.
export default defineConfig({
 build:{rollupOptions:{output:{manualChunks(id){
  if(id.includes('/node_modules/three/build/three.core.js'))return 'voxel-core';
  if(id.includes('/node_modules/three/'))return 'voxel-renderer';
 }}}}
});
