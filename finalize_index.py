import re

with open('templates/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

hero_start = content.find('<!-- ─── HERO ─── -->')
footer_start = content.find('<!-- ─── FOOTER ─── -->')

if hero_start != -1 and footer_start != -1:
    content_block = content[hero_start:footer_start]
else:
    content_block = content

jinja_thoughts = """
    <div class="thoughts-feed" id="thoughtsFeed">
      {% if thoughts %}
        {% for t in thoughts %}
        <div class="thought-card" style="opacity:1; transform:translateY(0); animation:none;">
          <div class="thought-top">
            <span class="thought-mood">{{ t.mood }}</span>
            <span class="thought-time">{{ t.time_str }}</span>
          </div>
          <p class="thought-text">{{ t.text }}</p>
          <div class="thought-actions">
            <button class="thought-like" style="opacity:0.6; cursor:default;">
              <span class="thought-like-icon">♡</span>
              <span>{{ t.likes }}</span>
            </button>
            <span style="font-size:12px; color:var(--muted-light);">Anonymous</span>
          </div>
        </div>
        {% endfor %}
      {% else %}
        <div class="thoughts-empty" id="emptyState">
          <div class="thoughts-empty-icon">🌱</div>
          <p>No thoughts yet — be the first to share something real.</p>
        </div>
      {% endif %}
    </div>
"""

# Replace the feed div
content_block = re.sub(r'<div class="thoughts-feed" id="thoughtsFeed">.*?</div>\s*(?=</div>\s*</section>)', jinja_thoughts, content_block, flags=re.DOTALL)

final_content = "{% extends 'base.html' %}\n{% block content %}\n" + content_block + "\n{% endblock %}"

with open('templates/index.html', 'w', encoding='utf-8') as f:
    f.write(final_content)
