ABID FAISAL — PERSONAL ENGINEERING PORTFOLIO
============================================

This is a static, responsive portfolio website built with HTML, CSS, and vanilla JavaScript.
It focuses on Abid's personal story and actual work: heart-murmur research, the BITAC industrial
attachment, PocketPresenter product development, education, capabilities, and campus achievements.
It is not an OSINT job application page.

FILES
-----
index.html                         Main website page
style.css                         Layout, typography, responsive styling, and motion
script.js                         Interactions, project dialogs, theme persistence, and accessibility
assets/Abid_Faisal_CV.pdf          Downloadable CV included in the website
assets/profile-photo.jpg           Optional portrait image slot (not included; intentionally blank)
assets/pcg-spectrogram.png         Optional real PCG/spectrogram project visual (not included)
assets/pocketpresenter-prototype.jpg Optional product/prototype image (not included)
assets/bitac-workshop.jpg            Optional BITAC workshop image (not included)

ADD YOUR PHOTOGRAPH LATER
-------------------------
1. Put your chosen portrait image inside the assets folder.
2. Rename it to: profile-photo.jpg
3. Refresh the site. The blank portrait space will automatically show your photo.
   Recommended: a clear vertical portrait, JPG or WebP. Keep the image reasonably optimized.

ADD REAL PROJECT VISUALS LATER
------------------------------
To replace the project visual placeholders, add:
- assets/pcg-spectrogram.png               A real waveform, Mel-spectrogram, or research diagram
- assets/pocketpresenter-prototype.jpg     A real 3D-printed prototype, CAD render, or product photo
- assets/bitac-workshop.jpg                A real BITAC workshop or industrial attachment photo

The image areas automatically reveal the image when the matching file is present. No fake project
photos or fabricated research figures are included.

RUN LOCALLY
-----------
- Extract the ZIP file.
- Open the folder in Visual Studio Code.
- Use the Live Server extension, or open index.html directly in a browser.
- Keep the assets folder beside index.html.

INTERACTIVE FEATURES
--------------------
- Persistent light/dark theme selection using localStorage.
- Project case-study dialogs with keyboard and close controls.
- Clickable BITAC workshop explorer.
- Interactive skills/capabilities selector.
- Scroll progress and subtle, staggered section reveals.
- Restrained hero entrance, gentle hover feedback, and softly animated project dialogs.
- Slow ticker pauses on hover; reduced-motion preferences are respected.
- Optional mouse-follow highlight, gentle hero parallax, and very light project-card tilt on desktop.
- Responsive navigation for smaller screens.
- Reduced-motion preference support and visible keyboard focus states.

PUBLISH
-------
The website can be deployed as a static site using GitHub Pages, Netlify, or another static host.
Upload the full folder structure (including assets) rather than only index.html.

CONTENT NOTES
-------------
The project and education descriptions are based on the supplied CV and details shared for the
academic projects. Thesis work is described as research work, not as a published paper. The 90%
accuracy figure is included as recorded in the CV; add a paper or results link only when one is ready.
The profile photo and project photos are deliberately left blank for the site owner to add later.
