"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import ScrollToTop from "react-scroll-to-top";

import Header from "./components/layout/user/Header";
import AlbumList from "./components/layout/user/home/AlbumList";
import AccessoryList from "./components/layout/user/home/AccessoryList";
import EventList from "./components/layout/user/home/EventList";
import CityList from "./components/layout/user/home/CityList";
import ArtistList from "./components/layout/user/home/ArtistList";
import LoginModal from "./components/layout/user/LoginModal";
import RegisterModal from "./components/layout/user/RegisterModal";

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';

// Loading
function SkeletonSection({ title }: { title: string }) {
  return (
    <div className="my-8 px-4">
      <p className="text-start text-gray-800 font-rowdies text-3xl mb-4">
        {title}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2 animate-pulse">
            <div className="w-full h-40 bg-gray-700/30 rounded-md" />
            <div className="h-4 w-3/4 bg-gray-700/30 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showLogin, setShowLogin] = useState(false);
  const [openRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setShowPopup(true); // chỉ hiển thị popup sau khi load xong
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      {/* Popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            key="popup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="fixed inset-0 bg-black/60 flex justify-center items-center z-50"
          >
            <div className="relative">
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative"
              >
                <Image
                  src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/Popup-Mega-Sale-12-12.png"
                  alt="Album Popup"
                  width={500}
                  height={500}
                  className=" object-cover"
                />
                {/* Nút đóng */}

              </motion.div>
              <button
                onClick={() => setShowPopup(false)}
                className="absolute top-6 right-2 bg-white/80 text-gray-600 w-8 h-8 rounded-full flex items-center justify-center hover:bg-rose-300/50 hover:text-white transition"
              >
                <CloseOutlinedIcon />
              </button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Modal */}
      <LoginModal open={showLogin}
        onClose={() => setShowLogin(false)}
        onOpenRegister={() => setShowRegister(true)} />
      <RegisterModal
        open={openRegister}
        onClose={() => setShowRegister(false)}
        onOpenLogin={() => setShowLogin(true)}
      />
      {/* Nội dung trang */}
      <div className="w-full overflow-hidden">
        <Header />
        {loading ? (
          <>
            <SkeletonSection title="Sự kiện nổi bật" />
            <SkeletonSection title="Vật phẩm và phụ kiện" />
            <SkeletonSection title="Địa điểm sự kiện" />
            <SkeletonSection title="Nghệ sĩ" />
          </>
        ) : (
          <>

            <p className="text-center text-white font-rowdies text-3xl relative -mt-22 z-10">
              Album mới nhất
            </p>
            <AlbumList />
            <EventList />
            <AccessoryList />
            <CityList />
            <ArtistList />
          </>
        )}
      </div>
      <ScrollToTop
        smooth
        color="#fff"
        style={{
          backgroundColor: "#C26C85",
          borderRadius: "50%",
          boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          width: "45px",
          height: "45px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0px",
        }}
      />
    </div>
  );
}

