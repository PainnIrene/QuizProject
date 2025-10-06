import { motion } from "framer-motion";

const ProgressBar = ({ current, total, phase }) => {
  const percentage = Math.max(0, Math.min((current / total) * 100, 100));

  const getGradient = (phase) => {
    switch (phase) {
      case "playing":
        return "from-blue-400 to-purple-500";
      case "explanation":
        return "from-yellow-400 to-orange-500";
      case "scoreboard":
        return "from-green-400 to-emerald-500";
      default:
        return "from-gray-400 to-gray-600";
    }
  };

  return (
    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
      <motion.div
        key={`${phase}-${total}`} // ✅ Force re-render on phase or duration change
        className={`h-full bg-gradient-to-r ${getGradient(phase)} rounded-full`}
        initial={{ width: "100%" }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 1, ease: "linear" }}
      />
    </div>
  );
};

export default ProgressBar;
