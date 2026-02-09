import "./styles.css";
import ConcurrencyVisualizer from "./concurrentProgressTracker";
import SimplePromiseVisualizer from "./noLimitConcurrency";
import ConcurrencyDemo from "./practice";

export default function App() {
  return (
    <div className="App">
      {/* <ConcurrencyVisualizer /> */}
      {/* <SimplePromiseVisualizer /> */}
      <ConcurrencyDemo />
    </div>
  );
}
