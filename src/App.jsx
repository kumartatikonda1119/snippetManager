import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import useSnippetStore from "./store/snippetStore";
import Header from "./components/layout/Header";
import Sidebar from "./components/sidebar/Sidebar";
import Dashboard from "./pages/Dashboard";

// Lazy load the view page for better performance
const ViewSnippet = lazy(() => import("./pages/ViewSnippet"));

function App() {
  const { theme } = useSnippetStore();

  // Apply theme to document
  useEffect(() => {
    if (theme === "vs-dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <div
      className={`min-h-screen flex flex-col ${theme === "vs-dark" ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"}`}
    >
      <Routes>
        <Route
          path="/snippets/view/:snippetId"
          element={
            <Suspense
              fallback={
                <div className="flex items-center justify-center min-h-screen">
                  <div className="text-lg">Loading...</div>
                </div>
              }
            >
              <ViewSnippet />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <>
              <Header />
              <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-hidden">
                  <Dashboard />
                </main>
              </div>
            </>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
