import Header from "../components/Header";
import BottomNavigation from "../components/BottomNavigation";
import StarryBackground from "../components/StarryBackground"; // 👈 Thêm vào

const DefaultLayout = ({ children }) => {
  return (
    <div className="relative overflow-hidden z-0">
      <StarryBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 px-4 ">{children}</main>
        {/* <BottomNavigation /> */}
      </div>
    </div>
  );
};

export default DefaultLayout;
