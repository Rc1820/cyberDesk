// cyberDesk Student Login, Daily Streak & Progress System

const STORAGE_KEY = "cyberdesk_student_data";

function getStudentData() {
  const defaultData = {
    username: "",
    email: "",
    role: "Cyber Learner",
    streak: 0,
    lastVisitDate: "",
    xp: 0,
    completedTasks: [],
    isLoggedIn: false
  };
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? { ...defaultData, ...JSON.parse(saved) } : defaultData;
}

function saveStudentData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  updateNavbarStats();
}

// 1. Daily Streak Calculation
function checkDailyStreak() {
  const data = getStudentData();
  if (!data.isLoggedIn || !data.username) return;

  const today = new Date().toISOString().split("T")[0];
  if (data.lastVisitDate === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  if (data.lastVisitDate === yesterday) {
    data.streak += 1;
  } else {
    data.streak = 1;
  }

  data.lastVisitDate = today;
  saveStudentData(data);
}

// 2. Add XP & Track Completed Modules/Flags
function awardProgress(taskId, points) {
  const data = getStudentData();
  if (!data.completedTasks.includes(taskId)) {
    data.completedTasks.push(taskId);
    data.xp += points;
    saveStudentData(data);
  }
}

// 3. Logout Handler
function logoutStudent() {
  if (confirm("Logout avvala? Nee progress & streak safe ga untayi.")) {
    const data = getStudentData();
    data.isLoggedIn = false;
    saveStudentData(data);
    window.location.href = "login.html";
  }
}

// 4. Render Stats in Navbar & Dashboard
function updateNavbarStats() {
  const data = getStudentData();
  const authArea = document.getElementById("studentAuthArea");
  if (!authArea) return;

  if (data.isLoggedIn && data.username) {
    authArea.innerHTML = `
      <div class="flex items-center space-x-3 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-xl text-xs">
        <span class="text-amber-400 font-bold" title="Daily Streak">🔥 ${data.streak}d</span>
        <span class="text-emerald-400 font-bold" title="Total XP">⚡ ${data.xp} XP</span>
        <span class="text-slate-300 font-semibold">👤 ${data.username}</span>
        <button onclick="logoutStudent()" class="text-rose-400 hover:underline ml-1">Logout</button>
      </div>
    `;
  } else {
    authArea.innerHTML = `
      <a href="login.html" class="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition inline-block">
        👤 Student Login
      </a>
    `;
  }

  // Update Dashboard Progress Card if on index.html
  const dashProgress = document.getElementById("dashboardProgressCard");
  if (dashProgress) {
    const totalItems = 12;
    const percent = Math.min(100, Math.round((data.completedTasks.length / totalItems) * 100));
    dashProgress.innerHTML = `
      <div class="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 class="text-lg font-bold text-white">
            ${(data.isLoggedIn && data.username) 
              ? `Welcome back, <span class="text-emerald-400">${data.username}</span> (${data.role})` 
              : `Guest Mode — <a href="login.html" class="text-emerald-400 underline">Login or Create Account</a> to save Daily Streak & XP!`}
          </h3>
          <p class="text-xs text-slate-400 mt-1">Completed Tasks: ${data.completedTasks.length} / ${totalItems} | Total XP: ${data.xp}</p>
        </div>
        <div class="flex items-center space-x-6">
          <div class="text-center">
            <span class="text-2xl font-extrabold text-amber-400">🔥 ${data.isLoggedIn ? data.streak : 0}</span>
            <span class="block text-[10px] text-slate-400 uppercase">Day Streak</span>
          </div>
          <div class="w-40">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-slate-400">Overall Progress</span>
              <span class="text-emerald-400 font-bold">${percent}%</span>
            </div>
            <div class="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div class="bg-emerald-400 h-full transition-all duration-500" style="width: ${percent}%"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  checkDailyStreak();
  updateNavbarStats();
});