# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-10-26

### Added
- Initial release of Bot Instance Monitor
- Real-time dashboard with 5-second auto-refresh
- Header component displaying application title
- Live Status Summary Bar showing:
  - Total Active Instances count
  - Running instances count
  - Issues Detected count (errors + stalled)
- Instance Data Table with columns:
  - Status indicator (green/blue/red)
  - Instance ID
  - Current State
  - Last Updated (relative time with full timestamp tooltip)
- Pagination controls for navigating instance pages
- Stalled instance detection (no update in 2+ minutes)
- Status color coding:
  - Green: Successfully completed
  - Blue: Active/in-progress
  - Red: Error or stalled
- Loading state with spinner
- Empty state message
- Error state with retry mechanism
- Responsive layout for desktop monitors
- API service layer with error handling
- Professional, clean UI design
- Comprehensive documentation:
  - README with features and setup
  - QUICKSTART guide
  - API documentation
  - Deployment guide
  - Contributing guidelines
- Mock data and json-server configuration for testing
- Environment variable configuration
- Vite-based build system

### Technical Details
- React 18.2.0
- Vite 5.0.0 for build tooling
- CSS modules for component styling
- Functional components with hooks
- Auto-refresh every 5 seconds
- Page size: 20 items per page
- Stall threshold: 2 minutes

## [Unreleased]

### Planned
- Filtering by instance state
- Search functionality
- Export data to CSV
- Dark mode theme
- Customizable refresh interval
- Instance detail view
- Real-time WebSocket updates (alternative to polling)
- Chart/graph visualizations
- Alert notifications for critical errors
