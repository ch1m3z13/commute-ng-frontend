# CommuteNG Frontend Setup

This guide helps you get the CommuteNG frontend running locally.

## Tech Stack
- **Framework:** Vue 3 (Vite)
- **Language:** TypeScript
- **Styling:** CSS / Tailwind-like approach
- **State Management:** Composables / Reactive stores

## Setup Instructions

1. **Install Dependencies**
   Navigate to the frontend directory and install the required packages:
   ```bash
   cd commute-ng-frontend
   npm install
   ```

2. **Environment Configuration**
   Ensure your backend is running (see `commute-ng-backend/README.md`). 
   Check `src/config/location.ts` or any `.env` files to ensure the API base URL matches your backend server (typically `http://localhost:3000`).

3. **Run Development Server**
   Start the Vite development server:
   ```bash
   npm run dev
   ```
   The app should now be available at `http://localhost:5173` (or the port shown in your terminal).

## Project Structure
- `src/views/`: Main page components (Home, Login, FindRide, etc.)
- `src/components/`: Reusable UI elements.
- `src/services/`: API communication logic.
- `src/composables/`: Shared reactive logic (e.g., `useChat`, `useNotifications`).
- `src/lib/`: Utility libraries and API clients.

## Common Troubleshooting
- **API Connection Errors:** Verify that the backend is running and that CORS is configured to allow requests from the frontend port.
- **Dependency Issues:** If you encounter build errors, try deleting `node_modules` and `package-lock.json` and running `npm install` again.
