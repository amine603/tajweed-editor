using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json;
using TajweedEditor.Models;

namespace TajweedEditor.Services
{
    /// <summary>
    /// Handles loading and saving Tajweed JSON files
    /// </summary>
    public class JsonService
    {
        private readonly string _jsonDirectory;

        public JsonService(string jsonDirectory)
        {
            _jsonDirectory = jsonDirectory;
        }

        /// <summary>
        /// Gets all available JSON files in the directory
        /// </summary>
        public List<string> GetAvailableFiles()
        {
            if (!Directory.Exists(_jsonDirectory))
                return new List<string>();

            return Directory.GetFiles(_jsonDirectory, "*.json")
                .Select(Path.GetFileName)
                .Where(f => f != null)
                .Cast<string>()
                .OrderBy(f => f)
                .ToList();
        }

        /// <summary>
        /// Loads character data from a JSON file
        /// </summary>
        public List<CharacterData> LoadFile(string filename)
        {
            var filePath = Path.Combine(_jsonDirectory, filename);
            
            if (!File.Exists(filePath))
                throw new FileNotFoundException($"File not found: {filename}");

            var json = File.ReadAllText(filePath);
            var data = JsonConvert.DeserializeObject<List<CharacterData>>(json);

            return data ?? new List<CharacterData>();
        }

        /// <summary>
        /// Saves character data to a JSON file
        /// </summary>
        public void SaveFile(string filename, List<CharacterData> data)
        {
            var filePath = Path.Combine(_jsonDirectory, filename);
            
            var json = JsonConvert.SerializeObject(data, Formatting.None);
            File.WriteAllText(filePath, json);
        }

        /// <summary>
        /// Gets the full path to the JSON directory
        /// </summary>
        public string GetJsonDirectory() => _jsonDirectory;
    }
}
