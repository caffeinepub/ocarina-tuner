import { useEffect, useRef } from 'react';

interface TuningGaugeProps {
  cents: number;
  isActive: boolean;
}

export function TuningGauge({ cents, isActive }: TuningGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw gauge background arc
    ctx.beginPath();
    ctx.arc(centerX, centerY + 20, 140, Math.PI * 0.75, Math.PI * 0.25, false);
    ctx.strokeStyle = 'oklch(0.269 0 0)';
    ctx.lineWidth = 20;
    ctx.stroke();

    // Draw colored segments
    const drawSegment = (startAngle: number, endAngle: number, color: string) => {
      ctx.beginPath();
      ctx.arc(centerX, centerY + 20, 140, startAngle, endAngle, false);
      ctx.strokeStyle = color;
      ctx.lineWidth = 20;
      ctx.stroke();
    };

    // Flat zone (red/left)
    drawSegment(Math.PI * 0.75, Math.PI * 0.9, 'oklch(0.65 0.25 25)');
    // In-tune zone (green/center)
    drawSegment(Math.PI * 0.95, Math.PI * 1.05, 'oklch(0.75 0.20 145)');
    // Sharp zone (blue/right)
    drawSegment(Math.PI * 1.1, Math.PI * 0.25, 'oklch(0.65 0.20 250)');

    // Draw tick marks
    ctx.strokeStyle = 'oklch(0.708 0 0)';
    ctx.lineWidth = 2;
    for (let i = -50; i <= 50; i += 10) {
      const angle = Math.PI + (i / 50) * (Math.PI * 0.5);
      const startRadius = i === 0 ? 125 : i % 20 === 0 ? 130 : 135;
      const endRadius = 145;
      
      const x1 = centerX + Math.cos(angle) * startRadius;
      const y1 = centerY + 20 + Math.sin(angle) * startRadius;
      const x2 = centerX + Math.cos(angle) * endRadius;
      const y2 = centerY + 20 + Math.sin(angle) * endRadius;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Draw labels
    ctx.fillStyle = 'oklch(0.708 0 0)';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♭ FLAT', centerX - 120, centerY + 80);
    ctx.fillText('IN TUNE', centerX, centerY + 100);
    ctx.fillText('SHARP ♯', centerX + 120, centerY + 80);

    // Draw needle
    if (isActive) {
      const clampedCents = Math.max(-50, Math.min(50, cents));
      const needleAngle = Math.PI + (clampedCents / 50) * (Math.PI * 0.5);
      
      ctx.save();
      ctx.translate(centerX, centerY + 20);
      ctx.rotate(needleAngle);

      // Needle shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      // Needle
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-4, 10);
      ctx.lineTo(0, -120);
      ctx.lineTo(4, 10);
      ctx.closePath();
      
      // Needle color based on tuning
      if (Math.abs(cents) < 5) {
        ctx.fillStyle = 'oklch(0.75 0.20 145)'; // Green
      } else if (cents < 0) {
        ctx.fillStyle = 'oklch(0.65 0.25 25)'; // Red
      } else {
        ctx.fillStyle = 'oklch(0.65 0.20 250)'; // Blue
      }
      ctx.fill();

      // Needle center circle
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'oklch(0.985 0 0)';
      ctx.fill();
      ctx.strokeStyle = 'oklch(0.205 0 0)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    } else {
      // Draw inactive needle pointing down
      ctx.save();
      ctx.translate(centerX, centerY + 20);
      ctx.rotate(Math.PI);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-4, 10);
      ctx.lineTo(0, -120);
      ctx.lineTo(4, 10);
      ctx.closePath();
      ctx.fillStyle = 'oklch(0.556 0 0)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'oklch(0.985 0 0)';
      ctx.fill();
      ctx.strokeStyle = 'oklch(0.556 0 0)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    }
  }, [cents, isActive]);

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={400}
        height={280}
        className="w-full max-w-md"
        style={{ imageRendering: 'crisp-edges' }}
      />
    </div>
  );
}
