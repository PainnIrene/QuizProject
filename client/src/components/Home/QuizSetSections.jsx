import { useEffect, useRef, useState } from "react";
import {
  FaRocket,
  FaStar,
  FaGlobe,
  FaQuestionCircle,
  FaCalendarAlt,
  FaGamepad,
  FaArrowLeft,
  FaArrowRight,
  FaUserFriends,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { useNavigate } from "react-router-dom";
import ShootingStarCanvas from "../ShootingStarCanvas";
import NeonTitle from "./NeonTitle";
import SpaceLoadingAnimation from "../SpaceLoadingAnimation";
const sectionIcons = {
  mostRecent: <FaRocket className="text-white text-lg md:text-xl mr-2" />,
  mostPlayed: <FaStar className="text-white text-lg md:text-xl mr-2" />,
};

// Responsive cards per page
const getCardsPerPage = () => {
  if (window.innerWidth < 768) return 1; // Mobile
  if (window.innerWidth < 1024) return 2; // Tablet
  if (window.innerWidth < 1440) return 3; // Small laptop
  return 4; // Large screens
};

const QuizSetSections = () => {
  const [sections, setSections] = useState([]);
  const [indexes, setIndexes] = useState({});
  const [cardsPerPage, setCardsPerPage] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const containerRef = useRef(null);
  const scrollRefs = useRef({});
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();

  const handlePlayWithFriends = (quizId) => {
    if (!user) {
      toast.error("Please login to host a game");
      navigate("/login");
      return;
    }
    if (!socket) {
      toast.error("Connection error. Please try again.");
      return;
    }

    socket.emit("create-room", {
      hostId: user.id,
      hostInfo: {
        id: user.id,
        username: user.username,
        avatar: user.avatarUrl,
      },
    });

    socket.once("room-created", (response) => {
      if (response.roomCode)
        navigate(`/game/${response.roomCode}`, {
          state: { autoSelectQuizId: quizId },
        });
      else toast.error("Failed to create room");
    });
  };

  useEffect(() => {
    const updateCardsPerPage = () => {
      setCardsPerPage(getCardsPerPage());
    };

    updateCardsPerPage();
    window.addEventListener("resize", updateCardsPerPage);

    return () => window.removeEventListener("resize", updateCardsPerPage);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect(); // chỉ trigger 1 lần
        }
      },
      { threshold: 0.1 } // vào 10% là trigger
    );

    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoad) return;
    setIsLoading(true);
    fetch(process.env.REACT_APP_API_URL + "/quizzes/sections", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        setSections(data);
        const initialIndexes = {};
        data.forEach((section) => {
          initialIndexes[section.key] = 0;
        });
        setIndexes(initialIndexes);
      })
      .catch((err) => console.error("Failed to fetch quiz sections:", err))
      .finally(() => setIsLoading(false));
  }, [shouldLoad]);

  const handleSlide = (key, direction, totalItems) => {
    const maxIndex = Math.max(0, totalItems - cardsPerPage);
    setIndexes((prev) => {
      let nextIndex = direction === "next" ? prev[key] + 1 : prev[key] - 1;
      nextIndex = Math.max(0, Math.min(nextIndex, maxIndex));
      // Scroll to the card
      const container = scrollRefs.current[key];
      if (container) {
        const cardWidth = container.firstChild?.offsetWidth || 0;
        const gap = window.innerWidth < 768 ? 4 : 8; // Responsive gap
        const scrollTo = nextIndex * (cardWidth + gap);
        container.scrollTo({ left: scrollTo, behavior: "smooth" });
      }
      return { ...prev, [key]: nextIndex };
    });
  };

  const getCardWidth = () => {
    if (cardsPerPage === 1) return "100%";
    if (cardsPerPage === 2) return "calc((100% - 8px) / 2)";
    if (cardsPerPage === 3) return "calc((100% - 16px) / 3)";
    return "calc((100% - 24px) / 4)";
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center py-[75px]"
      ref={containerRef}
    >
      <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 md:px-6">
        <div className="mb-4 md:mb-6">
          <NeonTitle text="Explore Featured Quiz Sets" />
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <SpaceLoadingAnimation
              w={400}
              h={400}
              text="Loading Quizzes From Earth..."
            />
          </div>
        ) : shouldLoad ? (
          <div className="space-y-4 md:space-y-6">
            {sections.map((section) => {
              const currentIndex = indexes[section.key] || 0;
              const totalItems = section.quizzes.length;
              const maxIndex = Math.max(0, totalItems - cardsPerPage);

              return (
                <div key={section.key} className="w-full">
                  <div className="flex items-center justify-between mb-2 md:mb-3">
                    <h2 className="flex items-center text-white text-base md:text-lg font-semibold">
                      {sectionIcons[section.key]} {section.title}
                    </h2>
                    {totalItems > cardsPerPage && (
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            handleSlide(section.key, "back", totalItems)
                          }
                          disabled={currentIndex === 0}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 transition-all"
                        >
                          <FaArrowLeft className="text-white text-xs" />
                        </button>
                        <button
                          onClick={() =>
                            handleSlide(section.key, "next", totalItems)
                          }
                          disabled={currentIndex >= maxIndex}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 transition-all"
                        >
                          <FaArrowRight className="text-white text-xs" />
                        </button>
                      </div>
                    )}
                  </div>

                  {totalItems === 0 ? (
                    <p className="text-white/60 italic text-xs">
                      No quizzes found.
                    </p>
                  ) : (
                    <div className="w-full overflow-hidden">
                      <div
                        ref={(el) => (scrollRefs.current[section.key] = el)}
                        className="flex gap-2 overflow-x-auto scroll-smooth scrollbar-hide"
                        style={{ scrollSnapType: "x mandatory" }}
                      >
                        {section.quizzes.map((quiz, idx) => (
                          <div
                            key={quiz._id}
                            className="flex-shrink-0"
                            style={{
                              width: getCardWidth(),
                              scrollSnapAlign: "start",
                            }}
                          >
                            <div
                              className="relative group flex flex-col text-white rounded-lg shadow-md 
             bg-gradient-to-br from-[#1e2027] via-[#2e323c] to-[#3a3f4b] 
             bg-[length:300%_300%] animate-gradient-xy 
             backdrop-blur-md bg-opacity-90 transition-transform duration-300 
             hover:shadow-lg hover:-translate-y-1 overflow-hidden
             h-[140px] sm:h-[150px] md:h-[160px] lg:h-[170px]
             p-2.5 md:p-3"
                            >
                              {/* Header */}
                              <div className="flex-1 min-h-0 mb-2">
                                <h3 className="text-xs md:text-sm font-bold mb-1 line-clamp-2 leading-tight">
                                  {quiz.title}
                                </h3>
                                <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">
                                  {quiz.description ||
                                    "No description provided."}
                                </p>
                              </div>

                              {/* Stats */}
                              <div className="border-t border-white/10 pt-1.5 grid grid-cols-2 gap-x-1 gap-y-0.5 text-xs text-white/50">
                                <div className="flex items-center gap-1">
                                  <FaGlobe className="text-xs flex-shrink-0" />
                                  <span className="truncate text-xs">
                                    {quiz.language?.toUpperCase()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <FaQuestionCircle className="text-xs flex-shrink-0" />
                                  <span className="truncate text-xs">
                                    {quiz.numberOfQuestions || 0} Qs
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <FaGamepad className="text-xs flex-shrink-0" />
                                  <span className="truncate text-xs">
                                    {quiz.playCount || 0} plays
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <FaCalendarAlt className="text-xs flex-shrink-0" />
                                  <span className="truncate text-xs">
                                    {new Date(
                                      quiz.createdAt
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>

                              {/* Hover Overlay */}
                              <div
                                className="absolute inset-0 bg-black/80 backdrop-blur-2xl flex items-center justify-center
     opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out z-10 overflow-hidden"
                              >
                                <ShootingStarCanvas />
                                <button
                                  onClick={() =>
                                    navigate(`/practice/play/${quiz._id}`)
                                  }
                                  className="z-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white transition-all duration-300
                      px-3 py-4 rounded-full font-medium text-xs flex items-center gap-1.5 mx-1"
                                >
                                  <FaRocket className="text-white text-base" />
                                  <span>Explore Now</span>
                                </button>
                                <button
                                  onClick={() =>
                                    handlePlayWithFriends(quiz._id)
                                  }
                                  className="z-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white transition-all duration-300
                      px-3 py-4 rounded-full font-medium text-xs flex items-center gap-1.5 mx-1"
                                >
                                  <FaUserFriends className="text-white text-base" />
                                  <span>Host Game</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default QuizSetSections;
