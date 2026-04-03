import { motion } from 'framer-motion';
import FundsSlider from '../components/FundsSlider';

// ✅ Define animation
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function Fond() {
    
    return (
            <div className="pt-32 pb-20 px-10 sm:px-10 lg:px-1 max-w-[90rem] mx-auto min-h-screen relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-blue opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-brand-secondary opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>

            {/* Header section */}
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={fadeInUp}
                className="text-center mb-16 relative z-10"
            >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight text-main relative inline-block">
                    Fonds <span className="text-main">d'Investissement</span>
                </h1>
                <p className="max-w-2xl mx-auto text-dim text-lg font-light">
                    <span className="text-main">Gamme d'OPCVM</span><br/>AFG Asset Management met à la disposition de ses clients une large gamme de Fonds qui couvrent l’ensemble des classes d’actifs.<br/>
                        Par ordre croissant de risque, notre offre en OPCVM se décline comme suit :
                </p>
                <div className="h-px w-24 bg-gradient-to-r from-transparent via-brand-blue to-transparent mx-auto mt-8"></div>
            </motion.div>
            <FundsSlider />
            </div>

        
    );
}