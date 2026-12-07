"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type MobilePurchaseBarProps = {
  children: ReactNode;
};

function footerIsInView() {
  const footer = document.querySelector("footer");
  if (!(footer instanceof HTMLElement)) {
    return false;
  }
  const rect = footer.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

function barShouldYield(bar: HTMLElement) {
  if (footerIsInView()) {
    return true;
  }

  const barRect = bar.getBoundingClientRect();
  const hero = document.querySelector(".premium-hero");
  if (hero instanceof HTMLElement && hero.getBoundingClientRect().bottom > barRect.top) {
    return true;
  }

  const offerButton = document.querySelector("#pricing a");
  if (offerButton instanceof HTMLElement) {
    const rect = offerButton.getBoundingClientRect();
    if (rect.height > 8 && rect.bottom > 0 && rect.top < window.innerHeight) {
      return true;
    }
  }

  return barCoversAControl(bar, barRect);
}

function barCoversAControl(bar: HTMLElement, barRect = bar.getBoundingClientRect()) {
  const top = barRect.top - 8;
  const controls = document.querySelectorAll("a, button, summary");

  for (const control of controls) {
    if (!(control instanceof HTMLElement) || bar.contains(control)) {
      continue;
    }

    const rect = control.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) {
      continue;
    }
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
      continue;
    }

    const overlaps =
      rect.left < barRect.right &&
      rect.right > barRect.left &&
      rect.top < barRect.bottom &&
      rect.bottom > top;

    if (overlaps) {
      return true;
    }
  }

  return false;
}

export function MobilePurchaseBar({ children }: MobilePurchaseBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const [blocked, setBlocked] = useState(true);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) {
      return;
    }

    let frame = 0;
    const update = () => {
      setBlocked(barShouldYield(bar));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.documentElement);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={barRef}
      className="mobile-purchase-bar"
      aria-label="Get your Money Map"
      data-blocked={blocked ? "true" : "false"}
    >
      {children}
    </div>
  );
}
