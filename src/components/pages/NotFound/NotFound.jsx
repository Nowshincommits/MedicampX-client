import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { FileQuestion, ArrowLeft, House } from "lucide-react";
import { useNavigate } from "react-router";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-slate-50 px-6 py-12">
      {/* Background Decorations */}
      <motion.div
        className="absolute -left-20 -top-20 size-72 rounded-full bg-blue-200/40 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute -bottom-20 -right-20 size-80 rounded-full bg-cyan-200/40 blur-3xl"
        animate={{ x: [0, -25, 0], y: [0, -20, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main Content */}
      <motion.div
        className="relative z-10 mx-auto max-w-xl text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        {/* Animated Icon */}
        <motion.div
          className="mx-auto mb-6 grid size-24 place-items-center rounded-3xl border border-blue-100 bg-white text-blue-600 shadow-lg shadow-blue-100"
          animate={{ y: [0, -10, 0], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <FileQuestion className="size-12" />
        </motion.div>

        {/* 404 Number */}
        <motion.h1
          className="text-8xl font-extrabold tracking-tight text-blue-700 sm:text-9xl"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          404
        </motion.h1>

        <motion.h2
          className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          Oops! Page Not Found
        </motion.h2>

        <motion.p
          className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          The page you are looking for may have been moved,
          deleted, or never existed. Let's get you back to MediCampX.
        </motion.p>

        {/* Buttons */}
        <motion.div
          className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.5 }}
        >
          <Button
            onClick={() => navigate("/")}
            className="gap-2 bg-blue-700 hover:bg-blue-800"
          >
            <House className="size-4" />
            Back to Home
          </Button>

          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
          >
            <ArrowLeft className="size-4" />
            Go Back
          </Button>
        </motion.div>

        <motion.p
          className="mt-12 text-sm font-medium text-slate-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          MediCampX · Medical Camp Management System
        </motion.p>
      </motion.div>
    </div>
  );
};

export default NotFound;