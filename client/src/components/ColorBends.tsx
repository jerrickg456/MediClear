import { useEffect, useRef } from 'react';

interface ColorBendsProps {
  rotation?: number;
  speed?: number;
  colors?: string[];
  transparent?: boolean;
  autoRotate?: number;
  scale?: number;
  frequency?: number;
  warpStrength?: number;
  mouseInfluence?: number;
  parallax?: number;
  noise?: number;
}

export function ColorBends({
  rotation = 45,
  speed = 0.2,
  colors = ["#5227FF", "#FF9FFC", "#7cff67"],
  transparent = false,
  autoRotate = 0,
  scale = 1,
  frequency = 1,
  warpStrength = 1,
  mouseInfluence = 1,
  parallax = 0.5,
  noise = 0.1,
}: ColorBendsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const timeRef = useRef(0);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const animate = () => {
      timeRef.current += speed * 0.01;
      if (containerRef.current) {
        const layers = containerRef.current.querySelectorAll<HTMLDivElement>('.color-layer');
        layers.forEach((layer, i) => {
          const offset = i * 120;
          const mouseOffsetX = (mouseRef.current.x - 0.5) * mouseInfluence * 20;
          const mouseOffsetY = (mouseRef.current.y - 0.5) * mouseInfluence * 20;
          const rotationAngle = rotation + autoRotate * timeRef.current + offset;
          const translateX = Math.sin(timeRef.current * frequency + i) * warpStrength * 30 + mouseOffsetX;
          const translateY = Math.cos(timeRef.current * frequency + i) * warpStrength * 30 + mouseOffsetY;
          const scaleValue = scale + Math.sin(timeRef.current + i) * 0.1 * noise;
          
          layer.style.transform = `
            translate(${translateX}px, ${translateY}px)
            rotate(${rotationAngle}deg)
            scale(${scaleValue})
          `;
        });
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [speed, rotation, autoRotate, scale, frequency, warpStrength, mouseInfluence, noise]);

  return (
    <div
      ref={containerRef}
      className="color-bends-container"
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        opacity: transparent ? 0.6 : 1,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {colors.map((color, i) => (
        <div
          key={i}
          className="color-layer"
          style={{
            position: 'absolute',
            inset: '-50%',
            background: `radial-gradient(circle at ${50 + i * 10}% ${50 + i * 10}%, ${color}, transparent 70%)`,
            filter: 'blur(80px)',
            mixBlendMode: 'screen',
            willChange: 'transform',
            transition: 'transform 0.1s ease-out',
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(2, 6, 23, 0.8) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
