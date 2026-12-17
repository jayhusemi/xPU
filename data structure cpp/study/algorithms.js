import {code, discuss} from './items.js';

export default [
  code('8.1', 'Triple Step', 'Easy',
    'How many ordered sequences of jumps of length 1, 2 or 3 land exactly n steps above the start? Use 0 ≤ n ≤ 50. Staying put counts as one way to reach zero.',
    'To reach step 5, the final jump starts at step 4, 3 or 2. Those steps have 7, 4 and 2 routes, giving 13.',
    'Group routes by their last jump. How many routes end below step zero?',
    'Start with counts for steps −2, −1 and 0: zero, zero and one. The sum of the three counts gives the next count because the last jump uniquely identifies the preceding step. Slide the three values forward after each addition.',
    'O(n)', 'O(1)', 'long long tripleStep(int n)',
    `long long a = 0, b = 0, c = 1;
for (int step = 1; step <= n; ++step) {
    long long next = a + b + c;
    a = b;
    b = c;
    c = next;
}
return c;`,
    [[5,13],[0,1],[2,2],[8,81],[40,23837527729]]),

  code('8.2', 'Robot in a Grid', 'Medium',
    'In a nonempty rectangular grid, dots are open and # marks a wall. Travel from the top left to the bottom right. Return a string of R (right) and D (down) moves, preferring R at the first difference between valid routes. Return "NONE" if impossible, including a blocked endpoint.',
    'Moving right twice leads to a dead end above the wall. From the second square, go down twice and right to finish: RDDR.',
    'Which cells can reach the goal? Work backward so you know whether a tempting right turn will strand you.',
    'Mark the open destination reachable. Scan upward and leftward: an open square is reachable if its right or lower neighbor is marked. Starting at the origin, take a marked right neighbor whenever possible. Otherwise the mark on the current square guarantees a downward route.',
    'O(rows × cols)', 'O(rows × cols)', 'string robotPath(vector<string> grid)',
    `int rows = grid.size(), cols = grid[0].size();
vector<vector<int>> can(rows, vector<int>(cols));
for (int r = rows - 1; r >= 0; --r) {
    for (int c = cols - 1; c >= 0; --c) {
        if (grid[r][c] == '#') continue;
        can[r][c] = (r == rows - 1 && c == cols - 1)
                 || (c + 1 < cols && can[r][c + 1])
                 || (r + 1 < rows && can[r + 1][c]);
    }
}
if (!can[0][0]) return "NONE";
string path;
int r = 0, c = 0;
while (r != rows - 1 || c != cols - 1) {
    if (c + 1 < cols && can[r][c + 1]) {
        path += 'R';
        ++c;
    } else {
        path += 'D';
        ++r;
    }
}
return path;`,
    [[['...','..#','...'],'RDDR'],[['..','..'],'RD'],[['.#','#.'],'NONE'],[['.'],''],[['#..'],'NONE']]),

  code('8.3', 'Magic Index', 'Medium',
    'Return the smallest zero-based index i with a[i] equal to i in a nondecreasing integer array, or −1. The distinct flag guarantees strictly increasing values when true; use logarithmic time in that case. When false, handle repeats too.',
    'The values at indices 2 and 4 match their indices. The smaller match is 2.',
    'With distinct integers, a[i] − i cannot decrease. With repeats, use a[mid] to bound both searches instead.',
    'If distinct values put the midpoint below its index, every position to its left also falls short. With repeats, left positions above a[mid] still cannot match, but smaller indices might. Search the viable left range first, then test the midpoint. On the right, skip indices below a[mid], since their values are already too large. For distinct values above the midpoint index, discard the entire right side.',
    'O(log n) distinct, O(n) with repeats', 'O(log n) stack', 'int magicIndex(vector<int> a, bool distinct)',
    `function<int(int, int)> search = [&](int lo, int hi) -> int {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    int value = a[mid];
    if (distinct && value < mid) return search(mid + 1, hi);

    int left = search(lo, min(mid - 1, value));
    if (left != -1) return left;
    if (value == mid) return mid;
    if (distinct) return -1;
    return search(max(mid + 1, value), hi);
};
return search(0, (int)a.size() - 1);`,
    [[[-4,-1,2,2,4],false,2],[[-6,-4,0,3,8],true,3],[[0,1,2],true,0],[[0,0,0,0,9],false,0],[[2,2,2],false,2],[[-2,0,1,8],true,-1],[[],false,-1]]),

  code('8.4', 'Power Set', 'Medium',
    'Given up to 12 distinct integers in increasing order, return every subset as an increasing vector. Order the vectors lexicographically: a prefix comes before its extensions, so the empty subset comes first.',
    'For 2, 5 and 9, four subsets begin with 2, two begin with 5, one begins with 9, and one is empty.',
    'Record the current subset before choosing another element. Which indices are still candidates?',
    'Keep a path of chosen values. After appending the value at index i, extend the path only with indices after i. This gives each subset a single construction order. Visit candidates from left to right, removing the last choice after its entire branch has been recorded.',
    'O(n · 2ⁿ)', 'O(n) plus output', 'vector<vector<int>> powerSet(vector<int> values)',
    `vector<vector<int>> out;
vector<int> path;
function<void(int)> extend = [&](int start) {
    out.push_back(path);
    for (int i = start; i < (int)values.size(); ++i) {
        path.push_back(values[i]);
        extend(i + 1);
        path.pop_back();
    }
};
extend(0);
return out;`,
    [[[2,5,9],[[],[2],[2,5],[2,5,9],[2,9],[5],[5,9],[9]]],[[],[[]]],[[-3,4],[[],[-3],[-3,4],[4]]],[[7],[[],[7]]]]),

  code('8.5', 'Recursive Multiply', 'Medium',
    'Compute the product of a and b recursively using addition, subtraction, comparisons and bit operations, without multiplication, division or remainder. Each input is an integer from 0 to 1,000,000; return a 64-bit result.',
    'Six copies of 17 are twice three copies, or 102. Add one more 17 for the seventh copy to get 119.',
    'Halve the smaller operand with a right shift. Can you reuse the answer rather than making two recursive calls?',
    'Treat the smaller number as a count of copies of the larger. Zero copies give zero. Recursively compute half the copies rounded down, double that result, then add the larger number once if the low bit was set. Each call consumes one binary digit.',
    'O(log(min(a,b) + 2))', 'O(log(min(a,b) + 2)) stack', 'long long recursiveMultiply(int a, int b)',
    `if (a > b) swap(a, b);
function<long long(int)> copies = [&](int count) -> long long {
    if (count == 0) return 0;
    long long half = copies(count >> 1);
    return half + half + ((count & 1) ? b : 0);
};
return copies(a);`,
    [[17,7,119],[0,68,0],[12,6,72],[90000,80000,7200000000]]),

  code('8.6', 'Towers of Hanoi', 'Medium',
    'Model pegs A, B and C as stacks. A starts with n disks, smallest on top (0 ≤ n ≤ 10). Transfer all disks to C in the fewest moves. Only a top disk may move, and it must land on an empty peg or a larger disk. Return the move log as two-letter strings, source first.',
    'Move the small disk to B, move the large disk to C and put the small disk on it. These three moves are AB, AC, BC.',
    'Immediately before the largest disk moves to C, where must all the smaller disks be?',
    'Move the top n − 1 disks onto the spare peg, using the destination for temporary storage. Transfer the exposed disk and log its source and destination. Recursively move the spare stack onto it. The largest disk needs both smaller-stack transfers, giving the minimum of 2ⁿ − 1 moves.',
    'O(2ⁿ)', 'O(n) plus log', 'vector<string> hanoi(int n)',
    `stack<int> pegs[3];
for (int d = n; d > 0; --d) pegs[0].push(d);
vector<string> moves;
function<void(int, int, int)> transfer = [&](int count, int from, int to) {
    if (count == 0) return;
    int spare = 3 - from - to;
    transfer(count - 1, from, spare);
    pegs[to].push(pegs[from].top());
    pegs[from].pop();
    moves.push_back({char('A' + from), char('A' + to)});
    transfer(count - 1, spare, to);
};
transfer(n, 0, 2);
return moves;`,
    [[2,['AB','AC','BC']],[0,[]],[1,['AC']],[3,['AC','AB','CB','AC','BA','BC','AC']]]),

  code('8.7', 'Permutations Without Duplicates', 'Medium',
    'Return all arrangements of up to eight distinct lowercase English letters in lexicographic order. The empty string has one arrangement: itself.',
    'Starting with a leaves n and t in either order. The same two choices after n and after t give six strings.',
    'Sort once, then choose the next unused position for each slot.',
    'Keep the original letters sorted and mark positions used by the current prefix. Visit every unused position in order, append its letter and recurse. Undo both the mark and the append before trying the next position. Distinct input letters give disjoint branches, so no result set is needed.',
    'O(n · n!)', 'O(n) plus output', 'vector<string> permutations(string letters)',
    `sort(letters.begin(), letters.end());
vector<int> used(letters.size());
vector<string> out;
string prefix;
function<void()> build = [&]() {
    if (prefix.size() == letters.size()) {
        out.push_back(prefix);
        return;
    }
    for (int i = 0; i < (int)letters.size(); ++i) {
        if (used[i]) continue;
        used[i] = 1;
        prefix += letters[i];
        build();
        prefix.pop_back();
        used[i] = 0;
    }
};
build();
return out;`,
    [['tan',['ant','atn','nat','nta','tan','tna']],['ze',['ez','ze']],['x',['x']],['',['']]]),

  code('8.8', 'Permutations With Duplicates', 'Medium',
    'Rearrange a string of up to eight lowercase English letters, possibly repeated. Return each different arrangement exactly once, in lexicographic order. Include the empty arrangement for empty input.',
    'The two o letters are interchangeable. Placing m in each of the three positions gives moo, omo and oom.',
    'Can each branch choose a letter rather than a particular copy of it?',
    'Count the remaining copies of each letter. At each depth try only letters with a positive count, in alphabetical order. Spend one copy, extend the prefix, then restore the count on return. Even if three copies remain, that letter creates only one branch. Let P be the number of unique results.',
    'O(n · P) for a fixed alphabet', 'O(n) plus output', 'vector<string> uniquePermutations(string letters)',
    `int remaining[26]{};
for (char ch : letters) ++remaining[ch - 'a'];
string word(letters.size(), ' ');
vector<string> out;
function<void(int)> fillSlot = [&](int i) {
    if (i == (int)word.size()) {
        out.push_back(word);
        return;
    }
    for (int k = 0; k < 26; ++k) {
        if (remaining[k] == 0) continue;
        --remaining[k];
        word[i] = char('a' + k);
        fillSlot(i + 1);
        ++remaining[k];
    }
};
fillSlot(0);
return out;`,
    [['omo',['moo','omo','oom']],['kkkk',['kkkk']],['baba',['aabb','abab','abba','baab','baba','bbaa']],['',['']]]),

  code('8.9', 'Balanced Parentheses', 'Medium',
    'Return the lexicographically ordered list of balanced strings using n opening and n closing parentheses, with ( before ). Use 0 ≤ n ≤ 8. Return strings instead of printing them so the list can be checked.',
    'For two pairs the second symbol either opens a nested pair or completes the first pair. The remaining symbols are then forced.',
    'What inequality must the two symbol counts satisfy at every prefix?',
    'Track how many opens and closes have been placed. Try an open first if the budget permits, then a close only when an unmatched open exists. At n closes both budgets must be exhausted. Every generated prefix has a legal completion, so each depth visits at most P prefixes for P complete strings.',
    'O(n · P)', 'O(n) plus output', 'vector<string> parens(int n)',
    `vector<string> out;
string word(2 * n, ' ');
function<void(int, int)> visit = [&](int open, int closed) {
    if (closed == n) {
        out.push_back(word);
        return;
    }
    if (open < n) {
        word[open + closed] = '(';
        visit(open + 1, closed);
    }
    if (closed < open) {
        word[open + closed] = ')';
        visit(open, closed + 1);
    }
};
visit(0, 0);
return out;`,
    [[2,['(())','()()']],[0,['']],[1,['()']],[4,['(((())))','((()()))','((())())','((()))()','(()(()))','(()()())','(()())()','(())(())','(())()()','()((()))','()(()())','()(())()','()()(())','()()()()']]]),

  code('8.10', 'Paint Fill', 'Easy',
    'Each letter in a nonempty rectangular image is a color. Recolor the connected region containing the valid zero-based position (row, col) and return the image. Use only side neighbors, not diagonals. The replacement color is supplied as a one-letter string.',
    'The top-left a touches two more a cells by an edge. The a at the bottom right touches only b cells by edges, so it stays a.',
    'Recolor cells when adding them to the queue. When would that fail to mark a visit?',
    'Save the original letter. If it already equals the new one, stop; otherwise repaint the seed and queue it. For each queued cell, check the four side neighbors and immediately repaint matching ones before enqueueing. No original-color cell can be queued twice. Let k be the region size.',
    'O(k) after input copy', 'O(k) queue', 'vector<string> paintFill(vector<string> image, int row, int col, string color)',
    `char old = image[row][col], next = color[0];
if (old == next) return image;
queue<pair<int, int>> cells;
image[row][col] = next;
cells.push({row, col});
int delta[] = {-1, 0, 1, 0, -1};
while (!cells.empty()) {
    auto [r, c] = cells.front();
    cells.pop();
    for (int i = 0; i < 4; ++i) {
        int y = r + delta[i], x = c + delta[i + 1];
        if (y < 0 || y >= (int)image.size()) continue;
        if (x < 0 || x >= (int)image[y].size()) continue;
        if (image[y][x] != old) continue;
        image[y][x] = next;
        cells.push({y, x});
    }
}
return image;`,
    [[['aab','abb','bba'],0,0,'x',['xxb','xbb','bba']],[['ab','ba'],1,1,'z',['ab','bz']],[['ggg'],0,1,'g',['ggg']],[['rr','rr'],1,0,'b',['bb','bb']]]),

  code('8.11', 'Coins', 'Medium',
    'Count the ways to pay exactly n cents using any number of 1-, 5-, 10- and 25-cent coins. Two payments are different only if their coin counts differ. Use 0 ≤ n ≤ 10,000.',
    'With 12 cents, use no dime and zero, one or two nickels, or use one dime and two pennies. That gives four choices.',
    'Process denominations on the outside of the loop. Which direction permits repeated use of the current coin?',
    'Begin with one way to make zero. For each coin, scan totals upward. The current count excludes that denomination; adding the count for total minus coin accounts for all combinations using at least one such coin. Because smaller totals have already been updated, more copies of this coin are allowed without counting rearrangements.',
    'O(n)', 'O(n)', 'long long coinWays(int n)',
    `vector<long long> ways(n + 1);
ways[0] = 1;
for (int coin : {1, 5, 10, 25}) {
    for (int total = coin; total <= n; ++total)
        ways[total] += ways[total - coin];
}
return ways[n];`,
    [[12,4],[0,1],[4,1],[25,13],[30,18]]),

  code('8.12', 'Eight Queens', 'Hard',
    'Place n queens on an n × n board with no shared row, column or diagonal. Use 1 ≤ n ≤ 8 to allow smaller practice boards. Return every placement in lexicographic order as a string of zero-based column digits, one per row from top to bottom. Count reflections and rotations separately.',
    'On a four-row board, columns 1, 3, 0, 2 are all distinct and no column difference equals the corresponding row distance. The only other placement is its mirror, 2031.',
    'For squares along the same diagonal, either row plus column or row minus column is constant.',
    'Choose one column per row, from left to right. Reserve the column and both diagonal indices; offset the difference by n − 1 so it can index an array. Undo all three reservations when returning. Only a complete placement is emitted. The eight-row case produces 92 strings.',
    'O(n · n!) upper bound', 'O(n) plus output', 'vector<string> queens(int n)',
    `vector<int> column(n), sum(2 * n - 1), diff(2 * n - 1);
vector<string> out;
string board(n, '0');
function<void(int)> place = [&](int row) {
    if (row == n) {
        out.push_back(board);
        return;
    }
    for (int c = 0; c < n; ++c) {
        int a = row + c, b = row - c + n - 1;
        if (column[c] || sum[a] || diff[b]) continue;
        column[c] = sum[a] = diff[b] = 1;
        board[row] = char('0' + c);
        place(row + 1);
        column[c] = sum[a] = diff[b] = 0;
    }
};
place(0);
return out;`,
    [[4,['1302','2031']],[1,['0']],[3,[]],
     [8,`04752613 05726314 06357142 06471352 13572064 14602753 14630752 15063724
         15720364 16257403 16470352 17502463 20647135 24170635 24175360 24603175
         24730615 25147063 25160374 25164073 25307461 25317460 25703641 25704613
         25713064 26174035 26175304 27360514 30471625 30475261 31475026 31625704
         31625740 31640752 31746025 31750246 35041726 35716024 35720641 36074152
         36271405 36415027 36420571 37025164 37046152 37420615 40357162 40731625
         40752613 41357206 41362750 41506372 41703625 42057136 42061753 42736051
         46027531 46031752 46137025 46152037 46152073 46302751 47302516 47306152
         50417263 51602473 51603742 52064713 52073164 52074136 52460317 52470316
         52613704 52617403 52630714 53047162 53174602 53602417 53607142 57130642
         60275314 61307425 61520374 62057413 62714053 63147025 63175024 64205713
         71306425 71420635 72051463 73025164`.split(/\s+/)]]),

  code('8.13', 'Stack of Boxes', 'Hard',
    'Each box is [width, height, depth] with positive dimensions. Find the maximum total height using any subset, each box at most once, without rotation. All three dimensions must decrease strictly from bottom to top. The answer fits in int.',
    'The box of height 8 supports the one of height 5, which supports height 2. The box of height 7 is too deep for the base, and even with both smaller boxes it reaches only 14.',
    'Sort by one dimension to put every possible upper box before its base. What should the best height at each index represent?',
    'Sort by increasing width. Let best[i] be the maximum height with box i at the bottom. Start at its own height, then try each earlier box j as the next box up. Check all three strict inequalities, including width because ties survive sorting. If j fits, its entire best stack fits by transitivity.',
    'O(n²)', 'O(n)', 'int tallestStack(vector<vector<int>> boxes)',
    `sort(boxes.begin(), boxes.end());
vector<int> best(boxes.size());
int tallest = 0;
for (int i = 0; i < (int)boxes.size(); ++i) {
    const auto& base = boxes[i];
    best[i] = base[1];
    for (int j = 0; j < i; ++j) {
        const auto& top = boxes[j];
        if (top[0] < base[0] && top[1] < base[1] && top[2] < base[2])
            best[i] = max(best[i], base[1] + best[j]);
    }
    tallest = max(tallest, best[i]);
}
return tallest;`,
    [[[[3,5,4],[6,8,6],[1,2,2],[5,7,9]],15],[[[4,6,4],[4,2,3]],6],[[[2,3,4],[3,3,5],[6,7,4]],7],[[],0]]),

  code('8.14', 'Boolean Evaluation', 'Hard',
    'The valid expression alternates binary digits (0 or 1) and operators & (AND), | (OR) or ^ (XOR), with 1 to 20 digits and no spaces. Count full binary parenthesizations yielding the requested truth value. Preserve token order and ignore precedence.',
    'For 1|0&0, grouping the OR first gives 0. Grouping the AND first gives 1. Exactly one grouping is true.',
    'Try each operator as the final operation. For each side, keep counts of both false and true outcomes.',
    'Index intervals by operand, so operator k sits at character 2k + 1. Initialize each single digit with one way to make its value. Fill longer intervals by splitting at each operator and trying all four pairs of child values. Multiply the two child counts since each left grouping pairs with every right grouping. Each full tree has one final split, so these products can be added.',
    'O(n³) for n digits', 'O(n²)', 'long long countBoolean(string expr, bool target)',
    `int n = (expr.size() + 1) / 2;
using Counts = array<long long, 2>;
vector<vector<Counts>> dp(n, vector<Counts>(n, Counts{}));
for (int i = 0; i < n; ++i)
    dp[i][i][expr[2 * i] - '0'] = 1;
for (int len = 2; len <= n; ++len) {
    for (int i = 0; i + len <= n; ++i) {
        int j = i + len - 1;
        for (int k = i; k < j; ++k) {
            char op = expr[2 * k + 1];
            for (int a : {0, 1}) {
                for (int b : {0, 1}) {
                    int value = op == '&' ? (a & b)
                              : op == '|' ? (a | b) : (a ^ b);
                    dp[i][j][value] += dp[i][k][a] * dp[k + 1][j][b];
                }
            }
        }
    }
}
return dp[0][n - 1][target];`,
    [['1|0&0',true,1],['0',false,1],['1',false,0],['1^1^1^1',false,5],['1&0|1^1',true,0]]),

  code('10.1', 'Sorted Merge', 'Easy',
    'The last b.size() slots of a are spare storage; ignore their contents. The preceding values of a and all of b are separately sorted in nondecreasing order. Merge them into a without allocating another array and return the resulting vector.',
    'Only −2, 4 and 9 are live in a. Merging 1 and 4 keeps both copies of 4 and replaces the two spare slots.',
    'Which end of a can you safely overwrite before consuming all its live values?',
    'Point to the last live entry of each input and the last available slot of a. Place the larger candidate there and step backward. While b still has elements, the write position is strictly beyond the unread prefix of a. Once b is empty, the rest of a is already in place.',
    'O(m + n)', 'O(1) extra', 'vector<int> sortedMerge(vector<int> a, vector<int> b)',
    `int write = (int)a.size() - 1;
int i = write - (int)b.size();
int j = (int)b.size() - 1;
while (j >= 0) {
    if (i >= 0 && a[i] > b[j]) a[write--] = a[i--];
    else a[write--] = b[j--];
}
return a;`,
    [[[-2,4,9,0,0],[1,4],[-2,1,4,4,9]],[[42,42],[-5,-1],[-5,-1]],[[1,3],[],[1,3]],[[7,8,0,0],[2,3],[2,3,7,8]]]),

  code('10.2', 'Group Anagrams', 'Medium',
    'Reorder lowercase English words so words with identical letter counts are adjacent. For a deterministic result, order groups by first appearance and preserve the original order inside each group. Keep repeated words and empty strings. Return one flat vector.',
    'The first group starts with tea and later receives ate and eat. The next group starts with arc and gains car. Owl belongs to the last group.',
    'Which key would turn all reorderings of a word into the same lookup?',
    'Use a sorted copy of each word as its key. Map each new key to the next bucket index. Append the original word to that bucket, never relying on the iteration order of a hash table. Flatten the buckets in creation order. Here n counts words and L is the maximum word length.',
    'O(n · (1 + L log(L + 1))) average', 'O(n · (L + 1))', 'vector<string> groupAnagrams(vector<string> words)',
    `unordered_map<string, int> index;
vector<vector<string>> groups;
for (const string& word : words) {
    string key = word;
    sort(key.begin(), key.end());
    if (!index.count(key)) {
        index[key] = groups.size();
        groups.emplace_back();
    }
    groups[index[key]].push_back(word);
}
vector<string> out;
for (const auto& group : groups)
    out.insert(out.end(), group.begin(), group.end());
return out;`,
    [[['tea','arc','ate','owl','car','eat'],['tea','ate','eat','arc','car','owl']],[['','b','','b'],['','','b','b']],[['la','la','al','a'],['la','la','al','a']],[[],[]]]),

  code('10.3', 'Search in a Rotated Array', 'Medium',
    'A strictly increasing integer array was rotated by moving a prefix to the end, possibly without changing it. Find the zero-based position of target in the resulting array in logarithmic time. Return −1 if absent.',
    'The rotation puts 2 after 31. The value 6 is now at index 4, even though it would have been second before rotation.',
    'Split at the midpoint. At most one half can cross the break in increasing order.',
    'Test the midpoint first. If the left endpoint is no larger than the midpoint, the left half is sorted; its endpoints tell you exactly whether to search there. Otherwise the right half is sorted, so use its endpoints instead. Distinct values make the sorted-half test unambiguous.',
    'O(log n)', 'O(1)', 'int rotatedSearch(vector<int> a, int target)',
    `int lo = 0, hi = (int)a.size() - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[lo] <= a[mid]) {
        if (a[lo] <= target && target < a[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {
        if (a[mid] < target && target <= a[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}
return -1;`,
    [[[14,18,31,2,6,9],6,4],[[9,12,1,3,5,7],12,1],[[3,4,7],6,-1],[[7,3],3,1],[[],8,-1]]),

  code('10.4', 'Sorted Search Without Size', 'Medium',
    'A vector models a lengthless sequence of up to one million sorted positive integers, possibly repeated. Define a probe at(i) that returns the value at zero-based i or −1 past the end. Only that probe may inspect the vector or its size. Use it to return the first index of a positive target, or −1.',
    'Probing indices 1, 2 and 4 finds 4, 7 and 12. The first 12 is one position earlier than the last probe, at index 3.',
    'Double your probe index until you find an upper bound. How should the out-of-range sentinel compare to the target?',
    'Treat −1 as larger than every valid value. Double hi while its value is smaller than the target, leaving the first possible match in [0, hi]. Binary search for the first index that is either past the end or at least the target, moving left even on equality. Check that final probe for an exact match.',
    'O(log(n + 2)) probes', 'O(1)', 'int searchNoSize(vector<int> values, int target)',
    `auto at = [&](int i) {
    return i < (int)values.size() ? values[i] : -1;
};
auto below = [&](int i) {
    int value = at(i);
    return value != -1 && value < target;
};
int lo = 0, hi = 1;
while (below(hi)) hi *= 2;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (below(mid)) lo = mid + 1;
    else hi = mid;
}
return at(lo) == target ? lo : -1;`,
    [[[2,4,7,12,12,19],12,3],[[3,6,8,10],10,3],[[3,6],9,-1],[[5],5,0],[[],2,-1]]),

  code('10.5', 'Sparse Search', 'Medium',
    'An array holds distinct nonempty lowercase English words in increasing lexicographic order, with any number of empty strings inserted anywhere. Return the original zero-based index of the nonempty target, or −1. Search without compacting the array.',
    'Index 3 is blank. The nearby word fog at index 4 is earlier than kite, so search to its right and find kite at index 6.',
    'A blank midpoint tells you nothing about the target. Can you find a real word nearby without leaving the current interval?',
    'Expand from the midpoint until reaching a nonempty word. If the entire interval is blank, the target is absent. Otherwise compare at the actual word index and discard that word and the side ruled out by the comparison. Dense input behaves like binary search; a long gap can require a linear scan. L bounds word length.',
    'O(n · L) worst case', 'O(1)', 'int sparseSearch(vector<string> words, string target)',
    `int lo = 0, hi = (int)words.size() - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    int left = mid, right = mid;
    while (true) {
        if (left < lo && right > hi) return -1;
        if (right <= hi && !words[right].empty()) {
            mid = right;
            break;
        }
        if (left >= lo && !words[left].empty()) {
            mid = left;
            break;
        }
        --left;
        ++right;
    }
    if (words[mid] == target) return mid;
    if (words[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;`,
    [[['bee','','','','fog','','kite',''], 'kite',6],[['','oak','','',''],'oak',1],[['','',''],'sun',-1],[['ant','','yak'],'ink',-1],[[],'map',-1]]),

  discuss('10.6', 'Sort a Big File',
    'Design a disk-based sort for newline-delimited strings when the file is much larger than RAM. Preserve duplicate lines, compare by byte order, and explain how to bound memory and estimate disk traffic.',
    'A 48 GiB export must be sorted with 512 MiB of RAM. Lines are at most 4 KiB long. You have local scratch space and may merge at most 32 input files at once.',
    'First produce sorted runs that fit in memory. What is the least information you need from each run to select the next output line?',
    'Read complete lines into a batch, stopping before the bytes, line offsets and sort workspace exhaust RAM. Sort the offsets by their lines and write one sorted run. At about 256 MiB of raw text per batch, expect about 192 runs; use smaller batches if tiny lines make the offsets large. Open groups of 32 runs with a buffer per input and one buffered output. Keep each current line and its run ID in a min-heap. Emit the smallest, then replenish only that run: nothing later in any run can be smaller than its head. Keep equal lines. The first merge pass produces six runs, the second one. Run generation and two merge passes each read and write 48 GiB, roughly 288 GiB of traffic. Verify each output before removing its input runs, then publish the final file by rename on the same filesystem.',
    'If the file limit drops to eight input runs, how many passes are needed for 192 runs? Trace 192 → 24 → 3 → 1 and account for the extra 96 GiB of I/O.'),

  code('10.7', 'Missing Integer', 'Hard',
    'A vector simulates a file of integers from 0 through limit − 1 (1 ≤ limit ≤ 1,000,000). Return the smallest absent integer, or −1 if all are present. When distinct is false, duplicates are possible: use one bit per candidate. When true, exploit guaranteed uniqueness to use only O(√limit) extra space and at most two scans.',
    'Two copies of 1 still occupy only one bit. Values 0, 1 and 2 occur, so the first clear bit corresponds to 3.',
    'For distinct inputs only, a count equal to a range’s capacity proves it is full. Remember the last range can be shorter.',
    'With duplicates, mark a bitmap directly: the full unsigned 32-bit domain needs 512 MiB, independent of file length. For distinct input, count values in consecutive blocks about √limit wide. Locate the first underfilled block, rescan to mark only its offsets, then return the first clear bit. At full scale, 65,536 blocks of 65,536 values need 256 KiB of 32-bit counters and an 8 KiB bitmap, well below 10 MiB. Repeated values would invalidate the fullness test.',
    'O(n + limit), or O(n + √limit) if distinct', 'O(limit) bits, or O(√limit) words if distinct', 'int missingInt(vector<int> file, int limit, bool distinct)',
    `int start = 0, width = limit;
if (distinct) {
    width = (int)ceil(sqrt(limit));
    vector<int> count((limit + width - 1) / width);
    for (int x : file) ++count[x / width];
    while (start < limit && count[start / width] == min(width, limit - start))
        start += width;
    if (start >= limit) return -1;
}
int size = min(width, limit - start);
vector<unsigned char> bits((size + 7) / 8);
for (int x : file) {
    int offset = x - start;
    if (offset >= 0 && offset < size)
        bits[offset / 8] |= 1u << (offset % 8);
}
for (int i = 0; i < size; ++i)
    if (!(bits[i / 8] & (1u << (i % 8)))) return start + i;
return -1;`,
    [[[1,2,0,1,4],6,false,3],[[8,7,0,3,4,2,1,6,5],10,true,9],[[2,1,0,4],5,true,3],[[1,3,0,2,4],5,true,-1],[[0,2,1,3,4,5,6,7,9],10,false,8],[[],4,true,0]]),

  code('10.8', 'Find Duplicates', 'Easy',
    'Read integers from 1 to 32,000 in a single pass with at most 4 KiB of working storage, excluding input and output. Instead of printing, return each occurrence after the first in encounter order. A value seen three times contributes two entries.',
    'The second 8 is the first repeat, then 3 repeats, then 8 repeats again. The output is [8, 3, 8].',
    'How many bytes would one bit for every possible value occupy?',
    'Subtract one to map the values to bit positions 0 through 31,999. Test the bit before setting it: a set bit proves there was an earlier copy. Keeping it set catches every subsequent occurrence. The 32,000 flags need 4,000 bytes, which fits in 4 KiB.',
    'O(n) for the fixed range', '4,000 bytes of flags plus output', 'vector<int> findDuplicates(vector<int> values)',
    `bitset<32000> seen;
vector<int> out;
for (int value : values) {
    int bit = value - 1;
    if (seen[bit]) out.push_back(value);
    seen.set(bit);
}
return out;`,
    [[[8,3,8,5,3,8],[8,3,8]],[[32000,1,32000,1],[32000,1]],[[2,1,7],[]],[[],[]]]),

  code('10.9', 'Sorted Matrix Search', 'Medium',
    'Rows and columns of a rectangular integer matrix are nondecreasing. Return [row, column] using zero-based coordinates for the target. Prefer the topmost row, then its leftmost match. Return an empty vector if absent.',
    'Starting at 11, step left to 7 and then down to 8. In that row 8 also appears one column earlier, so return [1, 1].',
    'At the top-right corner, a comparison can eliminate either the current row or the current column.',
    'If the corner is too large, everything below it is too large; move left. If too small, everything to its left in this row is too small; move down. The first hit must be in the earliest possible row. Follow equal values left in that row to settle the column tie.',
    'O(rows + cols)', 'O(1)', 'vector<int> matrixSearch(vector<vector<int>> matrix, int target)',
    `if (matrix.empty()) return {};
int row = 0, col = (int)matrix[0].size() - 1;
while (row < (int)matrix.size() && col >= 0) {
    int value = matrix[row][col];
    if (value > target) --col;
    else if (value < target) ++row;
    else {
        while (col > 0 && matrix[row][col - 1] == target) --col;
        return {row, col};
    }
}
return {};`,
    [[[[1,4,7,11],[3,8,8,14],[8,9,12,17]],8,[1,1]],[[[1,2],[2,3]],2,[0,1]],[[[1,5],[2,8]],4,[]],[[[-3],[-2],[7]],7,[2,0]],[[],5,[]]]),

  code('10.10', 'Rank from Stream', 'Hard',
    'Process operations in order: [0, x] records x, and [1, x] asks for the zero-based index of its last copy if all values seen so far were sorted. Return −1 for an unseen value. Return only the query answers. This online exercise bounds x to 0 through 65,535; do not sort the stream or look ahead.',
    'After recording 7, 2 and 7, the sorted order would be 2, 7, 7, so the last 7 has rank 2. Adding 1 moves that rank to 3 and puts 2 at rank 1.',
    'The last copy of x is at the count of values ≤ x minus one, provided x has appeared. Can you update prefix counts efficiently?',
    'Use a Fenwick tree of frequencies over the bounded value range U. Store x at one-based index x + 1. Each tree cell summarizes a block ending there whose length is the lowest set bit. Adding this bit visits every containing block on insertion; subtracting it assembles a prefix from disjoint blocks. Equal prefix totals through x and just before x indicate absence. Otherwise subtract one from the inclusive count to exclude one copy.',
    'O(U) setup, O(log U) per operation', 'O(U) plus answers', 'vector<int> streamRanks(vector<vector<int>> operations)',
    `const int U = 65536;
vector<int> tree(U + 1);
auto prefix = [&](int i) {
    int total = 0;
    for (; i > 0; i -= i & -i) total += tree[i];
    return total;
};
vector<int> out;
for (const auto& op : operations) {
    int index = op[1] + 1;
    if (op[0] == 0) {
        for (int i = index; i <= U; i += i & -i) ++tree[i];
    } else {
        int through = prefix(index);
        out.push_back(through == prefix(index - 1) ? -1 : through - 1);
    }
}
return out;`,
    [[[[0,7],[0,2],[0,7],[1,7],[0,1],[1,7],[1,2]],[2,3,1]],
     [[[1,9],[0,5],[1,9],[0,9],[1,9]],[-1,-1,1]],
     [[[0,65535],[0,0],[1,0],[1,65535],[0,0],[1,0]],[0,1,1]],
     [[[0,6]],[]]]),

  code('10.11', 'Peaks and Valleys', 'Medium',
    'Rearrange the values so a[0] ≥ a[1] ≤ a[2] ≥ a[3] and so on. To make the result unique, visit each neighboring pair once from left to right and swap its two values only if their required inequality fails. Return the final vector.',
    'Swapping 2 and 9 makes the first peak. The next pair 2 and 5 is already correct. Swapping 5 and 7 gives [9, 2, 7, 5, 8].',
    'At an odd index the new value must be no larger than its left neighbor. What happens to the previous pair if you swap?',
    'Check the inequality for the pair ending at each new index. If it fails, swapping fixes it and makes the left member either a higher peak or a lower valley. That change can only strengthen the previous inequality. Thus every processed prefix stays valid and equal neighbors need no swap.',
    'O(n)', 'O(1) extra', 'vector<int> peaksAndValleys(vector<int> a)',
    `for (int i = 1; i < (int)a.size(); ++i) {
    bool valley = (i % 2 == 1);
    if ((valley && a[i] > a[i - 1]) || (!valley && a[i] < a[i - 1]))
        swap(a[i], a[i - 1]);
}
return a;`,
    [[[2,9,5,7,8],[9,2,7,5,8]],[[7,6,5,4,3],[7,5,6,3,4]],[[-3,-3,0,1],[ -3,-3,1,0]],[[4],[4]],[[],[]]]),
];
