# Getting Started with Layrd

Welcome to Layrd! This guide will help you set up and run the application locally.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v14 or higher)
- **Expo CLI** (`npm install -g expo-cli`)
- **Git**

For mobile development:
- **iOS**: Xcode (macOS only) or Expo Go app on iOS device
- **Android**: Android Studio or Expo Go app on Android device

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Layrd
```

### 2. Set Up the Database

```bash
# Create PostgreSQL database
createdb layrd

# Run the schema
psql layrd < database/schema.sql

# Seed with brand data
psql layrd < database/seeds/brands.sql
```

### 3. Set Up the Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your configuration:
# - Database credentials
# - JWT secret
# - OpenWeather API key (get free key at https://openweathermap.org/api)
# - AWS S3 credentials (optional for image uploads)

nano .env  # or use your preferred editor

# Start the development server
npm run dev
```

The backend API will be running at `http://localhost:3000`

### 4. Set Up the Mobile App

```bash
cd mobile

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env to point to your backend
nano .env

# Start Expo
npm start
```

This will open the Expo DevTools in your browser. You can then:
- Press `i` to open iOS Simulator (macOS only)
- Press `a` to open Android Emulator
- Scan QR code with Expo Go app on your phone

## 🔑 API Keys Required

### OpenWeather API Key (Required)

1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Generate an API key
4. Add to `backend/.env` as `OPENWEATHER_API_KEY=your_key_here`

### AWS S3 (Optional - for image uploads)

1. Create an AWS account
2. Create an S3 bucket
3. Create IAM credentials with S3 access
4. Add credentials to `backend/.env`

## 📱 First Time Setup Flow

After starting the app:

1. **Register an Account**
   - Open the app
   - Tap "Sign Up"
   - Enter your name, email, and password

2. **Set Your Location**
   - Go to Profile → Settings
   - Grant location permissions
   - Or manually enter your city

3. **Add Your Running Gear**
   - Go to "Closet" tab
   - Tap "Add Your First Item"
   - Add items from your actual closet

4. **Get Your First Recommendation**
   - Return to Home tab
   - View tomorrow's weather and outfit recommendation

## 🛠️ Development

### Backend Development

```bash
cd backend

# Development with hot reload
npm run dev

# Run tests (when implemented)
npm test

# Build for production
npm run build

# Start production server
npm start
```

### Mobile Development

```bash
cd mobile

# Start Expo dev server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on Web
npm run web
```

### Database Migrations

When you make changes to the database schema:

```bash
# Apply changes
psql layrd < database/schema.sql
```

For production, consider using a migration tool like [node-pg-migrate](https://github.com/salsita/node-pg-migrate).

## 🏗️ Project Structure

```
Layrd/
├── backend/              # Node.js/Express API
│   ├── src/
│   │   ├── routes/      # API endpoints
│   │   ├── services/    # Business logic
│   │   ├── middleware/  # Express middleware
│   │   └── config/      # Configuration
│   └── package.json
│
├── mobile/              # React Native app
│   ├── src/
│   │   ├── screens/    # App screens
│   │   ├── navigation/ # Navigation setup
│   │   ├── contexts/   # React contexts
│   │   └── services/   # API services
│   └── package.json
│
├── database/           # Database files
│   ├── schema.sql     # Database schema
│   └── seeds/         # Seed data
│
└── docs/              # Documentation
    ├── API.md
    ├── ALGORITHM.md
    └── DESIGN.md
```

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
pg_isready

# Restart PostgreSQL (macOS)
brew services restart postgresql

# Restart PostgreSQL (Linux)
sudo systemctl restart postgresql
```

### Backend Won't Start

- Ensure all dependencies are installed: `npm install`
- Check `.env` file has all required variables
- Verify database is running and accessible
- Check logs for specific error messages

### Mobile App Issues

- Clear Expo cache: `expo start -c`
- Reset Metro bundler: `expo start --clear`
- Ensure backend is running and `API_BASE_URL` in `.env` is correct
- For iOS simulator issues, rebuild: `expo run:ios --configuration Release`

### Weather API Not Working

- Verify your OpenWeather API key is correct
- Check if you've exceeded free tier limits (60 calls/minute)
- Ensure location is properly set in user preferences

## 🧪 Testing

### Test User Flow

1. Register a new account
2. Set location to your city
3. Add 3-5 clothing items to your closet
4. View the recommendation
5. Check that items from your closet appear
6. Test different weather conditions by changing location

### API Testing

Use tools like Postman or curl:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get recommendation (with token)
curl http://localhost:3000/api/recommendations/today \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📚 Next Steps

- Read the [ALGORITHM.md](docs/ALGORITHM.md) to understand the recommendation logic
- Review [DESIGN.md](docs/DESIGN.md) for UI/UX guidelines
- Check out the full [README.md](README.md) for feature overview

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 💬 Support

For issues and questions:
- Check existing documentation
- Search GitHub issues
- Create a new issue with detailed information

---

Happy running! 🏃‍♂️🌤️
