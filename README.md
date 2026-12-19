# Rosie’s Pizzeria

Open Rosies-Pizzeria-3D.html for the self-contained interactive prototype. The site opens with a scroll-driven walk in three stops (outside, dining room, your table). The kitchen pizza builder, the oven, four house favorites and a visit planner follow. See HANDOFF.md for the plan and the art direction. Prices and hours are examples. The reservation form only saves a local plan.

## Development

Run `npm start` with Python 3 available to preview the prebuilt website at http://127.0.0.1:8080. Run `npm install` before using `npm test` and `npm run build`. The tests use a simulated document. Check rendering and interactions in a browser as well.

- Edit app.js for the menu, the walk and the visit planner. The `stops` and `legs` arrays at the top of the walk define the route: each leg is a clip that starts on one stop’s still and ends on the next. A leg set to `null` crossfades the stills. Both legs currently play cuts of the old walk.mp4 as placeholders.
- Edit model.js for Three.js geometry and interaction.
- Edit site/index.html and site/style.css for the layout and styles. The other site assets include the custom lettering, food photography and walk.mp4.
- The build regenerates site/app.js and the standalone HTML file. The models folder contains two sample GLBs for the pizza viewer.
- Rosies-Dinner-Menu.png is a separate print preview.
