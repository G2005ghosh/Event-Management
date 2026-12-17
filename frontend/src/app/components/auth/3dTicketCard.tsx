'use client';

import { useState, useEffect } from 'react';

interface TicketCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const TicketCard3D = ({ title, subtitle, children }: TicketCardProps) => {
  const [isHovering, setIsHovering] = useState(false);
  const [isTilted, setIsTilted] = useState(false);

  useEffect(() => {
    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);

    const element = document.querySelector('.ticket-card');
    if (element) {
      element.addEventListener('mouseenter', handleMouseEnter);
      element.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (element) {
        element.removeEventListener('mouseenter', handleMouseEnter);
        element.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  useEffect(() => {
    if (isHovering) {
      setIsTilted(true);
    } else {
      setIsTilted(false);
    }
  }, [isHovering]);

  return (
    <div className="relative w-full max-w-md rounded-[2.5rem] border border-slate-800/90 bg-[#0c101d]/90 p-8 sm:p-12 shadow-[0_30px_90px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
      <div className="relative flex flex-col items-center justify-center h-full w-full">
        <div className="relative z-10">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{title}</h3>
          <p className="text-sm text-slate-400">{subtitle}</p>
        </div>

        <div className="ticket-card 3d card-3d perspective-1200 backface-hidden">
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-4 rounded-xl">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="text-2xl font-black text-white">
                  G
                </div>
                <div className="text-xl font-black text-white">
                  Gatherly
                </div>
              </div>
              <div className="text-sm text-white opacity-80">
                Ticket #A1B2C3
              </div>
            </div>

            <div className="mt-4">
              {children}
            </div>
          </div>

          <div className="absolute inset-0 pointer-events-none">
            <div className="bg-gradient-to-tr from-orange-600/20 via-amber-500/10 to-transparent blur-[160px]" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketCard3D;