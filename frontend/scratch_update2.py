import re

with open("src/app/(public)/page.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Fix the duplicate block
regex = r'\}\)\}\s*</div>\s*<div className="w-full bg-slate-700 h-2.*?\}\)\(\)\}'
content = re.sub(regex, r'})}\n              </div>', content, flags=re.DOTALL)

with open("src/app/(public)/page.tsx", "w", encoding="utf-8") as f:
    f.write(content)
