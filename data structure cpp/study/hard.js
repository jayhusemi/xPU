import {code,discuss} from './items.js';

export default [
code('17.1', 'Add Without Plus', 'Easy',
  'Return the sum of two signed 32-bit integers using bit operations and control flow only. The mathematical sum fits in int. Assume two’s-complement representation.',
  'For 13 and 7 the first pass gives 10 without carries and 10 in shifted carries. Combining those yields 20.',
  'Which bit operation adds a single column if you ignore its carry?',
  'XOR keeps exactly the columns with one set bit. AND finds those with two, each worth one bit in the next column. Repeat with the carry shifted left; its lowest possible set bit moves up each round. Use unsigned intermediates so shifts and discarded high bits are well defined.',
  'O(w) for w bits', 'O(1)', 'int bitSum(int a, int b)',
  `unsigned x = a, y = b;
while (y != 0) {
    unsigned carry = (x & y) << 1;
    x ^= y;
    y = carry;
}
return static_cast<int>(x);`,
  [[13,7,20],[-8,3,-5],[31,1,32],[-19,19,0],[0,-1,-1]]),

code('17.2', 'Shuffle', 'Medium',
  'Uniformly shuffle a deck of distinct integer card IDs, of any size n. For reproducible tests, draws supplies the independent uniform indices: one from [0, n−1], then [0, n−2], down to [0, 1]. Use each draw to fill the last unfilled position. Return the deck.',
  'Selecting index 1 puts 20 last. Selecting index 1 again puts 40 before it. The last swap moves 10 to index 1.',
  'Include the current end itself among the possible choices.',
  'In Fisher–Yates, exchange a uniformly chosen remaining card with the last card of the active prefix. Shorten that prefix by one. Every permutation specifies exactly one sequence of choices, with probability 1/n × 1/(n−1) × … × 1/2 = 1/n!. The supplied draws stand in for calls to a bounded random generator.',
  'O(n)', 'O(1) extra', 'vector<int> shuffleDeck(vector<int> deck, vector<int> draws)',
  `int next = 0;
for (int end = (int)deck.size() - 1; end > 0; --end) {
    int chosen = draws[next++];
    swap(deck[chosen], deck[end]);
}
return deck;`,
  [[[10,20,30,40],[1,1,0],[30,10,40,20]],[[4,8,9],[2,1],[4,8,9]],[[6,7],[0],[7,6]],[[5],[],[5]]]),

code('17.3', 'Random Set', 'Medium',
  'Sample m of n distinct integers uniformly without replacement in one pass, 0 ≤ m ≤ n. Start with the first m slots. For each subsequent index i, draws[i−m] supplies a uniform independent integer in [0, i]. Replace that slot if it is below m. Return the sample in slot order.',
  'The slots start at [8,3]. Draw 2 skips 5, draw 0 installs 9 and draw 1 installs 4, leaving [9,4].',
  'After seeing i + 1 values, each should have probability m/(i + 1) of being retained.',
  'Reservoir sampling admits the new value on exactly m of the i + 1 draws. An older value was present with probability m/i and survives with probability i/(i + 1), giving the same inclusion chance. Replacement treats all slots symmetrically, preserving uniformity over subsets. Recorded draws make each replacement testable.',
  'O(n)', 'O(m) including the sample', 'vector<int> randomSet(vector<int> values, int m, vector<int> draws)',
  `vector<int> sample(values.begin(), values.begin() + m);
for (int i = m; i < (int)values.size(); ++i) {
    int slot = draws[i - m];
    if (slot < m) sample[slot] = values[i];
}
return sample;`,
  [[[8,3,5,9,4],2,[2,0,1],[9,4]],[[1,4,7],1,[0,2],[4]],[[2,8],2,[],[2,8]],[[3,1],0,[0,1],[]]]),

code('17.4', 'Missing Number', 'Hard',
  'The n entries are distinct members of 0 through n. Find the omitted number in linear time. Treat each entry as opaque: read it only via fetch(i, bit), implemented for the runner as (values[i] >> bit) & 1, with bit 0 the low bit.',
  'Among 0 through 6 the four even numbers are present but there are only two odd numbers. Within the odd group, 1 and 3 remain, so the missing number is 5.',
  'Partition indices by the lowest undecided bit. Which side would have been larger in the complete range?',
  'Before deletion there are either as many low zeros as ones or one more zero. Thus zeros ≤ ones after deletion means a zero is missing. Record that bit and keep just its group. Once the fixed low bits are removed, the full group again starts at zero and is consecutive. Each round keeps at most half the indices, so the bit reads form a geometric series.',
  'O(n)', 'O(n)', 'int missingByBits(vector<int> values)',
  `auto fetch = [&](int i, int bit) {
    return (values[i] >> bit) & 1;
};
vector<int> indices(values.size());
iota(indices.begin(), indices.end(), 0);
int answer = 0;
for (int bit = 0; !indices.empty(); ++bit) {
    vector<int> group[2];
    for (int i : indices) group[fetch(i, bit)].push_back(i);
    int missing = group[0].size() > group[1].size();
    answer |= missing << bit;
    indices.swap(group[missing]);
}
return answer;`,
  [[[6,3,2,0,1,4],5],[[3,1,2],0],[[1,0,3,2],4],[[],0],[[0,2,4,1],3]]),

code('17.5', 'Letters and Numbers', 'Medium',
  'Given a string of ASCII letters and digits, return its longest contiguous substring containing equally many letters and digits. Choose the leftmost tie, or the empty string if no nonempty match exists.',
  'In “ab7c21z”, the first six characters have three letters and three digits. The last six also balance, but start later.',
  'Assign letters +1 and digits −1. What does a repeated running total tell you?',
  'Record the earliest prefix length for each total, including length zero for total zero. Equal totals enclose a balanced slice. An earlier left boundary always gives a longer slice for that right boundary, so never overwrite the first occurrence. Update only on a strict improvement.',
  'O(n) average', 'O(n)', 'string balancedRun(string text)',
  `unordered_map<int, int> first{{0, 0}};
int balance = 0, start = 0, length = 0;
for (int end = 1; end <= (int)text.size(); ++end) {
    balance += isdigit(text[end - 1]) ? -1 : 1;
    auto it = first.emplace(balance, end).first;
    if (end - it->second > length) {
        start = it->second;
        length = end - start;
    }
}
return text.substr(start, length);`,
  [['ab7c21z','ab7c21'],['555aB','55aB'],['NoDigits',''],['A9','A9'],['','']]),

code('17.6', 'Count of 2s', 'Hard',
  'Count all occurrences of the decimal digit 2 when writing every integer from 0 through a nonnegative int n, inclusive. Count repeated digits separately. Return a 64-bit total.',
  'Through 123, twelve full tens and the final 122 give 13 ones-place hits. The tens place contributes ten from 20–29 and four from 120–123, for 27 in all.',
  'At place value p, the digit repeats in cycles of 10p. Count full cycles and the last partial cycle separately.',
  'Each full cycle contributes p copies. In the partial cycle, a current digit below 2 contributes none; above 2 it contributes all p. At exactly 2 the low suffix counts from zero through n mod p, so add that remainder plus one. Use wide place values even when n fits in int.',
  'O(log(n + 1))', 'O(1)', 'long long countTwos(int n)',
  `long long total = 0;
for (long long p = 1; p <= n; p *= 10) {
    long long high = n / (10 * p);
    int digit = (n / p) % 10;
    total += high * p;
    if (digit > 2) total += p;
    if (digit == 2) total += n % p + 1;
}
return total;`,
  [[123,27],[0,0],[2,1],[222,69],[999,300],[2000000000,1800000001]]),

code('17.7', 'Baby Names', 'Medium',
  'Distinct names have positive frequencies in a parallel counts array. Read aliases in disjoint pairs (0 and 1, 2 and 3, …) of equivalent spellings, even if a spelling has no count. Merge transitively. Return “name:total” for each group with a count, using its lexicographically smallest spelling and sorting by that name.',
  'Mia and Mya connect through the uncounted spelling Maia. Their 4 and 7 become Maia:11, and Nora stays separate.',
  'Think of spellings as vertices. An uncounted spelling can still connect two counted ones.',
  'Build an undirected graph with edges in both directions. From each unseen counted name, visit its entire component once, accumulating counts and tracking the smallest spelling. Mark names when pushing them to avoid duplicate work on cycles. An ordered map emits representatives in name order.',
  'O(V + E + G log G) average for bounded names, G groups', 'O(V + E)',
  'vector<string> babyNames(vector<string> names, vector<int> counts, vector<string> aliases)',
  `unordered_map<string, vector<string>> graph;
unordered_map<string, long long> frequency;
for (int i = 0; i < (int)names.size(); ++i)
    frequency[names[i]] = counts[i];
for (int i = 0; i < (int)aliases.size(); i += 2) {
    graph[aliases[i]].push_back(aliases[i + 1]);
    graph[aliases[i + 1]].push_back(aliases[i]);
}
unordered_set<string> seen;
map<string, long long> groups;
for (const string& name : names) {
    if (!seen.insert(name).second) continue;
    vector<string> pending{name};
    string smallest = name;
    long long total = 0;
    while (!pending.empty()) {
        string current = pending.back();
        pending.pop_back();
        smallest = min(smallest, current);
        total += frequency[current];
        for (const string& other : graph[current])
            if (seen.insert(other).second) pending.push_back(other);
    }
    groups[smallest] = total;
}
vector<string> result;
for (const auto& [name, total] : groups)
    result.push_back(name + ":" + to_string(total));
return result;`,
  [[['Mya','Nora','Mia'],[7,2,4],['Mia','Maia','Maia','Mya'],['Maia:11','Nora:2']],
   [['Zoe','Zoi'],[2,5],['Zoe','Zoi','Zoi','Zoe','Ana','Anna'],['Zoe:7']],
   [['Rue','Bea'],[3,6],[],['Bea:6','Rue:3']],[[],[],['Eli','Ely'],[]]]),

code('17.8', 'Circus Tower', 'Hard',
  'Each person is a pair [height, weight]. Return the maximum number who can form a tower if each person above another must be strictly shorter and strictly lighter. Each person may be used once.',
  'From top to bottom [4,2], [5,3], [6,5] fit. Both people of height 5 cannot appear together.',
  'Sort by height. Which order of equal heights stops a strictly increasing weight subsequence from using both?',
  'Sort heights upward but weights downward within each tied height. Now any strictly increasing weight subsequence also has strictly increasing heights. Keep the smallest possible ending weight for each length. Replace the first tail at least as heavy as the current weight, or extend the array when all are smaller.',
  'O(n log n)', 'O(n)', 'int towerHeight(vector<vector<int>> people)',
  `sort(people.begin(), people.end(), [](const auto& a, const auto& b) {
    if (a[0] != b[0]) return a[0] < b[0];
    return a[1] > b[1];
});
vector<int> tails;
for (const auto& person : people) {
    int weight = person[1];
    auto it = lower_bound(tails.begin(), tails.end(), weight);
    if (it == tails.end()) tails.push_back(weight);
    else *it = weight;
}
return tails.size();`,
  [[[[5,4],[6,5],[4,2],[5,3]],3],[[[1,6],[2,6],[3,6]],1],[[[3,8],[1,9],[2,7],[4,10]],3],[[],0]]),

code('17.9', 'Kth Multiple', 'Medium',
  'Return the k-th smallest distinct positive integer expressible as 3^a · 5^b · 7^c for nonnegative integers a, b, c. Rank 1 is 1. Assume 1 ≤ k ≤ 1000.',
  'After seven distinct terms the last is 21. The next candidates are 3 × 9, 5 × 5 and 7 × 5. Their minimum, 25, takes rank 8.',
  'Merge three sorted streams obtained by multiplying earlier answers by 3, 5 and 7.',
  'Seed the sequence with 1. Each cursor points to the earliest term whose scaled value has not been emitted. Append the minimum of the three candidates. Advance every cursor tied at that minimum: otherwise a product such as 35 would be repeated. Every valid value above 1 has a smaller predecessor in one stream.',
  'O(k)', 'O(k)', 'long long kthMultiple(int k)',
  `vector<long long> sequence{1};
int a = 0, b = 0, c = 0;
while ((int)sequence.size() < k) {
    long long x = 3 * sequence[a];
    long long y = 5 * sequence[b];
    long long z = 7 * sequence[c];
    long long next = min({x, y, z});
    sequence.push_back(next);
    if (x == next) ++a;
    if (y == next) ++b;
    if (z == next) ++c;
}
return sequence.back();`,
  [[8,25],[1,1],[10,35],[11,45],[15,81]]),

code('17.10', 'Majority Element', 'Easy',
  'Given an array of positive integers, find the value that occurs strictly more than half the time, or return −1 if none exists. Use linear time and constant auxiliary space.',
  'Four of the seven values are 6. Pairing off different values can remove at most three of those copies.',
  'Cancel pairs of unequal values. A true majority cannot be canceled completely.',
  'Maintain a candidate and a count of its uncanceled copies. A different value spends one copy; a zero balance allows the next item to become the candidate. The survivor is only a possibility, so count it in a second pass and require more than floor(n/2).',
  'O(n)', 'O(1)', 'int majority(vector<int> values)',
  `int candidate = -1, balance = 0;
for (int x : values) {
    if (balance == 0) candidate = x;
    balance += x == candidate ? 1 : -1;
}
int copies = count(values.begin(), values.end(), candidate);
return copies > (int)values.size() / 2 ? candidate : -1;`,
  [[[6,2,4,6,6,3,6],6],[[8,7,8,7],-1],[[3,9,4],-1],[[42],42],[[],-1]]),

code('17.11', 'Word Distance', 'Medium',
  'Index a file given as a sequence of case-sensitive words. Read queries in disjoint pairs (0 and 1, 2 and 3, …). For each pair find the minimum absolute difference of two distinct positions holding those words. Adjacent positions have distance 1. Return answers in order, using −1 if either occurrence is unavailable.',
  '“oak” occurs at 0 and 3, and “fir” at 2 and 5. Their closest positions are 3 and 2. The two oaks are three positions apart.',
  'Keep a sorted list of positions per word so subsequent queries can skip unrelated words.',
  'Append positions during one left-to-right scan. For two distinct words, compare the current positions and advance the smaller: keeping it against a still larger position cannot improve the gap. For the same word, check consecutive occurrences only. Use lookup without insertion so absent queries do not grow the index.',
  'O(n) indexing, O(a + b) per query on a and b occurrences, average for bounded words', 'O(n) extra',
  'vector<int> wordDistances(vector<string> words, vector<string> queries)',
  `unordered_map<string, vector<int>> positions;
for (int i = 0; i < (int)words.size(); ++i)
    positions[words[i]].push_back(i);
vector<int> result;
for (int q = 0; q < (int)queries.size(); q += 2) {
    auto x = positions.find(queries[q]);
    auto y = positions.find(queries[q + 1]);
    int best = INT_MAX;
    if (x != positions.end() && y != positions.end()) {
        const auto& a = x->second;
        const auto& b = y->second;
        if (x == y) {
            for (int i = 1; i < (int)a.size(); ++i)
                best = min(best, a[i] - a[i - 1]);
        } else {
            size_t i = 0, j = 0;
            while (i < a.size() && j < b.size()) {
                best = min(best, abs(a[i] - b[j]));
                if (a[i] < b[j]) ++i;
                else ++j;
            }
        }
    }
    result.push_back(best == INT_MAX ? -1 : best);
}
return result;`,
  [[['oak','ash','fir','oak','elm','fir'],['oak','fir','oak','oak'],[1,3]],
   [['a','b','c','d'],['d','a','b','b','a','z'],[3,-1,-1]],
   [[],['one','two'],[-1]],[['x','x','x'],['x','x'],[1]]]),

code('17.12', 'BiNode', 'Hard',
  'Rewire a binary search tree in place as a sorted doubly linked list. Use the runner’s TreeNode as a two-link node: left becomes previous and right becomes next. End links must be null. To test both directions, return [forward values, backward values] by walking the resulting list. Inputs use level order with null for missing children.',
  'The inorder neighbors of 7 are 4 and 8. Linking them produces 2, 4, 7, 8, 9 from the head and the reverse from the tail.',
  'At each inorder visit, the last node visited is exactly the predecessor you need.',
  'Descend left, then set the current node’s left link to the old tail and the old tail’s right link to the current node. The first visit sets the head. Preserve the original right subtree before moving on. The recursive stack tracks unfinished subtrees; no list nodes are allocated. Walk both ways only to serialize the result.',
  'O(n)', 'O(h) stack, excluding output', 'vector<vector<int>> biNode(TreeNode* root)',
  `TreeNode *head = nullptr, *tail = nullptr;
function<void(TreeNode*)> link = [&](TreeNode* node) {
    if (!node) return;
    TreeNode* right = node->right;
    link(node->left);
    node->left = tail;
    if (tail) tail->right = node;
    else head = node;
    tail = node;
    link(right);
};
link(root);
vector<vector<int>> result(2);
for (auto p = head; p; p = p->right) result[0].push_back(p->val);
for (auto p = tail; p; p = p->left) result[1].push_back(p->val);
return result;`,
  [[[7,4,9,2,null,8],[[2,4,7,8,9],[9,8,7,4,2]]],[[3,null,5,null,6],[[3,5,6],[6,5,3]]],[[1],[[1],[1]]],[[],[[],[]]]]),

code('17.13', 'Re-Space', 'Hard',
  'Insert spaces into lowercase English text to minimize letters outside dictionary words. At each position, among optimal choices prefer a known word over one unknown letter, then prefer the longest such word. Merge consecutive unknown letters into one token. Return tokens joined by single spaces. Dictionary words are nonempty.',
  'Taking “rainy” would strand “ak”. Choosing “rain” leaves the complete word “yak”, so only the leading “zz” is unknown.',
  'For every suffix, compare skipping one letter with taking each dictionary word that starts there.',
  'Build a trie so all matches at a position share one walk. Work backward: the default cost is one plus the next suffix cost. A terminal trie node lets you jump to a later suffix without penalty. Accept equal costs as matches grow longer. Store the chosen length, using zero for an unknown letter, then replay the decisions to recover spaces.',
  'O(D + nL) for D dictionary letters and maximum word length L ≥ 1', 'O(D + n)',
  'string reSpace(string text, vector<string> dictionary)',
  `struct Node {
    int next[26]{};
    bool word = false;
};
vector<Node> trie(1);
for (const string& word : dictionary) {
    int node = 0;
    for (char ch : word) {
        int c = ch - 'a';
        if (!trie[node].next[c]) {
            trie[node].next[c] = trie.size();
            trie.emplace_back();
        }
        node = trie[node].next[c];
    }
    trie[node].word = true;
}
int n = text.size();
vector<int> cost(n + 1), take(n);
for (int i = n - 1; i >= 0; --i) {
    cost[i] = 1 + cost[i + 1];
    int node = 0;
    for (int j = i; j < n; ++j) {
        node = trie[node].next[text[j] - 'a'];
        if (!node) break;
        if (trie[node].word && cost[j + 1] <= cost[i]) {
            cost[i] = cost[j + 1];
            take[i] = j - i + 1;
        }
    }
}
string result;
for (int i = 0; i < n; ) {
    int start = i;
    if (take[i]) i += take[i];
    else while (i < n && !take[i]) ++i;
    if (start) result += ' ';
    result.append(text, start, i - start);
}
return result;`,
  [['zzrainyak',['rainy','rain','yak'],'zz rain yak'],['abcd',['a','bcd','ab','cd'],'ab cd'],
   ['mystery',[],'mystery'],['aba',['ab','ba'],'ab a'],['',['go'],'']]),

code('17.14', 'Smallest K', 'Medium',
  'Return the k smallest entries of an integer array in nondecreasing order. Keep repeated values as separate entries. Assume 0 ≤ k ≤ n. Use at most O(k) extra storage.',
  'Both copies of −2 count, and 1 is the next smallest, so the three selected entries are [−2,−2,1].',
  'When keeping just k entries, which of them should a smaller arrival evict?',
  'Use a max-heap holding the k smallest values seen so far. Push each arrival and remove the largest whenever the size exceeds k. A removed value already has k alternatives no larger than itself. Pop the survivors into the answer from back to front to obtain ascending order.',
  'O(n log(k + 1)) for k > 0', 'O(k)', 'vector<int> smallestK(vector<int> values, int k)',
  `if (k == 0) return {};
priority_queue<int> keep;
for (int x : values) {
    keep.push(x);
    if ((int)keep.size() > k) keep.pop();
}
vector<int> answer(k);
for (int i = k - 1; i >= 0; --i) {
    answer[i] = keep.top();
    keep.pop();
}
return answer;`,
  [[[7,-2,5,1,-2,3],3,[-2,-2,1]],[[4,2,4],3,[2,4,4]],[[9,8],0,[]],[[8,7,2,2],1,[2]]]),

code('17.15', 'Longest Word', 'Medium',
  'From a list of nonempty lowercase words, return the longest word that splits into at least two shorter words from the list. Pieces may be reused. Prefer the lexicographically smallest tie; return an empty string if none qualifies.',
  '“sunflowerpot” splits into sun, flower and pot. It is longer than the also valid “sunflower”.',
  'For a candidate, mark each prefix boundary reachable using whole pieces. Do not allow the direct jump from start to end.',
  'Hash the vocabulary. For each candidate, start with the empty prefix reachable. From every reachable boundary, try ending a piece at each later position and mark successful endpoints. Skipping the whole candidate as a single piece prevents self-matches, including duplicate entries. Substring construction and hashing each take time proportional to the piece length.',
  'O(nL³) average for n words of length at most L', 'O(nL)',
  'string longestWord(vector<string> words)',
  `unordered_set<string> dictionary(words.begin(), words.end());
string best;
for (const string& word : words) {
    int n = word.size();
    vector<bool> reachable(n + 1);
    reachable[0] = true;
    for (int i = 0; i < n; ++i) {
        if (!reachable[i]) continue;
        for (int end = i + 1; end <= n; ++end) {
            if (i == 0 && end == n) continue;
            if (dictionary.count(word.substr(i, end - i)))
                reachable[end] = true;
        }
    }
    if (reachable[n] && (word.size() > best.size() ||
        (word.size() == best.size() && word < best)))
        best = word;
}
return best;`,
  [[['sunflowerpot','pot','sun','flower','sunflower'],'sunflowerpot'],
   [['go','gogo','no','nono'],'gogo'],[['fog','fog','wind'],''],[['a','bc','ab','abc'],'abc']]),

code('17.16', 'The Masseuse', 'Medium',
  'A fixed schedule contains consecutive appointment lengths, each a positive multiple of 15 minutes. Taking two consecutive requests would leave no break. Return the most minutes you can accept without taking neighbors. The total fits in int.',
  'Taking 45 and 60 yields 105 minutes. The tempting 90-minute request blocks both neighbors.',
  'If you take the current request, which prefix is still available?',
  'For each prefix either skip its last request and keep the preceding optimum, or take it and add its duration to the optimum two positions back. These exhaust the possibilities. Keep only those two prefix totals, both initially zero, and shift them after each decision.',
  'O(n)', 'O(1)', 'int bookedMinutes(vector<int> requests)',
  `int twoBack = 0, previous = 0;
for (int minutes : requests) {
    int best = max(previous, twoBack + minutes);
    twoBack = previous;
    previous = best;
}
return previous;`,
  [[[45,90,60],105],[[15,60,30,75,15],135],[[120],120],[[],0]]),

code('17.17', 'Multi Search', 'Hard',
  'Given lowercase English text and nonempty lowercase patterns, return one list of zero-based match starts per pattern in input order. Include overlaps and repeated patterns. Each list must be ascending.',
  '“ana” starts at 1 and 3 in “banana”, and “na” starts at 2 and 4. No start spells “band”.',
  'Patterns with the same prefix can share the same scan from each start.',
  'Build a trie of patterns. A terminal stores every pattern index ending there, even when the node also has children. From each text position walk until the first missing edge. Emit that start at each terminal along the way, then continue to catch longer patterns. Starting a walk at every position preserves overlaps.',
  'O(P + nL + R) for P pattern letters, maximum length L ≥ 1 and R hits', 'O(P + R)',
  'vector<vector<int>> multiSearch(string text, vector<string> patterns)',
  `struct Node {
    int next[26]{};
    vector<int> ends;
};
vector<Node> trie(1);
for (int i = 0; i < (int)patterns.size(); ++i) {
    int node = 0;
    for (char ch : patterns[i]) {
        int c = ch - 'a';
        if (!trie[node].next[c]) {
            trie[node].next[c] = trie.size();
            trie.emplace_back();
        }
        node = trie[node].next[c];
    }
    trie[node].ends.push_back(i);
}
vector<vector<int>> hits(patterns.size());
for (int start = 0; start < (int)text.size(); ++start) {
    int node = 0;
    for (int j = start; j < (int)text.size(); ++j) {
        node = trie[node].next[text[j] - 'a'];
        if (!node) break;
        for (int id : trie[node].ends) hits[id].push_back(start);
    }
}
return hits;`,
  [['banana',['ana','na','band'],[[1,3],[2,4],[]]],['aaa',['a','aa','aa'],[[0,1,2],[0,1],[0,1]]],
   ['',['red'],[[]]],['star',['star','stars','st'],[[0],[],[0]]]]),

code('17.18', 'Shortest Supersequence', 'Hard',
  'Find the shortest contiguous window in values that contains every member of the distinct integer list required, in any order. Return inclusive zero-based [left, right], choosing the earliest tie. Return [] if required is empty or no window works.',
  'The window at indices 3 through 5 contains 4, 9 and 2. No two positions could cover three distinct requirements.',
  'Track how many required values currently have at least one occurrence. A duplicate should not increase that number.',
  'Expand the right boundary and count only required values. When the window covers every requirement, record it and move the left boundary until a required count hits zero. No discarded left boundary can improve with a later end. Only replace the answer for a shorter window, preserving the earliest tie.',
  'O(n + k) average', 'O(k) for k requirements',
  'vector<int> shortestCover(vector<int> values, vector<int> required)',
  `if (required.empty()) return {};
unordered_map<int, int> counts;
for (int x : required) counts[x] = 0;
int left = 0, missing = required.size();
vector<int> best;
for (int right = 0; right < (int)values.size(); ++right) {
    auto in = counts.find(values[right]);
    if (in != counts.end() && ++in->second == 1) --missing;
    while (!missing) {
        if (best.empty() || right - left < best[1] - best[0])
            best = {left, right};
        auto out = counts.find(values[left++]);
        if (out != counts.end() && --out->second == 0) ++missing;
    }
}
return best;`,
  [[[2,8,8,4,9,2,7],[2,4,9],[3,5]],[[5,5,8,5],[5,8],[1,2]],[[7,8],[3],[]],[[1,2],[],[]],[[9,2,9],[9],[0,0]]]),

code('17.19', 'Missing Two', 'Hard',
  'An unordered list contains every integer from 1 through n exactly once except for either one or two omissions. Given n and the list, return the missing values in increasing order. Use linear time and constant extra storage. Assume n ≤ 10⁷.',
  'Of the numbers 1 through 7, only 2 and 6 are absent. Their XOR is 4, a bit that separates them into different groups.',
  'XOR cancels paired values. If two values remain, any set bit in their XOR distinguishes them.',
  'XOR the full range with the input. A single missing value is the result. For two, isolate the lowest differing bit and repeat the cancellation only among numbers carrying that bit. This yields exactly one missing number. XOR it out of the combined result to get the other, then order them.',
  'O(n)', 'O(1)', 'vector<int> missingNumbers(int n, vector<int> values)',
  `int combined = 0;
for (int i = 1; i <= n; ++i) combined ^= i;
for (int x : values) combined ^= x;
if ((int)values.size() == n - 1) return {combined};
int mask = combined & -combined;
int a = 0;
for (int i = 1; i <= n; ++i)
    if (i & mask) a ^= i;
for (int x : values)
    if (x & mask) a ^= x;
int b = combined ^ a;
return {min(a, b), max(a, b)};`,
  [[7,[5,1,4,7,3],[2,6]],[5,[4,2,1,5],[3]],[2,[],[1,2]],[6,[2,3,4,5],[1,6]]]),

code('17.20', 'Continuous Median', 'Hard',
  'Treat the integer array as an arriving stream. After each insertion report the median so far, averaging the two middle numbers for even lengths. Return all reports in arrival order without using future entries.',
  'After 8 and 1 the middle pair averages to 4.5. Adding 6 puts it in the middle, and adding 2 makes 2 and 6 the middle pair.',
  'Keep the smaller half in a max-heap and the larger half in a min-heap.',
  'Route each number by comparing it with the largest lower value. Rebalance by moving one boundary element so the lower heap has the same size as the upper heap or one extra. The roots now expose exactly the needed middle values. Convert before adding to avoid overflowing int.',
  'O(log n) per insertion, O(1) per report', 'O(n)', 'vector<double> runningMedians(vector<int> stream)',
  `priority_queue<int> lower;
priority_queue<int, vector<int>, greater<int>> upper;
vector<double> result;
for (int x : stream) {
    if (lower.empty() || x <= lower.top()) lower.push(x);
    else upper.push(x);
    if (lower.size() > upper.size() + 1) {
        upper.push(lower.top());
        lower.pop();
    } else if (upper.size() > lower.size()) {
        lower.push(upper.top());
        upper.pop();
    }
    double median = lower.top();
    if (lower.size() == upper.size())
        median = (median + upper.top()) / 2.0;
    result.push_back(median);
}
return result;`,
  [[[8,1,6,2],[8,4.5,6,4]],[[-3,-7,-3,0],[-3,-5,-3,-3]],[[2147483647,2147483645],[2147483647,2147483646]],[[],[]]]),

code('17.21', 'Volume of Histogram', 'Hard',
  'Nonnegative heights describe adjacent unit-width bars. With open ends, how many unit squares of water can remain between bars after rain? Return the total as a 64-bit integer.',
  'Between heights 4 and 5, the three inner columns hold 3, 1 and 4 units below level 4. The final bar cannot trap water to its right.',
  'Water at a column is limited by the smaller of the tallest walls on each side.',
  'Keep running wall heights at the two ends of the unprocessed interval. Advance the side with the lower wall: the other wall is already high enough to support that level. A taller new bar raises its own wall and contributes zero; a shorter one contributes the gap. Every column is settled once.',
  'O(n)', 'O(1)', 'long long waterVolume(vector<int> heights)',
  `int left = 0, right = (int)heights.size() - 1;
int lowWall = 0, highWall = 0;
long long volume = 0;
while (left <= right) {
    if (lowWall <= highWall) {
        lowWall = max(lowWall, heights[left]);
        volume += lowWall - heights[left++];
    } else {
        highWall = max(highWall, heights[right]);
        volume += highWall - heights[right--];
    }
}
return volume;`,
  [[[4,1,3,0,5,2],8],[[1,2,4,9],0],[[3,0,2,0,3],7],[[5,0,1],1],[[],0]]),

code('17.22', 'Word Transformer', 'Hard',
  'Given a dictionary of lowercase English words of the same positive length and two entries start and goal, return a shortest chain including both endpoints. Each step changes exactly one letter and must remain in the dictionary. Among shortest chains prefer the lexicographically smallest sequence of words. Return [] if impossible.',
  'All four letters of “cold” must change to reach “warm”. Both “cold → cord → card → ward → warm” and “cold → wold → word → worm → warm” take four edits. The first chain wins alphabetically.',
  'Treat dictionary entries as vertices. Generate neighbors by substituting each possible letter in turn.',
  'Use breadth-first search, enqueuing neighbors in alphabetical order. The queue processes paths by length, then lexicographic order within each length. Mark words on discovery and remember their first parent so a later path cannot replace a better one. Trace the goal back to the start and reverse the chain.',
  'O(NL² log(L + 1)) average for N words of length L, fixed alphabet', 'O(NL + L²)',
  'vector<string> transformWords(string start, string goal, vector<string> words)',
  `unordered_set<string> unused(words.begin(), words.end());
unused.erase(start);
unordered_map<string, string> parent;
queue<string> pending;
pending.push(start);
while (!pending.empty()) {
    string word = pending.front();
    pending.pop();
    if (word == goal) {
        vector<string> path{goal};
        while (path.back() != start) path.push_back(parent.at(path.back()));
        reverse(path.begin(), path.end());
        return path;
    }
    vector<string> neighbors;
    string next = word;
    for (int i = 0; i < (int)word.size(); ++i) {
        for (char ch = 'a'; ch <= 'z'; ++ch) {
            next[i] = ch;
            if (unused.erase(next)) neighbors.push_back(next);
        }
        next[i] = word[i];
    }
    sort(neighbors.begin(), neighbors.end());
    for (const string& neighbor : neighbors) {
        parent[neighbor] = word;
        pending.push(neighbor);
    }
}
return {};`,
  [['cold','warm',['cold','gold','goad','ward','warm','cord','card','word','gord','worm','wald','wold'],['cold','cord','card','ward','warm']],
   ['red','sky',['red','rid','sky'],[]],['day','day',['day'],['day']],['ice','ace',['ace','ice'],['ice','ace']]]),

code('17.23', 'Max Black Square', 'Hard',
  'A square image is given as strings of 1 (black) and 0 (white). Find the largest square with an entirely black outline; its interior is unrestricted. Return [top row, left column, side] with zero-based coordinates. Prefer the topmost, then leftmost tie. Return [] if there is no black pixel.',
  'The first three rows and columns outline a 3-by-3 square. The white pixel in its center does not matter, but the white last column rules out side 4.',
  'Precompute how far black pixels continue to the right and downward from each cell.',
  'Fill two run-length tables from bottom right, extending the neighbor’s run by one at each black cell. For a candidate side s, check the horizontal runs at both left corners and vertical runs at both top corners. All four must reach s. Search by decreasing side and then row-major order so the first success wins every tie.',
  'O(n³)', 'O(n²)', 'vector<int> blackSquare(vector<string> image)',
  `int n = image.size();
vector<vector<int>> right(n + 1, vector<int>(n + 1));
auto down = right;
for (int r = n - 1; r >= 0; --r) {
    for (int c = n - 1; c >= 0; --c) {
        if (image[r][c] == '0') continue;
        right[r][c] = 1 + right[r][c + 1];
        down[r][c] = 1 + down[r + 1][c];
    }
}
for (int s = n; s > 0; --s) {
    for (int r = 0; r + s <= n; ++r) {
        for (int c = 0; c + s <= n; ++c) {
            if (right[r][c] >= s && right[r + s - 1][c] >= s &&
                down[r][c] >= s && down[r][c + s - 1] >= s)
                return {r, c, s};
        }
    }
}
return {};`,
  [[['1110','1010','1110','0000'],[0,0,3]],[['000','011','011'],[1,1,2]],[['01','10'],[0,1,1]],[['00','00'],[]]]),

code('17.24', 'Max Submatrix', 'Hard',
  'Find the nonempty axis-aligned rectangle of maximum sum in a nonempty square integer matrix. Return [sum, top, left, bottom, right] with inclusive zero-based bounds. Break ties by the lexicographically smallest coordinate tuple. Assume every rectangle sum fits in int.',
  'Rows 0–1 and columns 1–2 contribute 3 + 2 + 4 − 1 = 8. Including the first column or the last row lowers that total.',
  'Fix two row boundaries. If each column is collapsed to a sum, what one-dimensional problem remains?',
  'For each top row, lower the bottom one step at a time and add that row into a column-sum array. Run Kadane’s algorithm on each band: restart only after a negative running sum, since zero keeps the earlier left edge. Initialize from an actual cell to handle all-negative matrices. Compare tied coordinates explicitly.',
  'O(n³)', 'O(n)', 'vector<int> maxSubmatrix(vector<vector<int>> matrix)',
  `int n = matrix.size();
int best = matrix[0][0];
array<int, 4> bounds{0, 0, 0, 0};
for (int top = 0; top < n; ++top) {
    vector<int> sums(n);
    for (int bottom = top; bottom < n; ++bottom) {
        int running = 0, left = 0;
        for (int right = 0; right < n; ++right) {
            sums[right] += matrix[bottom][right];
            if (running < 0) {
                running = 0;
                left = right;
            }
            running += sums[right];
            array<int, 4> here{top, left, bottom, right};
            if (running > best || (running == best && here < bounds)) {
                best = running;
                bounds = here;
            }
        }
    }
}
return {best, bounds[0], bounds[1], bounds[2], bounds[3]};`,
  [[[[-5,3,2],[-2,4,-1],[1,-9,2]],[8,0,1,1,2]],[[[-7,-2],[-2,-4]],[-2,0,1,0,1]],
   [[[0,3],[0,0]],[3,0,0,0,1]],[[[2,1],[4,5]],[12,0,0,1,1]]]),

code('17.25', 'Word Rectangle', 'Hard',
  'Return the rows of a maximum-area rectangle whose rows (left to right) and columns (top to bottom) are all in the given list of distinct nonempty lowercase English words. Reuse is allowed. Prefer larger width, then the lexicographically smallest sequence of rows. Return [] if none exists.',
  'The rows “ace” and “bed” spell “ab”, “ce” and “ed” vertically. Neither possible first row works for a 3-by-3 square: both contain e, and no three-letter word starts with e. The wider orientation wins the area tie.',
  'Try promising dimensions first. After adding each row, reject it immediately if any column is no longer a prefix of a word of the required height.',
  'Sort and group words by length. Build a separate trie for each length and rank dimension pairs by area then width. Transposition guarantees the preferred rectangle is at least as wide as it is tall. For each pair, search rows in dictionary order, carrying one trie cursor per column. Reaching height h guarantees whole words because that trie contains only length-h words. Backtracking is exponential, but invalid prefixes cut entire subtrees.',
  'O(NL log(N + 1) + L² log(L + 1) + TL) for N words, max length L and T attempted rows', 'O(D + L²) for D dictionary letters',
  'vector<string> wordRectangle(vector<string> words)',
  `sort(words.begin(), words.end());
map<int, vector<string>> rows;
map<int, int> roots;
vector<map<char, int>> trie;
for (const string& word : words) {
    int length = word.size();
    rows[length].push_back(word);
    if (!roots.count(length)) {
        roots[length] = trie.size();
        trie.emplace_back();
    }
    int node = roots[length];
    for (char ch : word) {
        if (!trie[node].count(ch)) {
            trie[node][ch] = trie.size();
            trie.emplace_back();
        }
        node = trie[node].at(ch);
    }
}
vector<tuple<long long, int, int>> shapes;
for (const auto& [w, group] : rows)
    for (const auto& [h, root] : roots)
        if (w >= h) shapes.emplace_back(1LL * w * h, w, h);
sort(shapes.rbegin(), shapes.rend());
vector<string> chosen;
for (const auto& shape : shapes) {
    int width = get<1>(shape), height = get<2>(shape);
    const auto& choices = rows.at(width);
    function<bool(const vector<int>&)> build = [&](const vector<int>& nodes) {
        if ((int)chosen.size() == height) return true;
        for (const string& word : choices) {
            vector<int> next;
            for (int c = 0; c < width; ++c) {
                const auto& edges = trie[nodes[c]];
                auto edge = edges.find(word[c]);
                if (edge == edges.end()) break;
                next.push_back(edge->second);
            }
            if ((int)next.size() != width) continue;
            chosen.push_back(word);
            if (build(next)) return true;
            chosen.pop_back();
        }
        return false;
    };
    if (build(vector<int>(width, roots.at(height)))) return chosen;
}
return {};`,
  [[['bed','ace','ab','ce','ed'],['ace','bed']],[['ba','ab'],['ab','ba']],[['abc','def'],[]],[['bb','aa'],['aa','aa']],[[],[]]]),

code('17.26', 'Sparse Similarity', 'Hard',
  'Each document is a list of distinct integer word IDs. Its index is its document ID. Return only pairs i < j sharing a word, sorted by (i,j). Represent each similarity exactly as [i,j,intersection size,union size], the unreduced numerator and denominator of the Jaccard score. Skip empty documents.',
  'Documents 0 and 2 share 4 and 6 among four distinct words. Document 3 shares 8 only with 0, giving a second score of 1/4. The empty document contributes no pair.',
  'Invert the data: for each word, remember which earlier documents contained it.',
  'Process one document j at a time. Every earlier document in a word’s posting list earns one intersection hit with j. Append j after counting so it cannot pair with itself. For each nonzero count, subtract it from the sum of document sizes to get the union. Sort only the emitted pairs. Work depends on actual shared-word hits, not every possible document pair.',
  'O(n + W + H + P log P) average for n documents, W entries, H shared-word hits and P reported pairs', 'O(W + P)',
  'vector<vector<int>> sparseSimilarity(vector<vector<int>> docs)',
  `unordered_map<int, vector<int>> postings;
vector<vector<int>> result;
for (int j = 0; j < (int)docs.size(); ++j) {
    unordered_map<int, int> shared;
    for (int word : docs[j]) {
        auto& earlier = postings[word];
        for (int i : earlier) ++shared[i];
        earlier.push_back(j);
    }
    for (auto [i, common] : shared) {
        int combined = docs[i].size() + docs[j].size() - common;
        result.push_back({i, j, common, combined});
    }
}
sort(result.begin(), result.end());
return result;`,
  [[[[4,6,8],[],[4,6,9],[8,1]],[[0,2,2,4],[0,3,1,4]]],
   [[[1,2],[2,1],[2]],[[0,1,2,2],[0,2,1,2],[1,2,1,2]]],
   [[[5],[7],[],[9]],[]],[[[1,2],[3],[3],[1]],[[0,3,1,2],[1,2,1,1]]]]),
];
