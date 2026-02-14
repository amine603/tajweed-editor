using System.Collections.Generic;
using System.Windows.Media;

namespace TajweedEditor.Services
{
    /// <summary>
    /// Provides color mapping for Tajweed rules and color classes
    /// </summary>
    public static class TajweedColors
    {
        /// <summary>
        /// Maps Tajweed rule names to their corresponding WPF colors
        /// </summary>
        public static readonly Dictionary<string, Color> RuleToColor = new()
        {
            // Standard Tajweed rules
            ["madd_lazim"] = FromHex("#ae035f"),
            ["madd_mushba"] = FromHex("#df0479"),
            ["madd_jaiz"] = FromHex("#eb7e08"),
            ["madd_tabee"] = FromHex("#e8ac03"),
            ["ghunnah"] = FromHex("#059340"),
            ["idgham_grey"] = FromHex("#a8a8a6"),
            ["qalqala"] = FromHex("#00a0e3"),
            ["tafkhim"] = FromHex("#00BFFF"),
            
            // Baker JSON aliases
            ["tafkim"] = FromHex("#00BFFF"),
            ["red2"] = FromHex("#eb7e08"),
            ["red3"] = FromHex("#ae035f"),
            ["red4"] = FromHex("#df0479"),
            ["green"] = FromHex("#059340"),
            ["lgray"] = FromHex("#a8a8a6"),
            ["lkalkala"] = FromHex("#00a0e3"),
            
            // Generic color classes
            ["c-red-dark"] = FromHex("#ae035f"),
            ["c-red-light"] = FromHex("#df0479"),
            ["c-orange"] = FromHex("#eb7e08"),
            ["c-yellow"] = FromHex("#e8ac03"),
            ["c-green"] = FromHex("#059340"),
            ["c-grey"] = FromHex("#a8a8a6"),
            ["c-blue-light"] = FromHex("#00a0e3"),
            ["c-blue-dark"] = FromHex("#00BFFF")
        };

        /// <summary>
        /// Color palette for the UI (in display order)
        /// </summary>
        public static readonly List<(string Name, Color Color, string Label)> Palette = new()
        {
            ("c-red-dark", FromHex("#ae035f"), "Red Dark"),
            ("c-red-light", FromHex("#df0479"), "Red Light"),
            ("c-orange", FromHex("#eb7e08"), "Orange"),
            ("c-yellow", FromHex("#e8ac03"), "Yellow"),
            ("c-green", FromHex("#059340"), "Green"),
            ("c-grey", FromHex("#a8a8a6"), "Grey"),
            ("c-blue-light", FromHex("#00a0e3"), "Blue Light"),
            ("c-blue-dark", FromHex("#00BFFF"), "Blue Dark")
        };

        /// <summary>
        /// Gets the WPF color for a given Tajweed rule or color class
        /// </summary>
        public static Color? GetColor(string? colorKey)
        {
            if (string.IsNullOrEmpty(colorKey) || colorKey == "plain")
                return null;

            return RuleToColor.TryGetValue(colorKey, out var color) ? color : null;
        }

        /// <summary>
        /// Converts hex color string to WPF Color
        /// </summary>
        private static Color FromHex(string hex)
        {
            return (Color)ColorConverter.ConvertFromString(hex);
        }
    }
}
