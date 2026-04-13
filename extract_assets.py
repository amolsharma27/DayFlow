import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Extract CSS
css_match = re.search(r'<style>(.*?)</style>', content, flags=re.DOTALL)
if css_match:
    with open('static/css/styles.css', 'w', encoding='utf-8') as f:
        f.write(css_match.group(1).strip())

# Extract JS
js_match = re.search(r'<script>(.*?)</script>', content, flags=re.DOTALL)
if js_match:
    with open('static/js/script.js', 'w', encoding='utf-8') as f:
        f.write(js_match.group(1).strip())

# Replace CSS
html_content = re.sub(r'<style>.*?</style>', '<link rel="stylesheet" href="{{ url_for(\'static\', filename=\'css/styles.css\') }}">', content, flags=re.DOTALL)

# Replace JS
html_content = re.sub(r'<script>.*?</script>', '<script src="{{ url_for(\'static\', filename=\'js/script.js\') }}"></script>', html_content, flags=re.DOTALL)

with open('templates/index.html', 'w', encoding='utf-8') as f:
    f.write(html_content)
