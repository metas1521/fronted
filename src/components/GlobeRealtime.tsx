import React, { useEffect, useRef } from 'react';
// @ts-ignore - globe.gl no tiene tipos completos por defecto
import createGlobe from 'globe.gl';

type EventPoint = { lat: number; lng: number; color?: string; size?: number };
type Arc = { startLat: number; startLng: number; endLat: number; endLng: number; color?: string };

const demoEvents: EventPoint[] = Array.from({ length: 60 }).map(() => ({
  lat: -60 + Math.random() * 120,
  lng: -180 + Math.random() * 360,
  color: '#00ff88',
  size: 0.8 + Math.random() * 1.2
}));

const demoArcs: Arc[] = Array.from({ length: 24 }).map(() => {
  const a = demoEvents[Math.floor(Math.random() * demoEvents.length)];
  const b = demoEvents[Math.floor(Math.random() * demoEvents.length)];
  return { startLat: a.lat, startLng: a.lng, endLat: b.lat, endLng: b.lng, color: '#00ff88' };
});

const GlobeRealtime: React.FC<{ height?: number }>= ({ height = 420 }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const globe = createGlobe()(containerRef.current)
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-dark.jpg')
      .backgroundColor('rgba(0,0,0,0)')
      .showAtmosphere(true)
      .atmosphereColor('#00ff88')
      .atmosphereAltitude(0.2)
      .pointsData(demoEvents)
      .pointColor('color')
      .pointAltitude('size')
      .pointRadius(0.8)
      .arcsData(demoArcs)
      .arcColor(() => ['#00ff66', '#00ffd5'])
      .arcAltitude(0.25)
      .arcStroke(0.8)
      .arcDashLength(0.5)
      .arcDashGap(0.12)
      .arcDashAnimateTime(4000);

    // Rotación suave
    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 0.65;

    const resize = () => {
      const w = containerRef.current?.clientWidth || 600;
      const h = height;
      globe.width(w);
      globe.height(h);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [height]);

  return <div ref={containerRef} style={{ width: '100%', height }} />;
};

export default GlobeRealtime;





