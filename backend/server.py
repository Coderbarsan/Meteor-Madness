from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import httpx
import math
import numpy as np
from scipy.spatial.distance import cdist
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
import uuid
from datetime import datetime, timezone
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# NASA API Key
NASA_API_KEY = os.environ['NASA_API_KEY']

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class AsteroidParameters(BaseModel):
    diameter: float = Field(..., description="Asteroid diameter in meters")
    velocity: float = Field(..., description="Asteroid velocity in km/s")
    density: float = Field(default=3000, description="Asteroid density in kg/m³")
    angle: float = Field(default=45, description="Impact angle in degrees")

class ImpactLocation(BaseModel):
    latitude: float
    longitude: float
    location_name: str = ""

class ImpactSimulation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    parameters: AsteroidParameters
    location: ImpactLocation
    results: Dict[str, Any] = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MitigationStrategy(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    effectiveness: float
    cost: float
    timeline: str

class GameSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_name: str
    score: int = 0
    asteroids_destroyed: int = 0
    missiles_used: int = 0
    time_survived: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# NASA API Functions
async def get_neo_data():
    """Fetch Near-Earth Object data from NASA API"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.nasa.gov/neo/rest/v1/neo/browse?api_key={NASA_API_KEY}"
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        logging.error(f"NASA API error: {e}")
        return None

async def get_asteroid_close_approaches():
    """Get asteroids with close approaches to Earth"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.nasa.gov/neo/rest/v1/feed?api_key={NASA_API_KEY}"
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        logging.error(f"NASA Close Approach API error: {e}")
        return None

# Impact Calculation Functions
def calculate_impact_energy(diameter: float, velocity: float, density: float = 3000) -> float:
    """Calculate kinetic energy of asteroid impact"""
    radius = diameter / 2
    volume = (4/3) * math.pi * (radius ** 3)
    mass = volume * density
    # Convert velocity from km/s to m/s
    velocity_ms = velocity * 1000
    kinetic_energy = 0.5 * mass * (velocity_ms ** 2)
    return kinetic_energy

def calculate_crater_size(energy: float, density: float = 3000) -> float:
    """Calculate crater diameter using scaling laws"""
    # Simplified crater scaling: D = 1.8 * (E/ρ)^0.22
    # Where D is diameter in meters, E is energy in Joules, ρ is target density
    target_density = 2500  # kg/m³ for typical rock
    crater_diameter = 1.8 * ((energy / target_density) ** 0.22)
    return crater_diameter

def calculate_seismic_magnitude(energy: float) -> float:
    """Calculate equivalent earthquake magnitude"""
    # Richter scale relationship: log10(E) = 1.5*M + 4.8
    # Rearranged: M = (log10(E) - 4.8) / 1.5
    log_energy = math.log10(energy)
    magnitude = max(0, (log_energy - 4.8) / 1.5)
    return magnitude

def calculate_tsunami_risk(latitude: float, longitude: float, energy: float) -> Dict[str, Any]:
    """Calculate tsunami risk for ocean impacts"""
    # Simplified tsunami risk assessment
    is_ocean = abs(latitude) < 60  # Simplified ocean check
    if not is_ocean or energy < 1e15:  # Minimum energy threshold
        return {"risk": "low", "wave_height": 0, "affected_coastlines": []}
    
    # Estimate wave height based on energy
    wave_height = min(100, (energy / 1e18) * 10)  # Max 100m waves
    
    return {
        "risk": "high" if wave_height > 10 else "medium" if wave_height > 2 else "low",
        "wave_height": round(wave_height, 2),
        "affected_coastlines": ["Global coastal areas"] if wave_height > 50 else ["Regional coastal areas"]
    }

def calculate_atmospheric_effects(energy: float, angle: float) -> Dict[str, Any]:
    """Calculate atmospheric and climate effects"""
    dust_ejected = (energy / 1e15) * 1e9  # Simplified dust calculation
    temp_drop = min(20, (energy / 1e18) * 5)  # Max 20°C temperature drop
    
    return {
        "dust_ejected_tons": round(dust_ejected),
        "temperature_drop_celsius": round(temp_drop, 1),
        "duration_years": min(10, energy / 1e17),
        "ozone_depletion_percent": min(50, (energy / 1e16) * 10)
    }

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Asteroid Defense System API", "version": "1.0.0"}

@api_router.get("/neo-data")
async def get_real_neo_data():
    """Get real NASA NEO data"""
    data = await get_neo_data()
    if data is None:
        raise HTTPException(status_code=500, detail="Failed to fetch NASA NEO data")
    return data

@api_router.get("/close-approaches")
async def get_close_approaches():
    """Get asteroids with close approaches"""
    data = await get_asteroid_close_approaches()
    if data is None:
        raise HTTPException(status_code=500, detail="Failed to fetch close approach data")
    return data

@api_router.post("/simulate-impact")
async def simulate_impact(
    parameters: AsteroidParameters,
    location: ImpactLocation
):
    """Simulate asteroid impact at specified location"""
    try:
        # Calculate impact effects
        energy = calculate_impact_energy(
            parameters.diameter, 
            parameters.velocity, 
            parameters.density
        )
        
        crater_diameter = calculate_crater_size(energy, parameters.density)
        seismic_magnitude = calculate_seismic_magnitude(energy)
        tsunami_data = calculate_tsunami_risk(
            location.latitude, 
            location.longitude, 
            energy
        )
        atmospheric_effects = calculate_atmospheric_effects(
            energy, 
            parameters.angle
        )
        
        # TNT equivalent
        tnt_equivalent = energy / 4.184e9  # Convert to tons of TNT
        
        results = {
            "impact_energy_joules": energy,
            "tnt_equivalent_tons": round(tnt_equivalent),
            "crater_diameter_meters": round(crater_diameter),
            "seismic_magnitude": round(seismic_magnitude, 1),
            "tsunami": tsunami_data,
            "atmospheric_effects": atmospheric_effects,
            "casualty_estimate": min(10000000, tnt_equivalent / 1000),  # Simplified estimate
            "damage_radius_km": round(crater_diameter / 100, 1)
        }
        
        # Save simulation to database
        simulation = ImpactSimulation(
            parameters=parameters,
            location=location,
            results=results
        )
        
        await db.simulations.insert_one(simulation.dict())
        
        return {
            "simulation_id": simulation.id,
            "parameters": parameters.dict(),
            "location": location.dict(),
            "results": results
        }
        
    except Exception as e:
        logging.error(f"Simulation error: {e}")
        raise HTTPException(status_code=500, detail=f"Simulation failed: {str(e)}")

@api_router.get("/simulations")
async def get_simulations():
    """Get all impact simulations"""
    simulations = await db.simulations.find().sort("created_at", -1).to_list(100)
    return [ImpactSimulation(**sim) for sim in simulations]

@api_router.get("/mitigation-strategies")
async def get_mitigation_strategies():
    """Get available mitigation strategies"""
    strategies = [
        MitigationStrategy(
            name="Kinetic Impactor",
            description="High-velocity spacecraft to deflect asteroid by momentum transfer",
            effectiveness=85.0,
            cost=500000000,  # $500M
            timeline="2-5 years"
        ),
        MitigationStrategy(
            name="Gravity Tractor",
            description="Spacecraft uses gravitational pull to slowly alter asteroid trajectory",
            effectiveness=70.0,
            cost=1000000000,  # $1B
            timeline="5-10 years"
        ),
        MitigationStrategy(
            name="Nuclear Deflection",
            description="Nuclear explosive to vaporize surface material and create thrust",
            effectiveness=95.0,
            cost=2000000000,  # $2B
            timeline="1-3 years"
        ),
        MitigationStrategy(
            name="Mass Driver",
            description="Ion beam shepherd to gradually change asteroid orbit",
            effectiveness=75.0,
            cost=800000000,  # $800M
            timeline="3-7 years"
        ),
        MitigationStrategy(
            name="Laser Ablation",
            description="Focused laser array to vaporize asteroid surface for thrust",
            effectiveness=60.0,
            cost=300000000,  # $300M
            timeline="1-2 years"
        )
    ]
    return strategies

@api_router.post("/game/start")
async def start_game_session(player_name: str):
    """Start a new game session"""
    session = GameSession(player_name=player_name)
    await db.game_sessions.insert_one(session.dict())
    return session

@api_router.put("/game/{session_id}/update")
async def update_game_session(
    session_id: str,
    score: int,
    asteroids_destroyed: int,
    missiles_used: int,
    time_survived: int
):
    """Update game session statistics"""
    update_data = {
        "score": score,
        "asteroids_destroyed": asteroids_destroyed,
        "missiles_used": missiles_used,
        "time_survived": time_survived
    }
    
    result = await db.game_sessions.update_one(
        {"id": session_id},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Game session not found")
    
    return {"message": "Game session updated successfully"}

@api_router.get("/game/leaderboard")
async def get_leaderboard():
    """Get game leaderboard"""
    sessions = await db.game_sessions.find().sort("score", -1).limit(10).to_list(10)
    return [GameSession(**session) for session in sessions]

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)