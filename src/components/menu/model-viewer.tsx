"use client";

import { useEffect, useRef, useState } from "react";

export function DishModelViewer({ source, name }: { source: string; name: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let active = true;
    const timeout = window.setTimeout(() => { if (active) setStatus("error"); }, 20000);
    function finish(state: "ready" | "error") {
      if (!active) return;
      window.clearTimeout(timeout);
      setStatus(state);
    }

    import("@google/model-viewer").then(() => {
      if (!active) return;
      const viewer = document.createElement("model-viewer");
      viewer.setAttribute("alt", `Modelo 3D de ${name}`);
      viewer.setAttribute("camera-controls", "");
      viewer.setAttribute("camera-orbit", "25deg 54deg auto");
      viewer.setAttribute("shadow-intensity", "0.8");
      viewer.setAttribute("touch-action", "pan-y");
      viewer.setAttribute("interaction-prompt", "none");
      viewer.style.cssText = "width:100%;height:100%;display:block";
      viewer.addEventListener("load", () => finish("ready"), { once: true });
      viewer.addEventListener("error", () => finish("error"), { once: true });
      viewer.setAttribute("src", source);
      container.append(viewer);
    }).catch(() => finish("error"));

    return () => {
      active = false;
      window.clearTimeout(timeout);
      container.replaceChildren();
    };
  }, [source, name]);

  return (
    <div className="relative h-full min-h-[260px] bg-[#24201e] text-white md:min-h-[420px]" aria-busy={status === "loading"}>
      <div ref={host} className="absolute inset-0" hidden={status === "error"} />
      {status === "loading" && <p role="status" className="pointer-events-none absolute inset-x-4 top-4 text-sm">Carregando modelo 3D…</p>}
      {status === "error" && <p role="alert" className="absolute inset-x-4 top-4 text-sm">O modelo 3D está indisponível. Volte para a foto ou tente novamente.</p>}
    </div>
  );
}


export function DishModelPreview({ source, name }: { source: string; name: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        {open ? "Fechar prévia 3D" : "Conferir modelo 3D"}
      </button>
      {open && <DishModelViewer source={source} name={name} />}
    </div>
  );
}
