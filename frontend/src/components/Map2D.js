import React, { useEffect, useRef, useState } from 'react';

const Map2D = ({ onLocationSelect, selectedLocation, simulationResults }) => {
  const mapContainer = useRef(null);
  const canvasRef = useRef(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [lng, setLng] = useState(0);
  const [lat, setLat] = useState(0);
  const [zoom] = useState(1);

  useEffect(() => {
    createInteractiveMap();
    
    return () => {
      // Cleanup if needed
    };
  }, []);

  const createInteractiveMap = () => {
    const container = mapContainer.current;
    if (!container) return;

    // Clear container
    container.innerHTML = '';

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.cursor = 'crosshair';
    canvas.style.borderRadius = '16px';
    
    container.appendChild(canvas);
    canvasRef.current = canvas;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      drawWorldMap();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Handle clicks
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Convert screen coordinates to lat/lng
      const lng = ((x / canvas.width) * 360) - 180;
      const lat = 90 - ((y / canvas.height) * 180);

      setSelectedMarker({ x, y });
      setLng(lng);
      setLat(lat);

      // Draw the map with the new marker
      drawWorldMap();

      // Call parent callback
      onLocationSelect({
        lat: lat,
        lng: lng,
        name: `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`
      });
    });

    drawWorldMap();
  };

  const createFallbackMap = () => {
    const container = mapContainer.current;
    container.innerHTML = `
      <div style="
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #0f3460 0%, #1a1a2e 50%, #000000 100%);
        position: relative;
        overflow: hidden;
        cursor: crosshair;
      ">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          color: white;
        ">
          <div style="font-size: 24px; margin-bottom: 10px;">🌍</div>
          <div style="font-size: 16px; opacity: 0.8;">Interactive Earth Map</div>
          <div style="font-size: 14px; opacity: 0.6; margin-top: 10px;">Click anywhere to select impact location</div>
        </div>
        <canvas id="fallback-map" style="width: 100%; height: 100%; position: absolute; top: 0; left: 0;"></canvas>
      </div>
    `;

    const canvas = container.querySelector('#fallback-map');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;

    // Draw world outline
    drawWorldMap(ctx, canvas.width, canvas.height);

    // Handle clicks
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Convert screen coordinates to lat/lng (simplified)
      const lng = ((x / canvas.width) * 360) - 180;
      const lat = 90 - ((y / canvas.height) * 180);

      // Clear previous marker
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawWorldMap(ctx, canvas.width, canvas.height);

      // Draw marker
      ctx.fillStyle = '#00d4ff';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 2 * Math.PI);
      ctx.fill();
      
      // Add glow effect
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#00d4ff';
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.shadowBlur = 0;

      onLocationSelect({
        lat: lat,
        lng: lng,
        name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`
      });
    });
  };

  const drawWorldMap = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#0f3460');
    gradient.addColorStop(0.5, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)';
    ctx.lineWidth = 1;
    
    // Latitude lines
    for (let i = 1; i < 6; i++) {
      const y = (height / 6) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // Longitude lines
    for (let i = 1; i < 8; i++) {
      const x = (width / 8) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Draw continents
    ctx.strokeStyle = '#00d4ff';
    ctx.fillStyle = 'rgba(0, 212, 255, 0.1)';
    ctx.lineWidth = 2;

    // North America
    ctx.beginPath();
    ctx.moveTo(width * 0.15, height * 0.25);
    ctx.lineTo(width * 0.3, height * 0.2);
    ctx.lineTo(width * 0.28, height * 0.35);
    ctx.lineTo(width * 0.25, height * 0.4);
    ctx.lineTo(width * 0.15, height * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // South America
    ctx.beginPath();
    ctx.moveTo(width * 0.22, height * 0.45);
    ctx.lineTo(width * 0.28, height * 0.45);
    ctx.lineTo(width * 0.26, height * 0.7);
    ctx.lineTo(width * 0.22, height * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Europe/Africa
    ctx.beginPath();
    ctx.moveTo(width * 0.45, height * 0.2);
    ctx.lineTo(width * 0.55, height * 0.25);
    ctx.lineTo(width * 0.52, height * 0.7);
    ctx.lineTo(width * 0.45, height * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Asia
    ctx.beginPath();
    ctx.moveTo(width * 0.55, height * 0.15);
    ctx.lineTo(width * 0.85, height * 0.2);
    ctx.lineTo(width * 0.8, height * 0.5);
    ctx.lineTo(width * 0.55, height * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Australia
    ctx.beginPath();
    ctx.moveTo(width * 0.75, height * 0.6);
    ctx.lineTo(width * 0.85, height * 0.62);
    ctx.lineTo(width * 0.82, height * 0.72);
    ctx.lineTo(width * 0.75, height * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw selected marker
    if (selectedMarker) {
      // Marker glow
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ff0080';
      
      // Outer ring
      ctx.strokeStyle = '#ff0080';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(selectedMarker.x, selectedMarker.y, 15, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Inner dot
      ctx.fillStyle = '#00d4ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00d4ff';
      ctx.beginPath();
      ctx.arc(selectedMarker.x, selectedMarker.y, 8, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.shadowBlur = 0;
    }

    // Draw impact radius if simulation results exist
    if (simulationResults && selectedMarker) {
      const radiusKm = simulationResults.results.damage_radius_km;
      // Approximate radius in pixels (very rough conversion)
      const radiusPixels = Math.min(100, radiusKm * 2);
      
      ctx.strokeStyle = 'rgba(255, 0, 128, 0.6)';
      ctx.fillStyle = 'rgba(255, 0, 128, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(selectedMarker.x, selectedMarker.y, radiusPixels, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  };

  useEffect(() => {
    if (selectedLocation && map.current && map.current.getSource) {
      // Update marker position if location was set externally
      if (marker.current) {
        marker.current.setLngLat([selectedLocation.lng, selectedLocation.lat]);
      } else {
        marker.current = new mapboxgl.Marker({
          color: '#00d4ff',
          scale: 1.2
        })
          .setLngLat([selectedLocation.lng, selectedLocation.lat])
          .addTo(map.current);
      }

      // Add impact radius if simulation results exist
      if (simulationResults) {
        const radius = simulationResults.results.damage_radius_km * 1000; // Convert to meters
        
        if (map.current.getSource('impact-radius')) {
          map.current.removeLayer('impact-radius');
          map.current.removeSource('impact-radius');
        }

        map.current.addSource('impact-radius', {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [selectedLocation.lng, selectedLocation.lat]
            }
          }
        });

        map.current.addLayer({
          id: 'impact-radius',
          type: 'circle',
          source: 'impact-radius',
          paint: {
            'circle-radius': {
              stops: [
                [0, 0],
                [20, radius / 100]
              ],
              base: 2
            },
            'circle-color': '#ff0080',
            'circle-opacity': 0.3,
            'circle-stroke-color': '#ff0080',
            'circle-stroke-width': 2,
            'circle-stroke-opacity': 0.8
          }
        });
      }
    }
  }, [selectedLocation, simulationResults]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="mapbox-container w-full h-full" />
      
      {/* Map Controls */}
      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md rounded-lg p-3 text-white text-sm">
        <div className="gaming-title text-xs mb-1">COORDINATES</div>
        <div>Lat: {lat}</div>
        <div>Lng: {lng}</div>
        <div>Zoom: {zoom}</div>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-lg p-3 text-white text-sm text-center">
        <div className="gaming-subtitle">
          Click anywhere on the map to select an impact location
        </div>
      </div>

      {/* Legend */}
      {simulationResults && (
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md rounded-lg p-3 text-white text-sm">
          <div className="gaming-title text-xs mb-2">IMPACT ZONE</div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-pink-500/50 border-2 border-pink-500"></div>
            <span>Damage Radius: {simulationResults.results.damage_radius_km} km</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Map2D;