import re

with open("src/app/(public)/page.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# First, fix the start of the map function
bad_start = """                {HERO_TICKETS.map((t, idx) => {
                  return (
                    {(() => {
                    let offset = 0;
                    if (idx === ticketIdx) offset = 0;
                    else if (idx === (ticketIdx + 1) % HERO_TICKETS.length) offset = 100;
                    else offset = -100;
                    
                    return ("""

good_start = """                {HERO_TICKETS.map((t, idx) => {
                  let offset = 0;
                  if (idx === ticketIdx) offset = 0;
                  else if (idx === (ticketIdx + 1) % HERO_TICKETS.length) offset = 100;
                  else offset = -100;
                  
                  return ("""

content = content.replace(bad_start, good_start)

# Next, fix the end of the map function
bad_end = """</div>
                      </div>
                    );
                  })()}
                  );
                })}
              </div>"""

good_end = """</div>
                      </div>
                    );
                })}
              </div>"""

content = content.replace(bad_end, good_end)

with open("src/app/(public)/page.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
