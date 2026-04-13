import os
import re

log_path = r"C:\Users\amols\.gemini\antigravity\brain\4fcadfd2-d206-4b54-b120-082f5620399a\.system_generated\logs\overview.txt"

with open(log_path, 'r', encoding='utf-8') as f:
    text = f.read()

# Extract the CSS block that is between <style> and </style> from the user prompt
style_match = re.search(r'<style>\s*(.*?)\s*</style>', text, flags=re.DOTALL)

if style_match:
    css_content = style_match.group(1).strip()
    with open('static/css/styles.css', 'w', encoding='utf-8') as f:
        f.write(css_content)
    print("CSS successfully recovered and saved to static/css/styles.css")
else:
    print("Could not find style block in overview.txt")
