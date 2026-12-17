import {code,discuss} from './items.js';

export default [
  // Arrays and strings
  code('1.1', 'Is Unique', 'Easy',
    'Does every character in the ASCII string s occur at most once? Count spaces and distinguish uppercase from lowercase. Try using only integer variables for storage.',
    'The two o characters in “brook” occupy different positions but have the same ASCII code.',
    'One 64-bit integer has room for 64 yes/no answers. How many do you need for ASCII?',
    'Split the 128 codes into two groups. Use the lower six bits of each code to select a bit in its group. A bit that was already set identifies a repeat; otherwise set it before moving on. Shifting an unsigned 64-bit 1 keeps even bit 63 usable.',
    'O(n)', 'O(1)', 'bool isUnique(string s)',
    `unsigned long long low = 0, high = 0;
for (unsigned char c : s) {
    auto& group = c < 64 ? low : high;
    auto bit = 1ULL << (c % 64);
    if (group & bit) return false;
    group |= bit;
}
return true;`,
    [['brook',false],['A a!',true],['',true],['a  b',false],['!a',true],['??',false]]),

  code('1.2', 'Check Permutation', 'Easy',
    'Can you reorder all characters of ASCII string a to obtain b? Spaces, punctuation and letter case must match exactly.',
    'Both strings have two o characters, one m, one n and one exclamation mark.',
    'Equal sets of characters are not enough. What can you spend once per occurrence?',
    'Reject unequal lengths. Deposit one count for each character in a, then withdraw counts for b. A negative balance means b needs more copies than exist. If all withdrawals succeed, equal lengths leave no unused characters.',
    'O(n + m)', 'O(1)', 'bool isPermutation(string a, string b)',
    `if (a.size() != b.size()) return false;
int remaining[128]{};
for (unsigned char c : a) ++remaining[c];
for (unsigned char c : b) {
    if (--remaining[c] < 0) return false;
}
return true;`,
    [['moon!','!onom',true],['pep','pee',false],['Map','pam',false],['x ','x',false],['','',true]]),

  code('1.3', 'URLify', 'Easy',
    'The first length characters of buffer are ASCII text; the remaining characters are spare room. Replace each space in the text with the three characters %20 in place. Return just the encoded text. The buffer is large enough, and length can be zero.',
    'Only “red fox” is text. Its space expands into three characters, consuming the two spare positions.',
    'If you expand the first space while moving right, where will the next unread character go?',
    'Each space adds two slots. Count those slots to locate the output end, then copy the text from right to left. The write position never falls behind the unread prefix. Shrink the buffer to the computed length so extra padding is not returned.',
    'O(length)', 'O(1) extra', 'string urlify(string buffer, int length)',
    `int end = length;
for (int i = 0; i < length; ++i) {
    if (buffer[i] == ' ') end += 2;
}
buffer.resize(end);
for (int i = length - 1; i >= 0; --i) {
    if (buffer[i] == ' ') {
        buffer[--end] = '0';
        buffer[--end] = '2';
        buffer[--end] = '%';
    } else {
        buffer[--end] = buffer[i];
    }
}
return buffer;`,
    [['red fox  ',7,'red%20fox'],['  z    ',3,'%20%20z'],['go    ',3,'go%20'],['hi   ',2,'hi'],['   ',0,'']]),

  code('1.4', 'Palindrome Permutation', 'Easy',
    'Can the letters of phrase be rearranged to read the same in both directions? The input contains English letters and spaces. Ignore spaces and case; an empty sequence qualifies.',
    'Ignoring case and spaces, “V iCic” has two i’s, two c’s and one v. Putting v in the center gives “civic”.',
    'Consider which letters can occupy matching positions on opposite sides of the center.',
    'A mirrored pair uses two copies of a letter. Toggle a bit on every occurrence, so only letters with odd counts survive. At most one such letter can occupy the center. Clearing the lowest set bit must therefore leave zero.',
    'O(n)', 'O(1)', 'bool palindromePermutation(string phrase)',
    `unsigned odd = 0;
for (char c : phrase) {
    if (c == ' ') continue;
    int letter = tolower(c) - 'a';
    odd ^= 1u << letter;
}
return (odd & (odd - 1)) == 0;`,
    [['V iCic',true],['civic duty',false],['B b A a',true],['   ',true],['ab',false]]),

  code('1.5', 'One Away', 'Medium',
    'Return whether ASCII string a can become b with at most one single-character insertion, deletion or substitution. An unchanged string counts.',
    'Removing the r from “crate” leaves “cate”. After that skipped character, the remaining letters line up.',
    'At the first mismatch, use the lengths to decide whether to advance one cursor or both.',
    'Put the shorter string first and reject a length gap larger than one. At a mismatch, skip one character in the longer string, or one in each for equal lengths. A second mismatch fails. If the shorter string matches the entire prefix, one extra trailing character costs just one insertion.',
    'O(n + m)', 'O(1) extra', 'bool oneAway(string a, string b)',
    `if (a.size() > b.size()) swap(a, b);
if (b.size() - a.size() > 1) return false;
bool edited = false;
size_t i = 0, j = 0;
while (i < a.size()) {
    if (a[i] == b[j]) {
        ++i;
    } else {
        if (edited) return false;
        edited = true;
        if (a.size() == b.size()) ++i;
    }
    ++j;
}
return true;`,
    [['crate','cate',true],['vine','vines',true],['stone','stove',true],['cart','casts',false],['sky','sky',true],['','or',false],['ab','ba',false]]),

  code('1.6', 'String Compression', 'Easy',
    'Encode each maximal run of identical English letters in s as the letter followed by its decimal length, even for a run of one. Case matters. Return this encoding only if it is strictly shorter than s; otherwise return s.',
    'There are four uppercase Zs, one lowercase z and three qs. The six characters of “Z4z1q3” replace eight.',
    'Track the start of a run and the first position outside it.',
    'Advance the end cursor while the character matches the run start. The difference of the indices gives the entire count, including the last run. Append the letter and decimal count, then start at that end cursor. Compare lengths only after completing the encoding.',
    'O(n)', 'O(n)', 'string compressRuns(string s)',
    `string encoded;
size_t start = 0;
while (start < s.size()) {
    size_t end = start + 1;
    while (end < s.size() && s[end] == s[start]) ++end;
    encoded += s[start];
    encoded += to_string(end - start);
    start = end;
}
if (encoded.size() < s.size()) return encoded;
return s;`,
    [['ZZZZzqqq','Z4z1q3'],['aabb','aabb'],['nope','nope'],['xxxxxxxxxxxx','x12'],['','']]),

  code('1.7', 'Rotate Matrix', 'Medium',
    'Rotate a square image 90 degrees clockwise. Each row of pixels is a vector of 32-bit integers. Rearrange the supplied matrix in place and return it, without allocating a second image. The image may be empty.',
    'The left column 2, 5, 8 becomes the first row in reverse order: 8, 5, 2. The center remains 6.',
    'Which reflection swaps rows with columns? What reflection would then put the top pixel on the right?',
    'Transpose across the main diagonal by swapping each pair only once. A pixel at (r, c) is now at (c, r). Reversing each row moves it to (c, n − 1 − r), exactly its clockwise destination.',
    'O(n²)', 'O(1) extra', 'vector<vector<int>> rotateImage(vector<vector<int>> pixels)',
    `int n = pixels.size();
for (int r = 0; r < n; ++r) {
    for (int c = r + 1; c < n; ++c) {
        swap(pixels[r][c], pixels[c][r]);
    }
}
for (auto& row : pixels) reverse(row.begin(), row.end());
return pixels;`,
    [[[[2,3,4],[5,6,7],[8,9,0]],[[8,5,2],[9,6,3],[0,7,4]]],[[[-1,4],[2,0]],[[2,-1],[0,4]]],[[[13]],[[13]]],[[],[]]]),

  code('1.8', 'Zero Matrix', 'Medium',
    'In a rectangular integer matrix, replace every row and column containing an original zero with zeros. New zeros do not trigger further changes. Return the updated matrix; empty dimensions are allowed.',
    'The only original zero is at row 1, column 2 (zero-based). All of row 1 and the last entry of each other row become zero.',
    'The first cell of a row or column can mark it for later. How will you remember whether the first row itself needs clearing?',
    'Save two flags for the original first row and first column. Scan the interior, marking each affected row and column at its border. In a second pass, clear interior cells with either marker. Clear the borders last, so their markings stay readable throughout the second pass.',
    'O(rows × cols)', 'O(1) extra', 'vector<vector<int>> zeroMatrix(vector<vector<int>> matrix)',
    `if (matrix.empty() || matrix[0].empty()) return matrix;
int rows = matrix.size(), cols = matrix[0].size();
bool clearRow = false, clearCol = false;
for (int x : matrix[0]) clearRow |= x == 0;
for (auto& row : matrix) clearCol |= row[0] == 0;

for (int r = 1; r < rows; ++r) {
    for (int c = 1; c < cols; ++c) {
        if (matrix[r][c] == 0) {
            matrix[r][0] = 0;
            matrix[0][c] = 0;
        }
    }
}
for (int r = 1; r < rows; ++r) {
    for (int c = 1; c < cols; ++c) {
        if (matrix[r][0] == 0 || matrix[0][c] == 0)
            matrix[r][c] = 0;
    }
}
if (clearRow) fill(matrix[0].begin(), matrix[0].end(), 0);
if (clearCol) {
    for (auto& row : matrix) row[0] = 0;
}
return matrix;`,
    [[[[7,8,9],[3,4,0],[1,2,6]],[[7,8,0],[0,0,0],[1,2,0]]],
     [[[5,0,2,6],[0,9,1,3]],[[0,0,0,0],[0,0,0,0]]],
     [[[0,4],[2,3],[7,8]],[[0,0],[0,3],[0,8]]],[[[2,5]],[[2,5]]],[[],[]]]),

  code('1.9', 'String Rotation', 'Easy',
    'Decide whether moving a prefix of ASCII string a to the end can produce b. Allow an empty prefix and treat two empty strings as a match. Use at most one substring search, such as string::find.',
    'Moving the prefix “sun” of “sunrise” after “rise” gives “risesun”.',
    'If a is made of two pieces X and Y, where can you see Y immediately followed by X?',
    'A rotation preserves length, so reject unequal lengths first. Doubling XY gives XYXY, which contains YX across the join. Conversely any length-n window in two copies starts at some cut and wraps in the original order. There is only one search; its cost depends on the search implementation.',
    'O(n²) worst case with string::find; O(n) with linear search', 'O(n)', 'bool isRotation(string a, string b)',
    `if (a.size() != b.size()) return false;
string doubled = a + a;
return doubled.find(b) != string::npos;`,
    [['sunrise','risesun',true],['abc','acb',false],['wool','ool',false],['echo','echo',true],['','',true]]),

  // Linked lists
  code('2.1', 'Remove Dups', 'Easy',
    'Remove repeated values from an unsorted singly linked list, keeping the first node for each value. Relink the nodes and return the surviving values in order as a vector. The runner owns the nodes. How could you avoid a lookup buffer?',
    'The later 4 and both later 9s are skipped. The first occurrences are 4, 9, 2 and −1, in that order.',
    'Keep a pointer to the last node you retained. Which link needs to change when you see a duplicate?',
    'Record retained values in a hash set. On a repeat, point the last retained node past the duplicate without advancing that retained pointer. This also removes consecutive repeats. Without a set, scan the suffix after each retained node and unlink matches, trading O(n²) time for O(1) auxiliary space.',
    'O(n) average', 'O(n)', 'vector<int> removeDups(ListNode* head)',
    `unordered_set<int> seen;
ListNode* last = nullptr;
for (auto p = head; p; p = p->next) {
    if (seen.insert(p->val).second) {
        last = p;
    } else {
        last->next = p->next;
    }
}
vector<int> out;
for (auto p = head; p; p = p->next) out.push_back(p->val);
return out;`,
    [[[4,9,4,2,9,9,-1],[4,9,2,-1]],[[3,3,3],[3]],[[0,-3,7],[0,-3,7]],[[],[]]]),

  code('2.2', 'Return Kth to Last', 'Easy',
    'Return the value k positions from the end of a singly linked list of nonnegative integers, counting the tail as position 1. Return −1 if k is not positive or the list has fewer than k nodes.',
    'Counting backward from 7 gives 7, 6, 0. The third value from the end is 0.',
    'Arrange for a leading pointer to reach null exactly when a trailing pointer reaches the answer.',
    'Advance the lead pointer by k links, failing if a required node is missing. Move both pointers together until the lead is null. Their gap stays k, so the trailing pointer begins the final k-node suffix. If k equals the length it never leaves the head.',
    'O(n)', 'O(1)', 'int kthToLast(ListNode* head, int k)',
    `if (k <= 0) return -1;
auto lead = head;
for (int i = 0; i < k; ++i) {
    if (!lead) return -1;
    lead = lead->next;
}
auto trail = head;
while (lead) {
    lead = lead->next;
    trail = trail->next;
}
return trail->val;`,
    [[[8,0,6,7],3,0],[[1,9],1,9],[[1,9],2,1],[[1,9],3,-1],[[4],0,-1],[[],1,-1]]),

  code('2.3', 'Delete Middle Node', 'Medium',
    'Remove the node at a valid zero-based interior index of a singly linked list. Use head only to locate the node and return the resulting values as a vector. The deletion itself must take only that node pointer, with no access to its predecessor. Do not free runner-owned nodes.',
    'Index 1 holds 8. Copying the next value, 5, into that node and skipping the old 5 leaves 2, 5, 1, 9.',
    'You cannot change the incoming link. Can you change what the current node represents?',
    'Use a helper with no captures to enforce the pointer restriction. Copy the successor’s payload and redirect the current link to the node after the successor. The logical value disappears although the physical node stays. This requires a successor, which explains the tail restriction.',
    'O(1) deletion; O(n) with setup and output', 'O(1) extra', 'vector<int> deleteMiddle(ListNode* head, int index)',
    `auto erase = [](ListNode* node) {
    auto successor = node->next;
    node->val = successor->val;
    node->next = successor->next;
};
auto target = head;
for (int i = 0; i < index; ++i) target = target->next;
erase(target);

vector<int> out;
for (auto p = head; p; p = p->next) out.push_back(p->val);
return out;`,
    [[[2,8,5,1,9],1,[2,5,1,9]],[[7,4,0],1,[7,0]],[[3,3,4,4,6],3,[3,3,4,6]],[[5,1,5,2,8],2,[5,1,2,8]]]),

  code('2.4', 'Partition', 'Medium',
    'Rearrange a singly linked list so that values below pivot precede values at least pivot. For a deterministic result, keep the original order within each group. Relink existing nodes and return their final values as a vector.',
    'With pivot 4, the smaller values are 2, 1, 3. The other group is 7, 4, 6, 4, including both values equal to the pivot.',
    'Build two chains, appending to the tail of each. Remember the next original node before you disconnect a link.',
    'Start each chain with a temporary dummy node so the first append works like any other. Detach each input node and append it according to the strict comparison. Join the lower tail to the upper chain. Detaching ensures the last node cannot still point back into the other group.',
    'O(n)', 'O(1) extra', 'vector<int> partitionList(ListNode* head, int pivot)',
    `ListNode low{}, high{};
auto left = &low;
auto right = &high;
while (head) {
    auto node = head;
    head = head->next;
    node->next = nullptr;
    if (node->val < pivot) {
        left->next = node;
        left = node;
    } else {
        right->next = node;
        right = node;
    }
}
left->next = high.next;
vector<int> out;
for (auto p = low.next; p; p = p->next) out.push_back(p->val);
return out;`,
    [[[7,2,4,1,6,4,3],4,[2,1,3,7,4,6,4]],[[5,5,6],5,[5,5,6]],[[0,-2],1,[0,-2]],[[5,1],3,[1,5]],[[],3,[]]]),

  code('2.5', 'Sum Lists', 'Medium',
    'Add two nonnegative integers given as nonempty lists of decimal digits, with no redundant leading zeros. The runner supplies the first list as head and the second as the vector other in traversal order. Both start with the ones digit unless forward is true, when both start with the most significant digit. Return the sum’s digits as a vector in the same order. Do not convert the whole numbers to integers.',
    'The lists represent 358 and 67 with ones first. The columns give 8 + 7 = 15, 5 + 6 + 1 = 12, then 3 + 1 = 4, so 425 is returned as [5, 2, 4].',
    'Always add from the ones column. How could you change traversal order for the forward case and then restore it?',
    'Build the second chain from its vector using stable node storage. For forward order, reverse both chains so the ones digits align. Walk until both chains and the carry are exhausted, taking the remainder modulo ten for each digit. Restore the first list and reverse the output for forward order; the second chain is local.',
    'O(n + m)', 'O(m) for the second list; O(1) extra beyond lists and result', 'vector<int> sumLists(ListNode* head, vector<int> other, bool forward)',
    `vector<ListNode> nodes(other.size());
ListNode* second = nullptr;
for (int i = (int)other.size() - 1; i >= 0; --i) {
    nodes[i] = {other[i], second};
    second = &nodes[i];
}
auto flip = [](ListNode* p) {
    ListNode* prev = nullptr;
    while (p) {
        auto next = p->next;
        p->next = prev;
        prev = p;
        p = next;
    }
    return prev;
};
if (forward) {
    head = flip(head);
    second = flip(second);
}
auto first = head;
vector<int> digits;
int carry = 0;
while (first || second || carry) {
    int total = carry;
    if (first) {
        total += first->val;
        first = first->next;
    }
    if (second) {
        total += second->val;
        second = second->next;
    }
    digits.push_back(total % 10);
    carry = total / 10;
}
if (forward) {
    flip(head);
    reverse(digits.begin(), digits.end());
}
return digits;`,
    [[[8,5,3],[7,6],false,[5,2,4]],[[9,9],[1],false,[0,0,1]],[[0],[0],true,[0]],[[4,8],[9,5,6],true,[1,0,0,4]],[[1],[2,0,3],false,[3,0,3]]]),

  code('2.6', 'Palindrome', 'Medium',
    'Does a singly linked list of integers read identically from either end? An empty list qualifies. Leave the original links intact when you return.',
    'The outer pair is 8 and 8, the next pair is −2 and −2, and the unpaired 0 is the center.',
    'Move one pointer twice as fast as another to split the list. Only one half needs to be read backward.',
    'Stop the slow pointer at the last node of the first half, including the center for odd lengths. Reverse the suffix and compare it to the prefix until the shorter half runs out. Save the verdict instead of returning early, then reverse the suffix again to restore every link.',
    'O(n)', 'O(1)', 'bool listPalindrome(ListNode* head)',
    `if (!head) return true;
auto slow = head;
auto fast = head;
while (fast->next && fast->next->next) {
    slow = slow->next;
    fast = fast->next->next;
}
auto flip = [](ListNode* p) {
    ListNode* prev = nullptr;
    while (p) {
        auto next = p->next;
        p->next = prev;
        prev = p;
        p = next;
    }
    return prev;
};
auto reversed = flip(slow->next);
auto left = head;
bool equal = true;
for (auto right = reversed; right; right = right->next) {
    if (left->val != right->val) {
        equal = false;
        break;
    }
    left = left->next;
}
slow->next = flip(reversed);
return equal;`,
    [[[8,-2,0,-2,8],true],[[3,5,5,3],true],[[1,2,3,1],false],[[2,8],false],[[7],true],[[],true]]),

  code('2.7', 'Intersection', 'Medium',
    'Two acyclic singly linked lists share a node pool. Indices stand in for addresses: next[i] is node i’s successor, and −1 means null, including for heads a and b. Return the index of the first node reachable from both heads, or −1. Node identities, not stored values, determine a match.',
    'The paths are 0 → 3 → 4 → 2 and 1 → 4 → 2. They first reach the same node at index 4.',
    'How can two walkers travel equal total distances without knowing either length in advance?',
    'When a walker reaches null, send it to the opposite head on the next step. Each walker then covers both unequal prefixes in opposite order. If they did not meet on the first pass, they now reach the shared suffix together, or end together at null for disjoint lists.',
    'O(n + m)', 'O(1) extra', 'int intersection(vector<int> next, int a, int b)',
    `int p = a, q = b;
while (p != q) {
    p = p == -1 ? b : next[p];
    q = q == -1 ? a : next[q];
}
return p;`,
    [[[3,4,-1,4,2],0,1,4],[[1,-1,3,-1],0,2,-1],[[1,2,-1],2,0,2],[[1,-1],0,0,0],[[-1],-1,0,-1]]),

  code('2.8', 'Loop Detection', 'Medium',
    'Use indices as node addresses so a singly linked list can include a loop. Start at head and follow next[i] from each node i; −1 is null. Return the index of the first node visited twice, or −1 if traversal terminates. Ignore unreachable nodes.',
    'The path 0 → 2 → 4 → 1 → 3 → 4 revisits node 4 first. Node 2 is on the approach, not in the loop.',
    'A fast walker can catch a slow walker inside a loop. Is their first meeting necessarily the loop entrance?',
    'Move one walker one step and the other two, checking for null before the double step. When they meet, the fast walker has traveled twice as far, so the slow distance is a multiple of the loop length. Reset one walker to the head and advance both by one. After the prefix length in steps, both are at the entrance.',
    'O(n)', 'O(1) extra', 'int loopEntry(vector<int> next, int head)',
    `int slow = head, fast = head;
while (fast != -1 && next[fast] != -1) {
    slow = next[slow];
    fast = next[next[fast]];
    if (slow == fast) {
        slow = head;
        while (slow != fast) {
            slow = next[slow];
            fast = next[fast];
        }
        return slow;
    }
}
return -1;`,
    [[[2,3,4,4,1],0,4],[[1,2,0],2,2],[[0],0,0],[[2,1,-1],0,-1],[[],-1,-1]]),

  // Stacks and queues
  code('3.1', 'Three in One', 'Medium',
    'Simulate three independent stacks in one data array, each with positive capacity cap. In ops, [1, s, x] pushes nonnegative x onto stack s, [2, s] pops and [3, s] peeks. Stack IDs are 0, 1 and 2. Ignore pushes to a full stack. Return the result of every pop and peek in order, using −1 for an empty stack.',
    'Stack 0 holds 8 then 6; stack 2 holds 4. Peeking at 0 gives 6, popping 2 gives 4, and popping 0 exposes 8 after returning 6.',
    'Give each stack its own base offset. What information tells you where its next push belongs?',
    'Reserve three adjacent blocks of cap slots and keep three heights as metadata. Stack s starts at s × cap, so its top is at base + height − 1. Check the height before every access to prevent spills into a neighboring block. A peek reads the same slot as a pop but leaves the height unchanged.',
    'O(cap + q) for q operations; O(1) per operation', 'O(cap) plus output', 'vector<int> threeStacks(int cap, vector<vector<int>> ops)',
    `vector<int> data(3 * cap);
int height[3]{};
vector<int> out;
for (const auto& op : ops) {
    int s = op[1], base = s * cap;
    if (op[0] == 1) {
        if (height[s] < cap) data[base + height[s]++] = op[2];
    } else if (height[s] == 0) {
        out.push_back(-1);
    } else {
        out.push_back(data[base + height[s] - 1]);
        if (op[0] == 2) --height[s];
    }
}
return out;`,
    [[2,[[1,0,8],[1,2,4],[1,0,6],[3,0],[2,2],[2,0],[3,0]],[6,4,6,8]],
     [1,[[1,1,7],[1,1,9],[2,1],[2,1],[3,2]],[7,-1,-1]],
     [1,[[1,0,1],[1,1,2],[1,2,3],[2,2],[2,1],[2,0]],[3,2,1]],
     [2,[[2,0],[1,0,0],[2,0],[1,0,5],[3,0]],[-1,0,5]]]),

  code('3.2', 'Stack Min', 'Medium',
    'Implement a stack with constant-time push, pop and minimum queries. Replay ops: [1, x] pushes an integer, [2] pops and returns the top, and [3] returns the current minimum without removing it. Return all pop and minimum results in order. Queries and pops are only made on nonempty stacks.',
    'After pushing 7, 2 and 5, the minimum is 2. Popping 5 leaves that minimum intact, and popping 2 restores 7 as the minimum.',
    'If every stack entry remembers the minimum when it arrived, what does the entry below the top tell you after a pop?',
    'Store pairs of value and minimum through that depth. Combine the new value with the previous minimum at push time. Popping automatically uncovers the right minimum, even when the same minimum occurs at several depths. Reserve room for the trace up front to avoid resizing during a push.',
    'O(q) total; O(1) per operation', 'O(q)', 'vector<int> stackMin(vector<vector<int>> ops)',
    `vector<pair<int, int>> entries;
vector<int> out;
entries.reserve(ops.size());
out.reserve(ops.size());
for (const auto& op : ops) {
    if (op[0] == 1) {
        int x = op[1];
        int best = entries.empty() ? x : min(x, entries.back().second);
        entries.push_back({x, best});
    } else if (op[0] == 2) {
        out.push_back(entries.back().first);
        entries.pop_back();
    } else {
        out.push_back(entries.back().second);
    }
}
return out;`,
    [[[[1,7],[1,2],[1,5],[3],[2],[3],[2],[3]],[2,5,2,2,7]],
     [[[1,4],[1,-3],[1,-3],[2],[3],[2],[3]],[-3,-3,-3,4]],
     [[[1,0],[3],[2],[1,9],[3]],[0,0,9]],
     [[[1,6],[1,1]],[]]]),

  code('3.3', 'Stack of Plates', 'Medium',
    'Represent one stack by a sequence of stacks of positive capacity cap. Replay [1, x] to push nonnegative x onto the last stack, starting a new one if full; [2] to pop the last stack; and [3, i] to pop stack i, numbered from 0 at the oldest stack. After a targeted pop, shift each subsequent bottom item onto the preceding stack to fill gaps. Drop empty trailing stacks. Return all pop results, using −1 if the requested stack is missing.',
    'Capacity 2 gives stacks [4, 8], [1, 7], [3] from bottom to top. Popping stack 0 returns 8 and repacks them as [4, 1], [7, 3]. The next targeted pop returns 1; the last stack then holds just 3.',
    'A targeted pop can move a gap all the way to the last stack. Which container exposes both bottom and top efficiently?',
    'Use a deque for each stack, with the top at the back. An ordinary pop touches only the last deque. For a targeted pop, fill the new space with the next deque’s front, then repeat one position farther right. Only the final deque can become empty, so remove it if needed.',
    'O(1) push/pop; O(s) popAt for s stacks', 'O(n) for n stored items plus output', 'vector<int> stackOfPlates(int cap, vector<vector<int>> ops)',
    `deque<deque<int>> stacks;
vector<int> out;
for (const auto& op : ops) {
    if (op[0] == 1) {
        if (stacks.empty() || (int)stacks.back().size() == cap)
            stacks.emplace_back();
        stacks.back().push_back(op[1]);
        continue;
    }
    int i = op[0] == 2 ? (int)stacks.size() - 1 : op[1];
    if (i < 0 || i >= (int)stacks.size()) {
        out.push_back(-1);
        continue;
    }
    out.push_back(stacks[i].back());
    stacks[i].pop_back();
    for (int j = i + 1; j < (int)stacks.size(); ++j) {
        stacks[j - 1].push_back(stacks[j].front());
        stacks[j].pop_front();
    }
    if (stacks.back().empty()) stacks.pop_back();
}
return out;`,
    [[2,[[1,4],[1,8],[1,1],[1,7],[1,3],[3,0],[3,0],[2]],[8,1,3]],
     [1,[[1,9],[1,2],[1,6],[3,1],[3,1],[2],[2]],[2,6,9,-1]],
     [2,[[2],[1,5],[3,1],[2],[1,3],[2]],[-1,-1,5,3]],
     [2,[[1,2],[1,3],[1,4],[2],[2],[2]],[4,3,2]]]),

  code('3.4', 'Queue via Stacks', 'Medium',
    'Build a FIFO queue using two stacks. In the operation trace, [1, x] adds nonnegative x, [2] removes and returns the oldest item, and [3] reads that item without removing it. Return each remove and read result in order, using −1 for an empty queue.',
    'The first read and removal both see 6. Even after 3 arrives, 9 is still ahead of it, so the next two removals return 9 then 3.',
    'Moving a stack into another reverses the order. When is it safe to transfer newer elements?',
    'Push arrivals onto the input stack. For a read or removal, refill the output stack only when it is empty, so older items stay ahead of new arrivals. Each item enters and leaves each stack at most once. A single refill can be expensive, but the total work is linear in the trace length.',
    'O(q) total; O(1) amortized per operation', 'O(q)', 'vector<int> queueViaStacks(vector<vector<int>> ops)',
    `stack<int> incoming, outgoing;
vector<int> out;
for (const auto& op : ops) {
    if (op[0] == 1) {
        incoming.push(op[1]);
        continue;
    }
    if (outgoing.empty()) {
        while (!incoming.empty()) {
            outgoing.push(incoming.top());
            incoming.pop();
        }
    }
    if (outgoing.empty()) {
        out.push_back(-1);
    } else {
        out.push_back(outgoing.top());
        if (op[0] == 2) outgoing.pop();
    }
}
return out;`,
    [[[[1,6],[1,9],[3],[2],[1,3],[2],[2]],[6,6,9,3]],
     [[[2],[3],[1,0],[3],[3],[2],[2]],[-1,-1,0,0,0,-1]],
     [[[1,5],[2],[1,7],[1,7],[2],[3]],[5,7,7]],
     [[[1,4],[1,8]],[]]]),

  code('3.5', 'Sort Stack', 'Medium',
    'The vector items represents a stack from bottom to top, with the top at back(). Return the same stack in bottom-to-top order with its smallest value on top. Use only push, pop, top and empty operations on the input and one temporary stack. Do not use a sorting routine.',
    'The result [9, 5, 2, 2] has 2 at the back. Popping repeatedly would give 2, 2, 5, 9.',
    'Keep the largest processed value on top of the temporary stack. Where can you park larger values while inserting a smaller one?',
    'Hold one popped value in a variable. Move strictly larger temporary tops back to the input until the value fits, then push it on the temporary stack. Using a strict comparison prevents equal values from shuttling forever. When the input empties, transfer everything back so the smallest value lands on top.',
    'O(n²)', 'O(n)', 'vector<int> sortStack(vector<int> items)',
    `stack<int> ordered;
while (!items.empty()) {
    int x = items.back();
    items.pop_back();
    while (!ordered.empty() && ordered.top() > x) {
        items.push_back(ordered.top());
        ordered.pop();
    }
    ordered.push(x);
}
while (!ordered.empty()) {
    items.push_back(ordered.top());
    ordered.pop();
}
return items;`,
    [[[2,9,2,5],[9,5,2,2]],[[-4,0,3],[3,0,-4]],[[8,6,1],[8,6,1]],[[5],[5]],[[],[]]]),

  code('3.6', 'Animal Shelter', 'Medium',
    'Replay shelter events. “dog” and “cat” admit one animal whose ID is the zero-based index of that event. “adoptDog” and “adoptCat” remove the earliest arrival of that species; “adoptAny” removes the earliest arrival overall. Return the ID for each adoption request in order, or −1 if no eligible animal is present.',
    'The dog at event 1 goes first by request. The cats from events 0 and 2 then leave in order, and no dog remains for the last request.',
    'Which two animals could possibly be the oldest overall? The event indices already tell you their arrival order.',
    'Maintain one FIFO queue of IDs per species. For a species request, inspect only its queue. For an unrestricted request, choose the smaller front ID when both exist, or the sole nonempty queue. Removing a front never changes the order of the animals left behind.',
    'O(q) for q events', 'O(q)', 'vector<int> animalShelter(vector<string> events)',
    `queue<int> dogs, cats;
vector<int> out;
for (int i = 0; i < (int)events.size(); ++i) {
    const auto& event = events[i];
    if (event == "dog") {
        dogs.push(i);
    } else if (event == "cat") {
        cats.push(i);
    } else {
        bool dog = event == "adoptDog";
        if (event == "adoptAny") {
            dog = cats.empty() || (!dogs.empty() && dogs.front() < cats.front());
        }
        auto& line = dog ? dogs : cats;
        if (line.empty()) {
            out.push_back(-1);
        } else {
            out.push_back(line.front());
            line.pop();
        }
    }
}
return out;`,
    [[['cat','dog','cat','adoptDog','adoptAny','adoptCat','adoptDog'],[1,0,2,-1]],
     [['adoptAny','dog','adoptCat','dog','adoptAny','adoptAny'],[-1,-1,1,3]],
     [['dog','cat','dog','adoptAny','adoptAny','adoptDog'],[0,1,2]],
     [['cat','adoptAny','adoptAny'],[0,-1]]]),
];
