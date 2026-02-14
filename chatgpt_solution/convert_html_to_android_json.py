import os
import json
import re
from bs4 import BeautifulSoup

# Configuration
INPUT_DIR = os.path.join(os.getcwd(), 'quran_html')
OUTPUT_DIR = os.path.join(os.getcwd(), 'chatgpt_solution', 'output_json')

# Ensure output directory exists
os.makedirs(OUTPUT_DIR, exist_ok=True)

def parse_html_to_android_json(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        soup = BeautifulSoup(f, 'html.parser')

    full_text = ""
    spans = []
    
    # We iterate through all elements that contain text or are text nodes
    # The structure is usually: <div class="quran-text"> ... spans ... </div>
    # We need to preserve exact order and spaces.
    
    # Target the main container
    root = soup.find('div', class_='quran-text')
    if not root:
        print(f"Warning: No .quran-text found in {file_path}")
        return None

    # Recursive function to traverse and build text/spans
    def traverse(node):
        nonlocal full_text
        
        if node.name == 'br':
             # Treat br as space or newline? User said "Preserve spaces". 
             # Usually our generator puts <span> </span> for space. 
             # Let's ignore BR or treat as space if strictly needed, but our generator doesn't use BR much.
             return

        if node.name is None: # Text Node
            text_content = node.string
            if text_content:
                # Do NOT strip() here, we need strict whitespace preservation
                full_text += text_content
            return

        # It's an element tag
        # Check if it has color style
        color = None
        style = node.get('style')
        if style:
            # Extract color hex from style string
            match = re.search(r'color\s*:\s*(#[0-9a-fA-F]{6})', style)
            if match:
                color = match.group(1)

        start_index = len(full_text)
        
        # Recurse children
        for child in node.children:
            traverse(child)
            
        end_index = len(full_text)
        
        # If this node had a color and covered some text, record span
        if color and end_index > start_index:
            # Check if this span is redundant (e.g. black #000000 might be default, but we record everything for completeness)
            # User requirement: "For every colored span... Store the original hex color"
            spans.append({
                "start": start_index,
                "end": end_index,
                "color": color
            })

    traverse(root)
    
    return {
        "text": full_text,
        "spans": spans
    }

def main():
    if not os.path.exists(INPUT_DIR):
        print(f"Error: Input directory {INPUT_DIR} does not exist.")
        return

    files = [f for f in os.listdir(INPUT_DIR) if f.endswith('.html')]
    print(f"Found {len(files)} HTML files to process.")

    success_count = 0
    
    for filename in files:
        input_path = os.path.join(INPUT_DIR, filename)
        output_filename = filename.replace('.html', '.json')
        output_path = os.path.join(OUTPUT_DIR, output_filename)

        try:
            result = parse_html_to_android_json(input_path)
            if result:
                with open(output_path, 'w', encoding='utf-8') as f:
                    json.dump(result, f, ensure_ascii=False, indent=2)
                success_count += 1
        except Exception as e:
            print(f"Error processing {filename}: {e}")

    print(f"Done! Successfully converted {success_count} files.")
    print(f"Output directory: {OUTPUT_DIR}")

if __name__ == "__main__":
    main()
