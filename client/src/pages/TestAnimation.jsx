import React, { useState } from "react";
import Scoreboard from "../components/GamePlay/Scoreboard";

function TestAnimation() {
  const [isGameEnded, setIsGameEnded] = useState(false);
  const initialScores = Array.from({ length: 30 }).reduce((acc, _, i) => {
    acc[`p${i + 1}`] = 0; // Tất cả bắt đầu từ 0 điểm
    return acc;
  }, {});

  const [scores, setScores] = useState(initialScores);

  const players = Array.from({ length: 30 }).map((_, i) => ({
    id: `p${i + 1}`,
    displayName: `Player ${i + 1}`,
    avatar: `https://api.dicebear.com/7.x/fun-emoji/svg?seed=Player${i + 1}`,
  }));
  const handleRandomUpdateScores = () => {
    setIsGameEnded(false);
    randomUpdateScores();
  };
  const randomUpdateScores = () => {
    setScores((prev) => {
      const newScores = {};
      Object.entries(prev).forEach(([playerId, score]) => {
        const isCorrect = Math.random() < 0.5;
        const randomDelta = isCorrect
          ? Math.floor(Math.random() * 61) + 1 // +1 đến +60
          : 0;
        newScores[playerId] = score + randomDelta;
      });
      return newScores;
    });
  };

  return (
    <div className="pt-24 px-4 max-w-3xl mx-auto">
      <button
        onClick={handleRandomUpdateScores}
        className="mb-6 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold shadow-lg hover:scale-105 transition-transform"
      >
        🎲 Cập nhật điểm ngẫu nhiên
      </button>
      <button
        onClick={() => setIsGameEnded(true)}
        className="mb-6 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold shadow-lg hover:scale-105 transition-transform"
      >
        🎲 Show Final Score
      </button>
      <Scoreboard
        scores={scores}
        players={players}
        isGameEnded={isGameEnded}
        currentPlayerId="p1"
        navigate={() => {}}
        onBackToRoom={() => {}}
        timeLeft={10}
        totalTime={30}
      />
    </div>
  );
}

export default TestAnimation;
