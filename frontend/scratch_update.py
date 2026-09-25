import re

with open("src/app/(public)/page.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# We need to replace the entire '{/* Main Ticket Card */}' section.
# Let's find exactly what's there now.
regex_carousel = r'\{/\* Main Ticket Card \*/\}.*?\{/\* Floating badge 2 \*/\}.*?</div>.*?</div>.*?</div>'

# Ensure we're targeting the right end tag. The previous python script resulted in:
# {/* Floating badge 2 */}
# ...
# </div>
# );
# })()}

new_carousel = """{/* Main Ticket Card Carousel */}
              <div 
                className="absolute inset-0 preserve-3d transition-transform duration-1000 ease-in-out"
                style={{ transform: `rotateX(${ticketIdx * -120}deg)` }}
              >
                {HERO_TICKETS.map((t, idx) => {
                  return (
                    <div 
                      key={t.id} 
                      className="absolute inset-0 preserve-3d"
                      style={{ transform: `rotateX(${idx * 120}deg) translateZ(80px)` }}
                    >
                      <div
                        className="absolute inset-12 rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col backface-hidden"
                        style={{
                          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 80px rgba(59, 130, 246, 0.1)"
                        }}
                      >
                        <div className={`h-44 bg-gradient-to-br ${t.gradient} p-6 flex flex-col justify-between text-white relative overflow-hidden transition-colors duration-1000`}>
                          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-16 translate-x-16" />
                          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl translate-y-10 -translate-x-10" />

                          <div className="flex justify-between items-start z-10">
                            <span className="bg-white/25 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                              {t.type}
                            </span>
                            <span className="text-white/80 text-sm font-mono">{t.id}</span>
                          </div>
                          <div className="z-10">
                            <h3 className="text-2xl font-black mb-1">{t.title}</h3>
                            <p className="text-sm text-blue-100 font-medium">{t.location}</p>
                          </div>
                        </div>

                        <div className="flex-1 p-6 bg-white relative">
                          <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-gradient-to-br from-blue-50 to-violet-50 -translate-x-3 -translate-y-3" />
                          <div className="absolute right-0 top-0 w-6 h-6 rounded-full bg-gradient-to-br from-blue-50 to-violet-50 translate-x-3 -translate-y-3" />
                          <div className="border-t-2 border-dashed border-slate-200 absolute top-0 left-6 right-6" />

                          <div className="flex justify-between items-center mt-3">
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Date</p>
                              <p className="font-bold text-slate-900 text-lg">{t.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Time</p>
                              <p className="font-bold text-slate-900 text-lg">{t.time}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 mt-8">
                            <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl p-2 shadow-inner">
                              <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover opacity-70" />
                            </div>
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Admit</p>
                              <p className="text-2xl font-black text-slate-900">{t.admit}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Floating badge 1 */}
                      <div
                        className="absolute top-4 right-[-30px] w-36 rounded-2xl bg-white shadow-2xl border border-slate-100 p-4"
                        style={{
                          transform: "translateZ(100px) rotate(-8deg)",
                          animation: "floatSlow 5s ease-in-out infinite 0.5s"
                        }}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center mb-3 shadow-lg">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/>
                          </svg>
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.badge1Label}</p>
                        <p className="font-black text-slate-900">{t.badge1Value}</p>
                      </div>

                      {/* Floating badge 2 */}
                      <div
                        className="absolute bottom-16 left-[-50px] w-44 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl p-4 text-white"
                        style={{
                          transform: "translateZ(120px) rotate(6deg)",
                          animation: "floatSlow 7s ease-in-out infinite 1s"
                        }}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-10 h-10 rounded-xl ${t.badge2IconBg} flex items-center justify-center shadow-lg transition-colors duration-1000`}>
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.badge2Subtitle}</p>
                            <p className="font-bold">{t.badge2Title}</p>
                          </div>
                        </div>
                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div className="bg-gradient-to-r from-blue-400 to-cyan-400 w-2/3 h-full rounded-full" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>"""

content = re.sub(regex_carousel, new_carousel, content, flags=re.DOTALL)

with open("src/app/(public)/page.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("done")
