import { useEffect, useRef } from "react";

const ShootingStarCanvas = () => {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = 300;
    canvas.height = 300;

    let stars = [];
    let shootingStars = [];

    class Star {
      constructor() {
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
        this.length = 60 + Math.random() * 40;
        this.speed = 6 + Math.random() * 6;
        this.angle = Math.PI / 4;
        this.opacity = 1;
      }

      update() {
        this.x += this.speed * Math.cos(this.angle);
        this.y += this.speed * Math.sin(this.angle);
        this.opacity -= 0.02;
        if (this.opacity <= 0) this.reset();
      }

      draw() {
        const xEnd = this.x - this.length * Math.cos(this.angle);
        const yEnd = this.y - this.length * Math.sin(this.angle);
        const grad = ctx.createLinearGradient(this.x, this.y, xEnd, yEnd);
        grad.addColorStop(0, `rgba(255,255,255,${this.opacity})`);
        grad.addColorStop(1, `rgba(255,255,255,0)`);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(xEnd, yEnd);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((s) => {
        s.update();
        s.draw();
      });
      shootingStars.forEach((s) => {
        s.update();
        s.draw();
      });
      requestAnimationFrame(animate);
    }

    stars = Array.from({ length: 40 }, () => new Star());
    shootingStars = Array.from({ length: 2 }, () => new ShootingStar());
    animate();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={300}
      className="absolute inset-0 z-0 pointer-events-none"
    />
  );
};

export default ShootingStarCanvas;
