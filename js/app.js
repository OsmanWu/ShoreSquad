/**
 * ShoreSquad Web App - Main JavaScript File
 * Features: Navigation, Weather API, Form Handling, Smooth Scrolling, Performance Optimization
 */

'use strict';

class ShoreSquadApp {
  constructor() {
    this.init();
  }

  // Initialize the application
  init() {
    this.setupEventListeners();
    this.initializeComponents();
    this.checkNetworkStatus();
    this.setupIntersectionObserver();
    
    // Performance: Set up requestAnimationFrame for smooth animations
    this.lastScrollY = window.scrollY;
    this.setupScrollHandler();
  }

  // Set up all event listeners
  setupEventListeners() {
    // DOM Content Loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.onDOMReady());
    } else {
      this.onDOMReady();
    }

    // Navigation
    this.setupNavigation();
    
    // Button handlers
    this.setupButtonHandlers();
    
    // Form handlers
    this.setupFormHandlers();
    
    // Keyboard navigation
    this.setupKeyboardNavigation();
    
    // Window events
    window.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 16));
    window.addEventListener('resize', this.debounce(this.handleResize.bind(this), 250));
    window.addEventListener('online', () => this.showNotification('Connection restored! 🌐', 'success'));
    window.addEventListener('offline', () => this.showNotification('You\'re offline. Some features may be limited. 📱', 'warning'));
  }

  // DOM Ready handler
  onDOMReady() {
    this.animateCounters();
    this.loadWeatherData();
    this.setupLazyLoading();
    
    // Accessibility: Focus management
    this.setupFocusManagement();
    
    // Show app content (fade in)
    document.body.style.opacity = '1';
  }

  // Navigation functionality
  setupNavigation() {
    const navToggle = document.querySelector('.nav__toggle');
    const navMenu = document.querySelector('.nav__menu');
    const navLinks = document.querySelectorAll('.nav__link');

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleMobileMenu(navToggle, navMenu);
      });
    }

    // Close mobile menu when clicking nav links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('nav__menu--active')) {
          this.toggleMobileMenu(navToggle, navMenu);
        }
      });
    });

    // Smooth scrolling for anchor links
    navLinks.forEach(link => {
      if (link.getAttribute('href').startsWith('#')) {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.smoothScrollTo(link.getAttribute('href'));
        });
      }
    });
  }

  // Toggle mobile menu
  toggleMobileMenu(toggle, menu) {
    const isActive = menu.classList.toggle('nav__menu--active');
    toggle.setAttribute('aria-expanded', isActive);
    
    // Animate hamburger lines
    const lines = toggle.querySelectorAll('.nav__toggle-line');
    if (isActive) {
      lines[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      lines[1].style.opacity = '0';
      lines[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
    } else {
      lines.forEach(line => {
        line.style.transform = '';
        line.style.opacity = '';
      });
    }
    
    // Lock body scroll when menu is open
    document.body.style.overflow = isActive ? 'hidden' : '';
  }

  // Button event handlers
  setupButtonHandlers() {
    const handlers = {
      'get-started-btn': () => this.handleGetStarted(),
      'explore-map-btn': () => this.handleExploreMap(),
      'refresh-weather-btn': () => this.loadWeatherData(true),
      'create-squad-btn': () => this.handleCreateSquad(),
      'find-squad-btn': () => this.handleFindSquad()
    };

    Object.entries(handlers).forEach(([id, handler]) => {
      const element = document.getElementById(id);
      if (element) {
        element.addEventListener('click', (e) => {
          e.preventDefault();
          handler();
        });
      }
    });
  }

  // Form handling
  setupFormHandlers() {
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => this.handleSignupSubmit(e));
      
      const emailInput = signupForm.querySelector('#email');
      if (emailInput) {
        emailInput.addEventListener('input', this.debounce(() => this.validateEmail(emailInput), 300));
        emailInput.addEventListener('blur', () => this.validateEmail(emailInput));
      }
    }
  }

  // Handle signup form submission
  handleSignupSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    
    if (this.validateEmail(document.getElementById('email'))) {
      this.showLoading(true);
      
      // Simulate API call
      setTimeout(() => {
        this.showLoading(false);
        this.showNotification(`Welcome to ShoreSquad! Check your email (${email}) for next steps. 🎉`, 'success');
        e.target.reset();
      }, 2000);
    }
  }

  // Email validation
  validateEmail(input) {
    const email = input.value.trim();
    const errorElement = document.getElementById('email-error');
    
    if (!email) {
      this.showFieldError(errorElement, '');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      this.showFieldError(errorElement, 'Please enter a valid email address');
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    
    this.showFieldError(errorElement, '');
    input.setAttribute('aria-invalid', 'false');
    return true;
  }

  // Show field error
  showFieldError(errorElement, message) {
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.toggle('form-error--visible', !!message);
    }
  }

  // Weather functionality
  async loadWeatherData(refresh = false) {
    const weatherElements = {
      location: document.getElementById('current-location'),
      temp: document.getElementById('current-temp'),
      condition: document.getElementById('weather-condition'),
      forecast: document.getElementById('weather-forecast'),
      updated: document.getElementById('weather-updated')
    };

    // Show loading state
    this.updateWeatherLoadingState(true);

    // Check if we have cached data and it's not a refresh
    const cachedData = this.getCachedWeather();
    if (!refresh && cachedData && this.isDataFresh(cachedData.timestamp)) {
      this.updateWeatherUI(weatherElements, cachedData.data);
      return;
    }

    try {
      // Try to get user's location
      const position = await this.getUserLocation();
      const weatherData = await this.fetchWeatherData(position.coords);
      
      // Cache the data
      this.cacheWeatherData(weatherData);
      
      // Update UI
      this.updateWeatherUI(weatherElements, weatherData);
      
    } catch (error) {
      console.warn('Weather data unavailable:', error.message);
      this.updateWeatherUI(weatherElements, this.getMockWeatherData());
    } finally {
      // Hide loading state
      this.updateWeatherLoadingState(false);
      
      // Update timestamp
      if (weatherElements.updated) {
        weatherElements.updated.textContent = `Updated ${new Date().toLocaleTimeString('en-SG', { 
          hour: '2-digit', 
          minute: '2-digit',
          timeZone: 'Asia/Singapore'
        })}`;
      }
    }
  }

  // Get user's geolocation
  getUserLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        resolve,
        () => reject(new Error('Location access denied')),
        { timeout: 10000, maximumAge: 300000 } // 5 minute cache
      );
    });
  }

  // Fetch weather data from Singapore NEA APIs
  async fetchWeatherData(coords) {
    try {
      // Fetch current weather data from multiple NEA APIs in parallel
      const [temperatureData, humidityData, rainfallData, forecastData] = await Promise.all([
        this.fetchNEAData('air-temperature'),
        this.fetchNEAData('relative-humidity'), 
        this.fetchNEAData('rainfall'),
        this.fetchNEAData('4-day-weather-forecast')
      ]);

      // Process current weather from the closest station to Pasir Ris
      const currentWeather = this.processCurrentWeather(temperatureData, humidityData, rainfallData);
      
      // Process 4-day forecast
      const forecast = this.processForecastData(forecastData);

      return {
        location: 'Pasir Ris Beach, Singapore',
        temperature: currentWeather.temperature,
        condition: currentWeather.condition,
        humidity: currentWeather.humidity,
        rainfall: currentWeather.rainfall,
        forecast: forecast
      };
    } catch (error) {
      console.warn('NEA API unavailable, using fallback data:', error.message);
      return this.getMockWeatherData();
    }
  }

  // Fetch data from NEA API endpoints
  async fetchNEAData(endpoint) {
    const response = await fetch(`https://api.data.gov.sg/v1/environment/${endpoint}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`NEA API error: ${response.status}`);
    }
    
    return await response.json();
  }

  // Process current weather data from NEA APIs
  processCurrentWeather(tempData, humidityData, rainfallData) {
    // Find the station closest to Pasir Ris (coordinates: 1.381497, 103.955574)
    const pasirRisCoords = { lat: 1.381497, lng: 103.955574 };
    
    // Get the most recent readings
    const latestTemp = this.getClosestStationReading(tempData, pasirRisCoords);
    const latestHumidity = this.getClosestStationReading(humidityData, pasirRisCoords);
    const latestRainfall = this.getClosestStationReading(rainfallData, pasirRisCoords);
    
    // Determine weather condition based on data
    let condition = 'Sunny';
    if (latestRainfall && latestRainfall > 0.5) {
      condition = 'Rainy';
    } else if (latestHumidity && latestHumidity > 85) {
      condition = 'Humid & Cloudy';
    } else if (latestHumidity && latestHumidity > 70) {
      condition = 'Partly Cloudy';
    }
    
    return {
      temperature: latestTemp || 28,
      condition: condition,
      humidity: latestHumidity || 75,
      rainfall: latestRainfall || 0
    };
  }

  // Get reading from station closest to target coordinates
  getClosestStationReading(apiData, targetCoords) {
    if (!apiData || !apiData.items || !apiData.items[0]) return null;
    
    const latestItem = apiData.items[0];
    const stations = apiData.metadata?.stations || [];
    
    // Find closest station using simple distance calculation
    let closestStation = null;
    let minDistance = Infinity;
    
    stations.forEach(station => {
      if (station.location) {
        const distance = this.calculateDistance(
          targetCoords.lat, targetCoords.lng,
          station.location.latitude, station.location.longitude
        );
        if (distance < minDistance) {
          minDistance = distance;
          closestStation = station;
        }
      }
    });
    
    // Get reading from closest station
    if (closestStation && latestItem.readings) {
      const reading = latestItem.readings.find(r => r.station_id === closestStation.id);
      return reading ? reading.value : null;
    }
    
    // Fallback: use first available reading
    return latestItem.readings && latestItem.readings[0] ? latestItem.readings[0].value : null;
  }

  // Calculate simple distance between two coordinates
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }

  // Process 4-day forecast data from NEA API
  processForecastData(forecastData) {
    if (!forecastData || !forecastData.items || !forecastData.items[0]) {
      return this.getFallbackForecast();
    }
    
    const forecasts = forecastData.items[0].forecasts || [];
    const days = ['Today', 'Tomorrow', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'];
    
    return forecasts.slice(0, 4).map((forecast, index) => {
      const dayName = index === 0 ? 'Today' : 
                     index === 1 ? 'Tomorrow' : 
                     this.getDayName(new Date(forecast.date));
      
      return {
        day: dayName,
        temp: `${forecast.temperature.low}-${forecast.temperature.high}°C`,
        condition: this.getWeatherEmoji(forecast.forecast),
        description: forecast.forecast,
        humidity: `${forecast.relative_humidity.low}-${forecast.relative_humidity.high}%`,
        wind: `${forecast.wind.speed.low}-${forecast.wind.speed.high} km/h ${forecast.wind.direction}`
      };
    });
  }

  // Get day name from date
  getDayName(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
  }

  // Convert weather description to emoji
  getWeatherEmoji(description) {
    const desc = description.toLowerCase();
    if (desc.includes('thunder') || desc.includes('storm')) return '⛈️';
    if (desc.includes('heavy') && desc.includes('rain')) return '🌧️';
    if (desc.includes('shower') || desc.includes('rain')) return '🌦️';
    if (desc.includes('cloudy')) return '☁️';
    if (desc.includes('partly')) return '⛅';
    if (desc.includes('fair') || desc.includes('sunny')) return '☀️';
    return '🌤️';
  }

  // Fallback forecast if API fails
  getFallbackForecast() {
    return [
      { day: 'Today', temp: '24-32°C', condition: '⛅', description: 'Partly Cloudy' },
      { day: 'Tomorrow', temp: '25-33°C', condition: '🌦️', description: 'Light Showers' },
      { day: 'Thu', temp: '24-31°C', condition: '☁️', description: 'Cloudy' },
      { day: 'Fri', temp: '25-32°C', condition: '☀️', description: 'Fair & Warm' }
    ];
  }

  // Update weather UI with enhanced data
  updateWeatherUI(elements, data) {
    if (elements.location) elements.location.textContent = data.location;
    if (elements.temp) elements.temp.textContent = `${data.temperature}°C`;
    if (elements.condition) {
      let conditionText = data.condition;
      if (data.humidity) conditionText += ` • ${data.humidity}% humidity`;
      if (data.rainfall && data.rainfall > 0) conditionText += ` • ${data.rainfall}mm rain`;
      elements.condition.textContent = conditionText;
    }
    
    if (elements.forecast && data.forecast) {
      elements.forecast.innerHTML = data.forecast.map(item => `
        <div class="forecast-item" role="listitem" title="${item.description || item.day}">
          <div class="forecast-day">${item.day}</div>
          <div class="forecast-icon" aria-hidden="true" title="${item.description || ''}">${item.condition}</div>
          <div class="forecast-temp">${item.temp}</div>
          ${item.humidity ? `<div class="forecast-humidity">${item.humidity}</div>` : ''}
          ${item.wind ? `<div class="forecast-wind">${item.wind}</div>` : ''}
        </div>
      `).join('');
    }
  }

  // Cache weather data
  cacheWeatherData(data) {
    try {
      const cacheData = {
        data,
        timestamp: Date.now()
      };
      localStorage.setItem('shoresquad_weather', JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Could not cache weather data:', error);
    }
  }

  // Get cached weather data
  getCachedWeather() {
    try {
      const cached = localStorage.getItem('shoresquad_weather');
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      return null;
    }
  }

  // Check if cached data is fresh (within 30 minutes)
  isDataFresh(timestamp) {
    return Date.now() - timestamp < 30 * 60 * 1000; // 30 minutes
  }

  // Mock weather data for fallback (Singapore conditions)
  getMockWeatherData() {
    return {
      location: 'Pasir Ris Beach, Singapore',
      temperature: 29,
      condition: 'Perfect for cleanup!',
      humidity: 78,
      rainfall: 0,
      forecast: [
        { 
          day: 'Today', 
          temp: '25-32°C', 
          condition: '☀️',
          description: 'Fair & Warm',
          humidity: '65-85%',
          wind: '10-15 km/h NE'
        },
        { 
          day: 'Tomorrow', 
          temp: '24-31°C', 
          condition: '⛅',
          description: 'Partly Cloudy',
          humidity: '70-90%',
          wind: '8-18 km/h E'
        },
        { 
          day: 'Thu', 
          temp: '25-33°C', 
          condition: '🌦️',
          description: 'Afternoon Showers',
          humidity: '75-95%',
          wind: '5-12 km/h SE'
        },
        { 
          day: 'Fri', 
          temp: '26-32°C', 
          condition: '☁️',
          description: 'Cloudy',
          humidity: '70-88%',
          wind: '12-20 km/h NW'
        }
      ]
    };
  }

  // Counter animation for statistics
  animateCounters() {
    const counters = [
      { element: document.getElementById('total-members'), target: 12847, suffix: '' },
      { element: document.getElementById('cleanups-completed'), target: 2456, suffix: '' },
      { element: document.getElementById('trash-collected'), target: 18.2, suffix: 'T' }
    ];

    counters.forEach(({ element, target, suffix }) => {
      if (element) {
        this.animateCounter(element, target, suffix, 2000);
      }
    });
  }

  // Animate individual counter
  animateCounter(element, target, suffix, duration) {
    const start = 0;
    const startTime = performance.now();
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = start + (target - start) * easeOutQuart;
      
      // Format number based on target
      let displayValue;
      if (target > 1000) {
        displayValue = Math.floor(current).toLocaleString();
      } else {
        displayValue = current.toFixed(1);
      }
      
      element.textContent = `${displayValue}${suffix}`;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }

  // Button action handlers
  handleGetStarted() {
    this.showNotification('Getting started guide coming soon! 🚀', 'info');
    this.smoothScrollTo('#join');
  }

  handleExploreMap() {
    this.showNotification('Interactive map launching soon! 🗺️', 'info');
    // In a real app, this would open a map interface
  }

  handleCreateSquad() {
    this.showNotification('Squad creation feature coming soon! 💪', 'info');
    // In a real app, this would open squad creation flow
  }

  handleFindSquad() {
    this.showNotification('Squad finder coming soon! 🔍', 'info');
    // In a real app, this would open squad search
  }

  // Smooth scrolling
  smoothScrollTo(target) {
    const element = document.querySelector(target);
    if (element) {
      const headerHeight = document.querySelector('.header').offsetHeight;
      const targetPosition = element.offsetTop - headerHeight - 20;
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  }

  // Notification system
  showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
      existing.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.innerHTML = `
      <div class="notification__content">
        <span class="notification__message">${message}</span>
        <button class="notification__close" aria-label="Close notification">&times;</button>
      </div>
    `;

    // Styles for notification
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: ${type === 'success' ? 'var(--success-color)' : type === 'warning' ? 'var(--secondary-color)' : 'var(--primary-color)'};
      color: white;
      padding: var(--space-4) var(--space-6);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      z-index: var(--z-modal);
      max-width: 400px;
      transform: translateX(100%);
      transition: transform var(--transition-base);
      font-weight: var(--font-weight-medium);
    `;

    document.body.appendChild(notification);

    // Animate in
    requestAnimationFrame(() => {
      notification.style.transform = 'translateX(0)';
    });

    // Close button handler
    const closeBtn = notification.querySelector('.notification__close');
    closeBtn.addEventListener('click', () => this.closeNotification(notification));

    // Auto-close after 5 seconds
    setTimeout(() => this.closeNotification(notification), 5000);
  }

  // Close notification
  closeNotification(notification) {
    if (notification && notification.parentNode) {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 200);
    }
  }

  // Loading overlay
  showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.classList.toggle('loading-overlay--visible', show);
      overlay.setAttribute('aria-hidden', !show);
    }
  }

  // Scroll handler with header background
  handleScroll() {
    const header = document.querySelector('.header');
    const scrollY = window.scrollY;
    
    if (scrollY > 100) {
      header.style.background = 'rgba(255, 255, 255, 0.98)';
      header.style.boxShadow = 'var(--shadow-md)';
    } else {
      header.style.background = 'rgba(255, 255, 255, 0.95)';
      header.style.boxShadow = 'none';
    }
    
    this.lastScrollY = scrollY;
  }

  // Resize handler
  handleResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 1024) {
      const navMenu = document.querySelector('.nav__menu');
      const navToggle = document.querySelector('.nav__toggle');
      
      if (navMenu && navMenu.classList.contains('nav__menu--active')) {
        this.toggleMobileMenu(navToggle, navMenu);
      }
    }
  }

  // Intersection Observer for animations
  setupIntersectionObserver() {
    if (!window.IntersectionObserver) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    // Observe elements for animation
    const animateElements = document.querySelectorAll('.feature-card, .stat-card, .weather-widget');
    animateElements.forEach(el => {
      el.style.cssText += 'opacity: 0; transform: translateY(30px); transition: all 0.6s ease-out;';
      observer.observe(el);
    });

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
      .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Keyboard navigation setup
  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      // Escape key closes mobile menu and modals
      if (e.key === 'Escape') {
        const navMenu = document.querySelector('.nav__menu');
        const navToggle = document.querySelector('.nav__toggle');
        
        if (navMenu && navMenu.classList.contains('nav__menu--active')) {
          this.toggleMobileMenu(navToggle, navMenu);
        }
      }
    });
  }

  // Focus management for accessibility
  setupFocusManagement() {
    // Skip link functionality
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) {
      skipLink.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(skipLink.getAttribute('href'));
        if (target) {
          target.focus();
          target.scrollIntoView();
        }
      });
    }
  }

  // Lazy loading setup
  setupLazyLoading() {
    // Placeholder for future image lazy loading
    // Could be implemented when adding images to the site
  }

  // Network status check
  checkNetworkStatus() {
    if (!navigator.onLine) {
      this.showNotification('You\'re currently offline. Some features may be limited. 📱', 'warning');
    }
  }

  // Utility: Throttle function for performance
  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Update weather loading state
  updateWeatherLoadingState(isLoading) {
    const refreshBtn = document.getElementById('refresh-weather-btn');
    const refreshBtnText = document.getElementById('refresh-btn-text');
    
    if (refreshBtn) {
      refreshBtn.disabled = isLoading;
      if (refreshBtnText) {
        refreshBtnText.textContent = isLoading ? 'Loading... ⏳' : 'Refresh Weather 🔄';
      }
    }
  }

  // Utility: Throttle function for performance
  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Utility: Debounce function for performance
  debounce(func, wait, immediate) {
    let timeout;
    return function() {
      const context = this;
      const args = arguments;
      const later = function() {
        timeout = null;
        if (!immediate) func.apply(context, args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func.apply(context, args);
    };
  }

  // Initialize components
  initializeComponents() {
    // Add any component initialization here
    // For example: carousel, modal, dropdown components
  }

  // Scroll handler setup with RAF for performance
  setupScrollHandler() {
    let ticking = false;
    
    const updateScroll = () => {
      this.handleScroll();
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateScroll);
        ticking = true;
      }
    });
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Set initial body opacity for smooth fade-in
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.3s ease-out';
  
  // Initialize the ShoreSquad app
  window.shoreSquadApp = new ShoreSquadApp();
});

// Service Worker registration for PWA capabilities (future enhancement)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Service worker registration would go here for PWA functionality
    // navigator.serviceWorker.register('/sw.js');
  });
}

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ShoreSquadApp;
}