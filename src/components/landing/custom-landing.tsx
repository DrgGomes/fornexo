"use client";

import { useEffect, useRef, useState } from "react";

/** Mostra o HTML proprio do fornecedor em um quadro isolado que cresce conforme o conteudo. */
export function CustomLandingFrame({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState<number | null>(null);
  useEffect(() => {
    function onMsg(e: MessageEvent) {
      if (!ref.current || e.source !== ref.current.contentWindow || !e.data || typeof e.data !== "object") return;
      if (e.data.fx === "height" && typeof e.data.v === "number") setH(Math.min(Math.max(200, e.data.v), 60000));
      if (e.data.fx === "signup") document.getElementById("cadastro")?.scrollIntoView({ behavior: "smooth" });
    }
    window.addEventListener("message", onMsg);
    // a pagina pode ter carregado antes deste ouvinte: pede a altura de novo
    const ping = () => ref.current?.contentWindow?.postMessage({ fx: "ping" }, "*");
    ping();
    const t = [setTimeout(ping, 300), setTimeout(ping, 1200)];
    ref.current?.addEventListener("load", ping);
    const el = ref.current;
    return () => {
      window.removeEventListener("message", onMsg);
      el?.removeEventListener("load", ping);
      t.forEach(clearTimeout);
    };
  }, []);
  return (
    <iframe
      ref={ref}
      src={src}
      title={title}
      sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
      className="block w-full border-0"
      style={{ height: h ?? "100dvh" }}
    />
  );
}
