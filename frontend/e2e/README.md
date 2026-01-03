# E2E Testing Guide

## Overview
End-to-end (E2E) testing for the User Management System frontend.

## Setup

### Option 1: Playwright (Recommended)
```bash
npm install -D @playwright/test
npx playwright install
```

### Option 2: Cypress
```bash
npm install -D cypress
```

## Running E2E Tests

### Local Development
1. Start backend and frontend services:
```bash
docker-compose -f docker-compose.ci.yml up -d
```

2. Run E2E tests:
```bash
# Playwright
npm run test:e2e

# Cypress
npm run cypress:open  # Interactive
npm run cypress:run  # Headless
```

### CI/CD
E2E tests run automatically in GitHub Actions after backend and frontend Docker images are built.

## Test Structure
```
e2e/
  ├── tests/
  │   ├── auth.spec.js      # Authentication tests
  │   ├── users.spec.js      # User management tests
  │   └── api.spec.js        # API integration tests
  └── fixtures/
      └── test-data.json     # Test data
```

## Example Test (Playwright)
```javascript
import { test, expect } from '@playwright/test';

test('should login and view users', async ({ page }) => {
  await page.goto('http://localhost:80');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('text=User Management')).toBeVisible();
});
```

## Future Enhancements
- [ ] Add Playwright configuration
- [ ] Add Cypress configuration
- [ ] Create test data fixtures
- [ ] Add visual regression testing
- [ ] Add performance testing

