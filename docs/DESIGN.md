# Layrd Design System

## Design Philosophy

Layrd's design balances **functionality with personality**. The app should feel:
- **Trustworthy**: Clear, accurate weather data and reasoning
- **Personal**: Your closet, your gear, your recommendations
- **Effortless**: Quick morning check-in, no friction
- **Unique**: Stand out from generic weather apps

## Color System

### Dynamic Weather-Based Colors

The app's primary color scheme adapts to current weather conditions:

#### Temperature Palettes

**Hot (>75°F)**
- Primary: `#FF6B35` (Coral Red)
- Secondary: `#FFA737` (Orange)
- Accent: `#FFD23F` (Yellow)
- Gradient: Warm sunset tones

**Warm (65-75°F)**
- Primary: `#F7931E` (Amber)
- Secondary: `#FDB462` (Peach)
- Accent: `#FFCC5C` (Gold)

**Mild (55-65°F)** - "Perfect Running Weather"
- Primary: `#4ECDC4` (Turquoise)
- Secondary: `#44A5A5` (Teal)
- Accent: `#95E1D3` (Mint)
- Gradient: Clear sky tones

**Cool (45-55°F)**
- Primary: `#6C5CE7` (Purple)
- Secondary: `#A29BFE` (Light Purple)
- Accent: `#74B9FF` (Sky Blue)

**Cold (32-45°F)**
- Primary: `#0984E3` (Blue)
- Secondary: `#74B9FF` (Light Blue)
- Accent: `#DFE6E9` (Ice)

**Freezing (<32°F)**
- Primary: `#2D3436` (Dark Blue-Gray)
- Secondary: `#636E72` (Slate)
- Accent: `#B2BEC3` (Frost)
- Gradient: Winter tones

### Static Brand Colors

- **Layrd Black**: `#1A1A1A`
- **Layrd White**: `#FAFAFA`
- **Success Green**: `#00B894`
- **Warning Orange**: `#FFA502`
- **Error Red**: `#FF3838`
- **Info Blue**: `#0984E3`

### Neutrals

- Gray 900: `#1A1A1A`
- Gray 700: `#4A4A4A`
- Gray 500: `#7A7A7A`
- Gray 300: `#BDBDBD`
- Gray 100: `#F5F5F5`
- White: `#FFFFFF`

## Typography

### Font Family

**Primary**: **Inter** - Clean, modern, excellent readability
- Regular (400)
- Medium (500)
- Semibold (600)
- Bold (700)

**Secondary/Data**: **SF Mono** / **Roboto Mono** - For temperature readings, numbers
- Regular (400)
- Medium (500)

### Type Scale

- **Hero**: 48px / Bold - Main temperature display
- **H1**: 32px / Bold - Screen titles
- **H2**: 24px / Semibold - Section headers
- **H3**: 20px / Semibold - Card titles
- **Body Large**: 18px / Regular - Primary content
- **Body**: 16px / Regular - Standard text
- **Body Small**: 14px / Regular - Secondary info
- **Caption**: 12px / Medium - Labels, metadata
- **Tiny**: 10px / Medium - Timestamps, fine print

## Spacing System

Based on 8px grid:

- **XXS**: 4px
- **XS**: 8px
- **S**: 12px
- **M**: 16px
- **L**: 24px
- **XL**: 32px
- **XXL**: 48px
- **XXXL**: 64px

## Components

### Cards

```
Standard Card:
- Border radius: 16px
- Padding: 16px
- Shadow: 0px 2px 8px rgba(0,0,0,0.08)
- Background: White
- Border: None (use shadow for depth)

Feature Card (Clothing Item):
- Border radius: 20px
- Padding: 12px
- Shadow: 0px 4px 12px rgba(0,0,0,0.1)
- Hover/Press: Scale(0.98) + deeper shadow
- Image: Full width, 16px radius on top
```

### Buttons

```
Primary Button:
- Height: 52px
- Border radius: 26px (pill shape)
- Font: 16px Semibold
- Background: Weather-based primary color
- Shadow: 0px 4px 12px rgba(0,0,0,0.15)
- Press: Scale(0.98)

Secondary Button:
- Height: 48px
- Border radius: 24px
- Font: 16px Medium
- Background: Transparent
- Border: 2px solid primary color
- Color: Primary color

Text Button:
- Height: 44px
- Font: 16px Semibold
- Color: Primary color
- No background, no border
```

### Input Fields

```
Text Input:
- Height: 56px
- Border radius: 12px
- Background: Gray 100
- Border: 2px solid transparent (active: primary color)
- Padding: 16px
- Font: 16px Regular
- Placeholder: Gray 500
```

### Icons

- **Style**: Outlined, rounded corners
- **Library**: Ionicons or Feather Icons
- **Sizes**:
  - Small: 16px
  - Medium: 24px
  - Large: 32px
  - XL: 48px

## Screen Layouts

### Home Dashboard

```
┌─────────────────────────────┐
│  Good Morning, [Name] 👋    │ ← Personalized greeting
│  [Location] · [Time]        │
├─────────────────────────────┤
│                             │
│        [LARGE TEMP]°        │ ← Hero temperature
│      Feels like [X]°        │
│    [Weather condition]      │
│                             │
│  ┌───────────────────────┐  │
│  │  [Weather Icon]       │  │ ← Weather card with
│  │  Wind: 12 mph         │  │   key details
│  │  Humidity: 65%        │  │
│  │  Precipitation: 0%    │  │
│  └───────────────────────┘  │
│                             │
│  What to Wear Today         │
│  ┌─────┐ ┌─────┐ ┌─────┐   │
│  │ 👕  │ │ 🩳  │ │ 🧢  │   │ ← Recommended items
│  │Item │ │Item │ │Item │   │   (from user's closet)
│  └─────┘ └─────┘ └─────┘   │
│                             │
│  [See Full Details] →       │
└─────────────────────────────┘
```

### Closet Screen

```
┌─────────────────────────────┐
│  ← My Closet    [+ Add]     │
├─────────────────────────────┤
│  [Filter: All ▼] [Sort ⚙️]  │
├─────────────────────────────┤
│                             │
│  ┌─────┐ ┌─────┐ ┌─────┐   │
│  │ 📸  │ │ 📸  │ │ 📸  │   │
│  │Nike │ │Brks │ │Hoka │   │ ← Grid of clothing
│  └─────┘ └─────┘ └─────┘   │   items with photos
│                             │
│  ┌─────┐ ┌─────┐ ┌─────┐   │
│  │ 📸  │ │ 📸  │ │ 📸  │   │
│  │Pat. │ │Asics│ │NB   │   │
│  └─────┘ └─────┘ └─────┘   │
└─────────────────────────────┘
```

### Recommendation Detail

```
┌─────────────────────────────┐
│  ← Today's Outfit            │
├─────────────────────────────┤
│  Based on:                  │
│  42°F, feels like 35°F      │
│  Wind: 15 mph ↗             │
│  Light rain expected        │
├─────────────────────────────┤
│                             │
│  Top                        │
│  ┌───────────────────────┐  │
│  │    [Item Image]       │  │
│  │  Long Sleeve Shirt    │  │
│  │  Nike Dri-FIT         │  │
│  │                       │  │
│  │  Why: Base layer for  │  │
│  │  warmth & wicking     │  │
│  └───────────────────────┘  │
│                             │
│  Outer Layer                │
│  ┌───────────────────────┐  │
│  │    [Item Image]       │  │
│  │  Rain Jacket          │  │
│  │  Patagonia Houdini    │  │
│  │                       │  │
│  │  Why: Protection from │  │
│  │  light rain           │  │
│  └───────────────────────┘  │
│                             │
│  [+ View all 6 items]       │
│                             │
│  💡 Pro Tip:                │
│  Remove jacket after warm-up│
│  Ice possible on trails     │
└─────────────────────────────┘
```

## Animations & Interactions

### Micro-interactions

- **Card Press**: Scale to 0.98, 150ms ease-out
- **Button Press**: Scale to 0.96, 100ms ease-out
- **Page Transitions**: Slide from right, 300ms ease-out
- **Weather Update**: Subtle fade + scale, 400ms
- **Adding to Closet**: Success checkmark animation, confetti (optional)

### Loading States

- **Skeleton Screens**: For weather data and recommendations
- **Shimmer Effect**: On loading cards
- **Pull to Refresh**: Custom weather-themed animation

### Gesture Interactions

- **Swipe**: Navigate between days (today, tomorrow, week view)
- **Long Press**: On closet items for quick actions (edit, delete)
- **Pinch**: Zoom on clothing item photos

## Unique Design Elements

### Weather-Driven Gradients

Background gradients that subtly shift based on conditions:
- **Sunny**: Warm yellow-to-blue gradient
- **Cloudy**: Gray gradient
- **Rainy**: Blue-to-gray gradient
- **Night**: Dark gradient with subtle stars

### "Layering" Visual Metaphor

When showing outfit recommendations, visually stack items to show layering:
```
     ┌─────────┐
    ┌─────────┐│  ← Jacket (outer)
   ┌─────────┐││  ← Mid layer
   │ Base    │││  ← Base layer
   └─────────┘││
    └─────────┘│
     └─────────┘
```

### Temperature Gauge

Custom circular temperature display with color-coded segments:
```
        Cold  ←  32°F  → Hot
    ┌─────────────────────┐
    │    ●─────────────   │
    │  ╱                  │
    │ 42°F                │
    └─────────────────────┘
```

### Closet Item Cards

Show items with:
- **Photo**: User's actual clothing
- **Brand Logo**: Small badge overlay
- **Temperature Tag**: "32-45°F" indicator
- **Weather Icons**: Rain-safe, windproof badges

## Accessibility

- **Minimum Touch Target**: 44x44px
- **Color Contrast**: WCAG AA compliant (4.5:1 for text)
- **Font Sizes**: Support Dynamic Type (iOS) / Font Scaling (Android)
- **Screen Readers**: Proper labels for all interactive elements
- **Reduced Motion**: Respect system preferences, disable animations
- **Dark Mode**: Full support (separate color palette)

## Dark Mode

### Dark Palette

- **Background**: `#121212`
- **Surface**: `#1E1E1E`
- **Surface Variant**: `#2C2C2C`
- **On Background**: `#FFFFFF`
- **On Surface**: `#F5F5F5`

Weather colors remain vibrant but slightly desaturated in dark mode.

## Illustrations

### Custom Illustrations for:

- **Empty States**:
  - Empty closet: Open wardrobe illustration
  - No recommendations: Runner looking at cloudy sky
  - No internet: Disconnected cloud

- **Onboarding**:
  - Welcome screen: Runner checking phone
  - Permission screens: Location pin, camera, notifications

- **Achievements/Milestones**:
  - First run tracked
  - Closet fully set up
  - 30-day streak

## Photography Guidelines

### User-Uploaded Clothing Photos

- **Background**: Encourage neutral backgrounds
- **Lighting**: Well-lit photos preferred
- **Filters**: Minimal filters to ensure accurate color
- **Cropping**: Auto-crop to square or 3:4 ratio

### Brand Database Photos

- **Style**: Product shots on white background
- **Consistency**: Same angle, lighting across all items
- **Resolution**: High-res, compressed for mobile

## Copywriting Tone

- **Friendly but Knowledgeable**: Like a running buddy who knows weather
- **Concise**: Runners check in the morning, make it fast
- **Encouraging**: "You've got this!" energy
- **Helpful**: Explain the "why" behind recommendations
- **Honest**: "It's going to be tough out there" when needed

### Example Copy

✅ **Good**: "42°F with wind? Layer up! You'll warm up after the first mile."

❌ **Bad**: "The current atmospheric conditions suggest multi-layer approach."

✅ **Good**: "Rain jacket recommended - 70% chance of rain at 6 AM"

❌ **Bad**: "Precipitation probability is moderately elevated during your scheduled activity window."

## Brand Identity

### Logo Concept

"Layrd" wordmark with:
- Clean, modern sans-serif
- Subtle layering effect (offset shadows or stacked letters)
- Weather icon integration (optional)

### App Icon

- **Design**: Minimalist, recognizable at small sizes
- **Concept**: Stacked layers or weather + clothing fusion
- **Color**: Weather-dynamic or signature Layrd color
- **Shape**: Rounded square (iOS) / Adaptive icon (Android)

## Design Inspiration

- **Apple Weather**: Clean data presentation, beautiful animations
- **Strava**: Social running focus, activity tracking aesthetic
- **ASOS App**: Product browsing, closet organization
- **Nike Run Club**: Motivational copy, runner-first design
- **Unique Twist**: Personal closet + weather fusion

## Do's and Don'ts

### Do's ✅
- Use weather-responsive colors to create mood
- Show actual user photos prominently
- Explain recommendations clearly
- Make daily check-in < 5 seconds
- Celebrate user's running consistency

### Don'ts ❌
- Don't use generic stock photos of runners
- Don't overwhelm with too much weather data
- Don't hide key info behind multiple taps
- Don't use overly technical weather terminology
- Don't make the app feel like a generic e-commerce closet

## Implementation Notes

- Use **React Native Paper** as base component library
- Heavily customize components to match this design system
- Create shared theme file with all colors, spacing, typography
- Build reusable component library (Button, Card, Input, etc.)
- Use React Navigation for screen transitions
- Implement dark mode with React Context for theme switching
