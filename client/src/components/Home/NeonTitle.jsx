const NeonTitle = ({ text }) => {
  return (
    <h1
      className="text-center text-4xl md:text-5xl font-extrabold mb-16 tracking-wide 
                   text-transparent bg-clip-text 
                   bg-gradient-to-r from-purple-400 via-fuchsia-500 to-purple-400
                   animate-[wave_3s_ease-in-out_infinite] drop-shadow-[0_0_10px_#c084fc]"
    >
      {text}
    </h1>
  );
};

export default NeonTitle;
