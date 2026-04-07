import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

import { Pagination, Autoplay } from "swiper/modules";

import { Slide } from "./ui/slide";
import { ChevronRight, FileText, Download } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function FundsSlider() {
  const navigate = useNavigate();
  const [funds, setFunds] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/fonds')
      .then(res => setFunds(res.data))
      .catch(err => console.error("Could not fetch funds:", err));
  }, []);
  return (
    <div className="px-6 sm:px-10 lg:px-10 max-w-[90rem] mx-auto overflow-hidden cursor-pointer">
      <Swiper
        modules={[Pagination, Autoplay]}
        
        // ✅ AUTO SLIDE FIX
        autoplay={{
          delay: 3000, // ⏱️ 3 seconds
          disableOnInteraction: false,
          pauseOnMouseEnter: true, // 💎 pause on hover
        }}

        loop={true} // 🔁 infinite loop

        pagination={{ clickable: true, dynamicBullets: true }}
        spaceBetween={24}
        slidesPerView={1}

        breakpoints={{
          640: { slidesPerView: 1.2 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}

        className="pb-16"
      >
        {funds.map((fund, i) => (
          <SwiperSlide key={i} className="h-auto ">
            
            <Slide delay={i * 0.1} direction="up" className="h-full pt-10 pb-10 ">
              
              <div 
                onClick={() => navigate(`/fond/${fund.id}`)}
                className="p-8 rounded-[2rem] bg-white/60 dark:bg-dark-card/40 backdrop-blur-xl border border-white/20 dark:border-border-dark flex flex-col h-full shadow-lg group hover:-translate-y-2 transition duration-300 cursor-pointer"
              >
                
                {/* Tags */}
                <div className="mb-4 flex flex-wrap gap-2">
                  <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-brand-blue/10 text-brand-blue rounded-full border border-brand-blue/20">
                    {fund.CLASSIFICATION}
                  </span>
                  <span className="px-3 py-1 text-xs font-medium bg-brand-secondary/10 text-brand-secondary rounded-full border border-brand-secondary/20">
                    {fund.FréquenceVL}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-main mb-4 leading-tight group-hover:text-brand-blue transition-colors">
                  {fund.Fonds}
                </h3>

                {/* Description */}
                <p className="text-sm text-dim mb-8 flex-grow leading-relaxed font-light">
                  {fund.Description}
                </p>

                {/* Actions */}
                <div className="flex flex-col gap-3 mt-auto">
                  
                  <a
                    href={fund.Note_information}
                    onClick={(e) => e.stopPropagation()}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-between text-sm font-semibold text-main hover:text-brand-blue transition-colors border border-border-light dark:border-border-dark p-3 rounded-xl bg-white/40 dark:bg-white/5"
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={16} className="text-brand-blue" />
                      Note d'information
                    </span>
                    <ChevronRight size={16} />
                  </a>

                  <a
                    href={fund.Fiche_signaletique}
                    onClick={(e) => e.stopPropagation()}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-between text-sm font-semibold text-main hover:text-brand-blue transition-colors border border-border-light dark:border-border-dark p-3 rounded-xl bg-white/40 dark:bg-white/5"
                  >
                    <span className="flex items-center gap-2">
                      <Download size={16} className="text-brand-blue" />
                      Fiche signalétique
                    </span>
                    <ChevronRight size={16} />
                  </a>

                </div>

              </div>

            </Slide>

          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
