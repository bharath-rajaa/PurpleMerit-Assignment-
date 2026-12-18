# Creator onboarding and booking (React + Node)

Needs Node 18 or newer. For local development, use two terminals:

    cd server && npm install && npm start
    cd client && npm install && npm run dev

Open the URL Vite prints to view the creator landing page and onboarding flow. After logging in, the dashboard includes booking requests, availability and pricing setup, call details, and the public booking page.

<<<<<<< HEAD
Creator sign-up, phone verification, profile, website customization, and dashboard sample data are client-side prototypes; they do not create accounts, send SMS, or persist availability and request changes. Existing-account login and public booking use the demo API. Demo login: demo@example.com / demo1234.

## Deploying to Render

Create a **Web Service** from this repository and use the repository root as the root directory. Set the build command to `npm run build` and the start command to `npm start`. The build installs the client and server dependencies and creates the production frontend; the server serves that frontend and the API on Render's assigned port.
=======
Creator sign-up, phone verification, profile, website customization, and dashboard sample data are client-side prototypes; they do not create accounts, send SMS, or persist availability and request changes. Existing-account login and public booking use the demo API. 

Credentials 
Demo login: demo@example.com / demo1234.
>>>>>>> 73b1e7d80dfda8ac9255141f431982d91b79b6b2
