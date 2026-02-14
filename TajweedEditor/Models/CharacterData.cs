using System;

namespace TajweedEditor.Models
{
    /// <summary>
    /// Represents a single character in the Quran with its Tajweed color information
    /// </summary>
    public class CharacterData
    {
        /// <summary>
        /// The actual character (Arabic letter, diacritic, space, etc.)
        /// </summary>
        public string Char { get; set; } = string.Empty;

        /// <summary>
        /// Original Tajweed rule (e.g., "tafkhim", "ghunnah", "red2")
        /// </summary>
        public string? Tajweed { get; set; }

        /// <summary>
        /// Manual color override (e.g., "c-blue-dark", "plain")
        /// </summary>
        public string? OverrideColor { get; set; }

        /// <summary>
        /// Gets the effective color class to use (override takes precedence)
        /// </summary>
        public string? GetEffectiveColor()
        {
            if (!string.IsNullOrEmpty(OverrideColor) && OverrideColor != "plain")
                return OverrideColor;
            
            return Tajweed;
        }
    }
}
