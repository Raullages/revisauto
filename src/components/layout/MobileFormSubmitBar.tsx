"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

export function MobileFormSubmitBar({
  label,
  loading,
}: {
  label: string;
  loading: boolean;
}) {
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const updateOffset = () => {
      const overlap = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      setKeyboardOffset(overlap > 80 ? overlap : 0);
    };

    viewport.addEventListener("resize", updateOffset);
    viewport.addEventListener("scroll", updateOffset);
    window.addEventListener("resize", updateOffset);
    updateOffset();

    return () => {
      viewport.removeEventListener("resize", updateOffset);
      viewport.removeEventListener("scroll", updateOffset);
      window.removeEventListener("resize", updateOffset);
    };
  }, []);

  return (
    <div
      className="fixed inset-x-0 z-40 border-t border-[#dbe3ed] bg-white/95 px-4 pt-3 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-950/95 md:hidden"
      style={{
        bottom: `${keyboardOffset}px`,
        paddingBottom: keyboardOffset > 0 ? "12px" : "calc(12px + var(--safe-area-bottom))",
      }}
    >
      <Button
        type="submit"
        loading={loading}
        fullWidth
        className="min-h-16 rounded-[15px] text-lg font-bold"
      >
        {label}
      </Button>
    </div>
  );
}
