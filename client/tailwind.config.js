/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        fadeIn: "fadeIn 0.5s ease-in-out",
        fadeInUp: "fadeInUp 0.5s ease-in-out",
        fadeInDown: "fadeInDown 0.5s ease-in-out",
        scoreUpdate: "scoreUpdate 0.5s ease-in-out",
        pulse: "pulse 2s infinite",
        shake: "shake 0.5s ease-in-out",
        rocketFly: "rocketFly 5s linear infinite",
        progressShrink:
          "shrink var(--tw-animation-duration, 10s) linear forwards",
        "gradient-xy": "gradientXY 5s linear infinite",
        shine: "shine 3s linear infinite",
        wave: "wave 3s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        pulseWave: "pulseWave 2s ease-out infinite",
        pingSlow: "pingSlow 2s cubic-bezier(0, 0, 0.2, 1) infinite",
      },

      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInDown: {
          "0%": { opacity: "0", transform: "translateY(-20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scoreUpdate: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-8px)" },
          "50%": { transform: "translateX(8px)" },
          "75%": { transform: "translateX(-4px)" },
        },
        shrink: {
          "0%": { width: "100%" },
          "100%": { width: "0%" },
        },
        rocketFly: {
          "0%": { transform: "translateX(-100px)" },
          "100%": { transform: "translateX(100vw)" },
        },
        gradientXY: {
          "0%, 100%": { backgroundPosition: "0% 0%" },
          "50%": { backgroundPosition: "100% 100%" },
        },
        shine: {
          "0%": { backgroundPosition: "-500%" },
          "100%": { backgroundPosition: "500%" },
        },
        wave: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-10px) scale(1.02)" },
        },
        pulseWave: {
          "0%": { transform: "scale(0.5)", opacity: "0.7" },
          "100%": { transform: "scale(3)", opacity: "0" },
        },
        pingSlow: {
          "0%": { transform: "scale(1)", opacity: "1" },
          "75%, 100%": { transform: "scale(2)", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
