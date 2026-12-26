"use client";

import React from "react";

export interface SponsorItem {
  name: string;
  file: string;
}

export const FAYA_SPONSORS: SponsorItem[] = [
  { name: "HelpAge International", file: "/images/sponsors/helpage-international.jpg" },
  { name: "Good Neighbors International", file: "/images/sponsors/good-neighbors-international.png" },
  { name: "AMDA Minds", file: "/images/sponsors/amda-minds.webp" },
  { name: "UNDP", file: "/images/sponsors/undp.png" },
  { name: "Caritas Nepal", file: "/images/sponsors/caritas-nepal.png" },
  { name: "CARE Nepal", file: "/images/sponsors/care-nepal.jpg" },
  { name: "Ipas Nepal", file: "/images/sponsors/ipas-nepal.png" },
  { name: "ActionAid", file: "/images/sponsors/actionaid.png" },
  { name: "Search for Common Ground", file: "/images/sponsors/search-for-common-ground.png" },
  { name: "Mercy Corps", file: "/images/sponsors/mercy-corps.png" },
  { name: "DCA actalliance", file: "/images/sponsors/dca-actalliance.png" },
  { name: "Helen Keller International", file: "/images/sponsors/helen-keller-international.jpg" },
  { name: "Beautiful Store", file: "/images/sponsors/beautiful-store.gif" },
  { name: "Abt Associates", file: "/images/sponsors/abt-associates.png" },
  { name: "Oxfam", file: "/images/sponsors/oxfam.png" },
  { name: "GIZ", file: "/images/sponsors/giz.gif" },
  { name: "UNFPA", file: "/images/sponsors/unfpa.png" },
  { name: "DAI", file: "/images/sponsors/dai.jpg" },
  { name: "NSET", file: "/images/sponsors/nset.png" },
  { name: "Shenpen", file: "/images/sponsors/shenpen.jpg" },
  { name: "Government of Nepal", file: "/images/sponsors/government-of-nepal.png" },
];

export function SponsorMarquee() {
  // Duplicate once for seamless -50% infinite loop matching fayanepal.org
  const loopItems = [...FAYA_SPONSORS, ...FAYA_SPONSORS];

  return (
    <section
      className="bg-white py-8 sm:py-10 overflow-hidden"
      aria-label="Donors and partners logos"
    >
      <div className="faya-logo-marquee relative w-full overflow-hidden">
        {/* Soft white fade masks on edges */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-white to-transparent z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-white to-transparent z-10"
          aria-hidden="true"
        />

        <div className="faya-logo-marquee-track items-center">
          {loopItems.map((sponsor, idx) => (
            <div
              key={`${sponsor.file}-${idx}`}
              className="flex-none px-5 sm:px-8 flex items-center justify-center"
              aria-hidden={idx >= FAYA_SPONSORS.length}
            >
              <img
                src={sponsor.file}
                alt={sponsor.name}
                title={sponsor.name}
                className="h-[52px] sm:h-[68px] md:h-[78px] w-auto max-w-[115px] sm:max-w-[150px] md:max-w-[180px] object-contain transition-transform duration-300 hover:scale-105"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
