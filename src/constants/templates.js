export const TEMPLATES = {
  // NEW: Full Day Template
  fullDay: [
    { id: Date.now() + 1, time: "7:00 – 7:30 AM", activity: "Wake up, hydrate, light stretch", duration: 30, category: "wellness", isProductive: false, isDeepWork: false },
    { id: Date.now() + 2, time: "7:30 – 8:30 AM", activity: "Reading / Journaling", duration: 60, category: "personal-development", isProductive: true, isDeepWork: false },
    { id: Date.now() + 3, time: "8:30 – 9:00 AM", activity: "Breakfast & break", duration: 30, category: "break", isProductive: false, isDeepWork: false },
    { id: Date.now() + 4, time: "9:00 – 12:00 PM", activity: "Deep Work-1: Learn Coding", duration: 180, category: "learning", isProductive: true, isDeepWork: true },
    { id: Date.now() + 5, time: "12:00 – 1:30 PM", activity: "Bath + Lunch + Break", duration: 90, category: "break", isProductive: false, isDeepWork: false },
    { id: Date.now() + 6, time: "1:30 – 2:30 PM", activity: "Planning, Design", duration: 60, category: "planning", isProductive: true, isDeepWork: false },
    { id: Date.now() + 7, time: "2:30 – 5:30 PM", activity: "Deep Work-2: Development/ Implementation", duration: 180, category: "development", isProductive: true, isDeepWork: true },
    { id: Date.now() + 8, time: "5:30 – 6:00 PM", activity: "Rest / Break", duration: 30, category: "break", isProductive: false, isDeepWork: false },
    { id: Date.now() + 9, time: "6:00 – 6:30 PM", activity: "Evening walk (30 min)", duration: 30, category: "wellness", isProductive: false, isDeepWork: false },
    { id: Date.now() + 10, time: "6:30 – 8:30 PM", activity: "Deep Work-3: More Coding / Review Work", duration: 120, category: "development", isProductive: true, isDeepWork: true },
    { id: Date.now() + 11, time: "8:30 – 9:30 PM", activity: "Dinner + Break", duration: 60, category: "break", isProductive: false, isDeepWork: false },
    { id: Date.now() + 12, time: "9:30 – 10:30 PM", activity: "Interview Practice", duration: 60, category: "career", isProductive: true, isDeepWork: false }
  ],
  // --- Existing Templates ---
  morningRoutine: [
    { id: Date.now() + 13, time: "7:00 – 7:30 AM", activity: "Wake up, hydrate, light stretch", duration: 30, isDeepWork: false, isProductive: false, category: "wellness" },
    { id: Date.now() + 14, time: "7:30 – 8:30 AM", activity: "Reading / Journaling", duration: 60, isDeepWork: false, isProductive: true, category: "personal-development" },
    { id: Date.now() + 15, time: "8:30 – 9:00 AM", activity: "Breakfast & break", duration: 30, isDeepWork: false, isProductive: false, category: "break" },
    { id: Date.now() + 16, time: "9:00 – 12:00 PM", activity: "Deep Work Block 1", duration: 180, isDeepWork: true, isProductive: true, category: "learning" },
  ],
  studyBlock: [
    { id: Date.now() + 17, time: "2:00 – 3:30 PM", activity: "Focused Study Session", duration: 90, isDeepWork: true, isProductive: true, category: "learning" },
    { id: Date.now() + 18, time: "3:30 – 3:45 PM", activity: "Short Break / Walk", duration: 15, isDeepWork: false, isProductive: false, category: "break" },
    { id: Date.now() + 19, time: "3:45 – 5:00 PM", activity: "Review & Practice Problems", duration: 75, isDeepWork: false, isProductive: true, category: "development" },
  ]
};