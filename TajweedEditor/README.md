# WPF Tajweed Editor

A native Windows desktop application for editing Tajweed colors in Quranic text.

## Features

✅ **Perfect Arabic Rendering** - Native WPF text rendering (no browser issues)
✅ **Direct JSON I/O** - Read/write JSON files directly  
✅ **Individual Character Coloring** - Each character independently editable
✅ **RTL Support** - Built-in Arabic text support
✅ **8 Tajweed Colors** - Full color palette + eraser
✅ **Fast & Lightweight** - Native code, no browser overhead

## Requirements

- .NET 8.0 SDK or later
- Windows 10/11

## Building

```bash
cd TajweedEditor
dotnet restore
dotnet build
```

## Running

```bash
dotnet run
```

Or open `TajweedEditor.sln` in Visual Studio and press F5.

## Usage

1. Select a file from the dropdown (e.g., `hizb1_thumn1.json`)
2. Click a color from the palette
3. Click on any character in the text to apply the color
4. Click "Save" to save changes back to JSON

## Project Structure

```
TajweedEditor/
├── Models/
│   └── CharacterData.cs       # Data model
├── Services/
│   ├── JsonService.cs         # JSON I/O
│   ├── TajweedColors.cs       # Color mapping
│   └── TajweedRenderer.cs     # Text rendering
├── MainWindow.xaml            # UI layout
├── MainWindow.xaml.cs         # UI logic
├── App.xaml                   # Application definition
└── font1.ttf                  # Arabic font
```

## Color Palette

- 🔴 Red Dark (`#ae035f`)
- 🔴 Red Light (`#df0479`)
- 🟠 Orange (`#eb7e08`)
- 🟡 Yellow (`#e8ac03`)
- 🟢 Green (`#059340`)
- ⚫ Grey (`#a8a8a6`)
- 🔵 Blue Light (`#00a0e3`)
- 🔵 Blue Dark (`#00BFFF`)
- ❌ Eraser (Remove color)

## License

MIT
