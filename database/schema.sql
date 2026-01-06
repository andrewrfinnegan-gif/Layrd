-- Layrd Database Schema
-- PostgreSQL Database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- User preferences
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    location_name VARCHAR(255),
    temperature_preference VARCHAR(20) DEFAULT 'fahrenheit', -- 'fahrenheit' or 'celsius'
    runs_hot_cold VARCHAR(20) DEFAULT 'neutral', -- 'hot', 'cold', 'neutral'
    typical_run_time TIME DEFAULT '06:00:00',
    typical_run_intensity VARCHAR(20) DEFAULT 'moderate', -- 'easy', 'moderate', 'hard'
    notification_enabled BOOLEAN DEFAULT true,
    notification_time TIME DEFAULT '20:00:00',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Brands table (pre-populated with running brands)
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    logo_url TEXT,
    website_url TEXT,
    description TEXT,
    category VARCHAR(50), -- 'apparel', 'footwear', 'accessories'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_brands_name ON brands(name);
CREATE INDEX idx_brands_category ON brands(category);

-- Brand products (curated database of running gear)
CREATE TABLE brand_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'top', 'bottom', 'jacket', 'shoes', 'accessories'
    subcategory VARCHAR(50), -- 'base_layer', 'mid_layer', 'outer_layer', etc.
    image_url TEXT,
    product_url TEXT,
    temperature_min INTEGER, -- Minimum temperature rating in Fahrenheit
    temperature_max INTEGER, -- Maximum temperature rating in Fahrenheit
    features JSONB, -- { "water_resistant": true, "windproof": true, "reflective": true }
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_brand_products_brand ON brand_products(brand_id);
CREATE INDEX idx_brand_products_category ON brand_products(category);
CREATE INDEX idx_brand_products_temperature ON brand_products(temperature_min, temperature_max);

-- User's clothing closet
CREATE TABLE clothing_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
    brand_product_id UUID REFERENCES brand_products(id) ON DELETE SET NULL, -- If selected from database
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'top', 'bottom', 'jacket', 'shoes', 'accessories'
    subcategory VARCHAR(50), -- 'base_layer', 'mid_layer', 'outer_layer', etc.
    color VARCHAR(50),
    image_url TEXT, -- User's uploaded photo or brand photo
    temperature_min INTEGER, -- User can override or set custom
    temperature_max INTEGER,
    features JSONB, -- { "water_resistant": true, "windproof": true, "reflective": true, "high_visibility": true }
    notes TEXT, -- User's personal notes
    favorite BOOLEAN DEFAULT false,
    times_worn INTEGER DEFAULT 0, -- Track usage
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_clothing_items_user ON clothing_items(user_id);
CREATE INDEX idx_clothing_items_category ON clothing_items(category);
CREATE INDEX idx_clothing_items_temperature ON clothing_items(temperature_min, temperature_max);
CREATE INDEX idx_clothing_items_favorite ON clothing_items(favorite);

-- Weather cache (to avoid excessive API calls)
CREATE TABLE weather_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_lat DECIMAL(10, 8) NOT NULL,
    location_lng DECIMAL(11, 8) NOT NULL,
    forecast_date DATE NOT NULL,
    forecast_time TIME NOT NULL,
    temperature DECIMAL(5, 2),
    feels_like DECIMAL(5, 2),
    humidity INTEGER,
    wind_speed DECIMAL(5, 2),
    wind_direction VARCHAR(10),
    precipitation_probability INTEGER,
    precipitation_amount DECIMAL(5, 2),
    weather_condition VARCHAR(50), -- 'clear', 'cloudy', 'rain', 'snow', etc.
    weather_description TEXT,
    uv_index INTEGER,
    sunrise TIME,
    sunset TIME,
    raw_data JSONB, -- Store full API response
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(location_lat, location_lng, forecast_date, forecast_time)
);

-- Create indexes
CREATE INDEX idx_weather_cache_location ON weather_cache(location_lat, location_lng);
CREATE INDEX idx_weather_cache_date ON weather_cache(forecast_date, forecast_time);
CREATE INDEX idx_weather_cache_fetched ON weather_cache(fetched_at);

-- Recommendations history
CREATE TABLE recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    recommendation_date DATE NOT NULL,
    recommendation_time TIME NOT NULL,
    weather_data JSONB NOT NULL, -- Snapshot of weather at time of recommendation
    recommended_items JSONB NOT NULL, -- Array of clothing_item ids and reasoning
    -- {
    --   "items": [
    --     {"item_id": "uuid", "category": "base_layer", "reason": "..."},
    --     {"item_id": "uuid", "category": "outer_layer", "reason": "..."}
    --   ],
    --   "explanation": "...",
    --   "pro_tips": ["..."]
    -- }
    user_feedback VARCHAR(20), -- 'too_hot', 'too_cold', 'just_right', null
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_recommendations_user ON recommendations(user_id);
CREATE INDEX idx_recommendations_date ON recommendations(recommendation_date);
CREATE INDEX idx_recommendations_feedback ON recommendations(user_feedback);

-- User feedback for continuous improvement
CREATE TABLE recommendation_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recommendation_id UUID REFERENCES recommendations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    feedback_type VARCHAR(20) NOT NULL, -- 'too_hot', 'too_cold', 'just_right'
    actual_items_worn JSONB, -- What they actually wore
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_feedback_recommendation ON recommendation_feedback(recommendation_id);
CREATE INDEX idx_feedback_user ON recommendation_feedback(user_id);
CREATE INDEX idx_feedback_type ON recommendation_feedback(feedback_type);

-- Session tokens for authentication
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_brand_products_updated_at BEFORE UPDATE ON brand_products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clothing_items_updated_at BEFORE UPDATE ON clothing_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE users IS 'User accounts for the Layrd app';
COMMENT ON TABLE user_preferences IS 'User-specific preferences for weather and recommendations';
COMMENT ON TABLE brands IS 'Database of running gear brands';
COMMENT ON TABLE brand_products IS 'Curated catalog of running clothing and shoes from various brands';
COMMENT ON TABLE clothing_items IS 'User''s personal closet - their actual clothing items';
COMMENT ON TABLE weather_cache IS 'Cached weather data to reduce API calls';
COMMENT ON TABLE recommendations IS 'Historical record of outfit recommendations provided to users';
COMMENT ON TABLE recommendation_feedback IS 'User feedback on recommendation accuracy';
COMMENT ON TABLE sessions IS 'User session tokens for authentication';
