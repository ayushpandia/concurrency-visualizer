import React, { useState } from "react";

export default function ConcurrencyDemo() {
  // 1. Initial value null nahi, 2 rakhi hai taaki UI consistent rahe
  const [taskCount, setTaskCount] = useState(2);
  const [isRunning, setIsRunning] = useState(false);
  const [progressList, setProgressList] = useState([]);

  // Helper: Random delay 2 se 2.5 second ke beech
  const getRandomDelay = () => Math.random() * 500 + 2000;

  // --- LOGIC PART 1: Ek Task ko kaise run karna hai ---
  const runSingleTask = async (idx) => {
    return new Promise((resolve) => {
      // Logic: Har 500ms pe progress badhao (5000ms nahi!)
      const timer = setInterval(() => {
        setProgressList((prev) => {
          const newList = [...prev];
          // 90% se upar mat jao jab tak promise resolve na ho
          if (newList[idx] < 90) newList[idx] += 10;
          return newList;
        });
      }, 500);

      // Async Simulation
      setTimeout(() => {
        clearInterval(timer); // Timer roko

        // 100% complete karo
        setProgressList((prev) => {
          const newList = [...prev];
          newList[idx] = 100;
          return newList;
        });

        resolve(); // Promise khatam
      }, getRandomDelay());
    });
  };

  // --- LOGIC PART 2: Main Button Click ---
  const handleClick = async () => {
    if (isRunning) return;
    setIsRunning(true);

    // List ko reset karo 0 pe
    setProgressList(new Array(taskCount).fill(0));

    // 2. JOBS STATE HATA DIYA: Local array banaya
    // Humne turant functions execute kar diye aur unke promises collect kar liye
    const promises = Array.from({ length: taskCount }).map((_, idx) =>
      runSingleTask(idx)
    );

    // 3. SYNCHRONIZATION: Sabka wait kiya
    await Promise.all(promises);

    // Ab sab khatam, button enable karo
    setIsRunning(false);
  };

  return (
    <div className="ConcurrencyDemoContainer">
      <h1>Concurrency Visualizer</h1>
      <div className="Features">
        <label>
          Tasks
          <select
            className="selector"
            onChange={(e) => setTaskCount(parseInt(e.target.value))}
            value={taskCount}
          >
            {[2, 4, 6, 8, 10].map((val, idx) => (
              <option key={idx} value={val}>
                {val}
              </option>
            ))}
          </select>
        </label>
        <button disabled={isRunning} onClick={handleClick}>
          {isRunning ? "Running..." : "Start"}
        </button>
      </div>

      <div className="progressBarContainer">
        {progressList.map((val, idx) => (
          <div
            key={idx}
            className="progressBarItem"
            style={{ margin: "10px 0" }}
          >
            <div
              className="progressFill"
              style={{
                height: "20px",
                width: `${val}%`,
                background: val === 100 ? "green" : "blue",
                transition: "width 0.5s ease", // Smooth animation
              }}
            />
            <span>{val}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
