import React, { useState } from "react";

const SimplePromiseVisualizer = () => {
  const [taskCount, setTaskCount] = useState(5);
  const [tasks, setTasks] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  // --- Helper: Fake API Call ---
  const mockApiCall = (duration) => {
    return new Promise((resolve) => setTimeout(resolve, duration));
  };

  // --- Logic: Individual Task Runner ---
  const runSingleTask = async (taskId) => {
    return new Promise(async (resolve) => {
      // 1. Start Progress Timer (10% per second)
      const intervalId = setInterval(() => {
        setTasks((prev) =>
          prev.map((t) => {
            // Agar task wahi hai aur 90% se kam hai to badhao
            if (t.id === taskId && t.progress < 90) {
              return { ...t, progress: t.progress + 10 };
            }
            return t;
          })
        );
      }, 500); // Thoda fast dikhane ke liye 0.5s rakha hai

      // 2. Wait for actual Async Operation (Random Time between 2s - 5s)
      const randomDuration = 2000 + Math.random() * 3000;
      await mockApiCall(randomDuration);

      // 3. Cleanup: Stop Timer & Snap to 100%
      clearInterval(intervalId);

      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, progress: 100, status: "COMPLETED" } : t
        )
      );

      resolve(); // Promise Resolved
    });
  };

  // --- Logic: Master Handler ---
  const handleStart = async () => {
    if (isRunning) return;
    setIsRunning(true);

    // Step 1: Initialize empty bars
    const initialTasks = Array.from({ length: taskCount }, (_, i) => ({
      id: i,
      progress: 0,
      status: "RUNNING",
    }));
    setTasks(initialTasks);

    // Step 2: Start ALL tasks at once (Parallel Execution)
    // Hum map use karke sabko trigger kar rahe hain
    const promises = initialTasks.map((task) => runSingleTask(task.id));

    // Step 3: Wait for all to finish
    await Promise.all(promises);

    setIsRunning(false);
    alert("All Tasks Finished!");
  };

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "500px",
        margin: "0 auto",
        fontFamily: "sans-serif",
        border: "0.5px solid black",
      }}
    >
      <h2>Concurrency Visualizer </h2>

      {/* Controls */}
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
          border: "0.5px solid red",
        }}
      >
        <label>Tasks:</label>
        <select
          value={taskCount}
          onChange={(e) => setTaskCount(Number(e.target.value))}
          disabled={isRunning}
          style={{ padding: "5px" }}
        >
          {[2, 4, 6, 8, 10].map((num) => (
            <option key={num} value={num}>
              {num}
            </option>
          ))}
        </select>

        <button
          onClick={handleStart}
          disabled={isRunning}
          style={{
            padding: "8px 16px",
            backgroundColor: isRunning ? "#ccc" : "#28a745",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: isRunning ? "not-allowed" : "pointer",
          }}
        >
          {isRunning ? "Running..." : "Start All"}
        </button>
      </div>

      {/* Progress Bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {tasks.map((task) => (
          <div
            key={task.id}
            style={{ display: "flex", alignItems: "center", gap: "10px" }}
          >
            <span style={{ fontWeight: "bold", minWidth: "20px" }}>
              #{task.id + 1}
            </span>

            <div
              style={{
                flex: 1,
                height: "24px",
                backgroundColor: "#e9ecef",
                borderRadius: "12px",
                overflow: "hidden",
                position: "relative",
                border: "1px solid #dee2e6",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${task.progress}%`,
                  backgroundColor:
                    task.status === "COMPLETED" ? "#28a745" : "#007bff",
                  transition: "width 0.3s ease-in-out", // Smooth transition
                }}
              />

              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  fontSize: "12px",
                  color: task.progress > 55 ? "white" : "black",
                  fontWeight: "bold",
                }}
              >
                {task.status === "COMPLETED" ? "Done" : `${task.progress}%`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SimplePromiseVisualizer;
