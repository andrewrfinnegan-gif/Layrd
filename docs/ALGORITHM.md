# Layrd Recommendation Algorithm

## Overview

The Layrd recommendation engine uses a multi-factor scoring system to suggest appropriate running clothing based on weather conditions and user preferences.

## Weather Variables

### 1. Temperature (Primary Factor)
- **Base Temperature**: Actual air temperature in °F or °C
- **Feels Like Temperature**: Accounts for wind chill and humidity
- **Temperature Ranges**:
  - < 20°F (-7°C): Extreme cold
  - 20-32°F (-7 to 0°C): Freezing
  - 32-45°F (0-7°C): Cold
  - 45-55°F (7-13°C): Cool
  - 55-65°F (13-18°C): Mild
  - 65-75°F (18-24°C): Comfortable
  - 75-85°F (24-29°C): Warm
  - > 85°F (29°C): Hot

### 2. Wind Speed
- **Impact**: Increases heat loss, affects perceived temperature
- **Thresholds**:
  - 0-5 mph: Calm
  - 5-15 mph: Light breeze
  - 15-25 mph: Moderate wind
  - > 25 mph: Strong wind

**Adjustment**: For every 10 mph of wind, subtract 5-10°F from perceived temperature

### 3. Precipitation
- **Rain**: Water-resistant/waterproof layers
- **Snow**: Insulated, water-resistant gear
- **Intensity**:
  - Light: 0-0.1 in/hr
  - Moderate: 0.1-0.3 in/hr
  - Heavy: > 0.3 in/hr

### 4. Humidity
- **Impact**: Affects sweat evaporation and cooling
- **Thresholds**:
  - < 30%: Dry (faster evaporation)
  - 30-60%: Moderate
  - > 60%: Humid (slower evaporation, choose moisture-wicking)

### 5. Time of Day
- **Dawn/Dusk (before 6 AM, after 7 PM)**: Reflective/high-visibility gear
- **Night**: Headlamp, lights, reflective clothing mandatory

### 6. UV Index
- **0-2**: Low (minimal protection)
- **3-5**: Moderate (consider hat, sunglasses)
- **6-7**: High (hat, sunglasses recommended)
- **8+**: Very high (sun protection essential)

## Clothing Categories

### Upper Body
1. **Base Layer**
   - Tank top (hot weather)
   - Short sleeve technical shirt
   - Long sleeve technical shirt
   - Thermal base layer

2. **Mid Layer**
   - Lightweight fleece
   - Insulated vest
   - Light jacket

3. **Outer Layer**
   - Windbreaker
   - Rain jacket
   - Insulated jacket

### Lower Body
1. **Base Layer**
   - Running shorts
   - Capris/3/4 tights
   - Full-length tights
   - Thermal tights

2. **Outer Layer**
   - Wind-resistant pants
   - Rain pants

### Accessories
- Hat/Beanie
- Headband/Ear warmers
- Gloves (liner, mid-weight, heavy)
- Neck gaiter/Buff
- Sunglasses
- Reflective vest/gear

### Footwear
- Road running shoes
- Trail running shoes
- Waterproof running shoes
- Socks (thickness varies by temperature)

## Recommendation Logic

### Core Algorithm

```typescript
function generateRecommendation(weather, userCloset, preferences) {
  // 1. Calculate Effective Temperature
  const effectiveTemp = calculateEffectiveTemp(
    weather.temperature,
    weather.windSpeed,
    weather.humidity
  );

  // 2. Determine Base Outfit
  const baseOutfit = selectBaseOutfit(effectiveTemp);

  // 3. Apply Weather Modifiers
  if (weather.precipitation > 0) {
    baseOutfit.addWaterResistantLayers();
  }

  if (weather.windSpeed > 15) {
    baseOutfit.addWindbreaker();
  }

  if (weather.humidity > 70) {
    baseOutfit.prioritizeMoistureWicking();
  }

  if (isLowLight(weather.timeOfDay, weather.sunrise, weather.sunset)) {
    baseOutfit.addReflectiveGear();
  }

  // 4. Match with User's Closet
  const availableItems = matchItemsFromCloset(baseOutfit, userCloset);

  // 5. Apply User Preferences
  const finalOutfit = adjustForPreferences(availableItems, preferences);

  // 6. Generate Explanation
  const explanation = generateExplanation(weather, finalOutfit);

  return {
    outfit: finalOutfit,
    explanation: explanation,
    weatherSummary: weather
  };
}
```

### Temperature-Based Base Recommendations

#### Hot (> 75°F / 24°C)
- **Top**: Tank top or lightweight short-sleeve shirt
- **Bottom**: Short shorts
- **Accessories**: Visor/hat, sunglasses, light socks
- **Priority**: Maximum breathability, moisture-wicking
- **Warning**: Hydration critical, sun protection

#### Warm (65-75°F / 18-24°C)
- **Top**: Short-sleeve technical shirt
- **Bottom**: Shorts or capris
- **Accessories**: Hat (optional), sunglasses
- **Priority**: Breathable, light colors

#### Mild (55-65°F / 13-18°C)
- **Top**: Short or long-sleeve technical shirt
- **Bottom**: Shorts or tights (preference)
- **Accessories**: Light hat or headband
- **Note**: "Perfect running weather"

#### Cool (45-55°F / 7-13°C)
- **Top**: Long-sleeve shirt + light vest/jacket
- **Bottom**: Tights or pants
- **Accessories**: Gloves (optional), headband
- **Layer**: Plan to remove jacket after warm-up

#### Cold (32-45°F / 0-7°C)
- **Top**: Thermal base + mid layer + windbreaker
- **Bottom**: Thermal tights
- **Accessories**: Gloves, beanie/hat, neck gaiter
- **Layer**: 2-3 layers on top

#### Freezing (20-32°F / -7-0°C)
- **Top**: Thermal base + fleece + insulated jacket
- **Bottom**: Thermal tights + wind-resistant pants
- **Accessories**: Heavy gloves, balaclava/beanie, neck gaiter
- **Warning**: Watch for ice, limit skin exposure

#### Extreme Cold (< 20°F / -7°C)
- **Top**: Multiple thermal layers + insulated jacket
- **Bottom**: Multiple layers of tights
- **Accessories**: Heavy mittens, full face coverage, hand warmers
- **Warning**: Frostbite risk, consider indoor alternative

### Special Conditions

#### Rain
- Add waterproof/water-resistant jacket
- Water-resistant shoes or trail shoes
- Hat with brim to keep rain from face
- Quick-dry materials only

#### Heavy Wind
- Windbreaker as outer layer
- Extra layer (wind makes it feel 10-15° colder)
- Protect extremities (hands, ears, face)

#### Low Visibility
- Reflective vest or jacket
- LED arm bands or clip lights
- Headlamp if very dark
- Bright colors

#### High Humidity
- Extra moisture-wicking priority
- Lighter clothing than temperature suggests
- Anti-chafing considerations

## User Preference Factors

### Personal Comfort
- **Runs Hot**: Recommend 5-10° cooler clothing
- **Runs Cold**: Recommend 5-10° warmer clothing
- **Neutral**: Standard recommendations

### Running Intensity
- **Easy/Recovery Run**: Standard recommendations
- **Tempo/Hard Effort**: Recommend slightly cooler clothing
- **Long Run**: More conservative (easier to add than remove)

### Experience Level
- **Beginner**: More conservative recommendations
- **Experienced**: Can handle wider temperature ranges

## Explanation Generation

Each recommendation includes:

1. **Weather Summary**: "45°F, feels like 38°F with 15 mph winds"
2. **Primary Reasoning**: "Cool temperatures with moderate wind require 2-3 layers"
3. **Item-Specific Notes**:
   - "Windbreaker will protect against wind chill"
   - "Thermal tights for leg warmth"
   - "Gloves recommended as hands get cold first"
4. **Pro Tips**: "You'll warm up after 10 minutes - consider a removable layer"
5. **Warnings**: "Ice possible on shaded paths" or "High UV - wear sunscreen"

## Continuous Improvement

### Feedback Loop
- User rates recommendation accuracy (too hot/too cold/just right)
- System adjusts user's "runs hot/cold" preference
- Machine learning potential for personalized models

### Data Collection
- Track weather vs. chosen outfit
- Correlate with user feedback
- Improve recommendations over time

## Edge Cases

- **Transitional Weather**: Recommend layers that can be removed
- **Conflicting Conditions**: Prioritize safety (rain gear > breathability)
- **Missing Closet Items**: Suggest specific gaps + alternative combos
- **Extreme Weather**: Warn user to consider alternative (treadmill, gym)
