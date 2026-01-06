import { WeatherData } from './weatherService';
import { query } from '../config/database';

export interface ClothingItem {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  brand?: string;
  imageUrl?: string;
  temperatureMin: number;
  temperatureMax: number;
  features: {
    waterResistant?: boolean;
    windproof?: boolean;
    reflective?: boolean;
    highVisibility?: boolean;
    moistureWicking?: boolean;
    insulated?: boolean;
    breathable?: boolean;
  };
}

export interface RecommendationItem {
  item: ClothingItem;
  reason: string;
  priority: number;
}

export interface Recommendation {
  outfit: RecommendationItem[];
  explanation: string;
  proTips: string[];
  warnings: string[];
  weatherSummary: {
    temperature: number;
    feelsLike: number;
    condition: string;
    windSpeed: number;
    precipitation: number;
    humidity: number;
  };
}

interface UserPreferences {
  runsHotCold: 'hot' | 'cold' | 'neutral';
  typicalRunIntensity: 'easy' | 'moderate' | 'hard';
}

/**
 * Generate clothing recommendation based on weather and user's closet
 */
export async function generateRecommendation(
  userId: string,
  weather: WeatherData,
  preferences: UserPreferences
): Promise<Recommendation> {
  // Get user's closet items
  const closetItems = await getUserCloset(userId);

  // Calculate effective temperature
  const effectiveTemp = calculateEffectiveTemperature(
    weather.temperature,
    weather.windSpeed,
    weather.humidity,
    preferences
  );

  // Determine required clothing categories
  const requiredCategories = determineRequiredCategories(
    effectiveTemp,
    weather
  );

  // Select items from closet
  const selectedItems: RecommendationItem[] = [];

  // Select base layer (top)
  const baseTop = selectBaseTopLayer(closetItems, effectiveTemp, weather);
  if (baseTop) {
    selectedItems.push(baseTop);
  }

  // Select mid layer if needed
  if (requiredCategories.includes('mid_layer')) {
    const midLayer = selectMidLayer(closetItems, effectiveTemp, weather);
    if (midLayer) {
      selectedItems.push(midLayer);
    }
  }

  // Select outer layer if needed
  if (requiredCategories.includes('outer_layer') || weather.precipitationProbability > 30) {
    const outerLayer = selectOuterLayer(closetItems, effectiveTemp, weather);
    if (outerLayer) {
      selectedItems.push(outerLayer);
    }
  }

  // Select bottom
  const bottom = selectBottom(closetItems, effectiveTemp, weather);
  if (bottom) {
    selectedItems.push(bottom);
  }

  // Select accessories
  const accessories = selectAccessories(closetItems, effectiveTemp, weather);
  selectedItems.push(...accessories);

  // Generate explanation
  const explanation = generateExplanation(weather, effectiveTemp, selectedItems);

  // Generate pro tips
  const proTips = generateProTips(weather, effectiveTemp, preferences);

  // Generate warnings
  const warnings = generateWarnings(weather, effectiveTemp);

  return {
    outfit: selectedItems,
    explanation,
    proTips,
    warnings,
    weatherSummary: {
      temperature: weather.temperature,
      feelsLike: weather.feelsLike,
      condition: weather.weatherDescription,
      windSpeed: weather.windSpeed,
      precipitation: weather.precipitationProbability,
      humidity: weather.humidity
    }
  };
}

/**
 * Calculate effective temperature considering wind, humidity, and user preferences
 */
function calculateEffectiveTemperature(
  temperature: number,
  windSpeed: number,
  humidity: number,
  preferences: UserPreferences
): number {
  let effectiveTemp = temperature;

  // Wind chill adjustment
  if (temperature < 50 && windSpeed > 3) {
    const windChill = 35.74 + (0.6215 * temperature) - (35.75 * Math.pow(windSpeed, 0.16)) +
                     (0.4275 * temperature * Math.pow(windSpeed, 0.16));
    effectiveTemp = Math.min(effectiveTemp, windChill);
  }

  // Humidity adjustment (makes it feel warmer in hot weather)
  if (temperature > 70 && humidity > 60) {
    effectiveTemp += (humidity - 60) * 0.1;
  }

  // User preference adjustment
  if (preferences.runsHotCold === 'hot') {
    effectiveTemp -= 7; // Recommend cooler clothing
  } else if (preferences.runsHotCold === 'cold') {
    effectiveTemp += 7; // Recommend warmer clothing
  }

  // Intensity adjustment (hard efforts generate more heat)
  if (preferences.typicalRunIntensity === 'hard') {
    effectiveTemp -= 5;
  } else if (preferences.typicalRunIntensity === 'easy') {
    effectiveTemp += 3;
  }

  return effectiveTemp;
}

/**
 * Determine required clothing categories based on temperature and weather
 */
function determineRequiredCategories(
  effectiveTemp: number,
  weather: WeatherData
): string[] {
  const categories = ['base_top', 'bottom'];

  if (effectiveTemp < 65) {
    categories.push('mid_layer');
  }

  if (effectiveTemp < 45 || weather.windSpeed > 15 || weather.precipitationProbability > 50) {
    categories.push('outer_layer');
  }

  if (effectiveTemp < 50) {
    categories.push('gloves', 'hat');
  }

  if (effectiveTemp < 32) {
    categories.push('neck_gaiter');
  }

  const hour = new Date().getHours();
  if (hour < 6 || hour > 20) {
    categories.push('reflective');
  }

  return categories;
}

/**
 * Get user's closet items
 */
async function getUserCloset(userId: string): Promise<ClothingItem[]> {
  const result = await query(
    `SELECT ci.*, b.name as brand_name
     FROM clothing_items ci
     LEFT JOIN brands b ON ci.brand_id = b.id
     WHERE ci.user_id = $1
     ORDER BY ci.favorite DESC, ci.times_worn DESC`,
    [userId]
  );

  return result.rows.map(row => ({
    id: row.id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory,
    brand: row.brand_name,
    imageUrl: row.image_url,
    temperatureMin: row.temperature_min,
    temperatureMax: row.temperature_max,
    features: row.features || {}
  }));
}

/**
 * Select base top layer
 */
function selectBaseTopLayer(
  items: ClothingItem[],
  effectiveTemp: number,
  weather: WeatherData
): RecommendationItem | null {
  const tops = items.filter(item =>
    item.category === 'top' &&
    (item.subcategory === 'base_layer' || !item.subcategory)
  );

  let selectedTop: ClothingItem | null = null;
  let reason = '';

  if (effectiveTemp > 75) {
    // Tank or short sleeve
    selectedTop = tops.find(t => t.name.toLowerCase().includes('tank')) ||
                  tops.find(t => t.temperatureMin <= effectiveTemp && t.temperatureMax >= effectiveTemp) ||
                  tops[0];
    reason = 'Lightweight tank or short-sleeve for hot weather - maximum breathability';
  } else if (effectiveTemp > 55) {
    // Short sleeve technical shirt
    selectedTop = tops.find(t =>
      t.temperatureMin <= effectiveTemp &&
      t.temperatureMax >= effectiveTemp &&
      t.features.moistureWicking
    ) || tops[0];
    reason = 'Technical short-sleeve shirt for comfortable running weather';
  } else {
    // Long sleeve
    selectedTop = tops.find(t =>
      t.name.toLowerCase().includes('long') &&
      t.temperatureMin <= effectiveTemp &&
      t.temperatureMax >= effectiveTemp
    ) || tops.find(t => t.temperatureMin <= effectiveTemp) || tops[0];
    reason = 'Long-sleeve base layer for warmth and moisture wicking';
  }

  if (!selectedTop) return null;

  return {
    item: selectedTop,
    reason,
    priority: 1
  };
}

/**
 * Select mid layer
 */
function selectMidLayer(
  items: ClothingItem[],
  effectiveTemp: number,
  weather: WeatherData
): RecommendationItem | null {
  const midLayers = items.filter(item =>
    item.category === 'jacket' &&
    (item.subcategory === 'mid_layer' || item.subcategory === 'vest' ||
     item.name.toLowerCase().includes('fleece') || item.name.toLowerCase().includes('vest'))
  );

  if (midLayers.length === 0) return null;

  const selected = midLayers.find(m =>
    m.temperatureMin <= effectiveTemp && m.temperatureMax >= effectiveTemp
  ) || midLayers[0];

  return {
    item: selected,
    reason: `Insulating mid-layer for ${effectiveTemp.toFixed(0)}°F - you'll warm up after the first mile`,
    priority: 2
  };
}

/**
 * Select outer layer
 */
function selectOuterLayer(
  items: ClothingItem[],
  effectiveTemp: number,
  weather: WeatherData
): RecommendationItem | null {
  const outerLayers = items.filter(item =>
    item.category === 'jacket' &&
    (item.subcategory === 'outer_layer' || item.name.toLowerCase().includes('jacket'))
  );

  if (outerLayers.length === 0) return null;

  let selected: ClothingItem | null = null;
  let reason = '';

  if (weather.precipitationProbability > 50) {
    // Prioritize water resistance
    selected = outerLayers.find(o => o.features.waterResistant) || outerLayers[0];
    reason = `Water-resistant jacket for ${weather.precipitationProbability}% chance of rain`;
  } else if (weather.windSpeed > 15) {
    // Prioritize windproof
    selected = outerLayers.find(o => o.features.windproof) || outerLayers[0];
    reason = `Windproof jacket to protect against ${weather.windSpeed.toFixed(0)} mph winds`;
  } else {
    selected = outerLayers.find(o =>
      o.temperatureMin <= effectiveTemp && o.temperatureMax >= effectiveTemp
    ) || outerLayers[0];
    reason = `Light outer layer for ${effectiveTemp.toFixed(0)}°F - consider removing after warm-up`;
  }

  if (!selected) return null;

  return {
    item: selected,
    reason,
    priority: 2
  };
}

/**
 * Select bottom
 */
function selectBottom(
  items: ClothingItem[],
  effectiveTemp: number,
  weather: WeatherData
): RecommendationItem | null {
  const bottoms = items.filter(item => item.category === 'bottom');

  if (bottoms.length === 0) return null;

  let selected: ClothingItem | null = null;
  let reason = '';

  if (effectiveTemp > 60) {
    selected = bottoms.find(b => b.name.toLowerCase().includes('short')) || bottoms[0];
    reason = 'Running shorts for warm weather';
  } else if (effectiveTemp > 40) {
    selected = bottoms.find(b =>
      b.name.toLowerCase().includes('tight') || b.name.toLowerCase().includes('capri')
    ) || bottoms[0];
    reason = 'Tights for leg protection in cool weather';
  } else {
    selected = bottoms.find(b =>
      b.name.toLowerCase().includes('thermal') || b.features.insulated
    ) || bottoms.find(b => b.name.toLowerCase().includes('tight')) || bottoms[0];
    reason = 'Thermal tights for cold weather protection';
  }

  return {
    item: selected,
    reason,
    priority: 1
  };
}

/**
 * Select accessories
 */
function selectAccessories(
  items: ClothingItem[],
  effectiveTemp: number,
  weather: WeatherData
): RecommendationItem[] {
  const accessories: RecommendationItem[] = [];
  const accessoryItems = items.filter(item => item.category === 'accessories');

  // Gloves
  if (effectiveTemp < 45) {
    const gloves = accessoryItems.find(a => a.name.toLowerCase().includes('glove'));
    if (gloves) {
      accessories.push({
        item: gloves,
        reason: 'Gloves to keep hands warm - extremities get cold first',
        priority: 3
      });
    }
  }

  // Hat/beanie
  if (effectiveTemp < 40) {
    const hat = accessoryItems.find(a =>
      a.name.toLowerCase().includes('hat') || a.name.toLowerCase().includes('beanie')
    );
    if (hat) {
      accessories.push({
        item: hat,
        reason: 'Hat to retain body heat - you lose significant warmth through your head',
        priority: 3
      });
    }
  }

  // Neck gaiter
  if (effectiveTemp < 30) {
    const gaiter = accessoryItems.find(a =>
      a.name.toLowerCase().includes('gaiter') || a.name.toLowerCase().includes('buff')
    );
    if (gaiter) {
      accessories.push({
        item: gaiter,
        reason: 'Neck gaiter for face and neck protection in freezing temps',
        priority: 3
      });
    }
  }

  // Sunglasses (for bright/sunny conditions)
  if (weather.weatherCondition === 'Clear' && effectiveTemp > 50) {
    const sunglasses = accessoryItems.find(a => a.name.toLowerCase().includes('sunglasses'));
    if (sunglasses) {
      accessories.push({
        item: sunglasses,
        reason: 'Sunglasses for eye protection on sunny day',
        priority: 4
      });
    }
  }

  // Reflective gear (for low light)
  const hour = new Date().getHours();
  if (hour < 6 || hour > 20) {
    const reflective = accessoryItems.find(a =>
      a.features.reflective || a.features.highVisibility
    );
    if (reflective) {
      accessories.push({
        item: reflective,
        reason: 'Reflective gear essential for visibility in low light conditions',
        priority: 2
      });
    }
  }

  return accessories;
}

/**
 * Generate explanation of recommendation
 */
function generateExplanation(
  weather: WeatherData,
  effectiveTemp: number,
  items: RecommendationItem[]
): string {
  const tempDiff = Math.abs(weather.temperature - effectiveTemp);
  let explanation = `Based on ${weather.temperature.toFixed(0)}°F`;

  if (tempDiff > 3) {
    explanation += ` (feels like ${effectiveTemp.toFixed(0)}°F`;
    if (weather.windSpeed > 10) {
      explanation += ` with ${weather.windSpeed.toFixed(0)} mph winds`;
    }
    explanation += `)`;
  }

  explanation += `, I recommend ${items.length} items for your run. `;

  if (effectiveTemp < 45) {
    explanation += `Cold temperatures require layering for warmth while allowing sweat to escape. `;
  } else if (effectiveTemp < 65) {
    explanation += `Cool conditions are ideal for running - dress in layers you can adjust. `;
  } else if (effectiveTemp < 75) {
    explanation += `Perfect running weather! Light, breathable clothing will keep you comfortable. `;
  } else {
    explanation += `Hot conditions require maximum breathability and moisture-wicking. `;
  }

  if (weather.precipitationProbability > 30) {
    explanation += `${weather.precipitationProbability}% chance of precipitation - water-resistant gear recommended. `;
  }

  return explanation;
}

/**
 * Generate pro tips
 */
function generateProTips(
  weather: WeatherData,
  effectiveTemp: number,
  preferences: UserPreferences
): string[] {
  const tips: string[] = [];

  if (effectiveTemp < 50) {
    tips.push("You'll warm up 10-15°F after the first mile - it should feel slightly cold at the start");
    tips.push("Keep layers removable and tie around waist if you overheat");
  }

  if (effectiveTemp < 32) {
    tips.push("Watch for ice on shaded paths and sidewalks");
    tips.push("Consider wearing trail shoes for better traction");
  }

  if (weather.precipitationProbability > 50) {
    tips.push("Apply anti-chafe balm to prevent discomfort from wet clothing");
    tips.push("Wear a hat with a brim to keep rain out of your eyes");
  }

  if (weather.humidity > 70) {
    tips.push("High humidity reduces sweat evaporation - you may feel warmer than the temperature suggests");
  }

  if (effectiveTemp > 80) {
    tips.push("Stay hydrated - bring water or plan a route with water fountains");
    tips.push("Consider running in shaded areas or adjusting your time to early morning");
  }

  if (weather.windSpeed > 20) {
    tips.push("Plan your route to finish with a tailwind when you're most fatigued and sweaty");
  }

  return tips;
}

/**
 * Generate warnings
 */
function generateWarnings(weather: WeatherData, effectiveTemp: number): string[] {
  const warnings: string[] = [];

  if (effectiveTemp < 20) {
    warnings.push("⚠️ EXTREME COLD: Frostbite risk. Limit exposure and cover all skin.");
  }

  if (effectiveTemp > 90) {
    warnings.push("⚠️ EXTREME HEAT: Heat exhaustion risk. Consider running indoors.");
  }

  if (weather.precipitationProbability > 80 && weather.weatherCondition.includes('Thunder')) {
    warnings.push("⚠️ THUNDERSTORM: Lightning danger. Consider postponing your run.");
  }

  if (weather.windSpeed > 30) {
    warnings.push("⚠️ HIGH WINDS: Debris hazard. Use caution and stay alert.");
  }

  if (weather.uvIndex > 7) {
    warnings.push("⚠️ HIGH UV: Apply sunscreen and wear protective clothing.");
  }

  return warnings;
}

/**
 * Save recommendation to database
 */
export async function saveRecommendation(
  userId: string,
  date: Date,
  weather: WeatherData,
  recommendation: Recommendation
): Promise<string> {
  const recommendedItems = recommendation.outfit.map(item => ({
    itemId: item.item.id,
    category: item.item.subcategory || item.item.category,
    reason: item.reason
  }));

  const result = await query(
    `INSERT INTO recommendations
     (user_id, recommendation_date, recommendation_time, weather_data, recommended_items)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [
      userId,
      date.toISOString().split('T')[0],
      date.toISOString().split('T')[1].split('.')[0],
      JSON.stringify(weather),
      JSON.stringify({
        items: recommendedItems,
        explanation: recommendation.explanation,
        proTips: recommendation.proTips,
        warnings: recommendation.warnings
      })
    ]
  );

  return result.rows[0].id;
}
