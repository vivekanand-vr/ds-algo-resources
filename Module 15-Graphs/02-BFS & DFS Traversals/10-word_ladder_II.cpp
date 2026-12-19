#include <bits/stdc++.h>
using namespace std;

// Q: A transformation sequence from beginWord to endWord using a dictionary
//    wordList is a sequence beginWord -> s1 -> ... -> sk where every adjacent
//    pair differs in exactly one letter, every si is in wordList, and
//    sk == endWord. beginWord does not need to be in wordList. Return ALL the
//    shortest transformation sequences, each as a list of words, in any order;
//    return an empty list if there is none.
//
// Example:
// beginWord = "hit", endWord = "cog",
// wordList = ["hot", "dot", "dog", "lot", "log", "cog"]
//   ->  [["hit", "hot", "dot", "dog", "cog"],
//        ["hit", "hot", "lot", "log", "cog"]]
//
// beginWord = "hit", endWord = "cog",
// wordList = ["hot", "dot", "dog", "lot", "log"]  ->  []   ("cog" is not in the
// list)

/*
    Approach: Level-by-level BFS that records every parent, then backtrack

    - Word Ladder (I) erases a word from the dictionary the moment it is first
      pushed. That finds ONE shortest path, but it throws away the others: if
      "cog" can be reached from both "dog" and "log" on the same level, the
      second edge is never seen.
    - Fix: process the BFS one whole level at a time, and only erase the words
      discovered on a level once the level is finished. Until then, every word
      on the current level can still reach them - so each new word collects ALL
      of its parents from the previous level, stored in parents[word].
    - A word must still be QUEUED only once, though, or the queue blows up.
      levelWords holds the words discovered on this level: the first parent
   queues the word, later parents only add themselves to parents[word].
    - Erasing a finished level's words also guarantees parents only ever point
      one level back: by the time a level is processed, its own words and every
      earlier level's words are gone from the dictionary, so a word can never
      be recorded as the parent of a word on its own level.
    - Stop after the level on which endWord appears (found = true). Every
      shortest path has this length, and the level was still completed, so
      every parent of endWord on that level was recorded.
    - parents now forms a DAG of shortest-path edges pointing backwards. A DFS
      from endWord following parents back to beginWord walks each shortest
      path exactly once; reverse each one to get beginWord first.
    - Searching backwards from endWord (not forwards from beginWord) matters:
      every parent chain from endWord is guaranteed to reach beginWord, so the
      DFS never explores a dead end. A forward DFS would also wander into words
      the BFS reached that do not lead to endWord.

    Algorithm Steps
    ----------------
    1. If beginWord == endWord, return [[beginWord]]. Put wordList into an
       unordered_set; if endWord is not in it, return []. Erase beginWord from
       it and push beginWord into the queue.
    2. While the queue is not empty and found is false, process one level:
         a. levelWords = {}.
         b. For each word popped on this level, for each position pos and each
            letter != word[pos]: if the changed word is in the dictionary,
              - append the original word to parents[changed];
              - if changed is new to levelWords: if it is endWord set found =
   true, otherwise push it. c. Erase every word in levelWords from the
   dictionary.
    3. dfs(word, path): push word onto path. If word == beginWord, add the
       reversed path to the result; otherwise dfs into every parent of word.
       Pop word from path.
    4. Call dfs(endWord, []) and return the result.

    Time Complexity: O(N * L^2 + P * D) - the BFS pops each of the N words once
                     and makes 26 * L candidates hashed in O(L); the
   backtracking writes P shortest paths of D words each (P can be exponential in
   the worst case - it is the size of the output) Space Complexity: O(N * L + E)
   - the dictionary, queue and levelWords hold words of length L, and parents
   holds the E shortest-path edges (plus the output itself)
*/
void dfs(const string& word, const string& beginWord,
         unordered_map<string, vector<string>>& parents, vector<string>& path,
         vector<vector<string>>& ladders) {
  path.push_back(word);
  if (word == beginWord) {
    vector<string> ladder = path;
    reverse(begin(ladder),
            end(ladder));  // path was built from endWord backwards
    ladders.push_back(ladder);
  } else {
    for (const string& parent : parents[word]) {
      dfs(parent, beginWord, parents, path, ladders);
    }
  }

  path.pop_back();  // backtrack
}

vector<vector<string>> findLadders(string beginWord, string endWord,
                                   vector<string>& wordList) {
  if (beginWord == endWord) return {{beginWord}};

  unordered_set<string> dictionary(wordList.begin(), wordList.end());
  vector<vector<string>> ladders;
  if (dictionary.find(endWord) == dictionary.end())
    return ladders;  // endWord unreachable

  queue<string> wordQueue;
  unordered_map<string, vector<string>>
      parents;  // word -> its parents one level back
  wordQueue.push(beginWord);
  dictionary.erase(beginWord);
  bool found = false;

  while (!wordQueue.empty() && !found) {
    int levelSize = wordQueue.size();
    unordered_set<string> levelWords;  // words discovered on this level

    for (int idx = 0; idx < levelSize;
         ++idx) {  // exactly the words of the current level
      string currWord = wordQueue.front();
      wordQueue.pop();
      string parentWord = currWord;
      for (int pos = 0; pos < currWord.length(); ++pos) {
        char originalChar =
            currWord[pos];  // original character at position pos
        for (char letter = 'a'; letter <= 'z'; ++letter) {
          if (originalChar == letter)
            continue;  // that would be currWord itself
          currWord[pos] = letter;
          // still in the dictionary = not on any earlier level, so a valid next
          // step
          if (dictionary.find(currWord) != dictionary.end()) {
            parents[currWord].push_back(
                parentWord);  // record EVERY parent, not just the first

            // .second is true only the first time on this level: queue it just
            // once
            if (levelWords.insert(currWord).second) {
              if (currWord == endWord)
                found = true;  // finish this level, then stop
              else
                wordQueue.push(currWord);
            }
          }
        }
        currWord[pos] =
            originalChar;  // restore before moving to the next position
      }
    }

    // erase only now: until the level ended, every word on it could still be a
    // parent
    for (const string& usedWord : levelWords) {
      dictionary.erase(usedWord);
    }
  }

  vector<string> path;
  dfs(endWord, beginWord, parents, path,
      ladders);  // empty parents[endWord] (never found) -> no paths

  return ladders;
}

void printLadders(const vector<vector<string>>& ladders) {
  if (ladders.empty()) cout << "  (none)" << endl;
  for (const auto& ladder : ladders) {
    cout << "  ";
    for (int idx = 0; idx < ladder.size(); ++idx)
      cout << (idx ? " -> " : "") << ladder[idx];
    cout << endl;
  }
}

int main() {
  vector<string> wordList = {"hot", "dot", "dog", "lot", "log", "cog"};
  cout << "hit -> cog, wordList = [hot, dot, dog, lot, log, cog]" << endl;
  printLadders(findLadders("hit", "cog", wordList));
  // hit -> hot -> dot -> dog -> cog
  // hit -> hot -> lot -> log -> cog

  wordList = {"hot", "dot", "dog", "lot", "log"};
  cout << "\nhit -> cog, wordList = [hot, dot, dog, lot, log]" << endl;
  printLadders(findLadders("hit", "cog", wordList));  // (none)

  return 0;
}

/*
    ==========================================================================
    DRY RUN: "hit" -> "cog", wordList = [hot, dot, dog, lot, log, cog]
             (L = 3, answer = 2 sequences of 5 words)
    ==========================================================================

              dot --- dog
             /  |      |  \
      hit - hot |      |   cog
             \  |      |  /
              lot --- log

    Tracked state:
      wordQueue     - words of the next level, front on the left
      dictionary    - dictionary words not on any finished level
      levelWords - words discovered on the current level
      parents - word -> list of parents one level back

    Initial state:
      dictionary = {hot, dot, dog, lot, log, cog}   "cog" present, erase "hit"
      wordQueue  = [hit]

    ==========================================================================
    PHASE 1: BFS
    --------------------------------------------------------------------------
    Level 1   levelSize = 1
      pop hit
        pos = 1  "hot" in dictionary   parents[hot] = [hit]   new -> push hot
      end of level: erase {hot}
      wordQueue = [hot]          dictionary = {dot, dog, lot, log, cog}
    --------------------------------------------------------------------------
    Level 2   levelSize = 1
      pop hot
        pos = 0  "dot" in dictionary   parents[dot] = [hot]   new -> push dot
               "lot" in dictionary   parents[lot] = [hot]   new -> push lot
      end of level: erase {dot, lot}
      wordQueue = [dot, lot]     dictionary = {dog, log, cog}
    --------------------------------------------------------------------------
    Level 3   levelSize = 2
      pop dot
        pos = 0  hot, lot already erased (earlier levels) -> nothing
        pos = 2  "dog" in dictionary   parents[dog] = [dot]   new -> push dog
      pop lot
        pos = 0  dot, hot already erased -> nothing
        pos = 2  "log" in dictionary   parents[log] = [lot]   new -> push log
      end of level: erase {dog, log}
      wordQueue = [dog, log]     dictionary = {cog}
    --------------------------------------------------------------------------
    Level 4   levelSize = 2
      pop dog
        pos = 0  "cog" in dictionary   parents[cog] = [dog]       new, ==
   endWord
                                                          -> found = true
               "log" erased at the end of level 3 -> not a parent candidate
      pop log
        pos = 0  "cog" STILL in dictionary (this level is not over yet)
                               parents[cog] = [dog, log]  insert fails
                                                          -> not pushed again
      end of level: erase {cog}
      found = true -> stop
    ==========================================================================
    PHASE 2: backtrack from "cog"   (indent = recursion depth)
    --------------------------------------------------------------------------
    dfs(cog)   path = [cog]
      dfs(dog)   path = [cog, dog]
        dfs(dot)   path = [cog, dog, dot]
          dfs(hot)   path = [cog, dog, dot, hot]
            dfs(hit)   path = [cog, dog, dot, hot, hit]   == beginWord
                       add reversed: [hit, hot, dot, dog, cog]
          pop back to [cog, dog]
      dfs(log)   path = [cog, log]
        dfs(lot)   path = [cog, log, lot]
          dfs(hot)   path = [cog, log, lot, hot]
            dfs(hit)   path = [cog, log, lot, hot, hit]   == beginWord
                       add reversed: [hit, hot, lot, log, cog]
    --------------------------------------------------------------------------
    RETURN [[hit, hot, dot, dog, cog], [hit, hot, lot, log, cog]]

    Summary table (parents after the BFS)
    | word | level | parents    |
    |------|-------|------------|
    | hot  |   1   | hit        |
    | dot  |   2   | hot        |
    | lot  |   2   | hot        |
    | dog  |   3   | dot        |
    | log  |   3   | lot        |
    | cog  |   4   | dog, log   |

    The moment that separates this from Word Ladder I is "pop log" on level 4:
    "cog" was already discovered by "dog", but because erasing waits for the
    end of the level, "log" still finds it in the dictionary and gets recorded
    as a second parent. levelWords stops it being queued twice. Erasing at push
    time (as in Word Ladder I) would have lost the whole second sequence.
*/
