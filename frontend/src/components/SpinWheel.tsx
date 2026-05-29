import React, { useRef, useState, useEffect } from 'react';
import { Product } from '../types';

interface Props {
  products: Product[];
  onResult: (product: Product) => void;
  onClose: () => void;
}

const COLORS = [
  '#a855f7', '#ec4899', '#f97316', '#eab308',
  '#22c55e', '#3b82f6', '#06b6d4', '#8b5cf6',
  '#ef4444', '#10b981',
];

export default function SpinWheel({ products, onResult, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spinning, setSpinning]     = useState(false);
  const [winner, setWinner]         = useState<Product | null>(null);
  const [rotation, setRotation]     = useState(0);
  const animRef                     = useRef<number>(0);

  const items = products.filter((p) => p.stock > 0 && p.is_active);

  // ─── Draw wheel ─────────────────────────────────────────────────
  const draw = (angle: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !items.length) return;
    const ctx = canvas.getContext('2d')!;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r  = cx - 10;
    const arc = (2 * Math.PI) / items.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw segments
    items.forEach((item, i) => {
      const start = angle + i * arc;
      const end   = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.max(10, Math.min(14, 120 / items.length))}px sans-serif`;
      const label = item.name.length > 14 ? item.name.slice(0, 12) + '…' : item.name;
      ctx.fillText(label, r - 12, 4);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#9333ea';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#7e22ce';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GIRAR', cx, cy);

    // Pointer (top)
    const pw = canvas.width;
    ctx.beginPath();
    ctx.moveTo(pw / 2 - 10, 0);
    ctx.lineTo(pw / 2 + 10, 0);
    ctx.lineTo(pw / 2, 22);
    ctx.closePath();
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  useEffect(() => {
    draw(rotation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rotation, items.length]);

  // ─── Spin logic ──────────────────────────────────────────────────
  const spin = () => {
    if (spinning || !items.length) return;
    setSpinning(true);
    setWinner(null);

    // Pick random winner
    const winnerIndex = Math.floor(Math.random() * items.length);
    const arc         = (2 * Math.PI) / items.length;

    // Extra full rotations + land on winner
    const extraRotations = (5 + Math.random() * 5) * 2 * Math.PI;
    // Target angle so that pointer (top = -Math.PI/2) hits the middle of winner segment
    const targetAngle =
      -winnerIndex * arc - arc / 2 - Math.PI / 2 + extraRotations;

    const start     = rotation;
    const delta     = targetAngle - start;
    const duration  = 4000 + Math.random() * 1000; // 4-5 s
    const startTime = performance.now();

    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t       = Math.min(elapsed / duration, 1);
      const current = start + delta * ease(t);
      setRotation(current);
      draw(current);

      if (t < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        setWinner(items[winnerIndex]);
      }
    };

    animRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  if (!items.length) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
        <div className="card max-w-sm w-full text-center">
          <p className="text-gray-600 mb-4">No hay productos disponibles para el premio.</p>
          <button className="btn-secondary" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-brand-700 mb-1">🎉 ¡Ruleta de Premios!</h2>
        <p className="text-sm text-gray-500 mb-4">
          El cliente alcanzó 10 puntos. ¡Gira y gana!
        </p>

        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="mx-auto cursor-pointer rounded-full shadow-lg"
          onClick={spin}
        />

        <p className="text-xs text-gray-400 mt-2">
          {spinning ? 'Girando…' : winner ? '' : 'Toca la ruleta para girar'}
        </p>

        {winner && !spinning && (
          <div className="mt-4 p-4 bg-brand-50 rounded-2xl border border-brand-200">
            <p className="text-lg font-bold text-brand-700">
              🏆 ¡Premio: {winner.name}!
            </p>
            {winner.image_url && (
              <img
                src={winner.image_url}
                alt={winner.name}
                className="w-24 h-24 object-cover rounded-xl mx-auto mt-2"
              />
            )}
            <div className="flex gap-2 mt-4 justify-center">
              <button
                className="btn-primary"
                onClick={() => onResult(winner)}
              >
                Confirmar premio
              </button>
              <button className="btn-secondary" onClick={onClose}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {!winner && !spinning && (
          <button className="btn-secondary mt-4" onClick={onClose}>
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}
