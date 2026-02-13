import { lazy, Suspense, useState } from "react";
import { useParams, Link } from "react-router-dom";
import useSnippetStore from "../store/snippetStore";

// Lazy load Monaco Editor
const MonacoEditor = lazy(() => import("@monaco-editor/react"));

function ViewSnippet() {
  const { snippetId } = useParams();
  const { snippets, theme } = useSnippetStore();
  const [notification, setNotification] = useState(null);

  // Find the snippet
  const snippet = snippets.find((s) => s.id === snippetId);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle copy to clipboard
  const handleCopy = async () => {
    if (!snippet?.content) return;

    try {
      await navigator.clipboard.writeText(snippet.content);
      showNotification("Copied to clipboard!");
    } catch (error) {
      showNotification("Failed to copy", "error");
    }
  };

  // Not found state
  if (!snippet) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "vs-dark"
            ? "bg-gray-900 text-gray-100"
            : "bg-gray-50 text-gray-900"
        }`}
      >
        <div className="text-center">
          <svg
            className={`w-20 h-20 mx-auto mb-4 ${
              theme === "vs-dark" ? "text-gray-600" : "text-gray-300"
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h1 className="text-2xl font-bold mb-2">Snippet Not Found</h1>
          <p
            className={`mb-6 ${theme === "vs-dark" ? "text-gray-400" : "text-gray-500"}`}
          >
            The snippet you're looking for doesn't exist or has been deleted.
          </p>
          <Link to="/" className="btn btn-primary">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col ${
        theme === "vs-dark"
          ? "bg-gray-900 text-gray-100"
          : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 px-4 py-2 rounded-md shadow-lg z-50 fade-in ${
            notification.type === "error"
              ? "bg-red-500 text-white"
              : "bg-green-500 text-white"
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <header
        className={`border-b ${theme === "vs-dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
      >
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <svg
                className="w-8 h-8 text-blue-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
              <span className="text-xl font-bold hidden sm:block">
                Snippet Manager
              </span>
            </Link>
            <div
              className={`h-6 w-px ${theme === "vs-dark" ? "bg-gray-600" : "bg-gray-300"}`}
            />
            <div>
              <h1 className="text-lg font-medium">{snippet.title}</h1>
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={
                    theme === "vs-dark" ? "text-gray-400" : "text-gray-500"
                  }
                >
                  {snippet.language}
                </span>
                {snippet.tags.length > 0 && (
                  <>
                    <span
                      className={
                        theme === "vs-dark" ? "text-gray-600" : "text-gray-300"
                      }
                    >
                      •
                    </span>
                    <span
                      className={
                        theme === "vs-dark" ? "text-gray-400" : "text-gray-500"
                      }
                    >
                      {snippet.tags.join(", ")}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              data-testid="copy-snippet-button"
              className="btn btn-secondary"
              title="Copy to clipboard"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <span className="ml-1">Copy</span>
            </button>
            <Link to="/" className="btn btn-primary">
              Open in Editor
            </Link>
          </div>
        </div>
      </header>

      {/* Read-only Editor */}
      <main className="flex-1" data-testid="monaco-editor-container">
        <Suspense
          fallback={
            <div
              className={`flex items-center justify-center h-full ${
                theme === "vs-dark"
                  ? "bg-gray-900 text-gray-400"
                  : "bg-white text-gray-500"
              }`}
            >
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p>Loading editor...</p>
              </div>
            </div>
          }
        >
          <MonacoEditor
            height="calc(100vh - 73px)"
            language={snippet.language}
            theme={theme}
            value={snippet.content}
            options={{
              readOnly: true,
              minimap: { enabled: true },
              fontSize: 14,
              lineNumbers: "on",
              wordWrap: "on",
              automaticLayout: true,
              scrollBeyondLastLine: false,
              tabSize: 2,
              domReadOnly: true,
            }}
          />
        </Suspense>
      </main>

      {/* Footer */}
      <footer
        className={`text-center py-2 text-sm border-t ${
          theme === "vs-dark"
            ? "bg-gray-800 border-gray-700 text-gray-400"
            : "bg-white border-gray-200 text-gray-500"
        }`}
      >
        Read-only view •{" "}
        <Link to="/" className="text-blue-500 hover:underline">
          Create your own snippets
        </Link>
      </footer>
    </div>
  );
}

export default ViewSnippet;
