const GITHUB_API_URL = "https://api.github.com/gists";

// Get token from environment variable (Vite uses VITE_ prefix)
const getGitHubToken = () => {
  return import.meta.env.VITE_GITHUB_TOKEN || "";
};

/**
 * Fetch a public Gist by URL or ID
 * @param {string} gistUrl - Full Gist URL or Gist ID
 * @returns {Promise<Object>} - Gist data
 */
export async function fetchGist(gistUrl) {
  // Extract Gist ID from URL
  let gistId = gistUrl;
  if (gistUrl.includes("gist.github.com")) {
    const parts = gistUrl.split("/");
    gistId = parts[parts.length - 1];
    // Handle URLs with hash (e.g., #file-example-js)
    if (gistId.includes("#")) {
      gistId = gistId.split("#")[0];
    }
  }

  const headers = {
    Accept: "application/vnd.github+json",
  };

  const token = getGitHubToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${GITHUB_API_URL}/${gistId}`, { headers });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        "Gist not found. Make sure the URL is correct and the Gist is public.",
      );
    }
    throw new Error(`Failed to fetch Gist: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Create an anonymous public Gist
 * @param {Object} params - Gist parameters
 * @param {string} params.description - Gist description
 * @param {string} params.filename - Filename with extension
 * @param {string} params.content - File content
 * @returns {Promise<Object>} - Created Gist data
 */
export async function createGist({ description, filename, content }) {
  const headers = {
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };

  const token = getGitHubToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const payload = {
    description: description || "Code Snippet",
    public: true,
    files: {
      [filename]: {
        content: content,
      },
    },
  };

  const response = await fetch(GITHUB_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Failed to create Gist: ${response.statusText}`,
    );
  }

  const data = await response.json();
  return data;
}

/**
 * Parse Gist data into snippet format
 * @param {Object} gistData - Raw Gist API response
 * @param {Function} getLanguageFromExtension - Function to detect language
 * @returns {Object} - Snippet data
 */
export function parseGistToSnippet(gistData, getLanguageFromExtension) {
  const files = Object.values(gistData.files);
  if (files.length === 0) {
    throw new Error("Gist has no files");
  }

  // Use the first file
  const file = files[0];
  const language = getLanguageFromExtension(file.filename);

  return {
    title: gistData.description || file.filename,
    content: file.content || "",
    language: language,
    tags: ["imported", "gist"],
  };
}

export default {
  fetchGist,
  createGist,
  parseGistToSnippet,
};
