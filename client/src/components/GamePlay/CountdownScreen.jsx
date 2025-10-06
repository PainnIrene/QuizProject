// File: components/GamePlay/CountdownScreen.jsx
import { motion } from "framer-motion";

const CountdownScreen = ({ countdown }) => {
  return (
    <motion.div
      className="flex flex-col items-center justify-center h-[60vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-8xl font-bold text-white mb-8"
        initial={{ scale: 2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        key={countdown}
        transition={{ duration: 0.5 }}
      >
        {countdown}
      </motion.div>
      <motion.p
        className="text-2xl text-white/80"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {countdown === 0 ? "Get ready!" : "Game starting soon..."}
      </motion.p>
    </motion.div>
  );
};

export default CountdownScreen;
