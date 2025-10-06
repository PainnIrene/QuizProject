import { useEffect, useRef } from "react";
import astronautImg from "../assets/backgrounds/astronaut.png";
import earthImg from "../assets/backgrounds/earth.png";
import satelliteImg from "../assets/backgrounds/satellite.png";
import ufoImg from "../assets/backgrounds/ufo.png";

const StarryBackground = () => {
  const canvasRef = useRef(null);
  const astronautRef = useRef(null);
  const earthWrapperRef = useRef(null);
  const earthImgRef = useRef(null);
  const satelliteRef = useRef(null);
  const ufoRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let stars = [];
    let shootingStars = [];
    let rotation = 0;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    class Star {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 1.5 + 0.5;
        this.opacity = Math.random();
        this.fade = Math.random() * 0.02 + 0.005;
      }
      update() {
        this.opacity += this.fade;
        if (this.opacity <= 0 || this.opacity >= 1) this.fade *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();
      }
    }

    class ShootingStar {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = (Math.random() * canvas.height) / 2;
        this.length = Math.random() * 80 + 50;
        this.speed = Math.random() * 10 + 5;
        this.angle = Math.PI / 4;
        this.opacity = 1;
      }
      update() {
        this.x += this.speed * Math.cos(this.angle);
        this.y += this.speed * Math.sin(this.angle);
        this.opacity -= 0.01;
        if (this.opacity <= 0) this.reset();
      }
      draw() {
        const xEnd = this.x - this.length * Math.cos(this.angle);
        const yEnd = this.y - this.length * Math.sin(this.angle);
        const grad = ctx.createLinearGradient(this.x, this.y, xEnd, yEnd);
        grad.addColorStop(0, `rgba(255,255,255,${this.opacity})`);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(xEnd, yEnd);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    function initStars(num) {
      stars = Array.from({ length: num }, () => new Star());
    }
    function initShootingStars(num) {
      shootingStars = Array.from({ length: num }, () => new ShootingStar());
    }

    function animate() {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, "#201e30");
      gradient.addColorStop(1, "#2a1f40");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach((s) => {
        s.update();
        s.draw();
      });
      shootingStars.forEach((s) => {
        s.update();
        s.draw();
      });

      rotation += 0.1;
      applyEarthTransform();

      requestAnimationFrame(animate);
    }

    function applyEarthTransform() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const progress = Math.min(scrollY / (2 * vh), 1);
      const scale = 1 + progress * 3;
      const translateY = scrollY * 0.2 - progress * 200;

      if (earthWrapperRef.current) {
        earthWrapperRef.current.style.transform = `scale(${scale}) translateY(${translateY}px) rotate(${rotation}deg)`;
      }
    }

    function handleScroll() {
      applyEarthTransform();
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("scroll", handleScroll);

    resizeCanvas();
    initStars(150);
    initShootingStars(2);
    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: -10,
        }}
      />
      <div className="absolute left-[2vw] top-[calc(100vh-17vh)] h-[15vh] aspect-[1/1] pointer-events-none mix-blend-screen z-[-1]">
        {/* Sóng từ chóp hồng */}
        {[0, 1, 2].map((delay) => (
          <div
            key={delay}
            className="absolute w-5 h-5 bg-sky-300/40 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulseWave"
            style={{
              top: "20%", // tùy chỉnh để canh đúng đầu ăng-ten
              left: "72%", // tùy chỉnh để canh đúng đầu ăng-ten
              animationDelay: `${delay * 0.6}s`,
            }}
          />
        ))}

        {/* Ảnh vệ tinh */}
        <img
          ref={satelliteRef}
          src={satelliteImg}
          alt="Satellite"
          className="h-full pointer-events-none"
        />
      </div>

      <img
        ref={astronautRef}
        src={astronautImg}
        alt="Astronaut"
        className="absolute left-[5vw] top-[20vh] w-[15vw] mix-blend-screen pointer-events-none animate-float"
      />

      <img
        ref={ufoRef}
        src={ufoImg}
        alt="UFO"
        className="absolute right-[5vw] top-[20vh] w-[15vw] mix-blend-screen pointer-events-none animate-float"
      />

      <div
        ref={earthWrapperRef}
        style={{
          position: "absolute",
          right: "-20vw", // responsive bằng vw
          top: "30vh",
          width: "100vw", // to 100% chiều ngang màn hình
          height: "100vw", // hình tròn cân đối
          maxWidth: "1000px",
          maxHeight: "1000px",
          pointerEvents: "none",
          transformOrigin: "center",
          mixBlendMode: "screen",
          willChange: "transform",
        }}
      >
        <img
          ref={earthImgRef}
          src={earthImg}
          alt="Earth"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            pointerEvents: "none",
          }}
        />
      </div>
    </>
  );
};

export default StarryBackground;
