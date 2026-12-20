// Mission list. "built" missions are playable in this version; the rest come in later build phases.
export const MISSIONS = [
  { id: 1, title: 'Air Lab', panel: 'Air Mix', pages: '36 to 37', built: true,
    blurb: 'What air is made of, the blanket of the atmosphere, and why air has mass.' },
  { id: 2, title: 'Gas Detective', panel: 'Gas Tests', pages: '37', built: true,
    blurb: 'Gas ID cards for nitrogen, oxygen and carbon dioxide, and the splinter and limewater tests.' },
  { id: 3, title: 'Candle Under Glass', panel: 'Burning', pages: '37 to 38', built: true,
    blurb: 'Combustion, why oxygen supports burning, and the candle under a glass tumbler.' },
  { id: 4, title: 'Life Gases', panel: 'Life Gases', pages: '38', built: true,
    blurb: 'Nitrogen builds proteins, oxygen for respiration, and photosynthesis in a leaf.' },
  { id: 5, title: 'Hot Car', panel: 'Heat Shield', pages: '39', built: true,
    blurb: 'Infrared, visible and ultraviolet rays, the greenhouse effect and the glass house.' },
  { id: 6, title: 'Drying Race', panel: 'Moisture', pages: '40', built: true,
    blurb: 'Humidity, why clothes dry slowly in the rainy season, and a boss battle with Captain Muggy.' },
  { id: 7, title: 'Ozone Shield', panel: 'Ozone', pages: '36, 39, 40', built: false, phase: 3 },
  { id: 8, title: 'Balance Keepers', panel: 'Cage Test', pages: '41 to 42', built: false, phase: 3 },
  { id: 9, title: 'Droplet Ride', panel: 'Water Cycle', pages: '40, 42 to 43', built: false, phase: 3 },
  { id: 10, title: 'Nitrogen Cycle', panel: 'Nitrogen Cycle', pages: '43', built: false, phase: 3 },
];
