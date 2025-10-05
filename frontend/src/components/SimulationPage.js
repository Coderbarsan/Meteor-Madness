import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Calculator, 
  Globe, 
  Zap, 
  AlertTriangle,
  MapPin,
  Search,
  Play,
  BarChart3,
  Waves,
  Thermometer,
  Skull,
  Mountain
} from 'lucide-react';
import { toast } from "sonner";
import axios from 'axios';
import Map3D from './Map3D';
import Map2D from './Map2D';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SimulationPage = () => {
  const [viewMode, setViewMode] = useState('2d');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResults, setSimulationResults] = useState(null);
  const [neoData, setNeoData] = useState(null);
  const [asteroidParams, setAsteroidParams] = useState({
    diameter: [100],
    velocity: [20],
    density: [3000],
    angle: [45]
  });

  useEffect(() => {
    fetchNEOData();
  }, []);

  const fetchNEOData = async () => {
    try {
      const response = await axios.get(`${API}/neo-data`);
      setNeoData(response.data);
      toast.success("NASA NEO data loaded successfully");
    } catch (error) {
      console.error('Failed to fetch NEO data:', error);
      toast.error("Failed to load NASA data");
    }
  };

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    toast.info(`Location selected: ${location.name || 'Custom Location'}`);
  };

  const handleSearch = async (query) => {
    if (!query.trim()) return;
    
    setSearchQuery(query);
    
    // Simple location database for common cities
    const locationDB = {
      'new york': { lat: 40.7128, lng: -74.0060, name: 'New York City, USA' },
      'london': { lat: 51.5074, lng: -0.1278, name: 'London, UK' },
      'tokyo': { lat: 35.6762, lng: 139.6503, name: 'Tokyo, Japan' },
      'paris': { lat: 48.8566, lng: 2.3522, name: 'Paris, France' },
      'sydney': { lat: -33.8688, lng: 151.2093, name: 'Sydney, Australia' },
      'mumbai': { lat: 19.0760, lng: 72.8777, name: 'Mumbai, India' },
      'moscow': { lat: 55.7558, lng: 37.6173, name: 'Moscow, Russia' },
      'beijing': { lat: 39.9042, lng: 116.4074, name: 'Beijing, China' },
      'dubai': { lat: 25.2048, lng: 55.2708, name: 'Dubai, UAE' },
      'los angeles': { lat: 34.0522, lng: -118.2437, name: 'Los Angeles, USA' },
      'berlin': { lat: 52.5200, lng: 13.4050, name: 'Berlin, Germany' },
      'cairo': { lat: 30.0444, lng: 31.2357, name: 'Cairo, Egypt' },
      'rio de janeiro': { lat: -22.9068, lng: -43.1729, name: 'Rio de Janeiro, Brazil' },
      'cape town': { lat: -33.9249, lng: 18.4241, name: 'Cape Town, South Africa' }
    };
    
    const searchKey = query.toLowerCase().trim();
    const location = locationDB[searchKey];
    
    if (location) {
      handleLocationSelect(location);
      toast.success(`Found location: ${location.name}`);
    } else {
      // Try to parse coordinates
      const coordMatch = query.match(/(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
      if (coordMatch) {
        const lat = parseFloat(coordMatch[1]);
        const lng = parseFloat(coordMatch[2]);
        
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          const location = {
            lat: lat,
            lng: lng,
            name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
          };
          handleLocationSelect(location);
          toast.success(`Location set to coordinates: ${location.name}`);
        } else {
          toast.error('Invalid coordinates. Latitude must be -90 to 90, longitude -180 to 180');
        }
      } else {
        toast.error(`Location "${query}" not found. Try: New York, London, Tokyo, or coordinates like "40.7,-74.0"`);
      }
    }
  };

  const runSimulation = async () => {
    if (!selectedLocation) {
      toast.error("Please select a location first");
      return;
    }

    setIsSimulating(true);
    
    try {
      const simulationData = {
        diameter: asteroidParams.diameter[0],
        velocity: asteroidParams.velocity[0],
        density: asteroidParams.density[0],
        angle: asteroidParams.angle[0]
      };

      const locationData = {
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
        location_name: selectedLocation.name || `${selectedLocation.lat.toFixed(2)}, ${selectedLocation.lng.toFixed(2)}`
      };

      const response = await axios.post(`${API}/simulate-impact`, simulationData, {
        params: locationData
      });

      setSimulationResults(response.data);
      toast.success("Impact simulation completed!");
      
    } catch (error) {
      console.error('Simulation failed:', error);
      toast.error("Simulation failed. Please try again.");
    } finally {
      setIsSimulating(false);
    }
  };

  const getDangerLevel = (results) => {
    if (!results) return 'unknown';
    const magnitude = results.results.seismic_magnitude;
    if (magnitude > 8) return 'catastrophic';
    if (magnitude > 6) return 'severe';
    if (magnitude > 4) return 'moderate';
    return 'low';
  };

  const getDangerColor = (level) => {
    switch (level) {
      case 'catastrophic': return 'bg-red-500';
      case 'severe': return 'bg-orange-500';
      case 'moderate': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const formatNumber = (num) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toLocaleString();
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="gaming-title text-4xl md:text-6xl mb-4">
            Impact Simulation
          </h1>
          <p className="gaming-subtitle text-lg max-w-3xl mx-auto">
            Simulate asteroid impacts using real NASA data and advanced physics calculations. 
            Select a location and customize asteroid parameters to see the potential effects.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Control Panel */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="lg:col-span-1"
          >
            <Card className="hover-card h-fit">
              <CardHeader>
                <CardTitle className="gaming-title text-xl flex items-center">
                  <Calculator className="mr-2 h-5 w-5 text-blue-400" />
                  Simulation Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Selected Location Display */}
                {selectedLocation && (
                  <div className="space-y-2">
                    <Label className="text-white">Selected Location</Label>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      <MapPin className="mr-1 h-3 w-3" />
                      {selectedLocation.name || `${selectedLocation.lat.toFixed(2)}, ${selectedLocation.lng.toFixed(2)}`}
                    </Badge>
                  </div>
                )}

                {/* Asteroid Parameters */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-white mb-2 block">
                      Diameter: {asteroidParams.diameter[0]} meters
                    </Label>
                    <Slider
                      value={asteroidParams.diameter}
                      onValueChange={(value) => setAsteroidParams(prev => ({ ...prev, diameter: value }))}
                      max={1000}
                      min={10}
                      step={10}
                      data-testid="diameter-slider"
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>10m</span>
                      <span>1000m</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-white mb-2 block">
                      Velocity: {asteroidParams.velocity[0]} km/s
                    </Label>
                    <Slider
                      value={asteroidParams.velocity}
                      onValueChange={(value) => setAsteroidParams(prev => ({ ...prev, velocity: value }))}
                      max={70}
                      min={5}
                      step={1}
                      data-testid="velocity-slider"
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>5 km/s</span>
                      <span>70 km/s</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-white mb-2 block">
                      Density: {asteroidParams.density[0]} kg/m³
                    </Label>
                    <Slider
                      value={asteroidParams.density}
                      onValueChange={(value) => setAsteroidParams(prev => ({ ...prev, density: value }))}
                      max={8000}
                      min={1000}
                      step={100}
                      data-testid="density-slider"
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>1000 kg/m³</span>
                      <span>8000 kg/m³</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-white mb-2 block">
                      Impact Angle: {asteroidParams.angle[0]}°
                    </Label>
                    <Slider
                      value={asteroidParams.angle}
                      onValueChange={(value) => setAsteroidParams(prev => ({ ...prev, angle: value }))}
                      max={90}
                      min={15}
                      step={5}
                      data-testid="angle-slider"
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>15°</span>
                      <span>90°</span>
                    </div>
                  </div>
                </div>

                {/* Run Simulation Button */}
                <Button 
                  onClick={runSimulation}
                  disabled={!selectedLocation || isSimulating}
                  data-testid="run-simulation-btn"
                  className="w-full glow-button"
                >
                  {isSimulating ? (
                    <>
                      <div className="loading-spinner mr-2 h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                      Simulating...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Run Simulation
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* NASA Data */}
            {neoData && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="mt-6"
              >
                <Card className="hover-card">
                  <CardHeader>
                    <CardTitle className="gaming-title text-lg flex items-center">
                      <Globe className="mr-2 h-4 w-4 text-blue-400" />
                      NASA NEO Data
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total NEOs:</span>
                        <span className="text-white">{neoData.page?.total_elements || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">This Page:</span>
                        <span className="text-white">{neoData.near_earth_objects?.length || 0}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>

          {/* Map Display */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="lg:col-span-2"
          >
            <Card className="hover-card h-full">
              <CardHeader>
                <div className="flex justify-between items-center mb-4">
                  <CardTitle className="gaming-title text-xl flex items-center">
                    <Globe className="mr-2 h-5 w-5 text-blue-400" />
                    Impact Location
                  </CardTitle>
                  <Tabs value={viewMode} onValueChange={setViewMode}>
                    <TabsList className="bg-white/10">
                      <TabsTrigger 
                        value="2d" 
                        data-testid="2d-map-tab"
                        className="data-[state=active]:bg-blue-600"
                      >
                        2D Map
                      </TabsTrigger>
                      <TabsTrigger 
                        value="3d" 
                        data-testid="3d-map-tab"
                        className="data-[state=active]:bg-blue-600"
                      >
                        3D Globe
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                
                {/* Location Search - Above the map */}
                <div className="space-y-2 mb-4">
                  <Label className="text-white">Search Location</Label>
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Enter city name or coordinates (lat, lng)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                      data-testid="location-search-input"
                      className="bg-white/10 border-white/20 text-white placeholder-white/50"
                    />
                    <Button 
                      onClick={() => handleSearch(searchQuery)}
                      data-testid="search-location-btn"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>
                  {selectedLocation && (
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      <MapPin className="mr-1 h-3 w-3" />
                      {selectedLocation.name || `${selectedLocation.lat.toFixed(2)}, ${selectedLocation.lng.toFixed(2)}`}
                    </Badge>
                  )}
                  <p className="text-xs text-gray-400">
                    Try: "New York", "Tokyo", "London" or coordinates like "40.7, -74.0"
                  </p>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-96 md:h-[500px] relative">
                  {viewMode === '2d' ? (
                    <Map2D 
                      onLocationSelect={handleLocationSelect}
                      selectedLocation={selectedLocation}
                      simulationResults={simulationResults}
                    />
                  ) : (
                    <Map3D 
                      onLocationSelect={handleLocationSelect}
                      selectedLocation={selectedLocation}
                      simulationResults={simulationResults}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Simulation Results */}
        {simulationResults && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mt-12"
          >
            <Card className="hover-card">
              <CardHeader>
                <CardTitle className="gaming-title text-2xl flex items-center">
                  <BarChart3 className="mr-2 h-6 w-6 text-blue-400" />
                  Impact Analysis Results
                  <Badge className={`ml-4 ${getDangerColor(getDangerLevel(simulationResults))}`}>
                    {getDangerLevel(simulationResults).toUpperCase()}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Energy & TNT Equivalent */}
                  <div className="text-center">
                    <Zap className="h-8 w-8 mx-auto mb-2 text-yellow-400" />
                    <div className="gaming-title text-lg text-white">
                      {formatNumber(simulationResults.results.tnt_equivalent_tons)} TNT
                    </div>
                    <div className="text-sm text-gray-400">TNT Equivalent (tons)</div>
                  </div>

                  {/* Crater Size */}
                  <div className="text-center">
                    <Mountain className="h-8 w-8 mx-auto mb-2 text-orange-400" />
                    <div className="gaming-title text-lg text-white">
                      {Math.round(simulationResults.results.crater_diameter_meters)} m
                    </div>
                    <div className="text-sm text-gray-400">Crater Diameter</div>
                  </div>

                  {/* Seismic Magnitude */}
                  <div className="text-center">
                    <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-400" />
                    <div className="gaming-title text-lg text-white">
                      {simulationResults.results.seismic_magnitude}
                    </div>
                    <div className="text-sm text-gray-400">Richter Magnitude</div>
                  </div>

                  {/* Casualties */}
                  <div className="text-center">
                    <Skull className="h-8 w-8 mx-auto mb-2 text-purple-400" />
                    <div className="gaming-title text-lg text-white">
                      {formatNumber(Math.round(simulationResults.results.casualty_estimate))}
                    </div>
                    <div className="text-sm text-gray-400">Estimated Casualties</div>
                  </div>
                </div>

                {/* Detailed Effects */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Tsunami Risk */}
                  <Card className="bg-white/5">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <Waves className="mr-2 h-5 w-5 text-blue-400" />
                        Tsunami Risk
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Risk Level:</span>
                          <Badge className={
                            simulationResults.results.tsunami.risk === 'high' ? 'bg-red-500' :
                            simulationResults.results.tsunami.risk === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                          }>
                            {simulationResults.results.tsunami.risk.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Wave Height:</span>
                          <span>{simulationResults.results.tsunami.wave_height} m</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Atmospheric Effects */}
                  <Card className="bg-white/5">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <Thermometer className="mr-2 h-5 w-5 text-orange-400" />
                        Atmospheric Effects
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Temperature Drop:</span>
                          <span>{simulationResults.results.atmospheric_effects.temperature_drop_celsius}°C</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duration:</span>
                          <span>{simulationResults.results.atmospheric_effects.duration_years} years</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dust Ejected:</span>
                          <span>{formatNumber(simulationResults.results.atmospheric_effects.dust_ejected_tons)} tons</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SimulationPage;