// components/RoomInfoPanel.jsx
import React from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";

const RoomInfoPanel = ({ gameCode }) => {
  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-2xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex flex-col items-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Room Code</h2>
        <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text">
          {gameCode}
        </div>
        <QRCodeSVG
          value={`${window.location.origin}/game/${gameCode}`}
          size={150}
          className="bg-white p-3 rounded-xl shadow-xl shadow-[#7f5af0]/30 ring-2 ring-[#7f5af0]"
        />
      </div>
    </motion.div>
  );
};

export default RoomInfoPanel;
