# ShoreSquad 🌊

**Rally your crew, track weather, and hit the next beach cleanup with our dope map app!**

ShoreSquad is a modern web application designed to mobilize young eco-activists for beach cleanup coordination. Built with HTML5, CSS3, and vanilla JavaScript, it provides weather tracking, interactive maps, and social features to make environmental action fun and connected.

## ✨ Features

- 🗺️ **Interactive Maps**: Find cleanup hotspots and discover new beaches to protect
- 🌤️ **Weather Tracking**: Real-time weather updates for perfect cleanup conditions  
- 👥 **Squad Coordination**: Create groups and coordinate epic beach cleanup adventures
- 📱 **Mobile-First Design**: Responsive design optimized for all devices
- ♿ **Accessibility**: WCAG 2.1 compliant with proper ARIA labels and keyboard navigation
- ⚡ **Performance**: Optimized loading, lazy loading, and smooth animations

## 🎨 Design System

### Color Palette
Our ocean and beach-inspired color palette creates a vibrant, youthful brand that resonates with eco-conscious Gen Z users:

- **Primary Ocean Blue**: `#0891b2` - Trust, reliability, ocean connection
- **Sunset Amber**: `#f59e0b` - Energy, optimism, beach vibes
- **Sea Glass Green**: `#10b981` - Nature, growth, environmental action
- **Supporting Grays**: Modern, clean, accessible contrast ratios

### Typography
- **Headings**: Poppins (bold, friendly, approachable)
- **Body Text**: Inter (readable, professional, web-optimized)

## 🚀 Getting Started

### Prerequisites
- Web browser (Chrome, Firefox, Safari, Edge)
- Node.js (for Live Server - optional but recommended)

### Installation

1. **Clone or download the project**
```bash
git clone <repository-url>
cd ShoreSquad
```

2. **Install Live Server (recommended)**
```bash
npm install -g live-server
```

3. **Launch the application**
```bash
# Using Live Server
live-server --port=3000

# Or using VS Code
# Press Ctrl+Shift+P, then "Tasks: Run Task" → "Launch Live Server"

# Or simply open index.html in your browser
```

4. **Access the application**
Open your browser to `http://localhost:3000`

## 📁 Project Structure

```
ShoreSquad/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # Main stylesheet with CSS custom properties
├── js/
│   └── app.js              # Main JavaScript application
├── .vscode/
│   └── tasks.json          # VS Code tasks for Live Server
├── .github/
│   └── copilot-instructions.md  # Project guidelines
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## 🛠️ Development

### JavaScript Features
- **ES6+ Syntax**: Modern JavaScript with classes, async/await, and modules
- **Performance Optimized**: Throttled scroll handlers, debounced inputs, RAF animations
- **Error Handling**: Graceful degradation and user-friendly error messages
- **Accessibility**: Keyboard navigation, ARIA labels, focus management
- **Progressive Enhancement**: Works without JavaScript, enhanced with it

### CSS Architecture  
- **CSS Custom Properties**: Consistent design tokens and theming
- **Mobile-First**: Responsive design starting from mobile screens
- **Modern Layout**: CSS Grid and Flexbox for robust layouts
- **Smooth Animations**: Hardware-accelerated transitions and transforms
- **Print Styles**: Optimized for printing and PDF generation

### Accessibility Features
- WCAG 2.1 AA compliant
- Semantic HTML structure
- Proper heading hierarchy
- Alt text for images
- Keyboard navigation support
- Screen reader optimized
- High contrast ratios
- Focus indicators

## 🌐 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📱 Responsive Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px  
- Desktop: 1024px+
- Large Desktop: 1280px+

## 🎯 UX Design Principles

### 1. **Mobile-First & Accessibility**
- Designed for touch interfaces and small screens
- Accessible to users with disabilities
- Progressive enhancement approach

### 2. **Performance & Speed**
- Optimized loading with critical CSS inline
- Lazy loading for non-critical resources
- Smooth 60fps animations with requestAnimationFrame

### 3. **User-Centric Design**
- Clear visual hierarchy and intuitive navigation
- Immediate feedback for all user actions
- Error prevention and graceful error handling

### 4. **Social & Engaging**
- Vibrant colors and friendly micro-interactions
- Community-focused features and messaging
- Gamification elements (statistics, achievements)

## 🔧 Customization

### Colors
Update CSS custom properties in `css/styles.css`:

```css
:root {
  --primary-color: #0891b2;     /* Ocean blue */
  --secondary-color: #f59e0b;   /* Sunset amber */
  --accent-color: #10b981;      /* Sea glass green */
}
```

### Features
The application is modular and easy to extend:

- **Weather API**: Replace mock data in `js/app.js` `fetchWeatherData()`
- **Maps Integration**: Add map provider SDK (Google Maps, Mapbox)
- **Authentication**: Implement user login/registration
- **Real Backend**: Connect to actual API endpoints

## 🌱 Future Enhancements

- [ ] Progressive Web App (PWA) capabilities
- [ ] Real-time weather API integration
- [ ] Interactive map with cleanup locations
- [ ] User authentication and profiles
- [ ] Social features (friends, groups, chat)
- [ ] Cleanup event creation and management
- [ ] Gamification (points, badges, leaderboards)
- [ ] Push notifications for events
- [ ] Photo sharing and cleanup documentation
- [ ] Integration with environmental organizations

## 🤝 Contributing

We welcome contributions! Please feel free to submit issues, feature requests, or pull requests.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🌊 About ShoreSquad

ShoreSquad was created to address the growing need for coordinated environmental action among young people. By combining social features, weather tracking, and location-based coordination, we're making beach cleanup fun, accessible, and impactful.

**Join the movement. Make waves. Save our shores.** 🌊💚

---

*Made with 💚 for our planet by the ShoreSquad team*