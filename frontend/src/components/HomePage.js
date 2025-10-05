import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Telescope, 
  Shield, 
  Gamepad2, 
  Zap,
  Globe,
  Calculator,
  Target,
  TrendingUp
} from 'lucide-react';
import * as THREE from 'three';

const HomePage = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    // Three.js Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current?.appendChild(renderer.domElement);

    // Create Stars
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({ 
      color: 0xffffff, 
      size: 1,
      transparent: true,
      opacity: 0.8
    });

    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
      starsVertices.push(
        (Math.random() - 0.5) * 2000,
        (Math.random() - 0.5) * 2000,
        (Math.random() - 0.5) * 2000
      );
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Create Rotating Asteroid
    const asteroidGeometry = new THREE.SphereGeometry(2, 32, 32);
    const asteroidMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x8B4513,
      wireframe: true,
      transparent: true,
      opacity: 0.7
    });
    const asteroid = new THREE.Mesh(asteroidGeometry, asteroidMaterial);
    asteroid.position.set(10, 0, -20);
    scene.add(asteroid);

    // Create Earth
    const earthGeometry = new THREE.SphereGeometry(3, 32, 32);
    const earthMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x4169E1,
      wireframe: true,
      transparent: true,
      opacity: 0.6
    });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.position.set(-15, 0, -30);
    scene.add(earth);

    camera.position.z = 5;

    // Animation Loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      stars.rotation.x += 0.0005;
      stars.rotation.y += 0.0005;
      
      asteroid.rotation.x += 0.01;
      asteroid.rotation.y += 0.01;
      
      earth.rotation.y += 0.005;
      
      renderer.render(scene, camera);
    };
    animate();

    // Handle Resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  const features = [
    {
      icon: Telescope,
      title: "Impact Simulation",
      description: "Visualize asteroid impacts with real NASA data and advanced physics calculations",
      link: "/simulation",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: Shield,
      title: "Defense Strategies",
      description: "Explore mitigation techniques like kinetic impactors and gravity tractors",
      link: "/defense",
      gradient: "from-green-500 to-emerald-500"
    },
    {
      icon: Gamepad2,
      title: "Defend Earth Game",
      description: "Test your skills in our asteroid defense game with missiles and strategy",
      link: "/game",
      gradient: "from-purple-500 to-pink-500"
    }
  ];

  const stats = [
    { icon: Globe, label: "Known NEOs", value: "34,000+" },
    { icon: Calculator, label: "Simulations Run", value: "15,420" },
    { icon: Target, label: "Deflection Success", value: "89%" },
    { icon: TrendingUp, label: "Risk Reduction", value: "94%" }
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Three.js Background */}
      <div ref={mountRef} className="fixed inset-0 z-0" />
      
      {/* Space Background Effects */}
      <div className="space-bg">
        <div className="stars"></div>
        <div className="floating-stars"></div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="mb-12"
          >
            <h1 className="gaming-title text-5xl md:text-7xl lg:text-8xl mb-6">
              WANT TO DEFEND THE EARTH?
            </h1>
            <p className="gaming-subtitle text-xl md:text-2xl mb-8 max-w-4xl mx-auto">
              Unleash yourself and dive into the meteor world to expand your knowledge
            </p>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link to="/simulation">
                <Button 
                  className="glow-button text-lg px-8 py-4"
                  data-testid="start-simulation-btn"
                >
                  <Zap className="mr-2 h-5 w-5" />
                  Start Simulation
                </Button>
              </Link>
              <Link to="/game">
                <Button 
                  variant="outline" 
                  className="text-lg px-8 py-4 border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-black"
                  data-testid="play-game-btn"
                >
                  <Gamepad2 className="mr-2 h-5 w-5" />
                  Play Game
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="gaming-title text-4xl md:text-5xl mb-4">
              Asteroid Defense Systems
            </h2>
            <p className="gaming-subtitle text-lg max-w-3xl mx-auto">
              Comprehensive tools for understanding, simulating, and defending against asteroid threats
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.8 }}
                whileHover={{ 
                  scale: 1.05,
                  rotateY: 5,
                  rotateX: 5
                }}
                className="card-3d"
              >
                <Link to={feature.link}>
                  <Card className="hover-card h-full cursor-pointer group">
                    <CardContent className="p-8 text-center">
                      <div className={`
                        inline-flex p-4 rounded-full mb-6 bg-gradient-to-r ${feature.gradient}
                        group-hover:scale-110 transition-transform duration-300
                      `}>
                        <feature.icon className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="gaming-title text-xl mb-4">
                        {feature.title}
                      </h3>
                      <p className="gaming-subtitle text-sm">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="gaming-title text-3xl md:text-4xl mb-4">
              Mission Statistics
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="text-center"
              >
                <Card className="hover-card pulse-glow">
                  <CardContent className="p-6">
                    <stat.icon className="h-8 w-8 mx-auto mb-4 text-blue-400" />
                    <div className="gaming-title text-2xl md:text-3xl mb-2 text-white">
                      {stat.value}
                    </div>
                    <div className="gaming-subtitle text-sm">
                      {stat.label}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Card className="hover-card">
              <CardContent className="p-12">
                <h2 className="gaming-title text-3xl md:text-4xl mb-6">
                  Ready to Save Earth?
                </h2>
                <p className="gaming-subtitle text-lg mb-8">
                  Join the mission to understand and defend against asteroid threats. 
                  Use real NASA data, advanced simulations, and strategic gameplay.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/simulation">
                    <Button 
                      className="glow-button"
                      data-testid="explore-simulations-btn"
                    >
                      Explore Simulations
                    </Button>
                  </Link>
                  <Link to="/defense">
                    <Button 
                      variant="outline"
                      className="border-green-400 text-green-400 hover:bg-green-400 hover:text-black"
                      data-testid="learn-defense-btn"
                    >
                      Learn Defense Strategies
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;