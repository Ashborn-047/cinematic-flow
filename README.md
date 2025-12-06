# ✨ Cinematic Flow Gallery

An interactive particle flow art generator with a studio-style control panel. Create mesmerizing generative art with smooth transitions and export high-quality videos.

![Preview](https://img.shields.io/badge/Pure-HTML%2FCSS%2FJS-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## 🎬 Features

| Feature | Description |
|---------|-------------|
| **Particle Flow Engine** | 4,500 particles creating organic flow patterns with trigonometric noise fields |
| **Dual Format Support** | Switch between 16:9 cinematic and 9:16 vertical formats |
| **Cinematic Transitions** | Smooth curtain fade effects when changing formats or regenerating |
| **Mouse Interaction** | Cursor position influences flow direction with parallax effects |
| **Video Export** | Built-in recording at 60fps / 8Mbps in WebM format (5s or 10s clips) |
| **Zero Dependencies** | Pure HTML, CSS, and JavaScript — just open and run |

## 🚀 Quick Start

### Option 1: Direct Open
Simply open `index.html` in your browser.

### Option 2: Local Server
```bash
npx serve .
```
Then visit `http://localhost:3000`

## 🎮 Controls

- **Format Toggle** — Switch between 9:16 Vertical and 16:9 Cinematic
- **Pause / Play** — Freeze the animation
- **Regenerate** — Reset canvas with fresh particle positions
- **Record 5s / 10s** — Export WebM video of the animation

## 🎨 Customization

Edit the `config` object in `index.html`:

```javascript
const config = {
    width: 1920,           // Canvas width
    height: 1080,          // Canvas height
    particleCount: 4500,   // Number of particles
    bgFade: 'rgba(5, 5, 8, 0.08)',  // Trail fade intensity
    baseSpeed: 1.2,        // Particle movement speed
    noiseScale: 0.0008,    // Flow field scale
    colorSpeed: 0.05       // Color cycling speed
};
```

## 📄 License

MIT License — feel free to use, modify, and share!

---

Made with 🖤 for digital artists and creative coders
