import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { FaUserAstronaut, FaSearch, FaTimes } from "react-icons/fa";
import defaultAvt from "../assets/images/defaultAvt.png";
import cadreImg from "../assets/avt/cadre.png";

const Header = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const searchContainerRef = useRef(null);
  const inputRef = useRef(null);
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowSearch(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowSearch(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 h-[76px] shadow-lg  bg-[#201e30]/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto h-full flex justify-between items-center space-x-4">
        <div
          className="flex items-center space-x-3 cursor-pointer group"
          onClick={() => navigate("/")}
        >
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-white to-purple-400 group-hover:text-purple-300 transition-colors drop-shadow-glow">
            Galaxy Quiz
          </h1>
        </div>

        <div className="flex items-center relative" ref={searchContainerRef}>
          {!showSearch && (
            <button
              onClick={() => {
                setShowSearch(true);
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
              className="text-white hover:text-purple-300 mr-4"
            >
              <FaSearch />
            </button>
          )}
          {showSearch && (
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-white/10 px-4 py-2 rounded-full border border-white/20 shadow ml-2"
            >
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mr-2 text-white hover:text-red-400"
              >
                <FaTimes />
              </button>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search quizzes..."
                className="bg-transparent focus:outline-none text-white placeholder-white/80 w-40 md:w-64"
              />
              <button
                type="submit"
                className="ml-2 text-white hover:text-green-400"
              >
                <FaSearch />
              </button>
            </form>
          )}

          {user ? (
            <div
              className="flex items-center space-x-3 cursor-pointer group ml-4"
              onClick={() => navigate("/profile")}
            >
              <div className="relative group w-[50px] h-[50px]">
                <img
                  src={user.avatarUrl || defaultAvt}
                  alt={user.username}
                  className="w-[32px] h-[32px] rounded-full object-cover absolute left-[9px] top-[9px] z-0 border-2 border-blue-300 shadow-lg"
                />
                <img
                  src={cadreImg}
                  alt="Cadre"
                  className="w-full h-full absolute left-0 top-0 z-10 pointer-events-none select-none"
                  draggable={false}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-white font-semibold group-hover:text-blue-200 transition-colors flex items-center">
                  <FaUserAstronaut className="mr-1 text-blue-300" />
                  {user.username}
                </span>
                <span className="text-blue-200 text-xs group-hover:text-blue-100 transition-colors tracking-widest font-mono">
                  Level {user.level || 1}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-x-4 ml-4">
              <button
                onClick={() => navigate("/login")}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white transition-all transform hover:scale-105 shadow-md border border-blue-400"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white transition-all transform hover:scale-105 shadow-md border border-emerald-300"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
