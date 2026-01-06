# Layrd

**Your Personal Running Weather & Clothing Advisor**

Layrd is a mobile application that provides runners with granular, personalized clothing recommendations based on detailed weather analysis and their personal closet inventory.

## 🌟 Features

- **Smart Weather Analysis**: Multi-variable weather assessment (temperature, wind, humidity, precipitation, "feels like" temp)
- **Personalized Recommendations**: Get specific clothing suggestions from YOUR closet
- **Digital Closet**: Upload and manage your running gear inventory
- **Brand Database**: Browse and select from popular running brands (Nike, Brooks, Hoka, Patagonia, etc.)
- **Daily Notifications**: Morning reminders with weather and outfit recommendations
- **Unique Design**: Modern, user-friendly interface that stands out

## 🏗️ Architecture

### Tech Stack

**Mobile App (Frontend)**
- React Native with Expo
- TypeScript
- React Navigation
- React Native Paper (Material Design with customization)
- Async Storage for local data
- Axios for API calls

**Backend API**
- Node.js with Express
- TypeScript
- PostgreSQL database
- JWT authentication
- AWS S3 for image storage
- Weather API integration (OpenWeatherMap)

**Database**
- PostgreSQL for relational data
- Redis for caching (optional, for production)

### Project Structure

```
Layrd/
├── mobile/                 # React Native mobile application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── screens/       # App screens
│   │   ├── navigation/    # Navigation configuration
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   ├── types/         # TypeScript types
│   │   └── assets/        # Images, fonts, etc.
│   ├── App.tsx
│   └── package.json
│
├── backend/               # Node.js backend server
│   ├── src/
│   │   ├── controllers/  # Route controllers
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   ├── services/     # Business logic
│   │   ├── utils/        # Helper functions
│   │   └── config/       # Configuration files
│   ├── server.ts
│   └── package.json
│
├── database/             # Database setup
│   ├── migrations/      # Database migrations
│   ├── seeds/           # Seed data (brands, products)
│   └── schema.sql
│
└── docs/                # Documentation
    ├── API.md          # API documentation
    ├── ALGORITHM.md    # Recommendation algorithm docs
    └── DESIGN.md       # Design guidelines
```

## 🎯 Core Algorithm

The recommendation engine considers:

1. **Temperature Range**: Base layer decisions
2. **Wind Chill**: Affects perceived temperature
3. **Precipitation**: Rain gear, water-resistant clothing
4. **Humidity**: Breathability requirements
5. **Time of Day**: Visibility gear for early morning/evening
6. **User Preferences**: Saved comfort levels, typical pace

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL 14+
- Expo CLI
- AWS Account (for S3 image storage)
- OpenWeatherMap API key

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd Layrd

# Set up backend
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run migrate
npm run seed
npm run dev

# Set up mobile app
cd ../mobile
npm install
cp .env.example .env
# Configure your .env file
npm start
```

## 📱 Key Screens

1. **Home/Dashboard**: Today's weather + recommendation preview
2. **Detailed Recommendation**: Full outfit breakdown with reasoning
3. **My Closet**: Grid view of all clothing items
4. **Add to Closet**: Camera upload or brand database selection
5. **Brand Catalog**: Browse running gear by brand
6. **Settings**: Location, preferences, notifications
7. **Profile**: User info and running stats

## 🎨 Design Principles

- **Clean & Minimal**: Focus on essential information
- **Weather-Driven Colors**: Dynamic color scheme based on conditions
- **Fast Interaction**: Quick daily check-in flow
- **Personal Touch**: Showcase user's actual gear
- **Trust Through Detail**: Show WHY recommendations are made

## 📊 Database Schema

### Users
- id, email, password_hash, name, location, preferences

### ClothingItems
- id, user_id, name, brand_id, category, temperature_range, weather_conditions, image_url

### Brands
- id, name, logo_url, category

### BrandProducts
- id, brand_id, name, category, temperature_rating, features, image_url

### WeatherRecommendations
- id, user_id, date, weather_data, recommended_items, created_at

## 🔐 Security

- JWT-based authentication
- Bcrypt password hashing
- S3 presigned URLs for image uploads
- Rate limiting on API endpoints
- Input validation and sanitization

## 📈 Future Enhancements

- Social features (share outfits)
- Integration with running apps (Strava, Garmin)
- Weather accuracy feedback loop
- Community-sourced gear reviews
- Machine learning for personalized preferences
- Apple Watch/Android Wear companion app

## 📄 License

MIT

## 👥 Contributing

Contributions welcome! Please read CONTRIBUTING.md for guidelines.
