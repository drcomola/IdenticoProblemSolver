"use client";
import { useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";

export function DetailsButton({
  title,
  children,
  primary = false,
}: {
  title: string;
  children: React.ReactNode;
  primary?: boolean;
}) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className={"button " + (primary ? "primary" : "ghost")}
        aria-haspopup="dialog"
        onClick={() => box.current?.showModal()}
      >
        {title}
        <ArrowUpRight />
      </button>
      <dialog
        ref={box}
        aria-label={title}
        className="infoSheet"
        onClick={(e) => {
          if (e.target === box.current) box.current?.close();
        }}
      >
        <div>
          <button
            className="dismiss round"
            onClick={() => box.current?.close()}
            aria-label="Chiudi"
          >
            <X size={19} />
          </button>
          {children}
        </div>
      </dialog>
    </>
  );
}
