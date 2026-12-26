import React from "react";

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0">
      <span
        className={`shrink-0 inline-flex items-center justify-center ${
          inverted ? "bg-white rounded-lg px-2 py-1 shadow-xs" : ""
        }`}
      >
        <img
          src="/images/faya-logo.png"
          alt="FAYA Nepal official logo"
          className="h-9 sm:h-11 w-auto object-contain"
        />
      </span>
      <span className="flex flex-col leading-tight min-w-0">
        <span
          className={`text-[12.5px] sm:text-[14.5px] font-bold tracking-tight truncate ${
            inverted ? "text-white" : "text-[#062818]"
          }`}
        >
          <span className="hidden sm:inline">
            Forum for Awareness &amp; Youth Activity
          </span>
          <span className="sm:hidden">FAYA Nepal</span>
        </span>
        <span
          lang="ne"
          className={`text-[10.5px] sm:text-[12px] font-medium truncate ${
            inverted ? "text-emerald-100/85" : "text-[#5f6b7a]"
          }`}
        >
          जागरण र युवा सक्रियता मञ्च{" "}
          <span
            className={
              inverted ? "text-[#6ee7a0]" : "text-[#01923F] font-semibold"
            }
          >
            (फाया नेपाल)
          </span>
        </span>
      </span>
    </span>
  );
}
