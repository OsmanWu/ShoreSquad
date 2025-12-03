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
      forecast: document.getElementById('weather-forecast')
    };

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

  // Fetch weather data (mock implementation)
  async fetchWeatherData(coords) {
    // In a real app, this would call a weather API
    // For demo purposes, we'll simulate an API response
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          location: 'Santa Monica Beach',
          temperature: 24,
          condition: 'Sunny',
          forecast: [
            { day: 'Today', temp: '24°C', condition: '☀️' },
            { day: 'Tomorrow', temp: '22°C', condition: '⛅' },
            { day: 'Thu', temp: '26°C', condition: '☀️' },
            { day: 'Fri', temp: '20°C', condition: '🌧️' }
          ]
        });
      }, 1000);
    });
  }

  // Update weather UI
  updateWeatherUI(elements, data) {
    if (elements.location) elements.location.textContent = data.location;
    if (elements.temp) elements.temp.textContent = `${data.temperature}°C`;
    if (elements.condition) elements.condition.textContent = data.condition;
    
    if (elements.forecast && data.forecast) {
      elements.forecast.innerHTML = data.forecast.map(item => `
        <div class="forecast-item" role="listitem">
          <div class="forecast-day">${item.day}</div>
          <div class="forecast-icon" aria-hidden="true">${item.condition}</div>
          <div class="forecast-temp">${item.temp}</div>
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

  // Mock weather data for fallback
  getMockWeatherData() {
    return {
      location: 'Beach Location',
      temperature: 22,
      condition: 'Perfect for cleanup! ✨',
      forecast: [
        { day: 'Today', temp: '22°C', condition: '✨' },
        { day: 'Tomorrow', temp: '24°C', condition: '☀️' },
        { day: 'Thu', temp: '21°C', condition: '⛅' },
        { day: 'Fri', temp: '19°C', condition: '🌦️' }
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