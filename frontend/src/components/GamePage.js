import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Play, 
  Pause, 
  RotateCcw,
  Target,
  Zap,
  Trophy,
  Clock,
  Heart,
  Rocket,
  Crosshair,
  Star,
  Shield,
  TrendingUp,
  Award,
  Users
} from 'lucide-react';
import { toast } from "sonner";
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GamePage = () => {
  const [gameState, setGameState] = useState('menu'); // menu, playing, paused, gameOver
  const [playerName, setPlayerName] = useState('');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [asteroids, setAsteroids] = useState([]);
  const [missiles, setMissiles] = useState([]);
  const [explosions, setExplosions] = useState([]);
  const [gameSession, setGameSession] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [missileType, setMissileType] = useState('basic');
  const [missileCount, setMissileCount] = useState({ basic: 10, plasma: 5, nuclear: 2 });
  
  const gameLoopRef = useRef();
  const canvasRef = useRef();
  const gameAreaRef = useRef();

  // Missile types with different properties
  const missileTypes = {
    basic: { damage: 1, speed: 8, cost: 0, color: '#00d4ff', name: 'Basic Missile' },
    plasma: { damage: 2, speed: 12, cost: 100, color: '#ff6600', name: 'Plasma Missile' },
    nuclear: { damage: 5, speed: 6, cost: 500, color: '#ff0080', name: 'Nuclear Missile' }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      startGameLoop();
    } else {
      stopGameLoop();
    }
    
    return () => stopGameLoop();
  }, [gameState]);

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API}/game/leaderboard`);
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  const startGame = async () => {
    if (!playerName.trim()) {
      toast.error('Please enter your name to start playing');
      return;
    }

    try {
      const response = await axios.post(`${API}/game/start?player_name=${encodeURIComponent(playerName)}`);
      setGameSession(response.data);
      
      // Reset game state
      setScore(0);
      setLives(3);
      setTimeLeft(60);
      setAsteroids([]);
      setMissiles([]);
      setExplosions([]);
      setMissileCount({ basic: 10, plasma: 5, nuclear: 2 });
      
      setGameState('playing');
      toast.success('Game started! Defend Earth!');
    } catch (error) {
      console.error('Failed to start game:', error);
      toast.error('Failed to start game');
    }
  };

  const pauseGame = () => {
    setGameState('paused');
  };

  const resumeGame = () => {
    setGameState('playing');
  };

  const endGame = async () => {
    setGameState('gameOver');
    
    if (gameSession) {
      try {
        await axios.put(`${API}/game/${gameSession.id}/update`, null, {
          params: {
            score: score,
            asteroids_destroyed: Math.floor(score / 10),
            missiles_used: 17 - (missileCount.basic + missileCount.plasma + missileCount.nuclear),
            time_survived: 60 - timeLeft
          }
        });
        
        fetchLeaderboard();
        toast.success('Score saved to leaderboard!');
      } catch (error) {
        console.error('Failed to save score:', error);
      }
    }
  };

  const resetGame = () => {
    setGameState('menu');
    setScore(0);
    setLives(3);
    setTimeLeft(60);
    setAsteroids([]);
    setMissiles([]);
    setExplosions([]);
    setGameSession(null);
  };

  // Generate random asteroid
  const createAsteroid = () => {
    const size = Math.random() * 30 + 20;
    const speed = Math.random() * 2 + 1;
    const angle = Math.random() * Math.PI * 2;
    
    return {
      id: Date.now() + Math.random(),
      x: Math.random() * 800,
      y: -50,
      size,
      speed,
      angle,
      health: Math.ceil(size / 20),
      maxHealth: Math.ceil(size / 20),
      rotation: 0
    };
  };

  // Create missile
  const createMissile = (x, y, targetX, targetY) => {
    if (missileCount[missileType] <= 0) {
      toast.error(`No ${missileTypes[missileType].name}s remaining!`);
      return null;
    }

    const dx = targetX - x;
    const dy = targetY - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return {
      id: Date.now() + Math.random(),
      x,
      y,
      vx: (dx / distance) * missileTypes[missileType].speed,
      vy: (dy / distance) * missileTypes[missileType].speed,
      type: missileType,
      damage: missileTypes[missileType].damage
    };
  };

  // Create explosion
  const createExplosion = (x, y, size = 30) => {
    return {
      id: Date.now() + Math.random(),
      x,
      y,
      size,
      maxSize: size * 2,
      life: 30,
      maxLife: 30
    };
  };

  // Game loop
  const startGameLoop = () => {
    let lastTime = 0;
    let asteroidSpawnTimer = 0;
    let gameTimer = 0;

    const loop = (currentTime) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      
      if (gameState !== 'playing') return;

      // Update timers
      asteroidSpawnTimer += deltaTime;
      gameTimer += deltaTime;

      // Spawn asteroids
      if (asteroidSpawnTimer > 2000) {
        setAsteroids(prev => [...prev, createAsteroid()]);
        asteroidSpawnTimer = 0;
      }

      // Update game time
      if (gameTimer > 1000) {
        setTimeLeft(prev => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            endGame();
            return 0;
          }
          return newTime;
        });
        gameTimer = 0;
      }

      // Update asteroids
      setAsteroids(prev => prev.map(asteroid => ({
        ...asteroid,
        y: asteroid.y + asteroid.speed,
        x: asteroid.x + Math.sin(asteroid.angle) * 0.5,
        rotation: asteroid.rotation + 0.02
      })).filter(asteroid => {
        if (asteroid.y > 600) {
          // Asteroid reached bottom - lose a life
          setLives(lives => {
            const newLives = lives - 1;
            if (newLives <= 0) {
              endGame();
            }
            return newLives;
          });
          return false;
        }
        return asteroid.health > 0;
      }));

      // Update missiles
      setMissiles(prev => prev.map(missile => ({
        ...missile,
        x: missile.x + missile.vx,
        y: missile.y + missile.vy
      })).filter(missile => 
        missile.x > 0 && missile.x < 800 && 
        missile.y > 0 && missile.y < 600
      ));

      // Update explosions
      setExplosions(prev => prev.map(explosion => ({
        ...explosion,
        life: explosion.life - 1,
        size: explosion.size + (explosion.maxSize - explosion.size) * 0.1
      })).filter(explosion => explosion.life > 0));

      // Collision detection
      setMissiles(prevMissiles => {
        let newMissiles = [...prevMissiles];
        let newExplosions = [...explosions];
        let scoreIncrease = 0;

        setAsteroids(prevAsteroids => {
          return prevAsteroids.map(asteroid => {
            let newAsteroid = { ...asteroid };
            
            newMissiles.forEach((missile, missileIndex) => {
              const dx = missile.x - asteroid.x;
              const dy = missile.y - asteroid.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              
              if (distance < asteroid.size / 2 + 5) {
                // Hit!
                newAsteroid.health -= missile.damage;
                newExplosions.push(createExplosion(missile.x, missile.y));
                newMissiles.splice(missileIndex, 1);
                
                if (newAsteroid.health <= 0) {
                  scoreIncrease += Math.floor(asteroid.maxHealth * 10);
                  newExplosions.push(createExplosion(asteroid.x, asteroid.y, asteroid.size));
                }
              }
            });
            
            return newAsteroid;
          });
        });

        if (scoreIncrease > 0) {
          setScore(prev => prev + scoreIncrease);
        }

        setExplosions(newExplosions);
        return newMissiles;
      });

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
  };

  const stopGameLoop = () => {
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
    }
  };

  const handleGameAreaClick = (event) => {
    if (gameState !== 'playing') return;

    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const missile = createMissile(400, 550, x, y);
    if (missile) {
      setMissiles(prev => [...prev, missile]);
      setMissileCount(prev => ({
        ...prev,
        [missileType]: prev[missileType] - 1
      }));
    }
  };

  const buyMissile = (type) => {
    const cost = missileTypes[type].cost;
    if (score >= cost) {
      setScore(prev => prev - cost);
      setMissileCount(prev => ({
        ...prev,
        [type]: prev[type] + 1
      }));
      toast.success(`Purchased ${missileTypes[type].name}!`);
    } else {
      toast.error('Insufficient score!');
    }
  };

  const renderGame = () => {
    return (
      <div 
        ref={gameAreaRef}
        className="relative w-full h-96 md:h-[500px] bg-gradient-to-b from-slate-900 via-blue-900 to-black rounded-lg overflow-hidden cursor-crosshair border-2 border-blue-400/30"
        onClick={handleGameAreaClick}
        data-testid="game-area"
      >
        {/* Stars Background */}
        <div className="absolute inset-0 stars opacity-30"></div>
        
        {/* Earth at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-green-600 to-blue-600 rounded-b-lg flex items-center justify-center">
          <div className="gaming-title text-white text-lg">🌍 EARTH</div>
        </div>

        {/* Asteroids */}
        {asteroids.map(asteroid => (
          <div
            key={asteroid.id}
            className="absolute bg-orange-600 rounded-full border-2 border-orange-400"
            style={{
              left: asteroid.x - asteroid.size / 2,
              top: asteroid.y - asteroid.size / 2,
              width: asteroid.size,
              height: asteroid.size,
              transform: `rotate(${asteroid.rotation}rad)`,
              opacity: 0.9
            }}
          >
            {/* Health bar */}
            <div className="absolute -top-2 left-0 right-0 h-1 bg-red-900 rounded">
              <div 
                className="h-full bg-red-400 rounded transition-all duration-200"
                style={{ width: `${(asteroid.health / asteroid.maxHealth) * 100}%` }}
              />
            </div>
          </div>
        ))}

        {/* Missiles */}
        {missiles.map(missile => (
          <div
            key={missile.id}
            className="absolute w-2 h-6 rounded-full"
            style={{
              left: missile.x - 1,
              top: missile.y - 3,
              backgroundColor: missileTypes[missile.type].color,
              boxShadow: `0 0 10px ${missileTypes[missile.type].color}`
            }}
          />
        ))}

        {/* Explosions */}
        {explosions.map(explosion => (
          <div
            key={explosion.id}
            className="absolute rounded-full"
            style={{
              left: explosion.x - explosion.size / 2,
              top: explosion.y - explosion.size / 2,
              width: explosion.size,
              height: explosion.size,
              background: `radial-gradient(circle, #ff6600 0%, #ff0080 50%, transparent 100%)`,
              opacity: explosion.life / explosion.maxLife
            }}
          />
        ))}

        {/* Crosshair */}
        <Crosshair className="absolute top-4 right-4 h-6 w-6 text-blue-400 opacity-50" />
      </div>
    );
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
            Defend Earth Game
          </h1>
          <p className="gaming-subtitle text-lg max-w-3xl mx-auto">
            Test your asteroid defense skills! Click to launch missiles and destroy incoming asteroids 
            before they reach Earth. Earn points to buy better weapons!
          </p>
        </motion.div>

        {/* Game Menu */}
        <AnimatePresence mode="wait">
          {gameState === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mx-auto"
            >
              <Card className="hover-card">
                <CardHeader>
                  <CardTitle className="gaming-title text-2xl text-center flex items-center justify-center">
                    <Rocket className="mr-2 h-6 w-6 text-blue-400" />
                    Start New Mission
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-white mb-2">Commander Name</label>
                    <Input
                      placeholder="Enter your name..."
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      data-testid="player-name-input"
                      className="bg-white/10 border-white/20 text-white placeholder-white/50"
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="gaming-title text-lg text-blue-400">60s</div>
                      <div className="gaming-subtitle text-xs">Mission Time</div>
                    </div>
                    <div>
                      <div className="gaming-title text-lg text-green-400">3</div>
                      <div className="gaming-subtitle text-xs">Lives</div>
                    </div>
                    <div>
                      <div className="gaming-title text-lg text-yellow-400">17</div>
                      <div className="gaming-subtitle text-xs">Total Missiles</div>
                    </div>
                  </div>

                  <Button 
                    onClick={startGame}
                    disabled={!playerName.trim()}
                    data-testid="start-game-btn"
                    className="w-full glow-button text-lg py-6"
                  >
                    <Play className="mr-2 h-5 w-5" />
                    Launch Mission
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Game Playing */}
          {(gameState === 'playing' || gameState === 'paused') && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-6"
            >
              {/* Game Area */}
              <div className="lg:col-span-3">
                <Card className="hover-card">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-4">
                        <Badge className="bg-blue-500/20 text-blue-400">
                          <Trophy className="mr-1 h-3 w-3" />
                          {score}
                        </Badge>
                        <Badge className="bg-red-500/20 text-red-400">
                          <Heart className="mr-1 h-3 w-3" />
                          {lives}
                        </Badge>
                        <Badge className="bg-yellow-500/20 text-yellow-400">
                          <Clock className="mr-1 h-3 w-3" />
                          {timeLeft}s
                        </Badge>
                      </div>
                      <div className="flex space-x-2">
                        {gameState === 'playing' ? (
                          <Button 
                            onClick={pauseGame}
                            data-testid="pause-game-btn"
                            variant="outline"
                          >
                            <Pause className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button 
                            onClick={resumeGame}
                            data-testid="resume-game-btn"
                            variant="outline"
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        <Button 
                          onClick={resetGame}
                          data-testid="reset-game-btn"
                          variant="outline"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {renderGame()}
                  </CardContent>
                </Card>
              </div>

              {/* Controls Panel */}
              <div className="space-y-6">
                {/* Missile Selection */}
                <Card className="hover-card">
                  <CardHeader>
                    <CardTitle className="gaming-title text-lg flex items-center">
                      <Target className="mr-2 h-5 w-5 text-blue-400" />
                      Weapons
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(missileTypes).map(([type, config]) => (
                      <div 
                        key={type}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          missileType === type 
                            ? 'border-blue-400 bg-blue-400/10' 
                            : 'border-white/20 hover:border-white/40'
                        }`}
                        onClick={() => setMissileType(type)}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="gaming-title text-sm" style={{ color: config.color }}>
                            {config.name}
                          </span>
                          <Badge className="bg-white/10">
                            {missileCount[type]}
                          </Badge>
                        </div>
                        <div className="text-xs gaming-subtitle space-y-1">
                          <div>Damage: {config.damage}</div>
                          <div>Speed: {config.speed}</div>
                          {config.cost > 0 && (
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                buyMissile(type);
                              }}
                              disabled={score < config.cost}
                              className="w-full mt-2"
                            >
                              Buy (+1) - {config.cost} pts
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Instructions */}
                <Card className="hover-card">
                  <CardHeader>
                    <CardTitle className="gaming-title text-lg">Instructions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm gaming-subtitle">
                    <div>• Click to launch missiles</div>
                    <div>• Destroy asteroids before they reach Earth</div>
                    <div>• Earn points to buy better weapons</div>
                    <div>• Survive for 60 seconds</div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* Game Over */}
          {gameState === 'gameOver' && (
            <motion.div
              key="gameOver"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mx-auto"
            >
              <Card className="hover-card">
                <CardHeader>
                  <CardTitle className="gaming-title text-2xl text-center flex items-center justify-center">
                    <Award className="mr-2 h-6 w-6 text-yellow-400" />
                    Mission Complete
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 text-center">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="gaming-title text-2xl text-blue-400">{score}</div>
                      <div className="gaming-subtitle text-xs">Final Score</div>
                    </div>
                    <div>
                      <div className="gaming-title text-2xl text-green-400">{Math.floor(score / 10)}</div>
                      <div className="gaming-subtitle text-xs">Asteroids Destroyed</div>
                    </div>
                    <div>
                      <div className="gaming-title text-2xl text-yellow-400">{60 - timeLeft}</div>
                      <div className="gaming-subtitle text-xs">Time Survived</div>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <Button 
                      onClick={resetGame}
                      data-testid="play-again-btn"
                      className="flex-1 glow-button"
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Play Again
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-16"
        >
          <Card className="hover-card">
            <CardHeader>
              <CardTitle className="gaming-title text-2xl flex items-center">
                <Users className="mr-2 h-6 w-6 text-blue-400" />
                Top Defenders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboard.length > 0 ? (
                <div className="space-y-2">
                  {leaderboard.slice(0, 10).map((entry, index) => (
                    <div 
                      key={entry.id}
                      className="flex justify-between items-center p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                          ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-500' : 'bg-blue-500'}
                        `}>
                          {index + 1}
                        </div>
                        <span className="gaming-subtitle">{entry.player_name}</span>
                      </div>
                      <div className="text-right">
                        <div className="gaming-title text-sm text-blue-400">{entry.score}</div>
                        <div className="gaming-subtitle text-xs opacity-60">
                          {entry.asteroids_destroyed} destroyed
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Trophy className="h-12 w-12 mx-auto mb-4 text-blue-400 opacity-50" />
                  <div className="gaming-subtitle">No scores yet. Be the first to defend Earth!</div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default GamePage;