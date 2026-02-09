import React, { useState, useRef } from "react";

// --- Helper: The Async Task ---
// Simulates an API call that takes 'duration' ms.
const mockAsyncTask = (duration = 2000) => {
  return new Promise((resolve) => setTimeout(resolve, duration));
};

const ConcurrencyVisualizer = () => {
  // --- State ---
  const [totalTasks, setTotalTasks] = useState(10);
  const [concurrencyLimit, setConcurrencyLimit] = useState(3);
  const [tasks, setTasks] = useState([]); // Stores state of each bar { id, status, progress }
  const [isRunning, setIsRunning] = useState(false);

  // We use refs to track mutable data without triggering re-renders during the logic flow
  // or facing stale closure issues inside async loops.
  const tasksRef = useRef([]);

  // --- Logic: Initialize ---
  const initializeTasks = () => {
    const newTasks = Array.from({ length: totalTasks }, (_, i) => ({
      id: i,
      status: "IDLE", // IDLE, RUNNING, COMPLETED
      progress: 0,
    }));
    setTasks(newTasks);
    tasksRef.current = newTasks; // Keep ref in sync for the workers
  };

  // --- Logic: Update a specific task ---
  const updateTaskState = (id, updates) => {
    // 1. Update the Ref (immediate source of truth for logic)
    const taskIndex = tasksRef.current.findIndex((t) => t.id === id);
    if (taskIndex !== -1) {
      tasksRef.current[taskIndex] = {
        ...tasksRef.current[taskIndex],
        ...updates,
      };
    }

    // 2. Update React State (trigger render)
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  // --- Logic: The Worker ---
  // This function keeps grabbing items from the queue until the queue is empty.
  const runWorker = async (queueIterator) => {
    for (const [taskId] of queueIterator) {
      // A. START TASK
      updateTaskState(taskId, { status: "RUNNING", progress: 0 });

      // B. Simulate Progress (10% per second)
      // We store the interval ID so we can clear it when the promise resolves
      const intervalId = setInterval(() => {
        setTasks((prev) => {
          const task = prev.find((t) => t.id === taskId);
          if (task && task.status === "RUNNING" && task.progress < 90) {
            return prev.map((t) =>
              t.id === taskId ? { ...t, progress: t.progress + 10 } : t
            );
          }
          return prev;
        });
      }, 1000);

      // C. WAIT FOR PROMISE (The actual Async operation)
      // I added a slight random variance (2000ms - 4000ms) to make the visualization
      // look more interesting than everyone finishing exactly at the same time.
      // If you want fixed 2s, just use: await mockAsyncTask(2000);
      const randomDuration = 2000 + Math.random() * 2000;
      await mockAsyncTask(randomDuration);

      // D. COMPLETE TASK
      clearInterval(intervalId);
      updateTaskState(taskId, { status: "COMPLETED", progress: 100 });
    }
  };

  // --- Logic: Orchestrator ---
  const handleStart = async () => {
    if (isRunning) return;
    initializeTasks();
    setIsRunning(true);

    // 1. Create an iterator from the task IDs (0 to N-1)
    // entries() gives us [index, value], we just need the index/id
    const taskIds = Array.from({ length: totalTasks }, (_, i) => i);
    const queueIterator = taskIds.entries();

    // 2. Create a pool of workers based on concurrency limit
    const workers = Array.from({ length: concurrencyLimit }).map(() =>
      runWorker(queueIterator)
    );

    // 3. Wait for all workers to finish
    await Promise.all(workers);
    setIsRunning(false);
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "sans-serif",
        maxWidth: "600px",
        margin: "0 auto",
        border: "1px solid black",
      }}
    >
      <h2>Concurrency Limit Visualizer</h2>

      {/* --- Controls --- */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "20px",
          alignItems: "flex-end",
        }}
      >
        <label>
          Tasks:
          <select
            value={totalTasks}
            onChange={(e) => setTotalTasks(Number(e.target.value))}
            disabled={isRunning}
            style={{ display: "block", padding: "5px", marginTop: "5px" }}
          >
            {[...Array(10).keys()].map((i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>

        <label>
          Concurrency Limit:
          <select
            value={concurrencyLimit}
            onChange={(e) => setConcurrencyLimit(Number(e.target.value))}
            disabled={isRunning}
            style={{ display: "block", padding: "5px", marginTop: "5px" }}
          >
            {[...Array(5).keys()].map((i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>

        <button
          onClick={handleStart}
          disabled={isRunning}
          style={{
            padding: "8px 16px",
            cursor: isRunning ? "not-allowed" : "pointer",
            backgroundColor: isRunning ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
          }}
        >
          {isRunning ? "Running..." : "Start"}
        </button>
      </div>

      {/* --- Progress Bars Grid --- */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {tasks.map((task) => (
          <div
            key={task.id}
            style={{ display: "flex", alignItems: "center", gap: "10px" }}
          >
            <span style={{ minWidth: "30px", fontWeight: "bold" }}>
              #{task.id + 1}
            </span>

            {/* The Bar Container */}
            <div
              style={{
                flex: 1,
                height: "20px",
                backgroundColor: "#e0e0e0",
                borderRadius: "10px",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* The Fill */}
              <div
                style={{
                  height: "100%",
                  width: `${task.progress}%`,
                  backgroundColor:
                    task.status === "COMPLETED"
                      ? "#4caf50"
                      : task.status === "RUNNING"
                      ? "#2196f3"
                      : "transparent",
                  transition: "width 0.5s ease-in-out, background-color 0.3s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: "5px",
                }}
              ></div>

              {/* Text Overlay */}
              <span
                style={{
                  position: "absolute",
                  width: "100%",
                  textAlign: "center",
                  top: "2px",
                  fontSize: "12px",
                  color: task.progress > 50 ? "white" : "black",
                }}
              >
                {task.status === "IDLE"
                  ? "Waiting"
                  : `${Math.round(task.progress)}%`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConcurrencyVisualizer;
