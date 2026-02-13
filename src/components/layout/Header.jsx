import { useState, useRef } from "react";
import useSnippetStore from "../../store/snippetStore";
import useDebounce from "../../hooks/useDebounce";
import { useEffect } from "react";

function Header() {
  const {
    theme,
    toggleTheme,
    searchQuery,
    setSearchQuery,
    snippets,
    importFromBackup,
    exportToBackup,
  } = useSnippetStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [gistUrl, setGistUrl] = useState("");
  const [showGistImport, setShowGistImport] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [notification, setNotification] = useState(null);
  const fileInputRef = useRef(null);
  const debouncedSearch = useDebounce(localSearch, 300);

  // Update store when debounced value changes
  useEffect(() => {
    setSearchQuery(debouncedSearch);
  }, [debouncedSearch, setSearchQuery]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle Gist import
  const handleGistImport = async () => {
    if (!gistUrl.trim()) return;

    setIsImporting(true);
    try {
      const { fetchGist, parseGistToSnippet } =
        await import("../../services/gistService");
      const { getLanguageFromExtension, createSnippet } =
        useSnippetStore.getState();

      const gistData = await fetchGist(gistUrl);
      const snippetData = parseGistToSnippet(
        gistData,
        getLanguageFromExtension,
      );
      createSnippet(snippetData);

      setGistUrl("");
      setShowGistImport(false);
      showNotification("Gist imported successfully!");
    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setIsImporting(false);
    }
  };

  // Handle backup export
  const handleBackup = () => {
    const data = exportToBackup();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `snippets-backup-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification("Backup downloaded successfully!");
  };

  // Handle backup restore
  const handleRestore = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = importFromBackup(e.target?.result);
      if (result.success) {
        showNotification("Snippets restored successfully!");
      } else {
        showNotification(result.error || "Failed to restore backup", "error");
      }
    };
    reader.onerror = () => {
      showNotification("Failed to read backup file", "error");
    };
    reader.readAsText(file);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b ${theme === "vs-dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
    >
      {/* Notification */}
      {notification && (
        <div
          className={`absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-4 py-2 rounded-md shadow-lg z-50 fade-in ${
            notification.type === "error"
              ? "bg-red-500 text-white"
              : "bg-green-500 text-white"
          }`}
        >
          {notification.message}
        </div>
      )}

      <div className="px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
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
            <h1 className="text-xl font-bold hidden sm:block">
              Snippet Manager
            </h1>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md">
            <input
              type="text"
              data-testid="search-input"
              placeholder="Search snippets..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="input"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Gist Import Toggle */}
            <button
              onClick={() => setShowGistImport(!showGistImport)}
              className="btn btn-secondary"
              title="Import from Gist"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              <span className="hidden md:inline ml-1">Import</span>
            </button>

            {/* Backup Button */}
            <button
              onClick={handleBackup}
              data-testid="backup-button"
              className="btn btn-secondary"
              title="Backup snippets"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              <span className="hidden md:inline ml-1">Backup</span>
            </button>

            {/* Restore Input */}
            <label
              className="btn btn-secondary cursor-pointer"
              title="Restore from backup"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              <span className="hidden md:inline ml-1">Restore</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleRestore}
                data-testid="restore-input"
                className="hidden"
              />
            </label>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              data-testid="theme-toggle-button"
              className="btn btn-secondary"
              title={
                theme === "vs-dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              {theme === "vs-dark" ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>

            {/* Snippet count */}
            <span
              className={`text-sm ${theme === "vs-dark" ? "text-gray-400" : "text-gray-600"}`}
            >
              {snippets.length} snippets
            </span>
          </div>
        </div>

        {/* Gist Import Form */}
        {showGistImport && (
          <div className="mt-3 flex gap-2 fade-in">
            <input
              type="text"
              data-testid="gist-import-input"
              placeholder="Paste GitHub Gist URL (e.g., https://gist.github.com/user/gistId)"
              value={gistUrl}
              onChange={(e) => setGistUrl(e.target.value)}
              className="input flex-1"
            />
            <button
              onClick={handleGistImport}
              data-testid="gist-import-button"
              disabled={isImporting || !gistUrl.trim()}
              className="btn btn-primary disabled:opacity-50"
            >
              {isImporting ? "Importing..." : "Import Gist"}
            </button>
            <button
              onClick={() => {
                setShowGistImport(false);
                setGistUrl("");
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
