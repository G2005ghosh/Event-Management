import re

with open("src/app/(public)/page.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace the 3D rotating container with the slide container
# Previous parent:
# <div 
#   className="absolute inset-0 preserve-3d transition-transform duration-1000 ease-in-out"
#   style={{ transform: `rotateX(${ticketIdx * -120}deg)` }}
# >

old_parent_regex = r'<div\s+className="absolute inset-0 preserve-3d transition-transform duration-1000 ease-in-out"\s+style=\{\{\s*transform:\s*`rotateX\(\$\{ticketIdx \* -120\}deg\)`\s*\}\}\s*>'
new_parent = '<div className="absolute inset-0 preserve-3d">'
content = re.sub(old_parent_regex, new_parent, content)

# Now replace the child ticket wrapper
# Previous child:
# <div 
#   key={t.id} 
#   className="absolute inset-0 preserve-3d"
#   style={{ transform: `rotateX(${idx * 120}deg) translateZ(80px)` }}
# >

old_child_regex = r'<div\s+key=\{t\.id\}\s+className="absolute inset-0 preserve-3d"\s+style=\{\{\s*transform:\s*`rotateX\(\$\{idx \* 120\}deg\) translateZ\(80px\)`\s*\}\}\s*>'
new_child = """{(() => {
                    let offset = 0;
                    if (idx === ticketIdx) offset = 0;
                    else if (idx === (ticketIdx + 1) % HERO_TICKETS.length) offset = 100;
                    else offset = -100;
                    
                    return (
                      <div 
                        key={t.id} 
                        className="absolute inset-0 preserve-3d transition-all duration-1000 ease-in-out"
                        style={{ 
                          transform: `translateX(${offset}%)`, 
                          opacity: offset === 0 ? 1 : 0,
                          pointerEvents: offset === 0 ? 'auto' : 'none'
                        }}
                      >"""

content = re.sub(old_child_regex, new_child, content)

# Since we opened an IIFE `{(() => { return (` in `new_child`, we need to close it.
# The original code had:
# </div>
# );
# })}
# </div>
# We need to change that to:
# </div>
# );
# })()}
# );
# })}
# </div>

# Wait, the original code end looks like this:
#                       </div>
#                     </div>
#                   );
#                 })}
#               </div>

end_regex = r'</div>\s*</div>\s*\);\s*\}\)\}\s*</div>'
new_end = """</div>
                      </div>
                    );
                  })()}
                  );
                })}
              </div>"""

content = re.sub(end_regex, new_end, content)

with open("src/app/(public)/page.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("done")
