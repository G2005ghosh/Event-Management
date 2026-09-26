import re

with open("src/lib/api.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Remove MOCK_EVENTS import
content = content.replace('import { MOCK_EVENTS } from "./mockData";\n', "")

# Add EventItem import if not present
if "import { EventItem }" not in content:
    content = 'import { EventItem } from "@/types/event";\n' + content

# Replace Promise<any[]> with Promise<EventItem[]>
content = content.replace('Promise<any[]>', 'Promise<EventItem[]>')

# Replace payload: any with payload: Record<string, unknown>
content = content.replace('payload: any)', 'payload: Record<string, unknown>)')

with open("src/lib/api.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
