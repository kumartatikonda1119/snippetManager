import useSnippetStore from "../../store/snippetStore";

function Sidebar() {
  const {
    theme,
    getFilteredSnippets,
    getAllTags,
    selectedSnippetId,
    selectSnippet,
    deleteSnippet,
    setIsCreating,
    activeTagFilter,
    setActiveTagFilter,
    clearTagFilter,
  } = useSnippetStore();

  const filteredSnippets = getFilteredSnippets();
  const allTags = getAllTags();

  const getLanguageColor = (language) => {
    const colors = {
      javascript: "bg-yellow-500",
      typescript: "bg-blue-500",
      python: "bg-green-500",
      java: "bg-orange-500",
      cpp: "bg-purple-500",
      go: "bg-cyan-500",
      rust: "bg-orange-600",
      ruby: "bg-red-500",
      php: "bg-indigo-500",
      html: "bg-orange-400",
      css: "bg-blue-400",
      json: "bg-gray-500",
      sql: "bg-blue-600",
      shell: "bg-gray-600",
    };
    return colors[language?.toLowerCase()] || "bg-gray-400";
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;

    return date.toLocaleDateString();
  };

  return (
    <aside
      className={`w-72 flex-shrink-0 border-r overflow-hidden flex flex-col ${
        theme === "vs-dark"
          ? "bg-gray-800 border-gray-700"
          : "bg-white border-gray-200"
      }`}
    >
      {/* Create Button */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setIsCreating(true)}
          data-testid="create-snippet-button"
          className="btn btn-primary w-full"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Snippet
        </button>
      </div>

      {/* Tags Filter */}
      {allTags.length > 0 && (
        <div
          className={`p-3 border-b ${theme === "vs-dark" ? "border-gray-700" : "border-gray-200"}`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide ${
                theme === "vs-dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Tags
            </h3>
            {activeTagFilter && (
              <button
                onClick={clearTagFilter}
                className="text-xs text-blue-500 hover:text-blue-600"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTagFilter(tag)}
                data-testid="snippet-tag"
                className={`tag ${
                  activeTagFilter === tag ? "tag-active" : "tag-default"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Snippets List */}
      <div className="flex-1 overflow-y-auto" data-testid="snippet-list">
        {filteredSnippets.length === 0 ? (
          <div
            className={`p-4 text-center ${theme === "vs-dark" ? "text-gray-400" : "text-gray-500"}`}
          >
            {activeTagFilter
              ? "No snippets match this tag"
              : "No snippets yet. Create one!"}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredSnippets.map((snippet) => (
              <li
                key={snippet.id}
                className={`relative group cursor-pointer transition-colors ${
                  selectedSnippetId === snippet.id
                    ? theme === "vs-dark"
                      ? "bg-gray-700"
                      : "bg-blue-50"
                    : theme === "vs-dark"
                      ? "hover:bg-gray-700/50"
                      : "hover:bg-gray-50"
                }`}
              >
                <div onClick={() => selectSnippet(snippet.id)} className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${getLanguageColor(snippet.language)}`}
                        />
                        <h4 className="text-sm font-medium truncate">
                          {snippet.title}
                        </h4>
                      </div>
                      <p
                        className={`text-xs mt-1 ${
                          theme === "vs-dark"
                            ? "text-gray-400"
                            : "text-gray-500"
                        }`}
                      >
                        {snippet.language} • {formatDate(snippet.updatedAt)}
                      </p>
                      {snippet.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {snippet.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                theme === "vs-dark"
                                  ? "bg-gray-600 text-gray-300"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                          {snippet.tags.length > 3 && (
                            <span className="text-xs text-gray-400">
                              +{snippet.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Delete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSnippet(snippet.id);
                      }}
                      data-testid="delete-snippet-button"
                      className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity ${
                        theme === "vs-dark"
                          ? "hover:bg-red-500/20 text-red-400"
                          : "hover:bg-red-50 text-red-500"
                      }`}
                      title="Delete snippet"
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
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
