# Happy Birthday Sejal (From Ankush)

A dark-romantic (black + pink) **slide-by-slide birthday experience** with interactive mini-challenges and a full **Admin Control Panel**, built with pure HTML, CSS, and JavaScript for free GitHub Pages hosting.

## Features
- **Slide-by-Slide Journey (6 Chapters)**: Smooth animated transitions between Intro, Countdown, Memories Gallery, Love Letter, Gift Box Surprise, and Forever Finale.
- **Unlock Challenges**:
  - Slide 1: Tap the glowing heart lock 3 times to begin.
  - Slide 2: Answer a cute customizable Love Quiz to unlock Memories.
  - Slide 3: Open & admire at least 2 memories in the lightbox to unlock the Love Letter.
  - Slide 4: Break the wax seal and read the letter to unlock the Gift Box.
  - Slide 5: Unwrap the animated gift box to reveal romantic passes & unlock the Finale.
- **Admin Control Panel (`admin.html`)**:
  - Default passcode: **`1402`** (can be changed inside **Publish & Security**).
  - Edit all names, greetings, love letter paragraphs, and finale words.
  - Edit birthday countdown date (month, day, hour, minute) and birthday banner text.
  - Upload new photos from your device, paste image URLs, reorder, replace, or delete gallery photos.
  - Upload a custom MP3/audio song or switch to the built-in romantic music-box melody.
  - Customize quiz questions, challenge rules (or disable challenges for free browsing), and gift box surprises.
  - **One-click GitHub Pages Export**: Download `site-config.js` and replace `data/site-config.js` before pushing so Sejal sees all your photos, music, and text on any device!

---

## Publishing on GitHub Pages (Free)

1. Customize everything on `http://localhost:8000/admin.html` (passcode: `1402`).
2. Go to **Publish & Security** -> click **Download site-config.js for GitHub Pages** and replace `data/site-config.js` in this folder.
3. Push the folder to a public GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Happy Birthday Sejal"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/sejal-birthday.git
   git push -u origin main
   ```
4. In GitHub: **Settings** -> **Pages** -> **Deploy from a branch** (`main` / `/ (root)`) -> **Save**.
5. Open `https://YOUR_USERNAME.github.io/sejal-birthday/` to share with Sejal!
