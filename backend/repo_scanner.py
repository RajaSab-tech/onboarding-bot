import os
import json
from typing import List, Dict

class RepoScanner:
    def __init__(self, root_dir: str):
        self.root_dir = root_dir
        self.ignore_list = {
            'venv', '.git', '__pycache__', '.pytest_cache', 
            '.vscode', '.idea', 'node_modules', '.DS_Store'
        }
        self.ignore_extensions = {
            '.pyc', '.pyo', '.pyd', '.db', '.sqlite', '.bin', 
            '.exe', '.dll', '.so', '.dylib', '.png', '.jpg', 
            '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', 
            '.ttf', '.eot'
        }

    def scan(self) -> str:
        """Returns a string representation of the repository structure."""
        tree = []
        for root, dirs, files in os.walk(self.root_dir):
            # Filter directories
            dirs[:] = [d for d in dirs if d not in self.ignore_list and not d.startswith('.')]
            
            level = root.replace(self.root_dir, '').count(os.sep)
            indent = ' ' * 4 * level
            tree.append(f"{indent}{os.path.basename(root)}/")
            
            sub_indent = ' ' * 4 * (level + 1)
            for f in files:
                if any(f.endswith(ext) for ext in self.ignore_extensions):
                    continue
                if f.startswith('.'):
                    continue
                tree.append(f"{sub_indent}{f}")
        
        return "\n".join(tree)

    def get_file_content(self, relative_path: str) -> str:
        """Reads content of a specific file."""
        full_path = os.path.join(self.root_dir, relative_path)
        if not os.path.exists(full_path) or os.path.isdir(full_path):
            return "File not found."
        
        try:
            with open(full_path, 'r', encoding='utf-8') as f:
                return f.read()
        except Exception as e:
            return f"Error reading file: {e}"

if __name__ == "__main__":
    # Test scan
    scanner = RepoScanner(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    print(scanner.scan())
