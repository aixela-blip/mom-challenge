import React, { useState, useEffect } from "react";
import {
  Heart,
  Flower,
  Award,
  Timer,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
  Edit3,
  Baby,
  Milk,
  Sparkles,
  User,
  Trophy,
  ArrowLeft,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCustomToken,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  query,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

// --- FIREBASE INITIALIZATION ---
const firebaseConfig = {
  apiKey: "AIzaSyYourActualKeyHere...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef",
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "m360-mom-challenge";
const App = () => {
  const [user, setUser] = useState(null);
  const [gameState, setGameState] = useState("start"); // start, playing, finished, leaderboard
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [answers, setAnswers] = useState(Array(5).fill(""));
  const [playerName, setPlayerName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);

  const colors = {
    pink: "#da4175",
    yellow: "#ffb838",
    purple: "#6d3d91",
  };

  const babyPhotos = [
    {
      id: 0,
      url: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=400",
      correct: "Sarah",
    },
    {
      id: 1,
      url: "https://images.unsplash.com/photo-1590033821368-7f7f469b1551?auto=format&fit=crop&q=80&w=400",
      correct: "Elena",
    },
    {
      id: 2,
      url: "https://images.unsplash.com/photo-1544126592-807daa2b567b?auto=format&fit=crop&q=80&w=400",
      correct: "Amina",
    },
    {
      id: 3,
      url: "https://images.unsplash.com/photo-1566004113932-5d4485e85310?auto=format&fit=crop&q=80&w=400",
      correct: "Priya",
    },
    {
      id: 4,
      url: "https://images.unsplash.com/photo-1522771930076-f404060c5e04?auto=format&fit=crop&q=80&w=400",
      correct: "Isabella",
    },
  ];

  // Auth Setup
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Fetch Leaderboard (Global listener so anyone can see it anytime)
  useEffect(() => {
    if (!user) return;

    const submissionsRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "submissions"
    );
    const unsubscribe = onSnapshot(
      submissionsRef,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const sorted = data.sort(
          (a, b) =>
            b.score - a.score || b.timestamp?.seconds - a.timestamp?.seconds
        );
        setLeaderboard(sorted);
      },
      (err) => console.error("Firestore error:", err)
    );

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    let timer;
    if (gameState === "playing" && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === "playing") {
      handleSubmit();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startGame = () => {
    if (!playerName.trim()) return;
    setGameState("playing");
    setTimeLeft(180);
    setAnswers(Array(5).fill(""));
    setScore(0);
  };

  const handleInputChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (isSaving) return;
    setIsSaving(true);

    let finalScore = 0;
    answers.forEach((ans, idx) => {
      if (ans.trim().toLowerCase() === babyPhotos[idx].correct.toLowerCase()) {
        finalScore++;
      }
    });

    setScore(finalScore);

    if (user) {
      try {
        const submissionsRef = collection(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "submissions"
        );
        await addDoc(submissionsRef, {
          name: playerName.trim(),
          score: finalScore,
          timestamp: serverTimestamp(),
          userId: user.uid,
        });
      } catch (err) {
        console.error("Save failed:", err);
      }
    }

    setGameState("finished");
    setIsSaving(false);
  };

  const FloatingBackground = () => {
    const icons = [
      {
        Icon: Flower,
        color: colors.pink,
        size: 34,
        top: "5%",
        left: "10%",
        delay: "0s",
        dur: "12s",
        type: "sway",
      },
      {
        Icon: Flower,
        color: colors.yellow,
        size: 28,
        top: "45%",
        left: "85%",
        delay: "2s",
        dur: "15s",
        type: "sway",
      },
      {
        Icon: Flower,
        color: colors.purple,
        size: 32,
        top: "75%",
        left: "5%",
        delay: "4s",
        dur: "10s",
        type: "sway",
      },
      {
        Icon: Heart,
        color: colors.pink,
        size: 20,
        top: "15%",
        left: "50%",
        delay: "3s",
        dur: "8s",
        type: "float",
      },
    ];
    return (
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 opacity-15">
        {icons.map((item, i) => (
          <div
            key={i}
            className={`absolute ${
              item.type === "sway" ? "animate-sway" : "animate-float-around"
            }`}
            style={{
              top: item.top,
              left: item.left,
              animationDelay: item.delay,
              animationDuration: item.dur,
            }}
          >
            <item.Icon
              size={item.size}
              color={item.color}
              fill={i % 2 === 0 ? item.color : "none"}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fffdfa] font-['Satoshi',sans-serif] text-slate-800 relative flex flex-col items-center justify-center p-4 overflow-x-hidden">
      <link
        href="https://api.fontshare.com/v2/css?f[]=satoshi@900,700,500,400&display=swap"
        rel="stylesheet"
      />
      <FloatingBackground />

      {/* Start Screen */}
      {gameState === "start" && (
        <div className="max-w-xl w-full bg-white rounded-[2.5rem] p-10 shadow-2xl border-4 border-[#6d3d91]/10 text-center relative z-10 animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="bg-[#da4175]/10 p-5 rounded-full relative">
              <Flower className="text-[#da4175] w-14 h-14 animate-sway" />
              <div className="absolute -top-1 -right-1">
                <Heart className="text-[#ffb838] w-6 h-6 fill-[#ffb838] animate-pulse" />
              </div>
            </div>
          </div>
          <h1 className="text-5xl font-black mb-4 tracking-tight leading-tight text-[#da4175]">
            GUESS THE MOM <br /> CHALLENGE
          </h1>

          <div className="mb-8 space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6d3d91] w-5 h-5" />
              <input
                type="text"
                placeholder="Enter Full Name..."
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-[#fcf8ff] border-3 border-[#6d3d91]/10 rounded-2xl focus:border-[#da4175] focus:outline-none font-bold text-lg"
              />
            </div>
            <button
              onClick={() => setGameState("leaderboard")}
              className="text-[#6d3d91] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 mx-auto hover:text-[#da4175] transition-colors"
            >
              <Trophy className="w-4 h-4" /> View Current Leaderboard
            </button>
          </div>

          <div className="space-y-4 mb-10 text-left bg-[#ffb838]/10 p-6 rounded-2xl border-2 border-[#ffb838]/20">
            <h3 className="font-bold text-[#6d3d91] flex items-center gap-2 text-xl">
              <Award className="w-6 h-6 text-[#da4175]" /> Instructions:
            </h3>
            <ul className="text-slate-700 space-y-3 font-medium">
              <li className="flex gap-2">
                <span>•</span> Review the 5 baby photos in the list.
              </li>
              <li className="flex gap-2">
                <span>•</span> Type the mom's name in the box.
              </li>
              <li className="flex gap-2">
                <span>•</span> Submit before the 3-minute timer ends.
              </li>
            </ul>
          </div>
          <button
            onClick={startGame}
            disabled={!playerName.trim()}
            className={`group flex items-center justify-center gap-3 w-full py-5 px-8 rounded-2xl transition-all shadow-lg text-2xl uppercase tracking-wider font-black ${
              playerName.trim()
                ? "bg-[#ffb838] text-[#6d3d91] hover:bg-[#f0a828] hover:shadow-[#ffb838]/40"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            Start Guessing
            <ChevronRight className="w-7 h-7 group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      )}

      {/* Challenge Screen */}
      {gameState === "playing" && (
        <div className="max-w-2xl w-full flex flex-col h-full max-h-[95vh] relative z-10 animate-fade-in">
          <div className="bg-[#6d3d91] p-5 rounded-t-3xl flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm">
              <Timer
                className={`w-6 h-6 ${
                  timeLeft < 30 ? "text-[#ffb838] animate-pulse" : "text-white"
                }`}
              />
              <span
                className={`text-2xl font-black font-mono ${
                  timeLeft < 30 ? "text-[#ffb838]" : "text-white"
                }`}
              >
                {formatTime(timeLeft)}
              </span>
            </div>
            <div className="bg-[#ffb838] px-5 py-2 rounded-xl border-2 border-white/20">
              <span className="text-[#6d3d91] font-black text-lg uppercase">
                {playerName.split(" ")[0]}'S Progress
              </span>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-md overflow-y-auto p-6 space-y-10 flex-1 scrollbar-hide border-x-4 border-[#6d3d91]/10">
            {babyPhotos.map((baby, idx) => (
              <div
                key={baby.id}
                className="bg-white rounded-[2rem] p-5 shadow-xl border-2 border-[#da4175]/10 transition-transform hover:scale-[1.01]"
              >
                <div className="relative mb-5">
                  <img
                    src={baby.url}
                    alt={`Baby ${idx + 1}`}
                    className="w-full h-72 object-cover rounded-2xl shadow-inner"
                  />
                  <div className="absolute -top-3 -left-3 bg-[#da4175] text-white px-5 py-2 rounded-xl font-black text-lg shadow-lg rotate-[-3deg]">
                    BABY #{idx + 1}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-[#6d3d91] uppercase px-1">
                    <Edit3 className="w-4 h-4 text-[#da4175]" /> Type Mom's
                    Name:
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your guess here..."
                    value={answers[idx]}
                    onChange={(e) => handleInputChange(idx, e.target.value)}
                    className="w-full bg-[#fcf8ff] border-3 border-[#6d3d91]/20 rounded-2xl py-4 px-6 focus:ring-4 focus:ring-[#da4175]/20 focus:border-[#da4175] transition-all text-xl font-bold text-[#6d3d91]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-b-3xl border-t-4 border-[#6d3d91]/10 shadow-2xl">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="w-full py-5 bg-[#da4175] hover:bg-[#c03565] text-white rounded-2xl font-black text-2xl transition-all shadow-lg uppercase tracking-widest flex items-center justify-center gap-2"
            >
              {isSaving ? "Saving..." : "Submit Entry"}
            </button>
          </div>
        </div>
      )}

      {/* Leaderboard/Finished Screen */}
      {(gameState === "finished" || gameState === "leaderboard") && (
        <div className="max-w-xl w-full bg-white rounded-[2.5rem] p-8 shadow-2xl border-8 border-[#6d3d91]/5 text-center relative z-10 overflow-hidden animate-fade-in max-h-[90vh] overflow-y-auto scrollbar-hide">
          <div className="absolute top-0 left-0 w-full h-3 flex">
            <div className="flex-1 bg-[#da4175]"></div>
            <div className="flex-1 bg-[#ffb838]"></div>
            <div className="flex-1 bg-[#6d3d91]"></div>
          </div>

          {gameState === "finished" ? (
            <>
              <div className="flex justify-center mb-6 mt-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <CheckCircle2 className="text-green-500 w-16 h-16" />
                </div>
              </div>
              <h2 className="text-3xl font-black text-[#6d3d91] mb-6 uppercase">
                Challenge Complete!
              </h2>
              <div className="bg-[#fcf8ff] rounded-[2rem] p-6 mb-8 border-4 border-[#da4175]/10 shadow-inner">
                <p className="text-[#da4175] font-black text-sm uppercase tracking-widest">
                  Final Score
                </p>
                <div className="text-7xl font-black text-[#6d3d91] leading-none my-2">
                  {score}
                  <span className="text-2xl text-[#da4175] align-top ml-1">
                    /5
                  </span>
                </div>
                <div className="mt-2 text-[#6d3d91] font-black text-lg bg-[#ffb838] inline-block px-6 py-2 rounded-full italic">
                  {score === 5
                    ? '"YOUR MOM WILL BE PROUD OF YOU!"'
                    : score >= 3
                    ? '"ANAK KA TALAGA NG TATAY MO!"'
                    : '"AYAN, KAKASELPON MO YAN!"'}
                </div>
              </div>
            </>
          ) : (
            <div className="pt-6 mb-6">
              <h2 className="text-4xl font-black text-[#6d3d91] uppercase tracking-tighter">
                Leaderboard
              </h2>
              <p className="text-slate-400 font-bold uppercase text-xs tracking-widest mt-2">
                Live Rankings
              </p>
            </div>
          )}

          <div className="mb-8 text-left bg-white border-4 border-[#6d3d91]/5 rounded-[2rem] p-6 shadow-md">
            <h3 className="text-xl font-black text-[#6d3d91] mb-4 flex items-center gap-2 uppercase tracking-tight">
              <Trophy className="text-[#ffb838] w-6 h-6" /> Employee High Scores
            </h3>
            <div className="space-y-3">
              {leaderboard.length === 0 ? (
                <p className="text-slate-400 italic text-center py-4">
                  No entries yet. Be the first!
                </p>
              ) : (
                leaderboard.slice(0, 20).map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between p-3 rounded-xl ${
                      entry.userId === user?.uid
                        ? "bg-[#ffb838]/20 border border-[#ffb838]"
                        : "bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-white ${
                          idx === 0
                            ? "bg-[#ffb838]"
                            : idx === 1
                            ? "bg-slate-400"
                            : idx === 2
                            ? "bg-[#da4175]"
                            : "bg-[#6d3d91]"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-[#6d3d91] truncate max-w-[150px]">
                        {entry.name}
                      </span>
                    </div>
                    <div className="font-black text-[#da4175] text-lg">
                      {entry.score} pts
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={() => setGameState("start")}
            className="flex items-center justify-center gap-3 w-full bg-[#6d3d91] text-white hover:bg-[#5a3278] font-black py-4 px-8 rounded-2xl transition-all shadow-xl uppercase text-lg"
          >
            {gameState === "finished" ? (
              <RotateCcw className="w-6 h-6" />
            ) : (
              <ArrowLeft className="w-6 h-6" />
            )}
            {gameState === "finished" ? "Play Again" : "Back to Home"}
          </button>
        </div>
      )}

      <footer className="mt-8 text-[#6d3d91] text-sm font-black flex items-center gap-2 uppercase tracking-widest relative z-10">
        <span>m360</span>{" "}
        <Heart className="w-4 h-4 fill-[#da4175] text-[#da4175]" />{" "}
        <span>Mother's Day Special</span>
      </footer>

      <style>{`
        @keyframes float-around { 0% { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(15px, -30px) rotate(-5deg); } 100% { transform: translate(0, 0) rotate(0deg); } }
        @keyframes sway { 0%, 100% { transform: translateX(0) rotate(-10deg); } 50% { transform: translateX(20px) rotate(10deg); } }
        @keyframes fade-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-float-around { animation: float-around infinite ease-in-out; }
        .animate-sway { animation: sway infinite ease-in-out; }
        .animate-fade-in { animation: fade-in 0.6s ease-out forwards; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
