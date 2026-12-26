# Saghi Ehteshamzadeh: website

Plain HTML, CSS and JavaScript. No build step.

## Pages
- index.html: homepage with the draggable 3D glass box
- about.html
- scoliosis.html (A Journey Through Scoliosis)
- videos.html
- woman-life-freedom.html

## Still to do
1. Replace the grey placeholder photos in assets/img/ with the real ones. Keep the same file names:
   journey-10.jpg, journey-8.jpg, nikki-3.jpg, nikki-4.jpg, nikki-8.jpg, exhibition-penticton.jpg,
   about-portrait.jpg, wlf-natars.jpg, wlf-install-1.jpg, wlf-install-2.jpg, wlf-install-3.jpg
   (journey-11.webp is a low-resolution copy: swap in a larger version if you have one).
2. Paste the Vimeo ID of each video into data-vimeo="" in videos.html.
3. Pages in the menu that don't exist yet link to "#": The Journal, Live Shows, RRGGBB,
   Pushing Boundaries, Queer Bash, Contact.
4. The menu is repeated in each HTML file, so change it in all five when you add a page.

## Homepage box
Layers are in index.html (class "plane", depth set by --z). Layer images are in assets/img/,
the background video is assets/video/bg.mp4. Styling is in css/style.css, behaviour in js/main.js.

## Hosting on Render (free static site)
1. Put this folder in a GitHub repo.
2. On render.com choose New > Static Site and connect the repo.
3. Build command: leave empty. Publish directory: .  (a single dot)
