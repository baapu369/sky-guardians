# Sky Guardians

A 3D drone mission game for the ICSE chapter **Air and Atmosphere** (pages 36 to 46), for 12 to 13 year olds.
You fly Breeze the drone around the Sky Station, start missions at the glowing gates, and keep the Balance Meter lit.

This build has the Sky Station, Learn and Challenge modes, voice narration, saving, and all eleven missions:

1. **Air Lab** (pages 36 to 37): what air is made of, the atmosphere as a blanket, the ozone layer heights, and why air has mass.
2. **Gas Detective** (page 37): gas ID cards for nitrogen, oxygen and carbon dioxide, the glowing splinter test and the limewater test.
3. **Candle Under Glass** (pages 37 to 38): combustion, why oxygen supports burning, and the candle under a glass tumbler.
4. **Life Gases** (page 38): nitrogen and proteins, oxygen for respiration, and photosynthesis in a leaf.
5. **Hot Car** (page 39): infrared, visible and ultraviolet rays, the greenhouse effect, greenhouse gases and the glass house.
6. **Drying Race** (page 40): humidity, why clothes dry slowly in the rainy season, and what water vapour does for living things. This mission has recorded character voices, a countdown to the Sky Parade, puzzle questions and a boss battle with Captain Muggy.

7. **Ozone Shield** (pages 36, 39, 40): where ozone forms (16 km) and is thickest (23 km), three atoms of oxygen, which rays reach the Earth, and why ultraviolet rays are harmful. Breeze patches the ozone layer before Lord Ultra's ultraviolet storm.
8. **Balance Keepers** (pages 41 to 42, Exercise Q6): biogeochemical cycles, what releases and removes oxygen and carbon dioxide, and the sealed-cage experiment. Boss: Baron Smog.
9. **Droplet Ride** (pages 40, 42 to 43): Breeze rides the water cycle as a droplet: evaporation, clouds, rain and snow, transpiration, and animals giving water back. Boss: Queen Drought.
10. **Nitrogen Cycle** (page 43): why nitrogen must be fixed, lightning and leguminous plants, proteins in animals, and soil bacteria returning nitrogen to the air. Boss: Greedy Gus.

11. **Grand Challenge** (pages 36 to 46): thinking questions that join ideas from two or more missions, worth 300 points each (Think! questions 500, hidden bonus 600). All five villains return as the Chaos Council: a villain gauntlet against the clock, then a boss battle against all five. A **second chance** round brings back every question missed in Missions 1 to 10 (half points, and right answers are crossed off the missed list). The debrief has a **Print certificate** button with the pilot's name, missions and stars. The Grand Challenge takes the place of the Final Challenge in the original plan.

Missions 6 to 11 have recorded character voices, a countdown race, puzzle questions (detective cases, spot the mistake, odd one out, what if, predict first), lifelines, a hidden bonus question and a boss battle.

When a typed answer is accepted despite a small spelling slip, the game still says so and shows the correct spelling, and the debrief lists the words to practise.

---

## Put the game online with GitHub Pages (step by step)

You need a free GitHub account. Everything below is done in a web browser on a laptop or desktop.

### 1. Unzip the game
Unzip `sky-guardians.zip`. You get a folder called `sky-guardians` with these inside:
`index.html`, `README.md`, and the `audio`, `css`, `js` and `tools` folders.

### 2. Create a new repository
1. Go to [github.com](https://github.com) and sign in.
2. Click the **+** at the top right, then **New repository**.
3. Repository name: `sky-guardians` (or any name you like).
4. Choose **Public**. (GitHub Pages on a free account needs a public repository.)
5. Leave the other boxes as they are and click **Create repository**.

### 3. Upload the files
1. On the new, empty repository page, click the link **uploading an existing file**.
2. Open the unzipped `sky-guardians` folder on your computer.
3. GitHub's upload page takes at most 100 files at a time, and the game has more, so upload it in two goes.
   **First go:** select `index.html`, `README.md` and the `css`, `js` and `tools` folders, and drag them into the upload box in the browser.
   Drag the things *inside* the `sky-guardians` folder, not the folder itself, so that `index.html` sits at the top level of the repository.
   (Dragging folders works in Chrome and Microsoft Edge.) Wait until every file has finished uploading, then click **Commit changes** at the bottom.
4. **Second go:** click **Add file → Upload files**, drag in the `audio` folder, wait for it to finish, and click **Commit changes**.
5. Check the repository page: you should see `index.html`, `README.md`, `audio`, `css`, `js` and `tools` listed at the top level.

### 4. Turn on GitHub Pages
1. In the repository, click **Settings** (top menu), then **Pages** (left menu).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Under **Branch**, choose **main** and the folder **/ (root)**, then click **Save**.
4. Wait one or two minutes and refresh the Pages settings page. A box appears saying
   **Your site is live at** `https://YOUR-USERNAME.github.io/sky-guardians/`.
5. Open that link. That is the game. Share it with your students.

### Updating the game later
Upload the new files the same way (**Add file → Upload files**, at most 100 files at a time) and commit. Files with the same name are replaced. The site updates within a few minutes.

---

## Playing tips

- **Best browser:** Microsoft Edge or Google Chrome on a laptop. Phones and tablets work too, in portrait or landscape.
- **Indian English voice:** the narrator uses an Indian English voice when the device has one. Microsoft Edge on Windows has
  *Microsoft Neerja* (female) and *Microsoft Prabhat* (male). Use **Voice and sound settings → Test voice** to hear which voice is in use.
  If no Indian voice is found, the game uses any English voice. Captions always show every word, so the game also works with sound off.
- **Learn mode:** no timer, a second try after each explanation, free letter clues, and every built mission is open.
- **Challenge mode:** points shrink as the clock runs, letter clues cost 20 points, one try per question, a 60-second rush round, and missions unlock in order.
- **Pilots and saving:** each player taps their own pilot card on the title screen (or **+ New pilot**), so brothers, sisters and friends keep separate stars and scores on the same device. Progress is saved in the browser on that device. **Reset progress** clears the chosen pilot only.
- **Controls in the Sky Station:** arrow keys or W A S D to fly, R and F (or the Up and Down buttons on a phone) to go up and down. On a phone, use the joystick.
- Opening `index.html` straight from a folder by double-clicking does not work, because browsers block this kind of game from local files. Use the GitHub Pages link.

## Recorded voices (Missions 6 to 11)
Missions 6 to 11 play recorded voices for Professor Vayu, Breeze and each villain (Captain Muggy, Lord Ultra, Baron Smog, Queen Drought and Greedy Gus) from the `audio` folder. They were made with the free Kokoro text-to-speech model. If a clip cannot load, the game falls back to the browser's own voice, and captions always show every word. If you change a line in a `js/missions/m*-script.js` file or a question for one of these missions, the old clip no longer matches, so that line is read by the browser voice until it is recorded again with `tools/lines.mjs` and `tools/voices.py`.

## Editing the questions
All questions live in `js/data/questions.js`, one block per mission. Each question has the page number from the chapter, the answer, and the explanation the narrator reads out. Keep the same layout when you edit.

## Credits
3D graphics use [three.js](https://threejs.org) (MIT licence, see `js/lib/THREE-LICENSE.txt`). Everything else, including all 3D scenes, music and sound effects, is made in code in this project.
