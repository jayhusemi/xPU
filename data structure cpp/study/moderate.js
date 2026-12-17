import {code,discuss} from './items.js';

export default [
  code('16.1', 'Number Swapper', 'Easy',
    'Exchange the contents of two distinct int variables a and b without a temporary variable or a swap routine. Return [a,b] after the exchange so the caller can inspect both locals.',
    'The first variable starts at 12 and ends at −5. The second ends at 12.',
    'Which bitwise operation cancels itself when applied twice with the same operand?',
    'Store the XOR of both values in a. XOR that into b to cancel the old b and recover the old a. Now XOR the recovered value into a to leave only the old b. Equal values work; aliased storage would not, since the first step would erase the only copy.',
    'O(1)', 'O(1)', 'vector<int> swapNumbers(int a, int b)',
    `a ^= b;
b ^= a;
a ^= b;
return {a, b};`,
    [[12,-5,[-5,12]],[9,9,[9,9]],[0,-2147483648,[-2147483648,0]]]),

  code('16.2', 'Word Frequencies', 'Easy',
    'A book is already split into lowercase words. Given a batch of query words, return their exact occurrence counts in query order, including repeats. Build the index just once.',
    '“fog” occurs three times, “sun” is absent, and “bay” occurs once. Asking for “fog” again gives the same count.',
    'Separate preprocessing the text from looking up a query.',
    'Increment a hash table entry per token. Each distinct spelling owns one counter, even if the book repeats it thousands of times. Use find for queries so missing words return zero without growing the index. Keep the table between batches if the text stays fixed.',
    'O(total input characters) average', 'O(distinct word characters) extra',
    'vector<int> wordCounts(vector<string> book, vector<string> queries)',
    `unordered_map<string, int> freq;
for (const auto& word : book) ++freq[word];
vector<int> counts;
for (const auto& word : queries) {
    auto it = freq.find(word);
    counts.push_back(it == freq.end() ? 0 : it->second);
}
return counts;`,
    [[['fog','bay','fog','fog'],['fog','sun','bay','fog'],[3,0,1,3]],
     [[],['ink'],[0]],[['in','inside','in'],['inside','in'],[1,2]],[['red'],[],[]]]),

  code('16.3', 'Segment Intersection', 'Hard',
    'Each closed segment is [x1,y1,x2,y2] with integer coordinates from −10000 to 10000. Return [] if disjoint; otherwise return the intersection as [X,Y,D] representing (X/D,Y/D), with D positive and no common factor above 1. For an overlap choose the smallest (x,y) in lexicographic order. A segment may be a point.',
    'The diagonals meet halfway along each segment at (1.5,1.5), so the common denominator is 2 and both numerators are 3.',
    'Write each line as a start point plus a multiple of its direction. A cross product eliminates one of the two unknown multiples.',
    'For directions r and s and start offset q, the parameters are cross(q,s)/cross(r,s) and cross(q,r)/cross(r,s). Make the denominator positive and check both numerators against [0,D] before reducing the coordinates. A zero determinant means there is no unique crossing of the lines. Any shared interval starts at an input endpoint, so test all four for collinearity and bounds on both segments. This also handles point inputs.',
    'O(1) for bounded coordinates', 'O(1)',
    'vector<long long> intersection(vector<int> a, vector<int> b)',
    `using I = long long;
auto cross = [](I x, I y, I u, I v) { return x * v - y * u; };
I rx = a[2] - a[0], ry = a[3] - a[1];
I sx = b[2] - b[0], sy = b[3] - b[1];
I qx = b[0] - a[0], qy = b[1] - a[1];
I d = cross(rx, ry, sx, sy);
if (d == 0) {
    auto contains = [&](const vector<int>& line, I x, I y) {
        I dx = line[2] - line[0], dy = line[3] - line[1];
        return cross(dx, dy, x - line[0], y - line[1]) == 0
            && (x - line[0]) * (x - line[2]) <= 0
            && (y - line[1]) * (y - line[3]) <= 0;
    };
    vector<I> first;
    for (const auto& line : {a, b}) {
        for (int i : {0, 2}) {
            I x = line[i], y = line[i + 1];
            vector<I> point{x, y, 1};
            if (contains(a, x, y) && contains(b, x, y)
                && (first.empty() || point < first)) first = point;
        }
    }
    return first;
}
I t = cross(qx, qy, sx, sy), u = cross(qx, qy, rx, ry);
if (d < 0) {
    d = -d;
    t = -t;
    u = -u;
}
if (t < 0 || t > d || u < 0 || u > d) return {};
I x = a[0] * d + t * rx, y = a[1] * d + t * ry;
I g = gcd(gcd(x, y), d);
return {x / g, y / g, d / g};`,
    [[[0,0,3,3],[0,3,3,0],[3,3,2]],[[4,8,4,1],[4,3,4,10],[4,3,1]],
     [[0,0,1,0],[2,-1,2,1],[]],[[1,3,1,3],[0,2,4,6],[1,3,1]],
     [[0,0,2,1],[0,1,2,2],[]],[[0,1,2,1],[2,1,2,5],[2,1,1]]]),

  code('16.4', 'Tic-Tac-Toe Winner', 'Easy',
    'Given a nonempty square board of strings, X and O mark moves and . marks an empty cell. Return "X" or "O" for a player filling an entire row, column or main diagonal in either direction. Return "none" if neither wins. Assume at most one winner.',
    'Reading from the upper right through the center to the lower left gives three X marks.',
    'For each possible line, compare its cells with its first mark. Empty lines must never win.',
    'Describe a line by its starting cell and a row and column step. For a nonempty start, stop at the first mismatch. Inspect n rows, n columns and the two diagonals; the second diagonal starts in the last column and steps left.',
    'O(n²)', 'O(1)', 'string winner(vector<string> board)',
    `int n = board.size();
auto full = [&](int r, int c, int dr, int dc) {
    char mark = board[r][c];
    if (mark == '.') return false;
    for (int i = 1; i < n; ++i)
        if (board[r + i * dr][c + i * dc] != mark) return false;
    return true;
};
for (int i = 0; i < n; ++i) {
    if (full(i, 0, 0, 1)) return string(1, board[i][0]);
    if (full(0, i, 1, 0)) return string(1, board[0][i]);
}
if (full(0, 0, 1, 1)) return string(1, board[0][0]);
if (full(0, n - 1, 1, -1)) return string(1, board[0][n - 1]);
return "none";`,
    [[['O.X','.XO','X..'],'X'],[['XO.','XO.','.OX'],'O'],[['...','.X.','O..'],'none'],
     [['XX','O.'],'X'],[['XOX','XOO','OXX'],'none']]),

  code('16.5', 'Factorial Zeros', 'Easy',
    'For a nonnegative int n, count the zeros at the right end of the decimal representation of n!. Do not construct the factorial.',
    'Through 30 there are six multiples of 5. One of them, 25, supplies a second factor of 5, giving seven zeros.',
    'Each factor of 10 needs a 2 and a 5. Which one runs out first?',
    'Twos are more abundant, so count fives with multiplicity. Dividing n by 5 counts one contribution from every multiple of 5. Divide that quotient by 5 again to count the extra contributions from multiples of 25, and continue. Shrinking n avoids overflowing a growing power of 5.',
    'O(log n)', 'O(1)', 'int trailingZeros(int n)',
    `int zeros = 0;
while (n >= 5) {
    n /= 5;
    zeros += n;
}
return zeros;`,
    [[30,7],[0,0],[4,0],[125,31],[1000,249]]),

  code('16.6', 'Smallest Difference', 'Medium',
    'Select one int from each of two nonempty arrays. Return the minimum absolute difference as a 64-bit integer.',
    'The nearest cross-array neighbors are −6 and −4, two units apart. The next closest pair, 18 and 15, is three apart.',
    'If both arrays are sorted and one pointer has the smaller value, which pointer could shrink the gap?',
    'Sort the local copies and start at their smallest entries. If a[i] is smaller, every later b is at least as far from a[i], so retire a[i]. The symmetric rule retires b[j]. Stop at equality or when a list runs out. Widen before subtracting to cover opposite int extremes.',
    'O(n log n + m log m)', 'O(log n + log m) sorting stack',
    'long long minGap(vector<int> a, vector<int> b)',
    `sort(a.begin(), a.end());
sort(b.begin(), b.end());
size_t i = 0, j = 0;
long long best = LLONG_MAX;
while (i < a.size() && j < b.size()) {
    long long gap = 1LL * a[i] - b[j];
    best = min(best, abs(gap));
    if (gap == 0) break;
    if (gap < 0) ++i;
    else ++j;
}
return best;`,
    [[[18,-6,7],[15,40,-4],2],[[5,7,5],[9,5],0],[[-2147483648],[2147483647],4294967295]]),

  code('16.7', 'Number Max', 'Medium',
    'Return the larger of two signed 32-bit integers without comparisons, conditional branches, a ternary expression or library selection functions.',
    'The difference −20 − 7 is negative, so the selected result is the second input, 7.',
    'Compute the difference in a wider type. What does its highest bit tell you after conversion to an unsigned type?',
    'Subtract in 64 bits to avoid signed overflow. Conversion to uint64_t maps negative differences into the upper half of the unsigned range. Shifting right by 63 gives 1 for a negative difference and 0 otherwise. Use complementary weights to select exactly one input, choosing a on a tie.',
    'O(1)', 'O(1)', 'int numberMax(int a, int b)',
    `int64_t difference = int64_t(a) - b;
int pickB = uint64_t(difference) >> 63;
return (1 - pickB) * a + pickB * b;`,
    [[-20,7,7],[10,10,10],[-2,-9,-2],[2147483647,-2147483648,2147483647],[-2147483648,0,0]]),

  code('16.8', 'English Integer', 'Medium',
    'Spell a signed 32-bit integer in lowercase US English, using single spaces and no punctuation or “and”. Prefix negatives with “minus”. Use the short scale (a billion is 10⁹).',
    'The nonzero groups of 4006021 are 4 million, 6 thousand and 21. The leading zeros in 006 and 021 add no words.',
    'A helper for 1 through 999 can be reused at every scale.',
    'Take the magnitude in 64 bits, then split it into groups of three decimal digits. Read each group as hundreds followed by either a value below twenty or tens and units. Attach the scale only to nonzero groups and prepend each group to the phrase. Handle zero separately because it would skip every group.',
    'O(d) for d digits in the fixed range', 'O(1) for 32-bit inputs',
    'string englishInt(int n)',
    `if (n == 0) return "zero";
vector<string> small{"", "one", "two", "three", "four", "five", "six",
    "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
    "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"};
vector<string> tens{"", "", "twenty", "thirty", "forty", "fifty",
    "sixty", "seventy", "eighty", "ninety"};
vector<string> scale{"", " thousand", " million", " billion"};
auto group = [&](int v) {
    string part;
    if (v >= 100) {
        part = small[v / 100] + " hundred";
        v %= 100;
    }
    if (v >= 20) {
        if (!part.empty()) part += " ";
        part += tens[v / 10];
        v %= 10;
    }
    if (v) {
        if (!part.empty()) part += " ";
        part += small[v];
    }
    return part;
};
string result;
long long value = abs(1LL * n);
for (int i = 0; value; ++i, value /= 1000) {
    int v = value % 1000;
    if (!v) continue;
    if (!result.empty()) result = " " + result;
    result = group(v) + scale[i] + result;
}
return n < 0 ? "minus " + result : result;`,
    [[4006021,'four million six thousand twenty one'],[0,'zero'],[-315,'minus three hundred fifteen'],
     [1000000040,'one billion forty'],[-2147483648,'minus two billion one hundred forty seven million four hundred eighty three thousand six hundred forty eight']]),

  code('16.9', 'Operations by Addition', 'Hard',
    'Given signed 32-bit a and b and an operator string "-", "*" or "/", return a op b in 64 bits. Division truncates toward zero and has a nonzero divisor. For arithmetic use addition only; comparisons, control flow, storage and the literal −1 are allowed.',
    'Removing four groups of 5 from the magnitude of −23 leaves 3. Opposite signs make the truncated quotient −4.',
    'Think of each step as moving a balance toward zero and adding a reward. Doubling both quantities creates larger equivalent steps.',
    'Build blocks of 1, 2, 4, … steps by adding each block to itself. Spend blocks from largest to smallest without crossing zero. For negation, move to zero and accumulate the very same steps. Subtraction adds that inverse. Multiplication takes one signed copy of a per unit of |b|. Division moves a toward zero by |b| per signed quotient unit, dropping the remainder. Wider counters accommodate all blocks for int operands.',
    'O(log M) for M = 2 + |a| + |b|', 'O(log M)',
    'long long operate(int a, int b, string op)',
    `using I = long long;
auto collect = [](I balance, I step, I reward) {
    auto fits = [&](I delta) {
        if (balance > 0) return balance + delta >= 0;
        if (balance < 0) return balance + delta <= 0;
        return false;
    };
    if (!fits(step)) return 0LL;
    vector<pair<I, I>> blocks{{step, reward}};
    while (fits(step + step)) {
        step += step;
        reward += reward;
        blocks.push_back({step, reward});
    }
    I total = 0;
    while (!blocks.empty()) {
        auto [delta, gain] = blocks.back();
        blocks.pop_back();
        if (fits(delta)) {
            balance += delta;
            total += gain;
        }
    }
    return total;
};
auto opposite = [&](I x) {
    I step = x < 0 ? 1 : -1;
    return collect(x, step, step);
};
if (op == "-") return a + opposite(b);
if (op == "*") {
    if (b < 0) return collect(b, 1, opposite(a));
    return collect(b, -1, a);
}
bool sameSign = (a < 0) == (b < 0);
return collect(a, sameSign ? opposite(b) : b, sameSign ? 1 : -1);`,
    [[-23,5,'/',-4],[6,-8,'-',14],[-7,-9,'*',63],[4,-11,'/',0],[0,13,'*',0],
     [-29,-7,'/',4],[17,-3,'*',-51],[7,11,'-',-4],
     [-2147483648,-1,'/',2147483648],[2147483647,-2147483648,'-',4294967295]]),

  code('16.10', 'Living People', 'Medium',
    'Parallel nonempty arrays birth and death give inclusive lifespans, with 1900 ≤ birth[i] ≤ death[i] ≤ 2000. Return the earliest year with the largest number of people alive for any part of that year.',
    'All three people are alive during 1954. One dies that year and another is born then, so both contribute.',
    'A death changes the count at the start of the following year.',
    'Record +1 in each birth bucket and −1 just after the death bucket. An extra slot absorbs departures after 2000. A running sum then counts active intervals each year. Save the year only on strict improvement so tied years cannot displace an earlier peak.',
    'O(n + Y) for Y years', 'O(Y), here Y = 101',
    'int peakYear(vector<int> birth, vector<int> death)',
    `int change[102]{};
for (size_t i = 0; i < birth.size(); ++i) {
    ++change[birth[i] - 1900];
    --change[death[i] - 1900 + 1];
}
int active = 0, best = 0, year = 1900;
for (int i = 0; i <= 100; ++i) {
    active += change[i];
    if (active > best) {
        best = active;
        year = 1900 + i;
    }
}
return year;`,
    [[[1922,1954,1940],[1954,1988,1961],1954],[[1900,2000],[1900,2000],1900],
     [[2000,1997],[2000,2000],2000],[[1928,1929],[1931,1935],1929]]),

  code('16.11', 'Diving Board', 'Easy',
    'Use exactly k ≥ 0 planks, each of length shortLen or longLen, with 0 < shortLen ≤ longLen. Return the distinct total lengths in ascending order. Assume all totals fit in int. Zero planks give length zero.',
    'Three length-2 planks total 6. Replacing them one at a time with length-5 planks adds 3 each time, reaching 9, 12 and 15.',
    'Does the order of the planks change a total?',
    'A board is characterized by its count of long planks. Enumerate that count from zero through k. Each increase adds the fixed difference between lengths, so the totals are already ordered and unique unless the lengths are equal. In that case return just one total.',
    'O(k + 1) worst case', 'O(1) extra',
    'vector<int> boardLengths(int shortLen, int longLen, int k)',
    `int base = shortLen * k;
if (shortLen == longLen) return {base};
vector<int> lengths;
for (int i = 0; i <= k; ++i)
    lengths.push_back(base + i * (longLen - shortLen));
return lengths;`,
    [[2,5,3,[6,9,12,15]],[7,7,4,[28]],[2,8,0,[0]],[1,9,1,[1,9]]]),

  code('16.12', 'XML Encoding', 'Medium',
    'Encode a valid XML tree supplied as traversal events: +name opens an element, @name=value adds an attribute before any content, #text adds text, and - closes the current element. Unique names in the dictionary have IDs starting at 1 in list order. Emit an element ID, each attribute ID and value in order, 0 to end attributes, encoded content in order, then 0 to close. Return space-separated tokens. Text and values are nonempty single words other than 0.',
    'The note opens with ID 1 and attribute 2 blue. Its first 0 starts content. The child emits 3 0 rain 0, and the final 0 closes the note.',
    'Which event proves that the most recently opened element has no more attributes?',
    'Index names once. Reading an opening tag starts an attribute phase, and any non-attribute event ends that phase with a zero. Only the innermost element can still be taking attributes, because opening a child already ended its parent’s phase. A close always emits a further zero, even for an empty element. The traversal events supply nesting order without needing a parser.',
    'O(total input characters) average', 'O(dictionary characters + output)',
    'string encodeXml(vector<string> names, vector<string> events)',
    `unordered_map<string, int> id;
for (int i = 0; i < (int)names.size(); ++i) id[names[i]] = i + 1;
string result;
auto emit = [&](const string& token) {
    if (!result.empty()) result += ' ';
    result += token;
};
bool attributes = false;
for (const auto& event : events) {
    char kind = event[0];
    if (attributes && kind != '@') {
        emit("0");
        attributes = false;
    }
    if (kind == '+') {
        emit(to_string(id.at(event.substr(1))));
        attributes = true;
    } else if (kind == '@') {
        size_t split = event.find('=');
        emit(to_string(id.at(event.substr(1, split - 1))));
        emit(event.substr(split + 1));
    } else if (kind == '#') {
        emit(event.substr(1));
    } else {
        emit("0");
    }
}
return result;`,
    [[['note','ink','body'],['+note','@ink=blue','+body','#rain','-','-'],'1 2 blue 0 3 0 rain 0 0'],
     [['box'],['+box','-'],'1 0 0'],
     [['x','y','z'],['+z','@y=up','@x=on','-'],'3 2 up 1 on 0 0'],
     [['p','br'],['+p','#hi','+br','-','#bye','-'],'1 0 hi 2 0 0 bye 0']]),

  code('16.13', 'Bisect Squares', 'Medium',
    'Each axis-aligned square is [left,bottom,side] in integer units, with positive side and all inputs of magnitude at most 10000. Find a line splitting both areas equally. Return [A,B,C] for Ax + By = C, using integers with no common factor above 1 and the first nonzero coefficient positive. For coincident centers choose the horizontal bisector.',
    'The centers (1,1) and (4,3) lie on 2x − 3y = −1. That line bisects both squares.',
    'A half-turn about a square’s center preserves the square and swaps the two sides of any line through that center.',
    'Use twice each center coordinate so odd sides need no rounding. For a displacement (dx,dy), the normal (dy,−dx) is perpendicular to the connecting line. Double those coefficients to compensate for doubled coordinates on the right side. Divide the triple by its gcd and fix its sign. If the displacement vanishes, use the normal (0,1).',
    'O(1) for bounded coordinates', 'O(1)',
    'vector<long long> bisector(vector<int> p, vector<int> q)',
    `long long x = 2 * p[0] + p[2], y = 2 * p[1] + p[2];
long long dx = 2 * q[0] + q[2] - x;
long long dy = 2 * q[1] + q[2] - y;
long long a = dy, b = -dx;
if (a == 0 && b == 0) b = 1;
long long c = a * x + b * y;
a *= 2;
b *= 2;
long long g = gcd(gcd(a, b), c);
if (a < 0 || (a == 0 && b < 0)) g = -g;
return {a / g, b / g, c / g};`,
    [[[0,0,2],[2,1,4],[2,-3,-1]],[[0,0,1],[0,5,1],[2,0,1]],
     [[1,-3,3],[0,-4,5],[0,2,-3]],[[-2,-1,2],[4,-1,2],[0,1,0]]]),

  code('16.14', 'Best Line', 'Hard',
    'Parallel arrays x and y describe at least two distinct points, with no duplicates and integer coordinates between −10000 and 10000. Return the zero-based pair [i,j], i < j, defining a line through as many input points as possible. Among all qualifying pairs choose the lexicographically smallest.',
    'Points 0, 2 and 3 lie on y = 2x + 1. Pair [0,2] is the first pair on that three-point line.',
    'With one endpoint fixed, how can you group points on opposite rays of the same line without comparing floating-point slopes?',
    'Fix an anchor i and count only later points by direction. Reduce each direction by its gcd and force its first nonzero component positive, merging opposite rays. Keep the earliest partner in each bucket. Every line is counted in full at its earliest anchor, so later partial counts cannot beat its full count. Compare index pairs explicitly on ties.',
    'O(n² log n) with ordered maps', 'O(n)',
    'vector<int> bestLine(vector<int> x, vector<int> y)',
    `int best = 0;
vector<int> answer;
for (int i = 0; i < (int)x.size(); ++i) {
    // Direction -> (number of partners, first partner).
    map<pair<int, int>, pair<int, int>> groups;
    for (int j = i + 1; j < (int)x.size(); ++j) {
        int dx = x[j] - x[i], dy = y[j] - y[i];
        int g = gcd(dx, dy);
        if (dx < 0 || (dx == 0 && dy < 0)) g = -g;
        auto& [count, first] = groups[{dx / g, dy / g}];
        if (count == 0) first = j;
        ++count;
        vector<int> candidate{i, first};
        if (count > best || (count == best && candidate < answer)) {
            best = count;
            answer = candidate;
        }
    }
}
return answer;`,
    [[[0,1,2,-1],[1,0,5,-1],[0,2]],[[2,5,5,5],[3,0,7,-2],[1,2]],
     [[0,1,0,1],[0,0,1,1],[0,1]],[[1,2,1,1,4],[2,2,3,0,2],[0,1]]]),

  code('16.15', 'Master Mind', 'Medium',
    'Score two four-letter strings secret and guess over R, G, B and Y. Return [exact,misplaced]. Exact matches share a position and a color. Then pair remaining equal colors across different positions, using each occurrence at most once.',
    'The initial B matches exactly. The remaining secret letters are B, Y, R; the guess has R, R, B. Only one of those two R guesses and the last B can score, for two misplaced matches.',
    'Remove all exact matches before counting colors.',
    'On a first pass count exact positions and bank only unmatched secret letters. On a second pass skip exact guesses and spend one available count per matching color. Once a color runs out, further guesses of it earn nothing. This reserves exact slots even when duplicates appear earlier.',
    'O(n) for n slots', 'O(1)', 'vector<int> scoreGuess(string secret, string guess)',
    `int exact = 0, misplaced = 0;
int stock[26]{};
for (size_t i = 0; i < secret.size(); ++i) {
    if (secret[i] == guess[i]) ++exact;
    else ++stock[secret[i] - 'A'];
}
for (size_t i = 0; i < guess.size(); ++i) {
    if (secret[i] == guess[i]) continue;
    int& remaining = stock[guess[i] - 'A'];
    if (remaining > 0) {
        --remaining;
        ++misplaced;
    }
}
return {exact, misplaced};`,
    [['BBYR','BRRB',[1,2]],['GYYG','GYYG',[4,0]],['RRBG','BGRR',[0,4]],['YYYY','GGGG',[0,0]]]),

  code('16.16', 'Sub Sort', 'Medium',
    'Return the shortest inclusive, zero-based interval [left,right] whose sorting makes the entire array nondecreasing. Return [] if the input is already sorted.',
    'The 8 must move past the 7 at index 4, and the 3 must move before the 8 at index 1. Sorting indices 1 through 4 yields [1,3,5,7,8,9].',
    'Mark every element smaller than something to its left. Repeat in reverse with the opposite comparison.',
    'Scan left to right tracking the maximum seen. A smaller value completes an inversion, so the last such position is the required right edge. Symmetrically, the first value larger than a later minimum is the left edge. Every inversion is contained between these extremes, and trimming either edge would leave an inversion unresolved.',
    'O(n)', 'O(1)', 'vector<int> subSort(vector<int> nums)',
    `int high = INT_MIN, low = INT_MAX;
int left = -1, right = -1;
for (int i = 0; i < (int)nums.size(); ++i) {
    if (nums[i] < high) right = i;
    high = max(high, nums[i]);
}
if (right == -1) return {};
for (int i = (int)nums.size() - 1; i >= 0; --i) {
    if (nums[i] > low) left = i;
    low = min(low, nums[i]);
}
return {left, right};`,
    [[[1,8,5,3,7,9],[1,4]],[[1,2,2,3],[]],[[5,3,1],[0,2]],[[2,2,1,2],[0,2]],[[],[]]]),

  code('16.17', 'Contiguous Sequence', 'Medium',
    'Given a nonempty array of signed ints, return the largest sum of any nonempty contiguous slice. Use a 64-bit sum.',
    'The slice [6,−1,4] totals 9. Extending left costs 5, and crossing the later −8 gains only 3 in return.',
    'Either extend the best slice ending at the previous index or start over with the current element.',
    'Keep the best sum ending at the previous position. A negative prefix can only lower the next sum, so discard it; otherwise extend it. Track the largest ending sum across the scan. Initializing from a real element makes an all-negative array return its least negative value.',
    'O(n)', 'O(1)', 'long long largestSlice(vector<int> nums)',
    `long long ending = nums[0], best = ending;
for (size_t i = 1; i < nums.size(); ++i) {
    ending = max(0LL, ending) + nums[i];
    best = max(best, ending);
}
return best;`,
    [[[-5,6,-1,4,-8,3],9],[[-8,-2,-7],-2],[[0],0],[[2147483647,1],2147483648]]),

  code('16.18', 'Pattern Matching', 'Hard',
    'Can a pattern over a and b expand to exactly the lowercase string value? Each symbol stands for a fixed string throughout the expansion. Substitutions may be empty or equal. An empty pattern expands only to an empty value.',
    'For abba, using a = “sun” and b = “go” gives sun + go + go + sun, exactly “sungogosun”.',
    'Once the length of the first symbol’s expansion is chosen, the total length constrains the other symbol.',
    'Call the first symbol the main one, even when it is b. Try each feasible main length. The remaining characters must divide evenly among the other occurrences, or be zero if none occur. Walk the pattern comparing each block with its symbol’s first block in the original string. The length equation ensures every comparison stays inside the value.',
    'O((v + 1)(p + v)) for pattern length p and value length v', 'O(1) extra',
    'bool matchesPattern(string pattern, string value)',
    `if (pattern.empty()) return value.empty();
char main = pattern[0];
size_t m = count(pattern.begin(), pattern.end(), main);
size_t other = pattern.size() - m;
for (size_t width = 0; width <= value.size() / m; ++width) {
    size_t rest = value.size() - width * m;
    if (other == 0 ? rest != 0 : rest % other != 0) continue;
    size_t altWidth = other ? rest / other : 0;
    size_t altStart = string::npos, pos = 0;
    bool ok = true;
    for (char c : pattern) {
        if (c != main && altStart == string::npos) altStart = pos;
        size_t start = c == main ? 0 : altStart;
        size_t len = c == main ? width : altWidth;
        if (value.compare(pos, len, value, start, len) != 0) {
            ok = false;
            break;
        }
        pos += len;
    }
    if (ok) return true;
}
return false;`,
    [['abba','sungogosun',true],['abab','abcd',false],['bbb','hihihi',true],['bab','x',true],
     ['aa','odd',false],['','x',false],['','',true],['abba','',true]]),

  code('16.19', 'Pond Sizes', 'Medium',
    'Each digit in a rectangular grid of strings represents one height. Zeros are water; all other digits are land. Water cells touching along an edge or a corner share a pond. Return pond sizes in discovery order, scanning rows top to bottom and each row left to right.',
    'The upper-left zero connects diagonally to the middle row and then down, forming a pond of three. The two rightmost zeros form a second pond.',
    'Mark a water cell when you schedule it for exploration so two neighbors cannot schedule it twice.',
    'Scan for the first unclaimed zero. Flood it with an explicit stack, changing each discovered zero to land in the local grid. Examine all eight surrounding positions, counting one cell per pop. An empty stack means all paths from that seed are exhausted, so append the count and resume the scan.',
    'O(rows × columns)', 'O(rows × columns) worst case',
    'vector<int> pondSizes(vector<string> grid)',
    `if (grid.empty()) return {};
int rows = grid.size(), cols = grid[0].size();
vector<int> sizes;
for (int r = 0; r < rows; ++r) {
    for (int c = 0; c < cols; ++c) {
        if (grid[r][c] != '0') continue;
        vector<pair<int, int>> todo{{r, c}};
        grid[r][c] = '1';
        int area = 0;
        while (!todo.empty()) {
            auto [i, j] = todo.back();
            todo.pop_back();
            ++area;
            for (int y = i - 1; y <= i + 1; ++y) {
                for (int x = j - 1; x <= j + 1; ++x) {
                    if (y < 0 || y >= rows || x < 0 || x >= cols) continue;
                    if (grid[y][x] != '0') continue;
                    grid[y][x] = '1';
                    todo.push_back({y, x});
                }
            }
        }
        sizes.push_back(area);
    }
}
return sizes;`,
    [[['01110','10110','10111'],[3,2]],[['123','456'],[]],[['00','00'],[4]],[['0100010'],[1,3,1]],[[],[]]]),

  code('16.20', 'T9', 'Medium',
    'Given a digit string and a dictionary of distinct nonempty lowercase words, return all exact keypad matches in dictionary order. Keys 2 through 9 correspond respectively to abc, def, ghi, jkl, mno, pqrs, tuv and wxyz. Keys 0 and 1 have no letters.',
    '“home”, “good”, “gone” and “hood” all type as 4663. The l in “gold” uses key 5, so its third digit fails.',
    'Instead of generating every possible spelling, translate dictionary letters to digits.',
    'Use a 26-character lookup indexed by letter. Discard words of the wrong length and compare digits left to right until the first mismatch. Each word has just one encoding. For many queries on the same dictionary, precompute a hash table from encodings to lists of words in input order.',
    'O(words + characters inspected)', 'O(1) extra',
    'vector<string> t9(string digits, vector<string> words)',
    `const string key = "22233344455566677778889999";
vector<string> matches;
for (const auto& word : words) {
    if (word.size() != digits.size()) continue;
    size_t i = 0;
    while (i < word.size() && key[word[i] - 'a'] == digits[i]) ++i;
    if (i == word.size()) matches.push_back(word);
}
return matches;`,
    [['4663',['home','good','gold','gone','hood'],['home','good','gone','hood']],
     ['79',['sw','rz','say','qi'],['sw','rz']],['10',['if','in'],[]],['228',['bat','act','at'],['bat','act']]]),

  code('16.21', 'Sum Swap', 'Medium',
    'Exchange exactly one value from each int array so their new sums agree. Return [valueFromA,valueFromB] using the first feasible position in a, or [] if impossible. Equal values may be exchanged.',
    'The sums are 14 and 10. Trading the first 6 for 4 lowers the first sum by 2 and raises the other by 2, leaving both at 12.',
    'If a loses x and gains y, b does the opposite. How much does the difference of sums change?',
    'Let d be sum(a) − sum(b). A swap requires 2(x − y) = d, so odd differences fail immediately. Store values from b in a hash set and scan a in order for y = x − d/2. Use wide arithmetic for totals and candidate keys to avoid wraparound.',
    'O(n + m) average', 'O(m)',
    'vector<int> sumSwap(vector<int> a, vector<int> b)',
    `long long diff = accumulate(a.begin(), a.end(), 0LL)
               - accumulate(b.begin(), b.end(), 0LL);
if (diff % 2 != 0) return {};
unordered_set<long long> available(b.begin(), b.end());
for (int x : a) {
    long long y = x - diff / 2;
    if (available.count(y)) return {x, int(y)};
}
return {};`,
    [[[6,8],[4,6],[6,4]],[[1],[2],[]],[[1,4],[2,3],[]],[[3,1],[1,3],[3,3]],
     [[-3,5],[1,9],[-3,1]],[[],[0],[]]]),

  code('16.22', 'Langton’s Ant', 'Medium',
    'Start on an infinite white grid facing right. For each of k ≥ 0 steps, turn right on white or left on black, flip that cell, then advance one cell. Instead of printing, return rows of the smallest rectangle containing every position visited, including the final one. North is up. Use . for white and # for black; overlay the ant with U, R, D or L for its heading.',
    'After four right turns the ant is back at the black starting cell. The fifth move turns left to face up, whitens that cell and adds a new top row.',
    'Only black cells need storage. Track the extremes of the path separately, since a cell can become white again.',
    'Number the directions clockwise and store black coordinate pairs in a set. A successful erase means the cell was black, so turn left; otherwise insert it and turn right. Move, then expand the four bounds. Offset coordinates by the minimum row and column when drawing, and place the heading last to cover the current color.',
    'O(k log(k + 2) + A) for output area A', 'O(k + A)',
    'vector<string> antBoard(int k)',
    `set<pair<int, int>> black;
int r = 0, c = 0, dir = 1;
int top = 0, bottom = 0, left = 0, right = 0;
int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
for (int i = 0; i < k; ++i) {
    if (black.erase({r, c})) {
        dir = (dir + 3) % 4;
    } else {
        black.insert({r, c});
        dir = (dir + 1) % 4;
    }
    r += dr[dir];
    c += dc[dir];
    top = min(top, r);
    bottom = max(bottom, r);
    left = min(left, c);
    right = max(right, c);
}
vector<string> rows(bottom - top + 1, string(right - left + 1, '.'));
for (auto [y, x] : black) rows[y - top][x - left] = '#';
rows[r - top][c - left] = "URDL"[dir];
return rows;`,
    [[5,['.U','#.','##']],[0,['R']],[1,['#','D']],[2,['.#','L#']],[4,['#R','##']]]),

  code('16.23', 'Rand7 from Rand5', 'Medium',
    'Produce a uniform integer from 0 through 6 using independent uniform draws from 0 through 4. To replay the random source, draws lists its outputs in order. Consume disjoint pairs (a,b), encode each as 5a + b, and use the largest initial range with equally many representatives of each residue modulo 7. Return the first accepted residue or −1 if the tape runs out.',
    'The first pair (4,3) encodes 23 and is rejected. The next pair (2,1) encodes 11, whose remainder modulo 7 is 4.',
    'How many complete groups of seven fit in 25 equally likely ordered pairs?',
    'The base-five encoding gives every number from 0 to 24 the same probability. Accept 0 through 20: each remainder occurs exactly three times. Reject 21 through 24 and use two fresh draws, since reducing all 25 outcomes directly would favor four remainders. An unbounded source needs 25/21 pairs on average; a finite tape can end mid-pair.',
    'O(1) expected, O(n) worst on n draws', 'O(1)',
    'int rand7(vector<int> draws)',
    `for (size_t i = 0; i + 1 < draws.size(); i += 2) {
    int sample = 5 * draws[i] + draws[i + 1];
    if (sample < 21) return sample % 7;
}
return -1;`,
    [[[4,3,2,1],4],[[4,0],6],[[4,1,4,4,2],-1],[[0,0,3,3],0],[[],-1]]),

  code('16.24', 'Pairs with Sum', 'Medium',
    'Find every distinct unordered value pair adding to target in an int array. Each pair needs two different positions. Write each pair smaller value first, order the pairs lexicographically, and return them flattened into one vector. A pair appears only once regardless of frequency.',
    'The distinct pairs making 8 are (1,7), (3,5) and (4,4). There are two copies of 4, and the repeated 7 adds no new pair.',
    'After sorting, which endpoint can you discard when the current sum is too small?',
    'Sort and place pointers at opposite ends. If the sum is low, even the largest available partner cannot rescue the left value; move left inward. For a high sum move right inward. On a match emit both and skip all copies at both ends. Requiring left < right ensures a doubled value is used only when two copies exist.',
    'O(n log n)', 'O(log n) sorting stack',
    'vector<int> pairsWithSum(vector<int> nums, int target)',
    `sort(nums.begin(), nums.end());
int left = 0, right = (int)nums.size() - 1;
vector<int> result;
while (left < right) {
    int x = nums[left], y = nums[right];
    long long sum = 1LL * x + y;
    if (sum < target) ++left;
    else if (sum > target) --right;
    else {
        result.push_back(x);
        result.push_back(y);
        while (left < right && nums[left] == x) ++left;
        while (left < right && nums[right] == y) --right;
    }
}
return result;`,
    [[[4,7,1,5,4,3,7],8,[1,7,3,5,4,4]],[[2],4,[]],[[-6,0,6,-1,1],0,[-6,6,-1,1]],
     [[0,0,0,0],0,[0,0]],[[],1,[]]]),

  code('16.25', 'LRU Cache', 'Hard',
    'Simulate an initially empty cache with nonnegative capacity and commands "put key value" or "get key" using nonnegative ints. Return the get results in order, using −1 for a miss. A successful get or any put makes that key most recent. When a new entry exceeds capacity, evict the least recently used key. Aim for average constant time per operation.',
    'Reading 2 refreshes it, so inserting 5 evicts 7. The next read of 7 misses and the read of 5 returns 50.',
    'A list can move an existing node to the front in constant time if you already have its iterator.',
    'Keep key-value nodes in a list ordered newest to oldest and index each key by a list iterator. Splice a hit to the front without invalidating the iterator. Overwrite an existing value in place or insert a new front node. On overflow, erase the tail key from the index before removing the node. Capacity zero then evicts each insertion immediately.',
    'O(commands) average for bounded integers', 'O(capacity) extra',
    'vector<int> lruCache(int capacity, vector<string> commands)',
    `using Entries = list<pair<int, int>>;
Entries entries;
unordered_map<int, Entries::iterator> index;
vector<int> reads;
for (const auto& command : commands) {
    istringstream input(command);
    string op;
    int key, value;
    input >> op >> key;
    auto hit = index.find(key);
    if (hit != index.end())
        entries.splice(entries.begin(), entries, hit->second);
    if (op == "get") {
        reads.push_back(hit == index.end() ? -1 : hit->second->second);
        continue;
    }
    input >> value;
    if (hit != index.end()) {
        hit->second->second = value;
        continue;
    }
    entries.emplace_front(key, value);
    index[key] = entries.begin();
    if (entries.size() > size_t(capacity)) {
        index.erase(entries.back().first);
        entries.pop_back();
    }
}
return reads;`,
    [[2,['put 2 20','put 7 70','get 2','put 5 50','get 7','get 5'],[20,-1,50]],
     [2,['put 1 3','put 2 4','put 1 8','put 3 6','get 2','get 1'],[-1,8]],
     [0,['put 1 9','get 1'],[-1]],[1,['get 5','put 5 0','get 5','get 5'],[-1,0,0]]]),

  code('16.26', 'Calculator', 'Medium',
    'Evaluate a valid expression of positive decimal integers and binary +, -, * and /, with optional spaces between tokens and no parentheses. Multiplication and division bind more tightly than addition and subtraction; equal precedence associates left to right. Use double arithmetic, including fractional division. Assume finite intermediate results.',
    'The product and quotient chain 9 / 4 * 2 is 4.5, so 18 − 4.5 + 1 gives 14.5.',
    'Keep the last signed term outside the committed sum until you know whether the next operator will multiply or divide it.',
    'Read each number together with the operator that precedes it, treating the first as positive. Multiplication and division update the pending term immediately in reading order. At a plus or minus, commit the previous term to the total and start a new signed term. Add the last term once after input ends.',
    'O(n) characters', 'O(1) extra',
    'double calculate(string expression)',
    `double total = 0, term = 0;
char op = '+';
size_t i = 0;
while (i < expression.size()) {
    if (expression[i] == ' ') {
        ++i;
        continue;
    }
    double number = 0;
    while (i < expression.size() && isdigit(expression[i])) {
        number = number * 10 + (expression[i] - '0');
        ++i;
    }
    if (op == '*') term *= number;
    else if (op == '/') term /= number;
    else {
        total += term;
        term = op == '-' ? -number : number;
    }
    while (i < expression.size() && expression[i] == ' ') ++i;
    if (i < expression.size()) op = expression[i++];
}
return total + term;`,
    [['18 - 9 / 4 * 2 + 1',14.5],['40/5/2',4],[' 27 ',27],['3-5*4+7/2',-13.5],['8-3-2',3]]),
];
