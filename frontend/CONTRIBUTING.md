# Contributing to Bot Instance Monitor

Thank you for considering contributing to the Bot Instance Monitor! This document provides guidelines and instructions for contributing.

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure
4. Start development server: `npm run dev`

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.jsx       # Dashboard header
│   ├── StatusSummary.jsx# Metrics summary bar
│   ├── InstanceTable.jsx# Instance data table
│   └── Pagination.jsx   # Pagination controls
├── services/           # API and external services
│   └── api.js          # API client
├── Dashboard.jsx       # Main dashboard container
├── main.jsx           # Application entry point
└── index.css          # Global styles
```

## Code Style Guidelines

### JavaScript/React

- Use functional components with hooks
- Follow React best practices
- Use meaningful variable and function names
- Add JSDoc comments for complex functions
- Keep components small and focused

### CSS

- Use BEM-like naming convention
- Keep styles modular (one CSS file per component)
- Use CSS custom properties for theming
- Mobile-first responsive design

### Git Commit Messages

Follow conventional commits format:

```
type(scope): subject

body

footer
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Build process or auxiliary tool changes

Examples:
```
feat(table): add sorting capability to instance table
fix(pagination): correct page count calculation
docs(readme): update installation instructions
```

## Making Changes

1. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following the code style guidelines

3. Test your changes thoroughly:
   - Visual testing in browser
   - Test with mock API
   - Test error states
   - Test pagination
   - Test auto-refresh

4. Commit your changes:
   ```bash
   git add .
   git commit -m "feat(component): description of changes"
   ```

5. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

6. Create a Pull Request

## Testing Checklist

Before submitting a PR, verify:

- [ ] Code runs without errors
- [ ] All components render correctly
- [ ] Auto-refresh works (5-second interval)
- [ ] Pagination works correctly
- [ ] Status indicators display correctly
- [ ] Loading state shows on initial load
- [ ] Error state displays when API fails
- [ ] Empty state shows when no instances
- [ ] Timestamps format correctly
- [ ] Responsive layout works
- [ ] No console errors
- [ ] Code follows style guidelines

## Feature Requests

To suggest a new feature:

1. Check existing issues to avoid duplicates
2. Create a new issue with:
   - Clear description of the feature
   - Use case and benefits
   - Proposed implementation (if applicable)
   - Screenshots/mockups (if applicable)

## Bug Reports

To report a bug:

1. Check existing issues to avoid duplicates
2. Create a new issue with:
   - Clear description of the bug
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots (if applicable)
   - Browser and version
   - API response examples (if relevant)

## Component Development Guidelines

### Creating a New Component

1. Create component file: `src/components/YourComponent.jsx`
2. Create styles file: `src/components/YourComponent.css`
3. Follow this structure:

```jsx
import React from 'react';
import './YourComponent.css';

/**
 * YourComponent Description
 * @param {Object} props - Component props
 */
function YourComponent({ prop1, prop2 }) {
  return (
    <div className="your-component">
      {/* Component content */}
    </div>
  );
}

export default YourComponent;
```

### Modifying Existing Components

- Maintain backward compatibility
- Update JSDoc comments
- Test all use cases
- Update related documentation

## Adding New Features

### Adding Instance States

To add new instance states:

1. Update `getInstanceStatus()` in `src/components/InstanceTable.jsx`
2. Add the state to appropriate category (success, active, or error)
3. Update `API.md` documentation
4. Add to mock data for testing

Example:
```javascript
// In getInstanceStatus function
const activeStates = [
  'starting', 
  'creating_account', 
  'uploading_video', 
  'entering_credentials', 
  'processing', 
  'running',
  'your_new_state' // Add here
];
```

### Changing Refresh Interval

Edit `src/Dashboard.jsx`:

```javascript
// Change from 5000 to desired milliseconds
const interval = setInterval(() => {
  loadData();
}, 5000); // Change this value
```

### Changing Page Size

Edit `src/Dashboard.jsx`:

```javascript
const pageSize = 20; // Change this value
```

### Adding Status Colors

1. Add color in `src/components/InstanceTable.css`:
```css
.status-yellow {
  background-color: #fbbf24;
  box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.2);
}
```

2. Update status detection logic in `src/components/InstanceTable.jsx`

## Performance Considerations

- Keep component re-renders minimal
- Use React.memo() for expensive components
- Avoid inline function definitions in render
- Use useCallback() and useMemo() appropriately
- Keep the DOM lightweight

## Accessibility

- Use semantic HTML elements
- Add ARIA labels where necessary
- Ensure keyboard navigation works
- Maintain sufficient color contrast
- Test with screen readers

## Documentation

When adding features, update:
- `README.md` - Overview and features
- `API.md` - API contract changes
- `QUICKSTART.md` - Quick start instructions
- Component JSDoc comments
- Inline code comments for complex logic

## Questions?

If you have questions about contributing:
1. Check existing documentation
2. Review closed issues and PRs
3. Open a new issue with the "question" label

## License

By contributing, you agree that your contributions will be licensed under the same license as the project (MIT).
