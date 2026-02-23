# 3D Head-Tracked Parallax Viewer 👁️‍🗨️

![3D Viewer](https://img.shields.io/badge/3D-Viewer-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow) ![WebGL](https://img.shields.io/badge/WebGL-Three.js-green) ![AI](https://img.shields.io/badge/AI-MediaPipe-red)

An immersive **head-tracking 3D model viewer** that creates a remarkable parallax effect by tracking your head movement through your webcam. Experience 3D models as if they're floating in real space, breaking the boundaries of your monitor!

## ✨ Features

### 🎯 Core Technology
- **Real-time Head Tracking**: Uses MediaPipe Face Mesh for precise facial landmark detection
- **Off-Axis Projection**: Creates authentic parallax effect based on head position
- **WebGL Rendering**: Powered by Three.js for smooth 3D performance
- **Face Mesh Visualization**: Cyberpunk-style face mesh overlay with spider web effects

### 🎮 Interactive Controls
- **360° Model Rotation**: Intuitive sidebar slider for manual model rotation
- **Auto-Rotation Mode**: Automatic model spinning with adjustable speed
- **Fullscreen Support**: Immersive fullscreen viewing experience
- **Calibration Settings**: Customizable screen dimensions and viewing distance

### 🎨 Visual Features
- **Multiple 3D Models**: Pre-loaded with 4 high-quality GLB models
- **Dynamic Grid System**: Configurable grid with customizable divisions
- **Smooth Animations**: Interpolated head tracking for natural movement
- **Responsive Design**: Adapts to different screen sizes and orientations

## 🚀 Demo

The application provides several stunning 3D models:
- **Canvas Shoe** - Detailed footwear model
- **Day 2 Optical Illusions** - Mind-bending visual experience  
- **Inverted Spear of Heaven** - Striking geometric design
- **Just a Girl** - Character model showcase

## 🛠️ Installation & Setup

### Prerequisites
- Modern web browser with WebGL support
- Webcam access
- HTTPS connection (required for camera access)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/Vaibhavraghav108/3D.git
   cd 3D
   ```

2. **Serve the files**
   
   Since this uses webcam functionality, you need to serve it over HTTPS or localhost:
   
   **Option A: Using Python**
   ```bash
   python -m http.server 8000
   ```
   
   **Option B: Using Node.js (live-server)**
   ```bash
   npm install -g live-server
   live-server
   ```
   
   **Option C: Using VS Code Live Server extension**
   - Install Live Server extension
   - Right-click on `index.html` → "Open with Live Server"

3. **Access the application**
   ```
   http://localhost:8000
   ```

4. **Allow camera permissions** when prompted by your browser

## 🎛️ Usage Instructions

### Initial Setup
1. **Camera Calibration**: Click the settings (⚙️) button to calibrate your setup
2. **Screen Dimensions**: Enter your monitor's physical width and height
3. **Viewing Distance**: Measure and input your distance from the screen
4. **Apply Settings**: Save calibration for optimal parallax effect

### Controls
| Control | Function |
|---------|----------|
| **Settings Button (⚙️)** | Open calibration modal |
| **Fullscreen Button (⛶)** | Toggle fullscreen mode |
| **Rotation Slider** | Manual 360° model rotation |
| **Head Movement** | Natural parallax navigation |

### Tips for Best Experience
- 🔆 **Good Lighting**: Ensure adequate lighting on your face
- 📏 **Proper Distance**: Sit 50-70cm from your screen for optimal tracking
- 👁️ **Direct Gaze**: Look at the screen for best face detection
- 🎯 **Centering**: Keep your face roughly centered in the camera view

## ⚙️ Configuration

The application includes extensive customization options in `main.js`:

```javascript
let settings = {
  gridColor: 0x666666,          // Grid line color
  gridOpacity: 0.5,             // Grid transparency
  gridDivisions: 15,            // Grid density
  parallaxSensitivity: 3,       // Head tracking sensitivity
  parallaxSmoothing: 0.1,       // Movement smoothing
  rotationSpeed: 0.005,         // Auto-rotation speed
  modelScale: 1.0,              // Model size multiplier
  roomDepth: 35,                // Virtual room depth
  autoRotate: true,             // Enable auto-rotation
  modelPosX: 0,                 // Model X offset
  modelPosY: 0,                 // Model Y offset  
  modelPosZ: -2                 // Model Z offset
};
```

## 📁 Project Structure

```
3D/
├── index.html              # Main HTML file
├── main.js                 # Core JavaScript logic
├── style.css               # Styling and layout
├── notes.txt              # Development notes
├── models/                # 3D model assets
│   ├── canvas_shoe.glb
│   ├── day_2_optical_illusions.glb
│   ├── inverted_spear_of_heaven.glb
│   └── just_a_girl.glb
└── README.md              # This file
```

## 🔧 Technical Details

### Dependencies
- **Three.js**: 3D graphics library via CDN
- **MediaPipe Face Mesh**: Google's face detection AI
- **WebGL**: Hardware-accelerated rendering
- **getUserMedia API**: Webcam access

### Browser Compatibility
- ✅ Chrome 80+
- ✅ Firefox 76+  
- ✅ Safari 13+
- ✅ Edge 80+

### Performance
- Optimized for 60 FPS rendering
- Efficient face mesh processing
- Smooth interpolation algorithms
- Memory-conscious model loading

## 🎨 Adding Your Own Models

To add custom 3D models:

1. **Model Format**: Use GLB or GLTF format
2. **File Size**: Keep under 50MB for good performance
3. **Placement**: Add files to the `/models/` directory
4. **Loading**: Update the model loader in `main.js`

**Model Sources:**
- [Sketchfab](https://sketchfab.com/) (as noted in project)
- [Poly Haven](https://polyhaven.com/)
- [Free3D](https://free3d.com/)

## 🤝 Contributing

Contributions are welcome! Here are some areas for improvement:

- 🎮 **VR/AR Integration**: WebXR support
- 📱 **Mobile Optimization**: Touch controls and responsive design
- 🎵 **Audio Reactivity**: Music-driven animations
- 🌐 **Multi-user Support**: Shared experiences
- 🎨 **Visual Effects**: Particle systems, shaders
- 🔄 **Model Formats**: Support for more 3D formats

### Development Setup
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **MediaPipe Team** - Incredible face tracking technology
- **Three.js Community** - Powerful 3D graphics framework
- **Sketchfab Artists** - High-quality 3D models
- **Web Standards** - Enabling amazing browser experiences

## 📞 Contact

**Vaibhav Raghav**
- GitHub: [@Vaibhavraghav108](https://github.com/Vaibhavraghav108)
- Project: [3D Head-Tracked Viewer](https://github.com/Vaibhavraghav108/3D)

---

⭐ **Star this project** if it amazed you! Your support helps others discover this immersive 3D experience.

**Built with ❤️ and JavaScript**