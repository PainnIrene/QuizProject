import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import GameRoom from "../pages/GameRoom";
import Profile from "../pages/Profile";
import Practice from "../pages/Practice";
import ViewQuiz from "../pages/ViewQuiz";
import PlayQuiz from "../pages/PlayQuiz";
import ViewResult from "../pages/ViewResult";
import TestAnimation from "../pages/TestAnimation";
import SearchPage from "../pages/SearchPage";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import ChangeEmail from "../pages/ChangeEmail";
import VerifyEmail from "../pages/VerifyEmail";

const publicRoutes = [
  { path: "/", component: Home },
  { path: "/login", component: Login },
  { path: "/register", component: Register },
  { path: "/test", component: TestAnimation },
  { path: "/search", component: SearchPage },
  { path: "/forgot-password", component: ForgotPassword },
  { path: "/reset-password", component: ResetPassword },
  { path: "/change-email", component: ChangeEmail },
  { path: "/verify-email", component: VerifyEmail },
];

const privateRoutes = [
  { path: "/profile", component: Profile },
  { path: "/game/:gameCode", component: GameRoom },
  { path: "/practice", component: Practice },
  { path: "/practice/view/:quizId", component: ViewQuiz },
  { path: "/practice/play/:id", component: PlayQuiz },
  { path: "/result/:submissionId", component: ViewResult },
];

export { publicRoutes, privateRoutes };
