#include <bits/stdc++.h>
using namespace std;

// Q: A transformation sequence from beginWord to endWord using a dictionary
//    wordList is a sequence beginWord -> s1 -> s2 -> ... -> sk where every
//    adjacent pair differs in exactly one letter, every si is in wordList, and
//    sk == endWord. beginWord does not need to be in wordList. Return the number
//    of words in the SHORTEST such sequence, or 0 if none exists. All words
//    have the same length and consist of lowercase English letters.
//
// Example:
// beginWord = "hit", endWord = "cog",
// wordList = ["hot", "dot", "dog", "lot", "log", "cog"]  ->  5
//   ("hit" -> "hot" -> "dot" -> "dog" -> "cog")
//
// beginWord = "hit", endWord = "cog",
// wordList = ["hot", "dot", "dog", "lot", "log"]  ->  0   ("cog" is not in the list)

/*
    Approach: BFS over words, generating neighbours by changing one letter

    - Picture each word as a vertex, with an edge between two words that differ
      in one letter. The question is the length of the shortest path from
      beginWord to endWord in an unweighted graph - which is exactly what BFS
      answers: the first time BFS pops endWord, it has used the fewest steps.
    - Building the graph explicitly means comparing every pair of words,
      O(N^2 * L). Instead, generate the neighbours of a word on the fly: try
      every position pos and every letter 'a'..'z' there, and keep the results
      that are in the dictionary. That is 26 * L candidates per word, and each
      lookup in an unordered_set is O(L) for hashing.
    - The dictionary set also acts as the visited array: when a word is pushed,
      erase it from the set, so no other word can generate it again. Erasing at
      push time (not at pop time) is what stops the same word being queued
      twice from two different parents on the same level.
    - Each queue entry carries its sequence length; beginWord starts at 1
      because the answer counts words, not steps.
    - If endWord is not in the dictionary, no sequence can end there - return 0
      before doing any work.

    Algorithm Steps
    ----------------
    1. Put wordList into an unordered_set. If endWord is not in it, return 0.
       Erase beginWord from it (in case it is listed) and push (beginWord, 1).
    2. While the queue is not empty, pop (word, length):
         a. if word == endWord, return length;
         b. for each position pos and each letter != the original: set word[pos] = letter;
            if the new word is in the set, push (word, length + 1) and erase it
            from the set. Restore word[pos] after trying all 26 letters.
    3. The queue emptied without reaching endWord: return 0.

    Time Complexity: O(N * L * 26 * L) = O(N * L^2) - each of the N words is
                     popped once and makes 26 * L candidates, each hashed in O(L)
    Space Complexity: O(N * L) - the set and the queue store words of length L
*/
int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
  unordered_set<string> dictionary(wordList.begin(), wordList.end());
  if (dictionary.find(endWord) == dictionary.end()) return 0;  // endWord unreachable by definition

  queue<pair<string, int>> wordQueue;  // (word, number of words in the sequence so far)
  wordQueue.push({beginWord, 1});
  dictionary.erase(beginWord);  // never come back to the start

  while (!wordQueue.empty()) {
    string currentWord = wordQueue.front().first;
    int length = wordQueue.front().second;
    wordQueue.pop();
    if (currentWord == endWord) return length;  // BFS order: the first arrival is the shortest

    for (int pos = 0; pos < currentWord.length(); ++pos) {
      char originalChar = currentWord[pos];  // original character at position pos
      for (char letter = 'a'; letter <= 'z'; ++letter) {
        if (originalChar == letter) continue;  // that would be currentWord itself
        currentWord[pos] = letter;
        if (dictionary.find(currentWord) != dictionary.end()) {
          wordQueue.push({currentWord, length + 1});
          dictionary.erase(currentWord);  // mark visited at push time, so it is queued only once
        }
      }
      currentWord[pos] = originalChar;  // restore before moving to the next position
    }
  }

  return 0;
}

int main() {
  vector<string> wordList = {"hot", "dot", "dog", "lot", "log", "cog"};
  cout << "hit -> cog, wordList = [hot, dot, dog, lot, log, cog]" << endl;
  cout << "length: " << ladderLength("hit", "cog", wordList) << endl;  // 5

  wordList = {"hot", "dot", "dog", "lot", "log"};
  cout << "\nhit -> cog, wordList = [hot, dot, dog, lot, log]" << endl;
  cout << "length: " << ladderLength("hit", "cog", wordList) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: "hit" -> "cog", wordList = [hot, dot, dog, lot, log, cog]
             (L = 3, answer = 5)
    ==========================================================================

      The implicit graph (edges = one letter apart):

              dot --- dog
             /  |      |  \
      hit - hot |      |   cog
             \  |      |  /
              lot --- log

    Tracked state:
      wordQueue  - (word, length) pairs, front on the left
      dictionary - dictionary words not yet queued

    Initial state:
      dictionary = {hot, dot, dog, lot, log, cog}   "cog" is present -> continue
      erase "hit" (not in the set, no change)
      wordQueue  = [(hit,1)]

    --------------------------------------------------------------------------
    pop (hit, 1)   not "cog"
      pos = 0  ?it : ait .. zit                    none in dictionary
      pos = 1  h?t : hat .. hzt   "hot" found      push (hot,2), erase hot
      pos = 2  hi? : hia .. hiz                    none
      wordQueue = [(hot,2)]          dictionary = {dot, dog, lot, log, cog}
    --------------------------------------------------------------------------
    pop (hot, 2)   not "cog"
      pos = 0  ?ot : "dot" found                   push (dot,3), erase dot
                   "lot" found                   push (lot,3), erase lot
      pos = 1  h?t : (hot is skipped: letter == originalChar)    none
      pos = 2  ho? :                               none
      wordQueue = [(dot,3) (lot,3)]  dictionary = {dog, log, cog}
    --------------------------------------------------------------------------
    pop (dot, 3)   not "cog"
      pos = 0  ?ot : hot, lot already erased       none
      pos = 1  d?t :                               none
      pos = 2  do? : "dog" found                   push (dog,4), erase dog
      wordQueue = [(lot,3) (dog,4)]  dictionary = {log, cog}
    --------------------------------------------------------------------------
    pop (lot, 3)   not "cog"
      pos = 0  ?ot : dot, hot already erased       none
      pos = 2  lo? : "log" found                   push (log,4), erase log
      wordQueue = [(dog,4) (log,4)]  dictionary = {cog}
    --------------------------------------------------------------------------
    pop (dog, 4)   not "cog"
      pos = 0  ?og : "cog" found                   push (cog,5), erase cog
                   ("log" already erased)
      pos = 2  do? : dot already erased            none
      wordQueue = [(log,4) (cog,5)]  dictionary = {}
    --------------------------------------------------------------------------
    pop (log, 4)   not "cog"
      every neighbour (cog, dog, lot) is already erased -> nothing pushed
      wordQueue = [(cog,5)]
    --------------------------------------------------------------------------
    pop (cog, 5)   == endWord
    RETURN 5

    Summary table
    | popped | length | pushed          | dictionary after          |
    |--------|-----|-----------------|---------------------|
    | hit    |  1  | hot             | dot dog lot log cog |
    | hot    |  2  | dot, lot        | dog log cog         |
    | dot    |  3  | dog             | log cog             |
    | lot    |  3  | log             | cog                 |
    | dog    |  4  | cog             | -                   |
    | log    |  4  | -               | -                   |
    | cog    |  5  | (target)        | -                   |

    "cog" is a neighbour of both "dog" and "log", but it is queued only once:
    "dog" erased it at push time, so when "log" tries it, the lookup fails.
    That is why the dictionary itself can serve as the visited set. Note this
    also throws away the second shortest path through "log" - fine here, but
    exactly the information Word Ladder II needs to keep.
*/
