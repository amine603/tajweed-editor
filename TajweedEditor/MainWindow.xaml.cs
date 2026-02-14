using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using TajweedEditor.Models;
using TajweedEditor.Services;

namespace TajweedEditor
{
    public partial class MainWindow : Window
    {
        private JsonService _jsonService;
        private TajweedRenderer _renderer;
        private List<CharacterData> _currentData;
        private string? _currentFile;
        private string? _selectedColor;

        public MainWindow()
        {
            InitializeComponent();
            Initialize();
        }

        private void Initialize()
        {
            // Initialize services
            var jsonPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "..", "quran_json");
            _jsonService = new JsonService(Path.GetFullPath(jsonPath));
            _renderer = new TajweedRenderer();
            _currentData = new List<CharacterData>();

            // Load Arabic font
            LoadArabicFont();

            // Create color palette buttons
            CreateColorPalette();

            // Load available files
            LoadFileList();

            UpdateStatus("Ready. Select a file to begin editing.");
        }

        private void LoadArabicFont()
        {
            try
            {
                var fontPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "..", "font1.ttf");
                var fullPath = Path.GetFullPath(fontPath);
                
                if (File.Exists(fullPath))
                {
                    var fontFamily = new FontFamily(new Uri("file:///" + fullPath), "./#Font1");
                    TextDisplay.FontFamily = fontFamily;
                }
                else
                {
                    // Fallback to system Arabic fonts
                    TextDisplay.FontFamily = new FontFamily("Traditional Arabic, Arial Unicode MS, Segoe UI");
                }
            }
            catch
            {
                // Use system font as fallback
                TextDisplay.FontFamily = new FontFamily("Traditional Arabic, Arial Unicode MS, Segoe UI");
            }
        }

        private void CreateColorPalette()
        {
            foreach (var (name, color, label) in TajweedColors.Palette)
            {
                var button = new Button
                {
                    Width = 40,
                    Height = 40,
                    Margin = new Thickness(5, 0, 5, 0),
                    Background = new SolidColorBrush(color),
                    Tag = name,
                    ToolTip = label
                };
                button.Click += ColorButton_Click;
                ColorPalette.Children.Add(button);
            }
        }

        private void LoadFileList()
        {
            var files = _jsonService.GetAvailableFiles();
            FileSelector.ItemsSource = files;
            
            if (files.Count > 0)
            {
                FileSelector.SelectedIndex = 0;
            }
        }

        private void FileSelector_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (FileSelector.SelectedItem is string filename)
            {
                LoadFile(filename);
            }
        }

        private void LoadFile(string filename)
        {
            try
            {
                _currentFile = filename;
                _currentData = _jsonService.LoadFile(filename);
                
                var document = _renderer.CreateDocument(_currentData);
                TextDisplay.Document = document;
                
                UpdateStatus($"Loaded: {filename} ({_currentData.Count} characters)");
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error loading file: {ex.Message}", "Error", 
                    MessageBoxButton.OK, MessageBoxImage.Error);
                UpdateStatus("Error loading file");
            }
        }

        private void ColorButton_Click(object sender, RoutedEventArgs e)
        {
            if (sender is Button button && button.Tag is string colorName)
            {
                _selectedColor = colorName == "plain" ? null : colorName;
                
                // Visual feedback
                ResetColorButtonBorders();
                button.BorderBrush = Brushes.Black;
                button.BorderThickness = new Thickness(3);
                
                UpdateStatus(_selectedColor == null 
                    ? "Eraser selected. Click on text to remove colors." 
                    : $"Color selected: {colorName}. Click on text to apply.");
            }
        }

        private void ResetColorButtonBorders()
        {
            EraserButton.BorderThickness = new Thickness(1);
            EraserButton.BorderBrush = Brushes.Gray;
            
            foreach (Button btn in ColorPalette.Children)
            {
                btn.BorderThickness = new Thickness(1);
                btn.BorderBrush = Brushes.Gray;
            }
        }

        private void TextDisplay_PreviewMouseLeftButtonDown(object sender, MouseButtonEventArgs e)
        {
            if (_selectedColor == null && _selectedColor != "plain")
                return;

            var position = TextDisplay.GetPositionFromPoint(e.GetPosition(TextDisplay), true);
            if (position == null)
                return;

            var run = position.Parent as Run;
            if (run?.Tag is int index && index < _currentData.Count)
            {
                ApplyColorToCharacter(index);
            }
        }

        private void ApplyColorToCharacter(int index)
        {
            var charData = _currentData[index];
            
            // Update data
            if (_selectedColor == null)
            {
                charData.OverrideColor = "plain";
            }
            else
            {
                charData.OverrideColor = _selectedColor;
            }

            // Refresh display
            var document = _renderer.CreateDocument(_currentData);
            TextDisplay.Document = document;
            
            UpdateStatus($"Applied color to character at index {index}");
        }

        private void SaveButton_Click(object sender, RoutedEventArgs e)
        {
            if (_currentFile == null)
            {
                MessageBox.Show("No file loaded", "Error", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            try
            {
                _jsonService.SaveFile(_currentFile, _currentData);
                UpdateStatus($"Saved: {_currentFile}");
                MessageBox.Show("File saved successfully!", "Success", 
                    MessageBoxButton.OK, MessageBoxImage.Information);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error saving file: {ex.Message}", "Error", 
                    MessageBoxButton.OK, MessageBoxImage.Error);
                UpdateStatus("Error saving file");
            }
        }

        private void UpdateStatus(string message)
        {
            StatusText.Text = message;
        }
    }
}
