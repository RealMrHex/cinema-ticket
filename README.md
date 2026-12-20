<div align="center">

# Loge · Cinema Ticket

**A phone-first cinema booking flow inside a real-time 3D VIP hall.**<br>
رزرو بلیط سینما، مستقیم از درون یک سالن VIP سه‌بعدی

<img src="docs/demo.webp" width="300" alt="The booking flow on an iPhone: choose a film and showtime, pick seats in the 3D hall, add food, review, pay and get the ticket">

**[▶ Try it live](https://realmrhex.github.io/cinema-ticket/)** · [Full-quality demo video (MP4)](docs/demo.mp4)<br>
<sub>Best on a phone. The live build uses the free Vazirmatn font and shows film titles instead of posters on the cinema screen.</sub>

</div>

---

Loge is a Persian (right-to-left) booking app prototype built around a photoreal WebGL model of a VIP cinema hall. You don't pick seats from a flat grid. You pick them in the hall itself: tap a recliner, and the camera flies to it, the seat's food tray swings out, and what you order appears on the chair. The ending puts you in your own seat as the lights dim and your film starts on the screen.

<table>
<tr>
<td><img src="docs/screens/1.jpg" alt="Home: cover flow of films"></td>
<td><img src="docs/screens/2.jpg" alt="Showtime: day and time picker"></td>
<td><img src="docs/screens/3.jpg" alt="Seat close-up with food on the tray"></td>
<td><img src="docs/screens/4.jpg" alt="Hall overview with picked seats"></td>
<td><img src="docs/screens/5.jpg" alt="Ticket with barcode"></td>
</tr>
<tr align="center">
<td>Films</td><td>Showtime</td><td>Seat &amp; food</td><td>Hall</td><td>Ticket</td>
</tr>
</table>

## Inspired by a real hall: Iran Mall VIP

The 3D hall is modelled on the **VIP hall of the Iran Mall Cinema Pardis (پردیس سینمایی ایران‌مال، سالن VIP)** in Tehran, working from photographs of the real room. It recreates:

- the red leather power recliners
- swivel trays and lit cupholders
- the quilted gold wall panels with glowing onyx strips
- wall-mounted surround speakers
- the herringbone carpet
- the exit doors and projection window at the back

| Real hall (Iran Mall) | Our 3D hall (WebGL, real time) |
|:---:|:---:|
| <img src="docs/compare/real-screen-wall.jpg" alt="Photo of the Iran Mall VIP hall from the back corner"> | <img src="docs/compare/3d-screen-wall.jpg" alt="3D render of the same view"> |
| <img src="docs/compare/real-recliners.jpg" alt="Photo of the Iran Mall VIP recliners"> | <img src="docs/compare/3d-recliners.jpg" alt="3D render of the recliners"> |

<sub>The photos on the left belong to Iran Mall and are shown here for comparison only. The renders on the right are frames from the app itself (`hall.html`, free camera).</sub>

## Features

**The 3D hall**
- 17 recliners in three rows, with occupied seats greyed out and locked.
- Image-based lighting, ambient occlusion (GTAO), bloom and FXAA.
- Real-time shadows.
- Tuned to stay smooth on an iPhone.

**Seat and food**
- Tap a seat to open its food sheet (popcorn, lemonade, burger, chocolate cake).
- Each item animates onto the chair: the drink drops into the cupholder, popcorn pours kernel by kernel, and extra dishes go on a fold-out lap tray.
- A seat is reserved only after you confirm it.

**Delete with feedback**
- Removing a seat hatches it with animated red stripes.
- The sheet's content morphs into a delete prompt that shows a 3D picture of the seat and the food you would lose.

**Review**
- «بررسی نهایی» frames the whole hall on your picked seats, with floating seat tags. Every other seat fades to grey.
- A compact grid lists each seat with its food and subtotal.

**Pay and ending**
- Slide to pay; the button turns green and shows «پرداخت شد».
- The camera arcs from the review view down into your seat and the lights dim.
- A welcome card plays on the screen, then your film, then the ticket with a Code 39 barcode.

**Polish**
- Shared-element morphs between steps.
- Bottom sheets with back buttons.
- Reduced-motion support.
- Installs as a home-screen web app.
- Builds to one offline HTML file.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173 (also on your LAN, for testing on a phone)
npm run build    # writes Loge-Flow.html: a single self-contained file
```

- `/hall.html` on the dev server is a free-camera view of the hall. Drag to look, use WASD/Space/Q to move, or the on-screen joystick on a phone.
- Film posters load from Filimo's CDN at run time. On the dev server they go through `/__poster` so WebGL can use them on the cinema screen.
- The offline build shows the title card instead of the poster on the screen.

> Everything is simulated: showtimes, availability, prices and payment. Nothing is reserved, charged or issued.

### Fonts

The UI was designed with **Ravi** ([Fontiran](https://fontiran.com)) and **Pinar** ([Fontamin](https://fontamin.com)). Both are commercial fonts, so they are not in this repository. If you hold a licence, put `Ravi-VF.woff2` and `Pinar-VF.woff2` in `fonts/`. Without them the app falls back to the free [Vazirmatn](https://github.com/rastikerdar/vazirmatn), which is included.

## How it's built

| File | What it does |
|---|---|
| `main.js` | The app: steps, bottom sheets, cart, morphs, slide-to-pay, ticket |
| `room.js` | The hall scene: geometry, seats, camera framing and every camera move |
| `hallfx.js` | The photoreal look: materials, lighting, post-processing, seat states, delete hatching, review tags |
| `seatfood.js`, `snacks.js` | Procedural food models and how they land on a chair |
| `thumbnails.js` | Pre-rendered food pictures for the menu |
| `film.js` | What the cinema screen shows (welcome card, film title, poster), drawn in a shader |
| `template.html` | Markup and all CSS |
| `hall.html`, `hall.js` | Free-camera view of the hall |
| `vite.config.js`, `build.cjs` | Dev server and single-file build (assets inlined as data URLs) |

Built with [Three.js](https://threejs.org) r181, [Motion](https://motion.dev), [Vite](https://vite.dev) and [esbuild](https://esbuild.github.io).

## Sources and credits

| What | Source | Licence |
|---|---|---|
| Hall design reference | Iran Mall Cinema Pardis, VIP hall, Tehran (photos) | © Iran Mall, used for reference |
| Leather, carpet, wall fabric and onyx textures | ambientCG: [Leather038](https://ambientcg.com/view?id=Leather038), [Carpet012](https://ambientcg.com/view?id=Carpet012), [Fabric023](https://ambientcg.com/view?id=Fabric023), [Onyx012](https://ambientcg.com/view?id=Onyx012) | CC0 |
| Leather material, hall HDRI, cake model | Poly Haven: [leather_red_02](https://polyhaven.com/a/leather_red_02), [cinema_hall](https://polyhaven.com/a/cinema_hall), [strawberry_chocolate_cake](https://polyhaven.com/a/strawberry_chocolate_cake) | CC0 |
| Film posters and details | [Filimo](https://www.filimo.com), loaded at run time, not bundled | © their owners |
| UI icons | [IconMCP](https://iconmcp.com) | MIT |
| Fallback font | [Vazirmatn](https://github.com/rastikerdar/vazirmatn) | OFL 1.1 |
| 3D engine | [Three.js](https://github.com/mrdoob/three.js) | MIT |
| Animation | [Motion](https://github.com/motiondivision/motion) | MIT |

The full licence texts are in [`licenses/`](licenses).
