import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere, Text, Html } from '@react-three/drei';
import * as THREE from 'three';

const Earth = ({ onLocationSelect, selectedLocation, simulationResults }) => {
  const earthRef = useRef();
  const impactMarkerRef = useRef();
  const [hovered, setHovered] = useState(false);
  const { camera, raycaster, mouse, gl } = useThree();

  // Rotate Earth
  useFrame((state) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.002;
    }
  });

  const handleEarthClick = (event) => {
    event.stopPropagation();
    
    // Get the intersection point on the sphere
    const intersectionPoint = event.point;
    
    // Convert 3D coordinates to lat/lng
    const lat = Math.asin(intersectionPoint.y / 5) * (180 / Math.PI);
    const lng = Math.atan2(intersectionPoint.z, intersectionPoint.x) * (180 / Math.PI);

    onLocationSelect({
      lat: lat,
      lng: lng,
      name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
      point3D: intersectionPoint
    });
  };

  // Convert lat/lng to 3D coordinates on sphere
  const latLngTo3D = (lat, lng, radius = 5) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    
    return {
      x: -(radius * Math.sin(phi) * Math.cos(theta)),
      y: radius * Math.cos(phi),
      z: radius * Math.sin(phi) * Math.sin(theta)
    };
  };

  return (
    <group>
      {/* Earth */}
      <Sphere
        ref={earthRef}
        args={[5, 64, 64]}
        onClick={handleEarthClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered ? '#4169E1' : '#2E8B57'}
          wireframe={true}
          transparent={true}
          opacity={0.7}
        />
      </Sphere>

      {/* Atmosphere */}
      <Sphere args={[5.2, 32, 32]}>
        <meshBasicMaterial
          color="#87CEEB"
          transparent={true}
          opacity={0.1}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Impact Marker */}
      {selectedLocation && selectedLocation.point3D && (
        <group>
          <Sphere
            ref={impactMarkerRef}
            position={[
              selectedLocation.point3D.x * 1.01,
              selectedLocation.point3D.y * 1.01,
              selectedLocation.point3D.z * 1.01
            ]}
            args={[0.1, 16, 16]}
          >
            <meshBasicMaterial color="#00d4ff" />
          </Sphere>
          
          {/* Impact Marker Glow */}
          <Sphere
            position={[
              selectedLocation.point3D.x * 1.01,
              selectedLocation.point3D.y * 1.01,
              selectedLocation.point3D.z * 1.01
            ]}
            args={[0.2, 16, 16]}
          >
            <meshBasicMaterial
              color="#00d4ff"
              transparent={true}
              opacity={0.3}
            />
          </Sphere>

          {/* Location Label */}
          <Html
            position={[
              selectedLocation.point3D.x * 1.3,
              selectedLocation.point3D.y * 1.3,
              selectedLocation.point3D.z * 1.3
            ]}
          >
            <div className="bg-black/80 backdrop-blur-md rounded px-2 py-1 text-white text-xs whitespace-nowrap">
              {selectedLocation.name}
            </div>
          </Html>
        </group>
      )}

      {/* Impact Zone */}
      {simulationResults && selectedLocation && selectedLocation.point3D && (
        <Sphere
          position={[
            selectedLocation.point3D.x * 1.005,
            selectedLocation.point3D.y * 1.005,
            selectedLocation.point3D.z * 1.005
          ]}
          args={[Math.min(1, simulationResults.results.damage_radius_km / 100), 16, 16]}
        >
          <meshBasicMaterial
            color="#ff0080"
            transparent={true}
            opacity={0.4}
          />
        </Sphere>
      )}

      {/* Orbital Path Visualization */}
      <group>
        {/* Asteroid Trajectory */}
        <mesh>
          <torusGeometry args={[8, 0.02, 8, 100]} />
          <meshBasicMaterial color="#ff6600" transparent opacity={0.3} />
        </mesh>
      </group>
    </group>
  );
};

const FloatingAsteroid = () => {
  const asteroidRef = useRef();
  
  useFrame((state) => {
    if (asteroidRef.current) {
      asteroidRef.current.rotation.x += 0.01;
      asteroidRef.current.rotation.y += 0.005;
      asteroidRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.5;
    }
  });

  return (
    <Sphere
      ref={asteroidRef}
      position={[12, 3, 8]}
      args={[0.5, 16, 16]}
    >
      <meshStandardMaterial
        color="#8B4513"
        wireframe={true}
        transparent={true}
        opacity={0.8}
      />
    </Sphere>
  );
};

const StarsField = () => {
  const starsRef = useRef();
  
  useFrame(() => {
    if (starsRef.current) {
      starsRef.current.rotation.y += 0.0001;
    }
  });

  // Generate star positions
  const starPositions = [];
  for (let i = 0; i < 1000; i++) {
    const radius = 50 + Math.random() * 50;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    
    starPositions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={starPositions.length / 3}
          array={new Float32Array(starPositions)}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.5}
        color="#ffffff"
        transparent
        opacity={0.8}
      />
    </points>
  );
};

const Map3D = ({ onLocationSelect, selectedLocation, simulationResults }) => {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-slate-900 via-blue-900 to-black">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        {/* Stars */}
        <StarsField />

        {/* Earth */}
        <Earth 
          onLocationSelect={onLocationSelect}
          selectedLocation={selectedLocation}
          simulationResults={simulationResults}
        />

        {/* Floating Asteroid */}
        <FloatingAsteroid />

        {/* Controls */}
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          enableRotate={true}
          zoomSpeed={0.6}
          panSpeed={0.5}
          rotateSpeed={0.4}
        />

        {/* Info Display */}
        <Html position={[-8, 6, 0]}>
          <div className="bg-black/60 backdrop-blur-md rounded-lg p-3 text-white text-sm max-w-xs">
            <div className="gaming-title text-xs mb-2">3D EARTH MODEL</div>
            <div className="gaming-subtitle text-xs space-y-1">
              <div>• Rotate: Drag to rotate</div>
              <div>• Zoom: Mouse wheel</div>
              <div>• Click: Select impact location</div>
            </div>
          </div>
        </Html>

        {/* Simulation Info */}
        {simulationResults && (
          <Html position={[8, 6, 0]}>
            <div className="bg-black/80 backdrop-blur-md rounded-lg p-3 text-white text-sm max-w-xs">
              <div className="gaming-title text-xs mb-2">IMPACT ANALYSIS</div>
              <div className="gaming-subtitle text-xs space-y-1">
                <div>Magnitude: {simulationResults.results.seismic_magnitude}</div>
                <div>Crater: {Math.round(simulationResults.results.crater_diameter_meters)}m</div>
                <div className="text-pink-400">
                  Damage Zone: {simulationResults.results.damage_radius_km}km
                </div>
              </div>
            </div>
          </Html>
        )}
      </Canvas>

      {/* Instructions Overlay */}
      <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-lg p-3 text-white text-center">
        <div className="gaming-subtitle text-sm">
          Click on Earth to select an impact location • Use mouse to rotate and zoom
        </div>
      </div>
    </div>
  );
};

export default Map3D;