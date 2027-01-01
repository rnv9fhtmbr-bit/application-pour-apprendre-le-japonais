import { useEffect, useRef, useState } from "react";
type Props = { character: string; onClear?: () => void };
export default function StrokeCanvas({ character, onClear }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [ink, setInk] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#263247"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round";
  }, [character]);
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (e.currentTarget.width / rect.width), y: (e.clientY - rect.top) * (e.currentTarget.height / rect.height) };
  };
  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e); const ctx = e.currentTarget.getContext("2d"); if (!ctx) return;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); setInk(true);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const p = point(e); const ctx = e.currentTarget.getContext("2d"); if (!ctx) return;
    ctx.lineTo(p.x, p.y); ctx.stroke();
  };
  const end = () => { drawing.current = false; };
  const clear = () => { const c = canvasRef.current; c?.getContext("2d")?.clearRect(0, 0, c.width, c.height); setInk(false); onClear?.(); };
  return <div className="drawing-wrap">
    <div className="drawing-guide" aria-hidden="true">{character}</div>
    <canvas ref={canvasRef} width={320} height={320} aria-label={`Zone de tracé pour ${character}`} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
    <div className="draw-actions"><span>{ink ? "Ton tracé est prêt." : "Trace le caractère dans la zone."}</span><button className="button ghost small" onClick={clear}>Effacer</button></div>
  </div>;
}