import { Platform } from 'react-native';

// API Configuration
// For Expo Go on a physical device, use your machine's WiFi IP address.
// Run: Get-NetIPAddress -AddressFamily IPv4 (Windows) to find your IP.
// Android emulator uses 10.0.2.2, but real devices need the actual WiFi IP.
const MACHINE_IP = '192.168.1.11'; // <-- Update this if your IP changes
export const API_BASE_URL = `http://${MACHINE_IP}:8080/api`;

// Amazon-inspired Color Palette
export const COLORS = {
    primary: '#FF9900',       // Amazon Orange
    secondary: '#232F3E',     // Amazon Dark Blue
    background: '#EAEDED',    // Light Gray
    white: '#FFFFFF',
    success: '#067D62',       // Green
    warning: '#F08804',       // Yellow/Orange
    danger: '#C7511F',        // Red
    info: '#007185',          // Teal

    text: {
        primary: '#0F1111',
        secondary: '#565959',
    },

    card: '#FFFFFF',
    shadow: '#000000',
    border: '#D5D9D9',
};

// Notification Type Colors
export const NOTIFICATION_COLORS = {
    INFO: {
        background: '#E7F3FF',
        border: '#007185',
        icon: 'ℹ️'
    },
    WARNING: {
        background: '#FFF3CD',
        border: '#F08804',
        icon: '⚠️'
    },
    PROMO: {
        background: '#D4EDDA',
        border: '#067D62',
        icon: '🎉'
    }
};

// Spacing
export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
};

// Border Radius
export const RADIUS = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    round: 999,
};

// Font Sizes
export const FONT_SIZES = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
};
