// Load the renderer only when exploration opens. The landing globe stays lightweight.
const WorldMap = (() => {
  const styleUrl = 'https://tiles.openfreemap.org/styles/positron';
  let library;

  function loadLibrary() {
    if (!library) {
      library = new Promise((resolve, reject) => {
        const stylesheet = document.createElement('link');
        stylesheet.rel = 'stylesheet';
        stylesheet.href = 'vendor/maplibre/maplibre-gl.css';
        document.head.append(stylesheet);
        const script = document.createElement('script');
        script.src = 'vendor/maplibre/maplibre-gl.js';
        script.onload = () => resolve(window.maplibregl);
        script.onerror = () => {
          script.remove();
          stylesheet.remove();
          reject(new Error('MapLibre unavailable'));
        };
        document.head.append(script);
      }).catch(error => {
        library = undefined;
        throw error;
      });
    }
    return library;
  }

  async function open(container, center, zoom) {
    const [renderer, response] = await Promise.all([
      loadLibrary(),
      fetch(styleUrl, {signal: AbortSignal.timeout(10_000)})
    ]);
    if (!response.ok) throw new Error('Map style unavailable');
    const style = await response.json();
    style.projection = {type: 'globe'};
    const map = new renderer.Map({
      container, style, center, zoom, minZoom: .6, maxZoom: 19,
      dragRotate: false, pitchWithRotate: false, touchPitch: false,
      attributionControl: {compact: true}
    });

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        map.remove();
        reject(new Error('Map tiles unavailable'));
      }, 12_000);
      map.once('load', () => {
        clearTimeout(timeout);
        resolve({map, Marker: renderer.Marker});
      });
    });
  }

  return {open};
})();
