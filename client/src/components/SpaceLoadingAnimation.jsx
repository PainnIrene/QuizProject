import React, { useState, useEffect } from "react";
import earth from "../assets/backgrounds/earth.png";
import satellite from "../assets/backgrounds/satellite.png";

const SpaceLoadingAnimation = ({
  w = 400,
  h = 400,
  text = "Receiving signal from Earth...",
}) => {
  const [angle, setAngle] = useState(0);
  const [satelliteWaves, setSatelliteWaves] = useState([]);
  const [earthWaves, setEarthWaves] = useState([]);

  // ⏱ Animation
  useEffect(() => {
    let animationFrameId;
    let lastTime = performance.now();
    const speedPerSecond = 60;

    const animate = (time) => {
      const delta = time - lastTime;
      lastTime = time;
      setAngle((prev) => (prev + (speedPerSecond * delta) / 1000) % 360);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // 🌊 Sóng từ vệ tinh
  useEffect(() => {
    const interval = setInterval(() => {
      setSatelliteWaves((prev) => [
        ...prev,
        { id: Date.now(), radius: 0, opacity: 1 },
      ]);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSatelliteWaves((prev) =>
        prev
          .map((wave) => ({
            ...wave,
            radius: wave.radius + satelliteWaveGrowth,
            opacity: Math.max(0, wave.opacity - 0.02),
          }))
          .filter((w) => w.opacity > 0 && w.radius < maxSatelliteWaveRadius)
      );
    }, 50);
    return () => clearInterval(interval);
  }, [w, h]);

  // 🌊 Sóng từ trái đất
  useEffect(() => {
    const interval = setInterval(() => {
      setEarthWaves((prev) => [
        ...prev,
        { id: Date.now(), radius: 0, opacity: 0.8 },
      ]);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setEarthWaves((prev) =>
        prev
          .map((wave) => ({
            ...wave,
            radius: wave.radius + earthWaveGrowth,
            opacity: Math.max(0, wave.opacity - 0.015),
          }))
          .filter(
            (wave) => wave.opacity > 0 && wave.radius < maxEarthWaveRadius
          )
      );
    }, 50);
    return () => clearInterval(interval);
  }, [w, h]);

  const maxEarthWaveRadius = Math.min(w, h) * 0.5;
  const earthWaveGrowth = Math.min(w, h) * 0.01;
  const maxSatelliteWaveRadius = Math.min(w, h) * 0.2; // ⚠️ Giới hạn sóng tối đa
  const satelliteWaveGrowth = Math.min(w, h) * 0.02; // ⚡ Tốc độ lan sóng

  // 📐 Tính toán vị trí
  const earthCenterX = w / 2;
  const earthCenterY = h / 2;
  const earthSize = Math.min(w, h) * 0.5;
  const orbitRadius = Math.min(w, h) * 0.4;
  const satelliteSize = earthSize * 0.35;
  const antennaLength = satelliteSize * 0.4;
  const signalOffset = satelliteSize * 0.25;

  const rad = (deg) => (deg * Math.PI) / 180;
  const satelliteX = earthCenterX + orbitRadius * Math.cos(rad(angle));
  const satelliteY = earthCenterY + orbitRadius * Math.sin(rad(angle));
  const rotationAngle = angle + 225;

  const angleToEarth =
    (Math.atan2(earthCenterY - satelliteY, earthCenterX - satelliteX) * 180) /
    Math.PI;

  const antennaX =
    satelliteX +
    antennaLength * Math.cos(rad(rotationAngle)) +
    signalOffset * Math.cos(rad(angleToEarth - 90));
  const antennaY =
    satelliteY +
    antennaLength * Math.sin(rad(rotationAngle)) +
    signalOffset * Math.sin(rad(angleToEarth - 90));

  return (
    <div
      className="flex items-center justify-center "
      style={{ width: w, height: h + 40 }}
    >
      <div className="relative flex flex-col items-center">
        <svg width={w} height={h}>
          <defs>
            <radialGradient id="waveGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00ff88" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#00ccff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0088ff" stopOpacity="0.1" />
            </radialGradient>
            <radialGradient
              id="satelliteWaveGradient"
              cx="50%"
              cy="50%"
              r="50%"
            >
              <stop offset="0%" stopColor="#00ffff" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#0088ff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </radialGradient>
            <radialGradient id="earthGlowGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffff00" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#ff8800" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Earth Waves */}
          {earthWaves.map((wave) => (
            <circle
              key={wave.id}
              cx={earthCenterX}
              cy={earthCenterY}
              r={wave.radius}
              fill="none"
              stroke="url(#earthGlowGradient)"
              strokeWidth="2"
              opacity={wave.opacity}
              filter="url(#softGlow)"
            />
          ))}

          {/* Earth */}
          <g transform={`translate(${earthCenterX}, ${earthCenterY})`}>
            <image
              href={earth}
              x={-earthSize / 2}
              y={-earthSize / 2}
              width={earthSize}
              height={earthSize}
            />
          </g>

          {/* Orbit */}
          <circle
            cx={earthCenterX}
            cy={earthCenterY}
            r={orbitRadius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1"
            strokeDasharray="2,8"
          />

          {/* Satellite Waves */}
          {satelliteWaves.map((wave) => {
            return [0.6, 0.8, 1.0].map((scale, i) => {
              const arcRadius = wave.radius * scale;
              const startAngle = angleToEarth - 45;
              const endAngle = angleToEarth + 45;

              const startX = antennaX + arcRadius * Math.cos(rad(startAngle));
              const startY = antennaY + arcRadius * Math.sin(rad(startAngle));
              const endX = antennaX + arcRadius * Math.cos(rad(endAngle));
              const endY = antennaY + arcRadius * Math.sin(rad(endAngle));

              const d = `M ${startX} ${startY} A ${arcRadius} ${arcRadius} 0 0 1 ${endX} ${endY}`;

              return (
                <path
                  key={`${wave.id}-${i}`}
                  d={d}
                  fill="none"
                  stroke="url(#satelliteWaveGradient)"
                  strokeWidth={2.5 - i * 0.5}
                  opacity={wave.opacity * (1 - i * 0.15)}
                  filter="url(#glow)"
                  strokeLinecap="round"
                />
              );
            });
          })}

          {/* Satellite */}
          <g
            transform={`translate(${satelliteX}, ${satelliteY}) rotate(${rotationAngle})`}
            style={{ filter: "drop-shadow(0 0 3px rgba(255,255,255,0.3))" }}
          >
            <image
              href={satellite}
              x={-satelliteSize / 2}
              y={-satelliteSize / 2}
              width={satelliteSize}
              height={satelliteSize}
            />
          </g>
        </svg>

        <p
          className="mt-2 font-bold text-gray-300 animate-pulse text-center truncate"
          style={{
            fontSize: `${Math.max(12, Math.min(32, w * 0.06))}px`,
            whiteSpace: "nowrap", // 👈 không cho xuống dòng
          }}
        >
          {text}
        </p>
      </div>
    </div>
  );
};

export default SpaceLoadingAnimation;
