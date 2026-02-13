import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";

const STORAGE_KEY = "code_snippets_data";

// Helper to get language extension
const getLanguageExtension = (language) => {
  const extensions = {
    javascript: "js",
    typescript: "ts",
    python: "py",
    java: "java",
    cpp: "cpp",
    c: "c",
    csharp: "cs",
    go: "go",
    rust: "rs",
    ruby: "rb",
    php: "php",
    html: "html",
    css: "css",
    json: "json",
    yaml: "yaml",
    markdown: "md",
    sql: "sql",
    shell: "sh",
    bash: "sh",
    plaintext: "txt",
  };
  return extensions[language?.toLowerCase()] || "txt";
};

// Helper to detect language from extension
const getLanguageFromExtension = (filename) => {
  const ext = filename?.split(".").pop()?.toLowerCase();
  const languages = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    java: "java",
    cpp: "cpp",
    c: "c",
    cs: "csharp",
    go: "go",
    rs: "rust",
    rb: "ruby",
    php: "php",
    html: "html",
    css: "css",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    md: "markdown",
    sql: "sql",
    sh: "shell",
  };
  return languages[ext] || "plaintext";
};

export const useSnippetStore = create(
  persist(
    (set, get) => ({
      snippets: [],
      selectedSnippetId: null,
      searchQuery: "",
      activeTagFilter: null,
      theme: "vs-dark",
      isCreating: false,
      isEditing: false,

      // Actions
      setSnippets: (snippets) => set({ snippets }),

      createSnippet: (snippet) => {
        const newSnippet = {
          id: uuidv4(),
          title: snippet.title || "Untitled Snippet",
          content: snippet.content || "",
          language: snippet.language || "javascript",
          tags: snippet.tags || [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          snippets: [...state.snippets, newSnippet],
          selectedSnippetId: newSnippet.id,
          isCreating: false,
        }));
        return newSnippet;
      },

      updateSnippet: (id, updates) => {
        set((state) => ({
          snippets: state.snippets.map((snippet) =>
            snippet.id === id
              ? { ...snippet, ...updates, updatedAt: new Date().toISOString() }
              : snippet,
          ),
          isEditing: false,
        }));
      },

      deleteSnippet: (id) => {
        set((state) => ({
          snippets: state.snippets.filter((snippet) => snippet.id !== id),
          selectedSnippetId:
            state.selectedSnippetId === id ? null : state.selectedSnippetId,
        }));
      },

      selectSnippet: (id) =>
        set({ selectedSnippetId: id, isCreating: false, isEditing: false }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setActiveTagFilter: (tag) => set({ activeTagFilter: tag }),

      clearTagFilter: () => set({ activeTagFilter: null }),

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === "vs-dark" ? "vs" : "vs-dark",
        }));
      },

      setTheme: (theme) => set({ theme }),

      setIsCreating: (isCreating) => set({ isCreating, isEditing: false }),

      setIsEditing: (isEditing) => set({ isEditing, isCreating: false }),

      // Selectors
      getSelectedSnippet: () => {
        const state = get();
        return (
          state.snippets.find((s) => s.id === state.selectedSnippetId) || null
        );
      },

      getFilteredSnippets: () => {
        const state = get();
        let filtered = [...state.snippets];

        // Apply search filter
        if (state.searchQuery) {
          const query = state.searchQuery.toLowerCase();
          filtered = filtered.filter(
            (snippet) =>
              snippet.title.toLowerCase().includes(query) ||
              snippet.content.toLowerCase().includes(query),
          );
        }

        // Apply tag filter
        if (state.activeTagFilter) {
          filtered = filtered.filter((snippet) =>
            snippet.tags.includes(state.activeTagFilter),
          );
        }

        // Sort by updated date (most recent first)
        filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        return filtered;
      },

      getAllTags: () => {
        const state = get();
        const tagSet = new Set();
        state.snippets.forEach((snippet) => {
          snippet.tags.forEach((tag) => tagSet.add(tag));
        });
        return Array.from(tagSet).sort();
      },

      // Import/Export functions
      importFromBackup: (data) => {
        try {
          const parsed = typeof data === "string" ? JSON.parse(data) : data;
          if (Array.isArray(parsed)) {
            set({ snippets: parsed, selectedSnippetId: null });
            return { success: true };
          }
          return { success: false, error: "Invalid backup format" };
        } catch (error) {
          return { success: false, error: error.message };
        }
      },

      exportToBackup: () => {
        const state = get();
        return JSON.stringify(state.snippets, null, 2);
      },

      // Gist helpers
      getLanguageExtension,
      getLanguageFromExtension,
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        snippets: state.snippets,
        theme: state.theme,
      }),
    },
  ),
);

export default useSnippetStore;
