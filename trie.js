/**
 * Trie.js — Trie (Prefix Tree) Data Structure
 * O(m) insert and search, where m = word length
 */
class TrieNode {
  constructor() {
    this.children = {};   // char → TrieNode
    this.isEnd = false;   // marks end of a valid word
    this.frequency = 0;   // how common the word is (for ranking)
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
    this.size = 0;
    this.nodeCount = 1; // root
  }

  /**
   * Insert a word into the Trie
   * @param {string} word
   * @param {number} frequency - higher = more common
   */
  insert(word, frequency = 1) {
    let node = this.root;
    for (const ch of word.toLowerCase()) {
      if (!node.children[ch]) {
        node.children[ch] = new TrieNode();
        this.nodeCount++;
      }
      node = node.children[ch];
    }
    if (!node.isEnd) this.size++;
    node.isEnd = true;
    node.frequency = Math.max(node.frequency, frequency);
  }

  /**
   * Check if a word exists exactly in the Trie
   * @param {string} word
   * @returns {boolean}
   */
  search(word) {
    const node = this._traverse(word.toLowerCase());
    return node !== null && node.isEnd;
  }

  /**
   * Check if any word starts with this prefix
   * @param {string} prefix
   * @returns {boolean}
   */
  startsWith(prefix) {
    return this._traverse(prefix.toLowerCase()) !== null;
  }

  /**
   * Traverse to the node for the given prefix/word
   * @private
   */
  _traverse(str) {
    let node = this.root;
    for (const ch of str) {
      if (!node.children[ch]) return null;
      node = node.children[ch];
    }
    return node;
  }

  /**
   * Get all words with the given prefix (prefix search)
   * @param {string} prefix
   * @param {number} limit - max results
   * @returns {Array<{word: string, frequency: number}>}
   */
  getWordsWithPrefix(prefix, limit = 10) {
    const results = [];
    const lp = prefix.toLowerCase();
    const startNode = this._traverse(lp);
    if (!startNode) return results;
    this._dfs(startNode, lp, results, limit);
    // Sort by frequency descending
    results.sort((a, b) => b.frequency - a.frequency);
    return results.slice(0, limit);
  }

  /**
   * DFS to collect all words from a given node
   * @private
   */
  _dfs(node, prefix, results, limit) {
    if (results.length >= limit) return;
    if (node.isEnd) results.push({ word: prefix, frequency: node.frequency });
    for (const [ch, child] of Object.entries(node.children)) {
      if (results.length >= limit) return;
      this._dfs(child, prefix + ch, results, limit);
    }
  }
}

/**
 * Edit Distance (Levenshtein Distance) — spell correction
 * Computes minimum edits (insert/delete/substitute) to transform s1 → s2
 * Uses dynamic programming — O(m×n)
 */
function levenshteinDistance(s1, s2) {
  const m = s1.length, n = s2.length;
  // Create (m+1) × (n+1) DP table
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];          // characters match — no cost
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],     // deletion
          dp[i][j - 1],     // insertion
          dp[i - 1][j - 1]  // substitution
        );
      }
    }
  }
  return dp[m][n];
}

/**
 * Find the closest spell corrections using Levenshtein distance
 * Performs a BFS/DFS over the Trie pruned by max allowed distance
 * @param {Trie} trie
 * @param {string} word - misspelled word
 * @param {number} maxDist - max edit distance allowed
 * @param {number} limit - max corrections to return
 * @returns {Array<{word: string, distance: number, frequency: number}>}
 */
function findSpellingCorrections(trie, word, maxDist = 2, limit = 6) {
  const target = word.toLowerCase();
  const results = [];

  // We do a full traversal and check edit distance
  // For efficiency, we use early termination via prefix-distance bounding
  function dfs(node, current) {
    if (results.length >= limit * 3) return; // collect extra, then trim

    if (node.isEnd) {
      const dist = levenshteinDistance(current, target);
      if (dist <= maxDist) {
        results.push({ word: current, distance: dist, frequency: node.frequency });
      }
    }

    // Prune: if current prefix is already too far from any prefix of target,
    // skip subtree. We compute dist between current and the same-length prefix of target.
    const prefixTarget = target.slice(0, Math.min(current.length, target.length));
    const prefixDist = levenshteinDistance(current.slice(0, prefixTarget.length), prefixTarget);
    if (prefixDist > maxDist + 1) return; // prune

    for (const [ch, child] of Object.entries(node.children)) {
      dfs(child, current + ch);
    }
  }

  dfs(trie.root, '');

  // Sort: first by distance, then by frequency descending
  results.sort((a, b) => a.distance - b.distance || b.frequency - a.frequency);
  return results.slice(0, limit);
}

// Expose globally
window.Trie = Trie;
window.levenshteinDistance = levenshteinDistance;
window.findSpellingCorrections = findSpellingCorrections;
