import { lazy, Suspense, useCallback, useState } from "react";
import useSnippetStore from "../../store/snippetStore";

// Lazy load Monaco Editor for better performance
const MonacoEditor = lazy(() => import("@monaco-editor/react"));

const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "cpp",
  "c",
  "csharp",
  "go",
  "rust",
  "ruby",
  "php",
  "html",
  "css",
  "json",
  "yaml",
  "markdown",
  "sql",
  "shell",
  "plaintext",
];

function CodeEditor({ readOnly = false }) {
  const {
    theme,
    getSelectedSnippet,
    updateSnippet,
    isCreating,
    createSnippet,
    setIsCreating,
    getLanguageExtension,
  } = useSnippetStore();

  const selectedSnippet = getSelectedSnippet();

  // Form state for creating/editing
  const [formData, setFormData] = useState({
    title: "",
    language: "javascript",
    tags: "",
    content: "",
  });
  const [notification, setNotification] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle editor content change
  const handleEditorChange = useCallback(
    (value) => {
      if (isCreating) {
        setFormData((prev) => ({ ...prev, content: value || "" }));
      } else if (selectedSnippet) {
        updateSnippet(selectedSnippet.id, { content: value || "" });
      }
    },
    [isCreating, selectedSnippet, updateSnippet],
  );

  // Handle save new snippet
  const handleSave = () => {
    if (!formData.title.trim()) {
      showNotification("Please enter a title", "error");
      return;
    }

    const tags = formData.tags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    createSnippet({
      title: formData.title.trim(),
      language: formData.language,
      tags,
      content: formData.content,
    });

    // Reset form
    setFormData({
      title: "",
      language: "javascript",
      tags: "",
      content: "",
    });

    showNotification("Snippet created successfully!");
  };

  // Handle copy to clipboard
  const handleCopy = async () => {
    const content = selectedSnippet?.content || formData.content;
    if (!content) return;

    try {
      await navigator.clipboard.writeText(content);
      showNotification("Copied to clipboard!");
    } catch (error) {
      showNotification("Failed to copy", "error");
    }
  };

  // Handle export to Gist
  const handleExportGist = async () => {
    if (!selectedSnippet) return;

    setIsExporting(true);
    try {
      const { createGist } = await import("../../services/gistService");
      const extension = getLanguageExtension(selectedSnippet.language);
      const filename = `${selectedSnippet.title.replace(/[^a-zA-Z0-9]/g, "-")}.${extension}`;

      const result = await createGist({
        description: selectedSnippet.title,
        filename,
        content: selectedSnippet.content,
      });

      showNotification(`Gist created! URL: ${result.html_url}`);
    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setIsExporting(false);
    }
  };

  // Get share URL
  const getShareUrl = () => {
    if (!selectedSnippet) return "";
    return `${window.location.origin}/snippets/view/${selectedSnippet.id}`;
  };

  // Handle share
  const handleShare = async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      showNotification("Share link copied!");
    } catch {
      showNotification("Failed to copy link", "error");
    }
  };

  // Empty state
  if (!isCreating && !selectedSnippet) {
    return (
      <div
        className={`flex items-center justify-center h-full ${
          theme === "vs-dark" ? "bg-gray-900" : "bg-gray-50"
        }`}
      >
        <div className="text-center">
          <svg
            className={`w-16 h-16 mx-auto mb-4 ${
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
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
          <h3
            className={`text-lg font-medium ${
              theme === "vs-dark" ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Select a snippet or create a new one
          </h3>
        </div>
      </div>
    );
  }

  const currentContent = isCreating
    ? formData.content
    : selectedSnippet?.content || "";
  const currentLanguage = isCreating
    ? formData.language
    : selectedSnippet?.language || "javascript";

  return (
    <div
      className={`flex flex-col h-full ${theme === "vs-dark" ? "bg-gray-900" : "bg-white"}`}
    >
      {/* Notification */}
      {notification && (
        <div
          className={`absolute top-4 right-4 px-4 py-2 rounded-md shadow-lg z-50 fade-in ${
            notification.type === "error"
              ? "bg-red-500 text-white"
              : "bg-green-500 text-white"
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Editor Header */}
      <div
        className={`flex items-center justify-between p-3 border-b ${
          theme === "vs-dark" ? "border-gray-700" : "border-gray-200"
        }`}
      >
        {isCreating ? (
          <div className="flex items-center gap-3 flex-1">
            <input
              type="text"
              data-testid="snippet-title-input"
              placeholder="Snippet title"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              className="input max-w-xs"
            />
            <select
              data-testid="snippet-language-input"
              value={formData.language}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, language: e.target.value }))
              }
              className="input max-w-[150px]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </option>
              ))}
            </select>
            <input
              type="text"
              data-testid="snippet-tags-input"
              placeholder="Tags (comma-separated)"
              value={formData.tags}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, tags: e.target.value }))
              }
              className="input max-w-xs"
            />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-medium">{selectedSnippet?.title}</h2>
            <span
              className={`text-sm px-2 py-0.5 rounded ${
                theme === "vs-dark"
                  ? "bg-gray-700 text-gray-300"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {selectedSnippet?.language}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {isCreating ? (
            <>
              <button
                onClick={() => setIsCreating(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                data-testid="save-snippet-button"
                className="btn btn-primary"
              >
                Save Snippet
              </button>
            </>
          ) : (
            <>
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
                <span className="ml-1 hidden sm:inline">Copy</span>
              </button>
              <button
                onClick={handleShare}
                className="btn btn-secondary"
                title="Copy share link"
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
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                  />
                </svg>
                <span className="ml-1 hidden sm:inline">Share</span>
              </button>
              <button
                onClick={handleExportGist}
                data-testid="gist-export-button"
                disabled={isExporting}
                className="btn btn-secondary disabled:opacity-50"
                title="Export to GitHub Gist"
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                <span className="ml-1 hidden sm:inline">
                  {isExporting ? "Exporting..." : "Export Gist"}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1" data-testid="monaco-editor-container">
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
            height="100%"
            language={currentLanguage}
            theme={theme}
            value={currentContent}
            onChange={handleEditorChange}
            options={{
              readOnly,
              minimap: { enabled: true },
              fontSize: 14,
              lineNumbers: "on",
              wordWrap: "on",
              automaticLayout: true,
              scrollBeyondLastLine: false,
              tabSize: 2,
              formatOnPaste: true,
              formatOnType: true,
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}

export default CodeEditor;
