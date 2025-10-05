import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  Zap, 
  Target,
  Rocket,
  DollarSign,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Info,
  Star,
  Atom
} from 'lucide-react';
import { toast } from "sonner";
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DefensePage = () => {
  const [strategies, setStrategies] = useState([]);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMitigationStrategies();
  }, []);

  const fetchMitigationStrategies = async () => {
    try {
      const response = await axios.get(`${API}/mitigation-strategies`);
      setStrategies(response.data);
      setLoading(false);
      toast.success("Defense strategies loaded");
    } catch (error) {
      console.error('Failed to fetch strategies:', error);
      toast.error("Failed to load defense strategies");
      setLoading(false);
    }
  };

  const getEffectivenessColor = (effectiveness) => {
    if (effectiveness >= 90) return 'text-green-400';
    if (effectiveness >= 75) return 'text-blue-400';
    if (effectiveness >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getEffectivenessLabel = (effectiveness) => {
    if (effectiveness >= 90) return 'Excellent';
    if (effectiveness >= 75) return 'Good';
    if (effectiveness >= 60) return 'Fair';
    return 'Limited';
  };

  const getCostColor = (cost) => {
    if (cost >= 1500000000) return 'text-red-400';
    if (cost >= 800000000) return 'text-yellow-400';
    return 'text-green-400';
  };

  const formatCost = (cost) => {
    return `$${(cost / 1000000000).toFixed(1)}B`;
  };

  const getStrategyIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'kinetic impactor': return Rocket;
      case 'gravity tractor': return Target;
      case 'nuclear deflection': return Atom;
      case 'mass driver': return Zap;
      case 'laser ablation': return Star;
      default: return Shield;
    }
  };

  const strategyDetails = {
    'Kinetic Impactor': {
      description: 'A high-velocity spacecraft designed to collide with an asteroid and transfer momentum to alter its trajectory.',
      pros: [
        'Proven technology (NASA DART mission)',
        'Relatively fast deployment',
        'No nuclear materials required',
        'Precise targeting possible'
      ],
      cons: [
        'Only effective for small to medium asteroids',
        'Requires years of advance warning',
        'May fragment asteroid',
        'Limited deflection capability'
      ],
      realWorld: 'NASA\'s DART mission successfully demonstrated this technique by impacting asteroid Dimorphos in 2022.',
      bestFor: 'Asteroids 50-500 meters in diameter with 5+ years warning time'
    },
    'Gravity Tractor': {
      description: 'A spacecraft that uses its gravitational pull to slowly nudge an asteroid off its collision course.',
      pros: [
        'Very precise control',
        'No risk of fragmentation',
        'Can be combined with other methods',
        'Gradual, predictable deflection'
      ],
      cons: [
        'Extremely slow process',
        'Requires decades of advance warning',
        'High mission duration and cost',
        'Only works for smaller asteroids'
      ],
      realWorld: 'ESA\'s proposed Asteroid Impact Mission (AIM) would have tested this concept.',
      bestFor: 'Small asteroids (<200m) with 10+ years warning time'
    },
    'Nuclear Deflection': {
      description: 'Using nuclear explosives to vaporize asteroid surface material, creating thrust to change trajectory.',
      pros: [
        'Extremely powerful',
        'Can handle large asteroids',
        'Fastest deployment option',
        'Most effective for short warning times'
      ],
      cons: [
        'Risk of radioactive contamination',
        'May fragment asteroid dangerously',
        'International treaty complications',
        'Unpredictable fragmentation patterns'
      ],
      realWorld: 'Similar to concepts explored in movies, but would require careful international coordination.',
      bestFor: 'Large asteroids (>1km) with short warning time (<2 years)'
    },
    'Mass Driver': {
      description: 'An ion beam shepherd that gradually changes an asteroid\'s orbit through continuous low-thrust propulsion.',
      pros: [
        'Very fuel efficient',
        'Precise trajectory control',
        'Can work continuously',
        'Scalable power system'
      ],
      cons: [
        'Requires long operational time',
        'Complex spacecraft systems',
        'Solar power dependency',
        'High initial development cost'
      ],
      realWorld: 'Based on ion propulsion technology already used in deep space missions.',
      bestFor: 'Medium asteroids (200m-1km) with 7+ years warning time'
    },
    'Laser Ablation': {
      description: 'Focused laser arrays that vaporize asteroid surface material to create propulsive thrust.',
      pros: [
        'Precise targeting',
        'No physical contact required',
        'Can operate from distance',
        'Scalable laser power'
      ],
      cons: [
        'Limited by laser power',
        'Requires clear line of sight',
        'Atmospheric interference',
        'Complex targeting systems'
      ],
      realWorld: 'Ground-based laser systems are being developed for space debris removal.',
      bestFor: 'Small to medium asteroids with good visibility conditions'
    }
  };

  if (loading) {
    return (
      <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4 h-12 w-12 border-4 border-white/30 border-t-blue-400 rounded-full" />
          <div className="gaming-title text-xl">Loading Defense Strategies...</div>
        </div>
      </div>
    );
  }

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
            How to Defend Earth
          </h1>
          <p className="gaming-subtitle text-lg max-w-3xl mx-auto">
            Explore proven and theoretical asteroid deflection technologies. 
            From kinetic impactors to gravity tractors, learn how humanity can defend our planet.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Strategy List */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="lg:col-span-2"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {strategies.map((strategy, index) => {
                const IconComponent = getStrategyIcon(strategy.name);
                return (
                  <motion.div
                    key={strategy.id}
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.6 }}
                    whileHover={{ scale: 1.02 }}
                    className="cursor-pointer"
                    onClick={() => setSelectedStrategy(strategy)}
                  >
                    <Card className={`hover-card h-full transition-all duration-300 ${
                      selectedStrategy?.id === strategy.id ? 'ring-2 ring-blue-400' : ''
                    }`}>
                      <CardHeader className="pb-4">
                        <CardTitle className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 mr-3">
                              <IconComponent className="h-5 w-5 text-white" />
                            </div>
                            <span className="gaming-title text-lg">{strategy.name}</span>
                          </div>
                          <Badge className={`${getEffectivenessColor(strategy.effectiveness)} bg-white/10`}>
                            {strategy.effectiveness}%
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="gaming-subtitle text-sm">{strategy.description}</p>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Effectiveness</span>
                              <span className={getEffectivenessColor(strategy.effectiveness)}>
                                {getEffectivenessLabel(strategy.effectiveness)}
                              </span>
                            </div>
                            <Progress 
                              value={strategy.effectiveness} 
                              className="h-2"
                              data-testid={`effectiveness-${strategy.name.toLowerCase().replace(' ', '-')}`}
                            />
                          </div>

                          <div className="flex justify-between items-center">
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-1" />
                              <span className="text-sm">Cost:</span>
                            </div>
                            <span className={`font-bold ${getCostColor(strategy.cost)}`}>
                              {formatCost(strategy.cost)}
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              <span className="text-sm">Timeline:</span>
                            </div>
                            <span className="text-white font-medium">{strategy.timeline}</span>
                          </div>
                        </div>

                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-4 border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-black"
                          data-testid={`learn-more-${strategy.name.toLowerCase().replace(' ', '-')}-btn`}
                        >
                          Learn More
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Strategy Details */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-24">
              {selectedStrategy ? (
                <Card className="hover-card">
                  <CardHeader>
                    <CardTitle className="gaming-title text-xl flex items-center">
                      <Info className="mr-2 h-5 w-5 text-blue-400" />
                      {selectedStrategy.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="gaming-title text-sm mb-2">How It Works</h4>
                      <p className="gaming-subtitle text-sm">
                        {strategyDetails[selectedStrategy.name]?.description}
                      </p>
                    </div>

                    <div>
                      <h4 className="gaming-title text-sm mb-2 flex items-center">
                        <CheckCircle className="mr-1 h-4 w-4 text-green-400" />
                        Advantages
                      </h4>
                      <ul className="space-y-1">
                        {strategyDetails[selectedStrategy.name]?.pros.map((pro, index) => (
                          <li key={index} className="gaming-subtitle text-xs flex items-start">
                            <div className="w-1 h-1 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></div>
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="gaming-title text-sm mb-2 flex items-center">
                        <AlertTriangle className="mr-1 h-4 w-4 text-yellow-400" />
                        Challenges
                      </h4>
                      <ul className="space-y-1">
                        {strategyDetails[selectedStrategy.name]?.cons.map((con, index) => (
                          <li key={index} className="gaming-subtitle text-xs flex items-start">
                            <div className="w-1 h-1 bg-yellow-400 rounded-full mt-2 mr-2 flex-shrink-0"></div>
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="gaming-title text-sm mb-2">Real-World Status</h4>
                      <p className="gaming-subtitle text-xs">
                        {strategyDetails[selectedStrategy.name]?.realWorld}
                      </p>
                    </div>

                    <div>
                      <h4 className="gaming-title text-sm mb-2">Best Used For</h4>
                      <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                        {strategyDetails[selectedStrategy.name]?.bestFor}
                      </Badge>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <div className="gaming-title text-lg text-blue-400">
                            {selectedStrategy.effectiveness}%
                          </div>
                          <div className="gaming-subtitle text-xs">Success Rate</div>
                        </div>
                        <div>
                          <div className="gaming-title text-lg text-green-400">
                            {formatCost(selectedStrategy.cost)}
                          </div>
                          <div className="gaming-subtitle text-xs">Estimated Cost</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="hover-card">
                  <CardContent className="p-12 text-center">
                    <Shield className="h-16 w-16 mx-auto mb-4 text-blue-400 opacity-50" />
                    <h3 className="gaming-title text-lg mb-2">Select a Strategy</h3>
                    <p className="gaming-subtitle text-sm">
                      Click on any defense strategy to learn more about how it works and its effectiveness.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </motion.div>
        </div>

        {/* Comparison Chart */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-16"
        >
          <Card className="hover-card">
            <CardHeader>
              <CardTitle className="gaming-title text-2xl flex items-center">
                <TrendingUp className="mr-2 h-6 w-6 text-blue-400" />
                Strategy Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-3 gaming-title text-sm">Strategy</th>
                      <th className="text-left p-3 gaming-title text-sm">Effectiveness</th>
                      <th className="text-left p-3 gaming-title text-sm">Cost</th>
                      <th className="text-left p-3 gaming-title text-sm">Timeline</th>
                      <th className="text-left p-3 gaming-title text-sm">Best For</th>
                    </tr>
                  </thead>
                  <tbody>
                    {strategies.map((strategy, index) => (
                      <tr 
                        key={strategy.id}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer"
                        onClick={() => setSelectedStrategy(strategy)}
                      >
                        <td className="p-3">
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
                            <span className="gaming-subtitle text-sm">{strategy.name}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge className={`${getEffectivenessColor(strategy.effectiveness)} bg-white/10`}>
                            {strategy.effectiveness}%
                          </Badge>
                        </td>
                        <td className="p-3">
                          <span className={`gaming-subtitle text-sm ${getCostColor(strategy.cost)}`}>
                            {formatCost(strategy.cost)}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="gaming-subtitle text-sm">{strategy.timeline}</span>
                        </td>
                        <td className="p-3">
                          <span className="gaming-subtitle text-xs opacity-80">
                            {strategyDetails[strategy.name]?.bestFor || 'Variable conditions'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default DefensePage;