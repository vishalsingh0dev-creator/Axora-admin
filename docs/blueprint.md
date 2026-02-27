# **App Name**: Axora Sentinel

## Core Features:

- Admin Authentication: Secure login/logout functionality for owner-only access to the control center, integrated with FastAPI backend.
- Real-time Server Status & Control: Display live status (online/offline) of servers and allow start/stop control via FastAPI WebSocket connection.
- Live Metrics Dashboard: Visualize real-time CPU, RAM, and GPU metrics via WebSocket streams using Recharts for graphical display.
- Active User Tracking: Display the current count and basic information of active users logged into the system.
- Financial & Subscription Overview: Present an aggregated view of monthly/yearly revenue tracking and key subscription statistics fetched from the MongoDB backend via FastAPI.
- Login Analytics: Provide a simple dashboard for monitoring login patterns and user activity trends over time.
- FastAPI & MongoDB Integration: Backend communication with FastAPI MCP for data retrieval, command execution, and MongoDB integration for data persistence.

## Style Guidelines:

- Dark scheme for a modern, sophisticated look. Primary accent: #6C8FF3 (a bright blue-violet) to highlight interactive elements and data points. Background: #121417 (a very dark, subtle bluish-gray) for a deep, expansive canvas. Complementary accent: #7CD4FF (a vibrant cyan-blue) for secondary calls to action or crucial alerts. All colors selected to emphasize a clean, technical aesthetic.
- Main font: 'Inter' (sans-serif) for all text. Chosen for its clean, modern, and highly readable characteristics, perfect for data-dense displays and ensuring clarity within a sophisticated admin interface.
- Use minimalist, outlined icons (e.g., from Lucide or Heroicons) that complement the glassmorphic aesthetic, ensuring clarity and unobtrusiveness. Focus on clear, universally understood symbols for controls and navigation.
- Implement a dashboard-style layout, optimized for desktop use, with a persistent sidebar navigation and modular content areas. Emphasis on clear data hierarchy, intuitive placement of controls, and responsiveness to common desktop viewport sizes.
- Incorporate subtle and smooth transitions for navigation, data updates, and state changes (e.g., server status, metric fluctuations). Focus on micro-animations that enhance user experience without being distracting, adhering to a sophisticated feel.