using System.Collections.Generic;
using System.Windows;
using System.Windows.Documents;
using System.Windows.Media;
using TajweedEditor.Models;

namespace TajweedEditor.Services
{
    /// <summary>
    /// Renders Tajweed text to WPF FlowDocument with colors
    /// </summary>
    public class TajweedRenderer
    {
        /// <summary>
        /// Converts character data to a FlowDocument for display
        /// </summary>
        public FlowDocument CreateDocument(List<CharacterData> characters)
        {
            var document = new FlowDocument
            {
                FlowDirection = FlowDirection.RightToLeft,
                TextAlignment = TextAlignment.Right,
                FontSize = 32,
                LineHeight = 2.5,
                PagePadding = new Thickness(10)
            };

            var paragraph = new Paragraph
            {
                Margin = new Thickness(0, 0, 0, 10)
            };
            
            foreach (var charData in characters)
            {
                if (charData.Char == "\n")
                {
                    // New line
                    if (paragraph.Inlines.Count > 0)
                    {
                        document.Blocks.Add(paragraph);
                    }
                    paragraph = new Paragraph
                    {
                        Margin = new Thickness(0, 0, 0, 10)
                    };
                }
                else
                {
                    // Create a Run for each character
                    var run = new Run(charData.Char);
                    
                    // Apply color if available
                    var colorKey = charData.GetEffectiveColor();
                    var color = TajweedColors.GetColor(colorKey);
                    
                    if (color.HasValue)
                    {
                        run.Foreground = new SolidColorBrush(color.Value);
                    }
                    
                    // Store the original index for editing
                    run.Tag = characters.IndexOf(charData);
                    
                    paragraph.Inlines.Add(run);
                }
            }
            
            // Add the last paragraph
            if (paragraph.Inlines.Count > 0)
            {
                document.Blocks.Add(paragraph);
            }

            return document;
        }
    }
}
