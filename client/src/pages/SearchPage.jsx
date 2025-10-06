import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  FaSearch,
  FaSort,
  FaAngleLeft,
  FaAngleRight,
  FaClock,
  FaRocket,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import SpaceLoadingAnimation from "../components/SpaceLoadingAnimation";
import { useDebounce } from "../hooks/useDebounce";

const SORT_OPTIONS = [
  { label: "Newest", value: "createdAt", order: "desc" },
  { label: "Popular", value: "playCount", order: "desc" },
  { label: "A → Z", value: "title", order: "asc" },
];

const LIMIT_OPTIONS = [6, 9, 12];

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const debouncedSearch = useDebounce(searchTerm, 300);

  const sort = searchParams.get("sort") || "createdAt";
  const order = searchParams.get("order") || "desc";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "9");

  const [quizzes, setQuizzes] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const updateParams = (newParams) => {
    const updated = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, value]) =>
      updated.set(key, value)
    );
    setSearchParams(updated);
  };

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: debouncedSearch,
        sort,
        order,
        page,
        limit,
      });
      const res = await fetch(
        process.env.REACT_APP_API_URL + `/quizzes/public?${params.toString()}`
      );
      const data = await res.json();
      setQuizzes(data.quizzes || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error("Failed to fetch search results.");
    } finally {
      setLoading(false);
    }
  };

  // Update searchParams khi debouncedSearch thay đổi
  useEffect(() => {
    updateParams({ q: debouncedSearch, page: 1 });
  }, [debouncedSearch]);

  // Gọi API khi searchParams thay đổi
  useEffect(() => {
    fetchQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="flex flex-col min-h-screen pt-28 px-4 max-w-7xl mx-auto">
      {/* Search input */}
      <div className="relative group mb-8">
        <input
          type="text"
          placeholder="Search quiz sets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-6 py-4 rounded-xl bg-white/5 backdrop-blur-xl
            text-white placeholder-white/50 outline-none focus:ring-2
            focus:ring-purple-500 border border-white/10"
        />
        <FaSearch className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/50" />
      </div>

      {/* Sort + Limit control */}
      <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          Results for:{" "}
          <span className="text-purple-400">"{debouncedSearch}"</span>
        </h1>
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <FaSort className="text-white" />
            <select
              value={sort}
              onChange={(e) =>
                updateParams({
                  sort: e.target.value,
                  order:
                    SORT_OPTIONS.find((opt) => opt.value === e.target.value)
                      ?.order || "desc",
                  page: 1,
                })
              }
              className="bg-[#2e2e3a] text-white px-3 py-1 rounded-lg"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-white text-sm">Per page:</span>
            <select
              value={limit}
              onChange={(e) => updateParams({ limit: e.target.value, page: 1 })}
              className="bg-[#2e2e3a] text-white px-3 py-1 rounded-lg"
            >
              {LIMIT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main content area: cards / loading / no result */}
      <div className="flex flex-col flex-grow">
        {loading ? (
          <div className="flex items-center justify-center min-h-[300px] flex-grow">
            <SpaceLoadingAnimation
              w={400}
              h={400}
              text="Loading Available Quizzes From Earth..."
            />
          </div>
        ) : quizzes.length === 0 ? (
          <div className="text-center text-white/70 mt-12 flex-grow">
            <div className="text-5xl mb-4 animate-bounce">📭</div>
            <p>No quiz sets found matching your search.</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-white/5 backdrop-blur-xl rounded-xl p-6 transform
                  hover:scale-105 transition-all duration-300 shadow-lg shadow-white/20"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-white line-clamp-2 min-h-[2.5em]">
                    {quiz.title}
                  </h3>
                  <span className="bg-purple-500 px-3 py-1 rounded-full text-sm text-white whitespace-nowrap">
                    {quiz.numberOfQuestions || 0} questions
                  </span>
                </div>
                <p className="text-white/70 mb-6 line-clamp-3 min-h-[3.5em]">
                  {quiz.description || "No description available"}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-white/60">
                    <FaClock />
                    <span>15s per question</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => navigate(`/practice/view/${quiz._id}`)}
                      className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/20
                        text-white font-medium transition-all"
                    >
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/practice/play/${quiz._id}`)}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa]
                        hover:brightness-110 text-white font-semibold shadow-lg
                        shadow-[#7f5af0]/30 transform hover:scale-105 flex items-center space-x-2"
                    >
                      <FaRocket className="text-xl animate-pulse" />
                      <span>Explore</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Pagination - luôn ở dưới cùng */}
      {!loading && quizzes.length > 0 && (
        <div className="mt-auto mb-10 flex justify-center items-center space-x-4">
          <button
            disabled={page <= 1}
            onClick={() => updateParams({ page: page - 1 })}
            className="text-white px-4 py-2 bg-white/10 rounded-lg disabled:opacity-30 hover:bg-white/20 transition-all"
          >
            <FaAngleLeft />
          </button>
          <span className="text-white text-lg">
            Page {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => updateParams({ page: page + 1 })}
            className="text-white px-4 py-2 bg-white/10 rounded-lg disabled:opacity-30 hover:bg-white/20 transition-all"
          >
            <FaAngleRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
