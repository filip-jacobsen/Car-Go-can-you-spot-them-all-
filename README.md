# Car-Go: can you spot them all?

A mobile app for spotting cars, like a personal checklist. Super easy to use!
1. Choose one of the cars from home screen, and click on it.
2. in the detail screen, you can see cool information about the car that might be useful.
3. click "spot" you will be taken to a form.
4. pick a picture from your gallery or take a picture.
5. in the cities field, type in which city you found the car.
6. in the date and time field, fill out which day you saw the car.
7. once all 3 information has been filled out, save the spot!
8. in the top right corner is a button that takes you to your "collection" here is all the cars that you've seen + your own photos.
9. in the top left corner of the homescreen, you will find the sources for all pictures / car descriptions.


- **Backend:** Python (Flask) in Docker. It serves the car data, city search, stats, badges and sources.
- **App:** Expo / React Native, with Firebase for saving spots and photos.

## What you need

- Docker Desktop
- Node.js
- The Expo Go app on your phone (phone and computer on the same Wi-Fi)

## How to run

### 1. Start the backend

```
docker compose up --build
```

Open `http://localhost:5000/api/cars`. If you see a list of cars, it works.

### 2. Start the app

1. Find your computer's IP address (Windows: run `ipconfig` and look for IPv4).
2. Open `mobile/config.js` and set:
   ```
   export const API_URL = "http://YOUR-IP:5000"; (I have explained this in the config.js file)
   ```
3. Then run:
   ```
   cd mobile
   npm install
   npx expo start
   ```
4. Scan the QR code with Expo Go.
 --------------------------------
    You are now good to go!

## Troubleshooting

- **Request timed out in the app:** the backend may have stopped. Run `docker compose ps -a`. If it says "Exited", run `docker compose logs web` to see the error.
- **Phone can't connect:** open `http://YOUR-IP:5000/api/cars` in your phone's browser. If it doesn't load, allow port 5000 in the firewall, or use your phone's hotspot.

## Data sources

Car specs and photo credits are listed per car in the app's **Sources** screen. City data comes from GeoNames (CC BY 4.0). Photos come from Wikimedia Commons.
