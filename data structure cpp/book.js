// Cases are [argument, ..., expected result]. The first also serves as the worked example.
export const chapters = [];
function chapter(title, intro, lesson, snippet, trace) {
  chapters.push({ title, intro, lesson, snippet, trace, questions: [] });
}
function q(source, title, level, prompt, why, hint, method, time, space, signature, body, cases) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const solution = signature + ' {\n' + body.split('\n').map(s => '    ' + s).join('\n') + '\n}';
  const starter = signature + ' {\n    // Write your solution here\n    \n    return {};\n}';
  chapters.at(-1).questions.push({ id, source, title, level, prompt, why, hint, method, time, space, signature, starter, solution, cases });
}

chapter('Arrays & Hashing',
  'An array finds a value by its position. A hash table turns that idea around: give it a value and it can tell you where you saw it.',
  'A vector stores elements side by side, so indexing takes constant time. Searching an unsorted vector can take a full scan. An unordered_map trades extra memory for average constant-time lookup by key. A hash function selects a bucket; if many keys collide, a lookup can still take linear time.',
  `vector<int> a{4, 7, 4, 9};
unordered_map<int, int> count;
for (int x : a) ++count[x];
cout << count.at(4);  // 2`,
  'The first 4 creates a zero counter and increments it. The next 4 reuses that counter. Use find when you only want to check a key: unlike operator[], it won’t insert an absent key.');

q(1, 'Two Sum', 'Easy',
  'Given an integer array nums and a target, return the two different indices whose values add up to the target. There is exactly one pair. Return the smaller index first.',
  'At indices 0 and 1, the values 2 and 7 add up to 9.',
  'As you scan, which single value would complete the pair with nums[i]?',
  'Store earlier values with their indices. Look up target − nums[i] before inserting the current value. This order prevents pairing an element with itself, even when the two values are equal. A wider key keeps the subtraction safe.',
  'O(n) average', 'O(n)', 'vector<int> twoSum(vector<int> nums, int target)',
  `unordered_map<long long, int> seen;
for (int i = 0; i < (int)nums.size(); ++i) {
    auto it = seen.find(1LL * target - nums[i]);
    if (it != seen.end()) return {it->second, i};
    seen[nums[i]] = i;
}
return {};`,
  [[[2,7,11,15],9,[0,1]],[[3,2,4],6,[1,2]],[[5,5],10,[0,1]],[[-6,0,8,2],-4,[0,3]],[[0,4,0],0,[0,2]]]);

q(217, 'Contains Duplicate', 'Easy',
  'Return true if any integer appears at least twice in nums. An empty array has no duplicates.',
  'The second 8 repeats the value at index 0.',
  'Do you need the positions, or just a record of membership?',
  'Insert each value into an unordered_set. The second field returned by insert is false exactly when the key was already present. Stop at the first failed insertion.',
  'O(n) average', 'O(n)', 'bool containsDuplicate(vector<int> nums)',
  `unordered_set<int> seen;
for (int x : nums)
    if (!seen.insert(x).second) return true;
return false;`,
  [[[8,3,8,1],true],[[2,3,4],false],[[],false],[[-1,-1],true],[[0],false]]);

q(238, 'Product of Array Except Self', 'Medium',
  'For each index return the product of every other element, without division. Assume at least two elements and that all intermediate products fit in int.',
  'The result at index 1 is 2 × 4 × 5 = 40.',
  'Split each product at the excluded index. Can one sweep handle each side?',
  'Write the product strictly to the left into each output slot. Walk back multiplying by the product strictly to the right. Update each running product only after using it. No division means zeros need no special case.',
  'O(n)', 'O(1) extra', 'vector<int> products(vector<int> nums)',
  `vector<int> out(nums.size());
int left = 1, right = 1;
for (int i = 0; i < (int)nums.size(); ++i) {
    out[i] = left;
    left *= nums[i];
}
for (int i = (int)nums.size() - 1; i >= 0; --i) {
    out[i] *= right;
    right *= nums[i];
}
return out;`,
  [[[2,3,4,5],[60,40,30,24]],[[0,2,-3],[ -6,0,0]],[[0,1,0],[0,0,0]],[[-2,5],[5,-2]]]);

chapter('Strings & Sliding Windows',
  'A window is a contiguous part of a string. Move its edges and update only the characters that enter or leave.',
  'A substring cannot skip characters; a subsequence can. For ASCII text, a small array can count every possible character. A sliding window works when moving one edge repairs a condition without missing a better answer. If both edges only advance, their combined motion is linear.',
  `string s = "leaf";
int vowels = 0;
for (int i = 0; i < (int)s.size(); ++i) {
    auto vowel = [](char c) {
        return string("aeiou").find(c) != string::npos;
    };
    vowels += vowel(s[i]);
    if (i >= 2) vowels -= vowel(s[i - 2]);
    if (i >= 1) cout << vowels << ' ';
}`,
  'The windows “le”, “ea” and “af” contain 1, 2 and 1 vowels. Advancing from “ea” to “af” removes e and adds f. The shared a needs no work.');

q(242, 'Valid Anagram', 'Easy',
  'Decide whether the lowercase English strings s and t contain the same letters with the same multiplicities.',
  'Both words contain one each of e, i, l, n, s and t.',
  'Add a count for each letter in s and subtract one for each letter in t.',
  'First compare lengths. Count s, then spend those counts on t. A negative balance cannot be repaired because the remaining operations only subtract. Equal lengths guarantee that any successful scan ends at zero.',
  'O(n + m)', 'O(1)', 'bool anagram(string s, string t)',
  `if (s.size() != t.size()) return false;
int count[26]{};
for (char c : s) ++count[c - 'a'];
for (char c : t)
    if (--count[c - 'a'] < 0) return false;
return true;`,
  [['listen','silent',true],['aab','abb',false],['ab','a',false],['','',true]]);

q(3, 'Longest Substring Without Repeating Characters', 'Medium',
  'Return the length of the longest contiguous run of distinct characters in the ASCII string s. Spaces count as characters.',
  '“vdf” has three different letters. The entire string repeats v.',
  'Remember the position just after each character’s last appearance. Never move the left edge backward.',
  'For each right edge, move left past the previous copy if that copy is still inside the window. In “abba”, the last a must not pull left back to index 1. The maximum valid length over all right edges is the answer.',
  'O(n)', 'O(1)', 'int longestUnique(string s)',
  `int next[128]{}, left = 0, best = 0;
for (int r = 0; r < (int)s.size(); ++r) {
    int c = s[r];
    left = max(left, next[c]);
    next[c] = r + 1;
    best = max(best, r - left + 1);
}
return best;`,
  [['dvdf',3],['abba',2],['',0],['     ',1],['pwwkew',3]]);

q(76, 'Minimum Window Substring', 'Hard',
  'Find the shortest substring of ASCII string s that contains every character of t, including repeats. Prefer the earliest tie. Return an empty string for empty t or no match.',
  '“BCA” covers all three letters. No shorter substring could contain three different letters.',
  'Track how many required occurrences are missing, not just how many distinct characters.',
  'A positive balance is a deficit and a negative one is a surplus. Expand until all deficits disappear. Then shrink, recording candidates until removing a required character creates a deficit. This checks the shortest feasible window for each right edge.',
  'O(n + m)', 'O(1) extra', 'string minWindow(string s, string t)',
  `if (t.empty()) return "";
int need[128]{}, missing = t.size();
for (int c : t) ++need[c];
int left = 0, start = 0, best = INT_MAX;
for (int r = 0; r < (int)s.size(); ++r) {
    if (need[(int)s[r]]-- > 0) --missing;
    while (!missing) {
        if (r - left + 1 < best) {
            start = left;
            best = r - left + 1;
        }
        if (++need[(int)s[left++]] > 0) ++missing;
    }
}
return best == INT_MAX ? "" : s.substr(start, best);`,
  [['ABBCAD','ABC','BCA'],['aaab','aab','aab'],['a','aa',''],['baaab','ab','ba'],['abc','','']]);

chapter('Linked Lists',
  'In a singly linked list, each node holds a value and a pointer to its successor. The head is your way into the chain.',
  'Reaching the kth node requires following links. Once you have a node, changing its next pointer takes constant time. Save the rest of the chain before overwriting a link. In these exercises the test harness owns the nodes; work with their addresses without deleting them.',
  `ListNode* p = head;
int length = 0;
while (p != nullptr) {
    ++length;
    p = p->next;
}`,
  'On 4 → 8 → 2 the cursor visits three nodes, then becomes null. The head stays at 4. This loop assumes there is no cycle.');

q(206, 'Reverse Linked List', 'Easy',
  'Reverse an acyclic singly linked list by changing its links. Return the new head. The runner displays the values reachable from that head.',
  'The old tail, 9, becomes the new head and 3 becomes the tail.',
  'Keep three pointers: the reversed prefix, the current node and the saved suffix.',
  'Save next before redirecting each link. The reversed prefix grows by one node while the untouched suffix shrinks. When the suffix is empty, the prefix contains the entire reversed list.',
  'O(n)', 'O(1)', 'ListNode* reverseList(ListNode* head)',
  `ListNode* prev = nullptr;
while (head) {
    auto next = head->next;
    head->next = prev;
    prev = head;
    head = next;
}
return prev;`,
  [[[3,7,9],[9,7,3]],[[],[]],[[5],[5]],[[2,2,1,0],[0,1,2,2]]]);

q('2.2', 'Return Kth to Last', 'Easy',
  'Return the value k places from the end of an acyclic list, counting the last node as 1. Values are nonnegative. Return −1 if k is invalid.',
  'Counting backward gives 1, then 6. The second-to-last value is 6.',
  'Can two cursors maintain a gap of exactly k nodes?',
  'Advance a lead cursor k times, rejecting a short list. Move the two cursors together until the lead cursor is null. The gap is still k, so exactly k nodes remain starting at the trailing cursor.',
  'O(n)', 'O(1)', 'int kthLast(ListNode* head, int k)',
  `if (k < 1) return -1;
auto lead = head;
while (k--) {
    if (!lead) return -1;
    lead = lead->next;
}
while (lead) {
    lead = lead->next;
    head = head->next;
}
return head->val;`,
  [[[4,8,6,1],2,6],[[9],1,9],[[],1,-1],[[1,2],3,-1],[[1,2],2,1],[[5],0,-1]]);

q(141, 'Linked List Cycle', 'Easy',
  'Return whether following next pointers ever revisits a node. The test fixture connects the tail to index pos, or to null for −1. Only head is passed to your function.',
  'After 6, the next pointer leads back to the node at index 1.',
  'Two runners at different speeds eventually meet on a circular track. Compare addresses, not values.',
  'Advance one cursor by one link and the other by two. Inside a cycle their relative position changes by one each round, so they must meet. On a finite chain the fast cursor runs out of links first.',
  'O(n)', 'O(1)', 'bool hasCycle(ListNode* head)',
  `auto slow = head, fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) return true;
}
return false;`,
  [[[2,4,6],1,true],[[3,3],-1,false],[[], -1,false],[[8],0,true],[[1,2],0,true]]);

chapter('Stacks & Queues',
  'A stack removes the newest item first. A queue removes the oldest. Choose by asking which pending item should be handled next.',
  'Stack order is useful for nested expressions and undo operations. A queue preserves arrival order, as in breadth-first search. Both expose an element separately from removing it: top or front reads it, and pop discards it. Never read an empty container.',
  `stack<int> s;
queue<int> q;
for (int x : {4, 8, 2}) {
    s.push(x);
    q.push(x);
}
cout << s.top() << ' ' << q.front();`,
  'Both structures receive 4, 8, 2. The stack exposes 2 and the queue exposes 4. After one pop each, both expose 8.');

q(20, 'Valid Parentheses', 'Easy',
  'A string contains only (), [] and {}. Return true if every closing bracket matches the most recent unmatched opening bracket and none are left over.',
  'The inner [] closes first, then (), then the outer {}.',
  'Push the closing character you expect to see later.',
  'Store one expectation per open bracket. A closing character must equal the top expectation; an empty stack or a mismatch is a failure. At the end, every expectation must have been met.',
  'O(n)', 'O(n)', 'bool valid(string s)',
  `stack<char> want;
for (char c : s) {
    if (c == '(') want.push(')');
    else if (c == '[') want.push(']');
    else if (c == '{') want.push('}');
    else {
        if (want.empty() || want.top() != c) return false;
        want.pop();
    }
}
return want.empty();`,
  [['{([])}',true],['([)]',false],[']',false],['((',false],['',true]]);

q(232, 'Implement Queue using Stacks', 'Easy',
  'Use two stacks to simulate a queue. Each nonnegative operation enqueues that value. Each −1 removes the front. Return the removed values in order. Every removal is valid.',
  '4 arrived before 7 and 9, so the removals yield 4, 7, 9.',
  'Transferring a whole stack into another reverses the order. Only transfer when the outgoing stack is empty.',
  'New items go into in. The top of out is always the oldest item if out has anything left. Each value is pushed, transferred at most once and popped, so a long transfer still costs constant time per operation on average over the sequence.',
  'O(n) total', 'O(n)', 'vector<int> runQueue(vector<int> ops)',
  `stack<int> in, out;
vector<int> removed;
for (int x : ops) {
    if (x >= 0) {
        in.push(x);
        continue;
    }
    if (out.empty()) {
        while (!in.empty()) {
            out.push(in.top());
            in.pop();
        }
    }
    removed.push_back(out.top());
    out.pop();
}
return removed;`,
  [[[4,7,-1,9,-1,-1],[4,7,9]],[[0,-1],[0]],[[1,2],[]],[[],[]]]);

q(739, 'Daily Temperatures', 'Medium',
  'For each day, return how many days you must wait for a strictly warmer temperature. Use 0 when there is no warmer future day.',
  'Both days at 70 wait for 74. The day at 69 waits one day for 71.',
  'Keep indices of unanswered days, with the coldest one on top.',
  'When a warmer day arrives, resolve every colder day at the top. Each popped day has seen no earlier warmer day or it would already be gone. Every index enters and leaves the stack at most once.',
  'O(n)', 'O(n)', 'vector<int> waits(vector<int> temps)',
  `vector<int> ans(temps.size());
stack<int> pending;
for (int i = 0; i < (int)temps.size(); ++i) {
    while (!pending.empty() && temps[pending.top()] < temps[i]) {
        int j = pending.top();
        pending.pop();
        ans[j] = i - j;
    }
    pending.push(i);
}
return ans;`,
  [[[70,70,74,69,71],[2,1,0,1,0]],[[3,2,1],[0,0,0]],[[1,2,3],[1,1,0]],[[],[]]]);

chapter('Sorting & Searching',
  'Order lets you rule out many possibilities in one comparison. Sorting creates order; binary search spends it to cut a search range in half.',
  'Sorting n items with std::sort takes O(n log n) comparisons. It can pay off when you need many searches. In a half-open range [lo, hi), lo belongs to the range and hi does not. Each binary search step must shorten that range while keeping every possible answer.',
  `vector<int> a{8, 2, 5, 5};
sort(a.begin(), a.end());
auto it = lower_bound(a.begin(), a.end(), 5);
cout << it - a.begin();  // 1`,
  'The sorted sequence is 2, 5, 5, 8. lower_bound finds the first element at least 5, not just any copy. If no element qualifies, it returns end(), which must not be dereferenced.');

q(704, 'Binary Search', 'Easy',
  'Find target in a strictly increasing integer array. Return its zero-based index, or −1 if absent. Aim for logarithmic time.',
  '9 is the fourth element, at index 3.',
  'Decide whether hi is included before writing the loop condition.',
  'Use a half-open interval. If the midpoint is too small, exclude it and everything before it. Otherwise keep it as a possible lower bound. When the interval is empty, verify the position before indexing.',
  'O(log n)', 'O(1)', 'int searchIndex(vector<int> nums, int target)',
  `int lo = 0, hi = nums.size();
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
}
return lo < (int)nums.size() && nums[lo] == target ? lo : -1;`,
  [[[-4,1,6,9,13],9,3],[[3],3,0],[[1,3],4,-1],[[],0,-1],[[1,4,6],3,-1]]);

q(75, 'Sort Colors', 'Medium',
  'Group the values 0, 1 and 2 in ascending order in one pass over nums. Rearrange the provided vector in place and return it. Do not call a sorting routine.',
  'There are two zeros, one one and two twos.',
  'Maintain finished zones at both ends. When swapping a 2 to the right, have you examined its replacement?',
  'The prefix before low holds zeros, the next run up to i holds ones, and positions from high onward hold twos. Inspect the unknown region starting at i. A swap from the right brings back an unknown, so do not advance i in that branch.',
  'O(n)', 'O(1) extra', 'vector<int> sortColors(vector<int> nums)',
  `int low = 0, i = 0, high = nums.size();
while (i < high) {
    if (nums[i] == 0) swap(nums[low++], nums[i++]);
    else if (nums[i] == 2) swap(nums[i], nums[--high]);
    else ++i;
}
return nums;`,
  [[[2,0,1,2,0],[0,0,1,2,2]],[[2,2,0],[0,2,2]],[[1,1],[1,1]],[[],[]],[[1,0],[0,1]]]);

q(33, 'Search in Rotated Sorted Array', 'Medium',
  'An increasing array of distinct integers was rotated by an unknown number of places, possibly zero. Return the index of target or −1 in logarithmic time.',
  'The increasing sequence restarts at index 3, where the target 1 sits.',
  'At least one half on either side of the midpoint is sorted. Which endpoints reveal that half?',
  'Use an inclusive interval. Identify the sorted half by comparing the first element to the midpoint. A range check tells you whether the target is inside that half. Discard the other half, excluding the midpoint already checked.',
  'O(log n)', 'O(1)', 'int rotated(vector<int> nums, int target)',
  `int lo = 0, hi = (int)nums.size() - 1;
while (lo <= hi) {
    int m = lo + (hi - lo) / 2;
    if (nums[m] == target) return m;
    if (nums[lo] <= nums[m]) {
        if (nums[lo] <= target && target < nums[m]) hi = m - 1;
        else lo = m + 1;
    } else {
        if (nums[m] < target && target <= nums[hi]) lo = m + 1;
        else hi = m - 1;
    }
}
return -1;`,
  [[[6,8,9,1,3,5],1,3],[[3,1],3,0],[[1,2,3],3,2],[[4,5,1,2],3,-1],[[5,1,2,3,4],4,4]]);

chapter('Binary Trees',
  'A tree is built from smaller trees. Each node has up to two children, so a solution for one subtree can often be reused on both sides.',
  'Depth-first search follows one branch at a time, using a stack or recursion. Breadth-first search uses a queue to visit a whole level before the next. A search tree adds an ordering rule for entire subtrees. Test arrays use level order; null marks a missing child.',
  `int sizeOfTree(TreeNode* node) {
    if (!node) return 0;
    return 1 + sizeOfTree(node->left)
             + sizeOfTree(node->right);
}`,
  'For [8, 3, 10, null, 6], the left subtree has size 2 and the right has size 1. Adding the root gives 4. Empty children contribute 0, stopping the recursion.');

q(104, 'Maximum Depth of Binary Tree', 'Easy',
  'Count the nodes on the longest path from the root to a leaf. An empty tree has depth 0.',
  'The path 8 → 3 → 6 visits three nodes.',
  'When combining two subtree depths, do you need both paths or just the longer one?',
  'Return zero for null. Every path below a nonempty root continues through at most one child, so add one to the larger child depth. The live call stack follows a single path of height h.',
  'O(n)', 'O(h)', 'int depth(TreeNode* root)',
  `if (!root) return 0;
return 1 + max(depth(root->left), depth(root->right));`,
  [[[8,3,10,null,6],3],[[],0],[[9],1],[[1,null,2,null,3,null,4],4]]);

q(102, 'Binary Tree Level Order Traversal', 'Medium',
  'Return one vector of node values per depth, from the root downward. Within each level, visit nodes from left to right.',
  '7 is alone at depth zero. At the next depth come 2 and 9, and then 5 and 8.',
  'Take a snapshot of the queue size before processing a level.',
  'At each outer iteration the queue contains precisely the current level. Remove that original count of nodes and append their children in order. The next iteration sees only the new level. The widest level has width w.',
  'O(n)', 'O(w) extra', 'vector<vector<int>> levels(TreeNode* root)',
  `vector<vector<int>> out;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
    out.emplace_back();
    for (int n = q.size(); n > 0; --n) {
        auto p = q.front();
        q.pop();
        out.back().push_back(p->val);
        if (p->left) q.push(p->left);
        if (p->right) q.push(p->right);
    }
}
return out;`,
  [[[7,2,9,null,5,8],[[7],[2,9],[5,8]]],[[],[]],[[0],[[0]]],[[1,null,2,3],[[1],[2],[3]]]]);

q(98, 'Validate Binary Search Tree', 'Medium',
  'Is every key strictly greater than all keys in its left subtree and strictly less than all keys in its right subtree, at every node? Duplicates are invalid.',
  '6 is smaller than its parent 12 but it also lies to the right of 8. That violates the root’s lower bound.',
  'Pass down the interval of allowed values from every ancestor.',
  'A left edge lowers the upper bound and a right edge raises the lower bound. Check each value against both open bounds. Use long long limits so INT_MIN and INT_MAX remain legal keys.',
  'O(n)', 'O(h)', 'bool validBST(TreeNode* root)',
  `function<bool(TreeNode*, long long, long long)> check =
    [&](TreeNode* p, long long low, long long high) {
        if (!p) return true;
        if (p->val <= low || p->val >= high) return false;
        return check(p->left, low, p->val)
            && check(p->right, p->val, high);
    };
return check(root, LLONG_MIN, LLONG_MAX);`,
  [[[8,3,12,null,null,6,15],false],[[4,2,6,1,3,5,7],true],[[2,2],false],[[],true],[[-2147483648,null,2147483647],true]]);

chapter('Heaps & Priority Queues',
  'A heap keeps the most important item at the top without fully sorting the rest. It is useful when new values arrive one at a time.',
  'In a max-heap each parent is at least as large as its children. A min-heap reverses that rule. Reading the top takes O(1); insertion and removal repair a single path in O(log n). For a top-k problem, put the weakest retained candidate at the top so it is easy to evict.',
  `priority_queue<int, vector<int>, greater<int>> heap;
for (int x : {8, 2, 6}) heap.push(x);
cout << heap.top() << ' ';  // 2
heap.pop();
cout << heap.top();  // 6`,
  'The greater comparator makes this a min-heap. Removing 2 promotes 6. Leaving out the comparator and container gives the default max-heap, which exposes 8 first.');

q(215, 'Kth Largest Element in an Array', 'Medium',
  'Return the kth largest element, counting repeated values separately. The rank k is between 1 and the array length.',
  'In descending order the first three values are 9, 9 and 5.',
  'Keep only the largest k values seen so far. Which one is their lower boundary?',
  'Push every value into a min-heap. Whenever its size exceeds k, discard the minimum. By induction the heap retains the k largest items in the prefix, and its minimum is the desired rank.',
  'O(n log(k + 1))', 'O(k)', 'int kthLargest(vector<int> nums, int k)',
  `priority_queue<int, vector<int>, greater<int>> heap;
for (int x : nums) {
    heap.push(x);
    if ((int)heap.size() > k) heap.pop();
}
return heap.top();`,
  [[[5,9,2,9,1],3,5],[[-4,-1,-2],1,-1],[[2,2],2,2],[[8,6,5],3,5]]);

q(347, 'Top K Frequent Elements', 'Medium',
  'Return the k most frequent distinct integers. Order them by decreasing frequency, breaking ties by larger integer first. Assume 1 ≤ k ≤ the number of distinct values.',
  '4 occurs three times. Both 2 and 7 occur twice, so 7 takes the remaining spot.',
  'A pair compares its first field, then its second. Which field should be frequency?',
  'Count values in a hash map and retain the best k pairs (count, value) in a min-heap. Pop in weakest-first order and reverse the result. With u distinct keys only u pairs enter the heap.',
  'O(n + u log(k + 1)) avg.', 'O(u)', 'vector<int> topK(vector<int> nums, int k)',
  `unordered_map<int,int> count;
for (int x : nums) ++count[x];
using P = pair<int,int>;
priority_queue<P, vector<P>, greater<P>> heap;
for (auto [x, freq] : count) {
    heap.push({freq, x});
    if ((int)heap.size() > k) heap.pop();
}
vector<int> out;
while (!heap.empty()) {
    out.push_back(heap.top().second);
    heap.pop();
}
reverse(out.begin(), out.end());
return out;`,
  [[[4,2,7,4,2,7,4],2,[4,7]],[[3,3,1],1,[3]],[[-1,-3,0],3,[0,-1,-3]],[[5],1,[5]]]);

q(295, 'Find Median from Data Stream', 'Hard',
  'Return the median after each new integer arrives. For an even prefix use the mean of the two middle values. Process the stream in order without sorting each prefix.',
  'The sorted prefixes end with [2, 4, 8, 10]. Its middle pair 4 and 8 gives 6.',
  'Keep the lower half in a max-heap and the upper half in a min-heap.',
  'Push into low, then move its maximum to high. This preserves the order between halves. If high becomes larger, move its minimum back. Now low owns the middle value or both tops form the middle pair. Cast before adding to avoid overflow.',
  'O(n log n)', 'O(n)', 'vector<double> medians(vector<int> stream)',
  `priority_queue<int> low;
priority_queue<int, vector<int>, greater<int>> high;
vector<double> out;
for (int x : stream) {
    low.push(x);
    high.push(low.top());
    low.pop();
    if (high.size() > low.size()) {
        low.push(high.top());
        high.pop();
    }
    if (low.size() > high.size()) out.push_back(low.top());
    else out.push_back((double(low.top()) + high.top()) / 2);
}
return out;`,
  [[[8,2,4,10],[8,5,4,6]],[[2,3],[2,2.5]],[[-5,-4,-4],[-5,-4.5,-4]],[[],[]],[[2147483647,2147483647],[2147483647,2147483647]]]);

chapter('Graphs & Traversal',
  'A graph describes connections between vertices. A road map, a grid of neighboring cells and a list of prerequisites are all graphs.',
  'Adjacency lists store each vertex’s neighbors. Depth-first search explores one route deeply; breadth-first search visits vertices by distance and gives shortest paths when all edges cost the same. Mark vertices as soon as you discover them so cycles cannot keep adding work.',
  `vector<vector<int>> edges{{1, 2}, {2}, {}};
vector<int> dist(3, -1);
queue<int> q;
dist[0] = 0;
q.push(0);
while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : edges[u]) if (dist[v] == -1) {
        dist[v] = dist[u] + 1;
        q.push(v);
    }
}`,
  'Vertex 0 reaches both 1 and 2 in one step. When 1 later offers a path to 2, the distance is already set. The final distances are [0, 1, 1].');

q(200, 'Number of Islands', 'Medium',
  'Count connected groups of land in a rectangular grid of strings. A 1 is land, a 0 is water, and only horizontal or vertical neighbors connect.',
  'The upper-left cells form one island. The last column and the isolated lower-left cell give two more.',
  'Start a traversal only on land that no earlier traversal reached.',
  'Scan every cell. Each untouched land cell starts one new component. Flood its neighbors using a queue, marking them as water on discovery. Every land cell enters the queue once. R and C are the grid dimensions.',
  'O(R × C)', 'O(R × C)', 'int islands(vector<string> grid)',
  `int rows = grid.size(), count = 0;
if (!rows) return 0;
int cols = grid[0].size(), d[] = {0, 1, 0, -1, 0};
for (int r = 0; r < rows; ++r) {
    for (int c = 0; c < cols; ++c) {
        if (grid[r][c] != '1') continue;
        ++count;
        queue<pair<int,int>> q;
        q.push({r, c});
        grid[r][c] = '0';
        while (!q.empty()) {
            auto [i, j] = q.front(); q.pop();
            for (int k = 0; k < 4; ++k) {
                int x = i + d[k], y = j + d[k+1];
                if (x < 0 || x >= rows || y < 0 || y >= cols) continue;
                if (grid[x][y] == '1') {
                    grid[x][y] = '0';
                    q.push({x, y});
                }
            }
        }
    }
}
return count;`,
  [[['1101','0101','1000'],3],[['10','01'],2],[['111','111'],1],[['00'],0],[[],0]]);

q(207, 'Course Schedule', 'Medium',
  'Courses are numbered 0 to n − 1. Each pair [a, b] requires b before a. Return whether every course can be finished.',
  'Course 0 unlocks 1 and 2. Completing both unlocks 3.',
  'Count unmet prerequisites for each course. Which courses could you take right now?',
  'Direct each edge from prerequisite to dependent. Start with all vertices of indegree zero, remove them and decrement their neighbors’ counts. If vertices remain when the queue empties, following their remaining prerequisites must eventually repeat a vertex, proving a cycle.',
  'O(V + E)', 'O(V + E)', 'bool canFinish(int n, vector<vector<int>> pairs)',
  `vector<vector<int>> next(n);
vector<int> need(n);
for (auto& p : pairs) {
    next[p[1]].push_back(p[0]);
    ++need[p[0]];
}
queue<int> ready;
for (int i = 0; i < n; ++i)
    if (!need[i]) ready.push(i);
int done = 0;
while (!ready.empty()) {
    int u = ready.front(); ready.pop();
    ++done;
    for (int v : next[u])
        if (--need[v] == 0) ready.push(v);
}
return done == n;`,
  [[4,[[1,0],[2,0],[3,1],[3,2]],true],[2,[[0,1],[1,0]],false],[3,[],true],[3,[[2,2]],false]]);

q(127, 'Word Ladder', 'Hard',
  'Change one letter per step from start to goal. Each new word must be in words. Return the shortest chain length in words, or 0 if impossible. All words are lowercase and equally long; start and goal differ.',
  'One shortest chain is cold → cord → card → ward → warm.',
  'Treat words as vertices. Can you generate neighbors without comparing every pair of words?',
  'Run breadth-first search, trying each letter in each position. Erase a dictionary entry when first discovered so it cannot be queued twice. The first visit to the goal is shortest. For N words of length L, hashing each candidate costs O(L).',
  'O(26NL²) average', 'O(NL)', 'int ladder(string start, string goal, vector<string> words)',
  `unordered_set<string> unseen(words.begin(), words.end());
unseen.erase(start);
queue<pair<string,int>> q;
q.push({start, 1});
while (!q.empty()) {
    auto [word, len] = q.front(); q.pop();
    if (word == goal) return len;
    for (char& c : word) {
        char old = c;
        for (c = 'a'; c <= 'z'; ++c)
            if (unseen.erase(word)) q.push({word, len + 1});
        c = old;
    }
}
return 0;`,
  [['cold','warm',['cord','card','ward','warm','word'],5],['cat','dog',['cot','dot'],0],['a','z',['z'],2],['red','bed',['bed','led','red'],2]]);

chapter('Recursion & Backtracking',
  'Recursion solves a smaller instance of the same problem. Backtracking explores choices, undoing each one before trying the next.',
  'Think of a call as a partial answer. The base case says when to record it. A pruning rule rejects a branch as soon as its partial answer cannot succeed. If calls share a mutable path, each must restore what it changed before returning to its caller.',
  `void binary(string& path, int left) {
    if (left == 0) {
        cout << path << ' ';
        return;
    }
    for (char c : {'0', '1'}) {
        path.push_back(c);
        binary(path, left - 1);
        path.pop_back();
    }
}`,
  'With an empty path and two choices left, the first branch prints 00 and 01. Removing the leading 0 restores the empty path, so the second branch can print 10 and 11.');

q(78, 'Subsets', 'Medium',
  'Generate all subsets of distinct integers in nums. Keep the original order inside each subset. The outer list may be in any order.',
  'Each of 2 and 5 can be independently kept or skipped, giving four possibilities.',
  'At index i, recurse once without nums[i] and once with it.',
  'Each root-to-leaf path makes one binary decision per element, so every subset appears exactly once. Copying the current vector at each leaf accounts for the factor n. The path and the call stack have length at most n.',
  'O(n · 2ⁿ)', 'O(n) extra', 'vector<vector<int>> subsets(vector<int> nums)',
  `vector<vector<int>> out;
vector<int> path;
function<void(int)> visit = [&](int i) {
    if (i == (int)nums.size()) {
        out.push_back(path);
        return;
    }
    visit(i + 1);
    path.push_back(nums[i]);
    visit(i + 1);
    path.pop_back();
};
visit(0);
return out;`,
  [[[2,5],[[],[2],[5],[2,5]]],[[],[[]]],[[4],[[],[4]]],[[3,1,7],[[],[3],[1],[7],[3,1],[3,7],[1,7],[3,1,7]]]]);

q(22, 'Generate Parentheses', 'Medium',
  'Produce every balanced string made from n pairs of parentheses, in any order. For zero pairs return a single empty string.',
  'Two pairs can either nest or sit side by side.',
  'A prefix with more closing than opening parentheses can never be repaired.',
  'Add an opening parenthesis while fewer than n have been used. Close only if there is an unmatched opening. When n pairs close, record the path. There are Cₙ valid strings, where Cₙ is the nth Catalan number.',
  'O(n · Cₙ)', 'O(n) extra', 'vector<string> generate(int n)',
  `vector<string> out;
string path;
function<void(int,int)> go = [&](int open, int closed) {
    if (closed == n) {
        out.push_back(path);
        return;
    }
    if (open < n) {
        path += '(';
        go(open + 1, closed);
        path.pop_back();
    }
    if (closed < open) {
        path += ')';
        go(open, closed + 1);
        path.pop_back();
    }
};
go(0, 0);
return out;`,
  [[2,['(())','()()']],[0,['']],[1,['()']],[3,['((()))','(()())','(())()','()(())','()()()']]]);

q(51, 'N-Queens', 'Hard',
  'Count placements of n queens on an n × n board with no shared row, column or diagonal. This counting variant treats rotations and reflections as different placements. Use 1 ≤ n ≤ 10.',
  'The two placements use columns [1, 3, 0, 2] and [2, 0, 3, 1], one column per row.',
  'Cells on a diagonal have either the same row + column or the same row − column.',
  'Place one queen in each successive row. Boolean arrays track occupied columns and both kinds of diagonal. Offset the difference by n − 1 so it is a valid index. Restore all three marks after exploring. There are at most n! complete column permutations, with up to n choices scanned per partial placement.',
  'O(n · n!) upper bound', 'O(n)', 'int queens(int n)',
  `vector<int> col(n), sum(2*n), diff(2*n);
function<int(int)> place = [&](int r) {
    if (r == n) return 1;
    int ways = 0;
    for (int c = 0; c < n; ++c) {
        int a = r + c, b = r - c + n - 1;
        if (col[c] || sum[a] || diff[b]) continue;
        col[c] = sum[a] = diff[b] = 1;
        ways += place(r + 1);
        col[c] = sum[a] = diff[b] = 0;
    }
    return ways;
};
return place(0);`,
  [[4,2],[1,1],[2,0],[5,10],[8,92]]);

chapter('Dynamic Programming',
  'When many paths lead to the same smaller problem, solve that problem once and reuse the answer.',
  'Start by writing down what one state means. Define the smallest states, derive a recurrence and choose an order that computes dependencies first. Memoization caches recursive calls. Tabulation fills states in order and sometimes lets you discard all but the most recent ones.',
  `vector<int> cost{2, 7, 3};
vector<int> dp(4);
dp[0] = 0;
dp[1] = cost[0];
for (int i = 2; i <= 3; ++i)
    dp[i] = cost[i-1] + min(dp[i-1], dp[i-2]);`,
  'Starting at 0, jump one or two places and pay on landing. The cheapest costs to reach 1, 2 and 3 are 2, 7 and 5. To land on 3 cheaply, come from 1 instead of 2.');

q(70, 'Climbing Stairs', 'Easy',
  'Count the ordered sequences of one-step and two-step moves that climb exactly n stairs, for 0 ≤ n ≤ 45. Staying still is one way to climb zero stairs.',
  'The five routes are 1111, 112, 121, 211 and 22.',
  'Partition the routes by the length of their final move.',
  'A final step of one extends a route to n − 1. A final step of two extends a route to n − 2. These cases cannot overlap, so add their counts. Only the two preceding counts need to be retained.',
  'O(n)', 'O(1)', 'int stairs(int n)',
  `int a = 1, b = 1;
for (int i = 2; i <= n; ++i) {
    int next = a + b;
    a = b;
    b = next;
}
return b;`,
  [[4,5],[0,1],[1,1],[2,2],[10,89],[45,1836311903]]);

q(198, 'House Robber', 'Medium',
  'Choose nonadjacent positions in a row of nonnegative house values to maximize their sum. Return the maximum; the empty row is worth 0.',
  'Positions 0 and 2 yield 4 + 7 = 11, better than positions 1 and 3.',
  'Either skip the current position, or take it and skip its immediate neighbor.',
  'Keep the best sums for prefixes ending one and two positions earlier. Skipping carries forward the first. Taking extends the second by the current value. Because these exhaust the choices, their maximum is optimal for the new prefix.',
  'O(n)', 'O(1)', 'int rob(vector<int> houses)',
  `int prev = 0, best = 0;
for (int x : houses) {
    int next = max(best, prev + x);
    prev = best;
    best = next;
}
return best;`,
  [[[4,2,7,3],11],[[2,9,2],9],[[],0],[[4],4],[[2,1,1,2],4]]);

q(322, 'Coin Change', 'Medium',
  'With unlimited copies of each positive coin denomination, return the fewest coins needed to form amount exactly. Return −1 if it cannot be formed. Use 0 ≤ amount ≤ 10000.',
  'Two coins of value 3 beat the greedy choice 4 + 1 + 1.',
  'What would the remaining amount be if you knew the last coin used?',
  'Let dp[x] be the minimum count for x. Seed zero with 0 and use amount + 1 for unreachable states, since no valid solution needs more than amount positive coins. Try each last coin against an already computed smaller amount. A is the target and m is the number of denominations.',
  'O(A · m)', 'O(A)', 'int coinChange(vector<int> coins, int amount)',
  `vector<int> dp(amount + 1, amount + 1);
dp[0] = 0;
for (int x = 1; x <= amount; ++x)
    for (int c : coins)
        if (c <= x) dp[x] = min(dp[x], 1 + dp[x-c]);
return dp[amount] > amount ? -1 : dp[amount];`,
  [[[1,3,4],6,2],[[2],7,-1],[[8],0,0],[[1,5,10],13,4],[[2,5],10,2]]);

chapter('Greedy Algorithms & Intervals',
  'A greedy algorithm commits to one local choice at a time. The interview challenge is to explain why that choice leaves an optimal answer possible.',
  'Sorting intervals by start exposes overlaps. Sorting by finish favors schedules that leave room for later work. Always clarify whether touching endpoints overlap. To prove a greedy choice, try replacing the first decision in an optimal solution with yours without making the result worse.',
  `vector<pair<int,int>> jobs{{1, 7}, {2, 3}, {4, 6}};
sort(jobs.begin(), jobs.end(), [](auto a, auto b) {
    return a.second < b.second;
});`,
  'Taking the earliest start, [1, 7], blocks both other jobs. The earliest finish, [2, 3], leaves time for [4, 6]. Replacing a first job with one that finishes earlier never reduces the remaining time.');

q(121, 'Best Time to Buy and Sell Stock', 'Easy',
  'Buy once and sell on a later day, or skip trading. Given nonnegative daily prices, return the largest possible profit.',
  'Buying at 2 and later selling at 9 gains 7. The final 1 comes too late to buy for that sale.',
  'Fix today as the selling day. What single fact about earlier days matters?',
  'The lowest earlier price dominates every other possible purchase for the same selling day. Evaluate each sale against that minimum and keep the largest profit seen. Starting at zero permits no trade.',
  'O(n)', 'O(1)', 'int profit(vector<int> prices)',
  `int low = INT_MAX, best = 0;
for (int price : prices) {
    best = max(best, price - low);
    low = min(low, price);
}
return best;`,
  [[[6,2,5,9,1],7],[[9,6,3],0],[[2],0],[[1,2,1,7],6]]);

q(56, 'Merge Intervals', 'Medium',
  'Merge overlapping closed intervals [start, end]. Touching endpoints count as overlap. Return the disjoint intervals sorted by start.',
  'The first two ranges touch at 4, so they become [1, 6]. The range [8, 9] stays separate.',
  'After sorting by start, only the last merged interval can overlap the next input.',
  'Start a new group when the next start is beyond the current end. Otherwise extend the end using max so a contained interval cannot shorten it. Because future starts never decrease, completed groups cannot change.',
  'O(n log n)', 'O(log n) sort stack', 'vector<vector<int>> mergeRanges(vector<vector<int>> ranges)',
  `sort(ranges.begin(), ranges.end());
vector<vector<int>> out;
for (auto& r : ranges) {
    if (out.empty() || r[0] > out.back()[1]) out.push_back(r);
    else out.back()[1] = max(out.back()[1], r[1]);
}
return out;`,
  [[[[1,4],[4,6],[8,9]],[[1,6],[8,9]]],[[[5,8],[1,7],[2,3]],[[1,8]]],[[],[]],[[[1,1],[0,0]],[[0,0],[1,1]]]]);

q(435, 'Non-overlapping Intervals', 'Medium',
  'Remove as few intervals as possible so the rest do not overlap. Here intervals that only touch are compatible. Return the number removed.',
  'Remove [1, 6] and keep the three short intervals, which meet only at endpoints.',
  'Maximize the number kept. Which next interval leaves the most room?',
  'Sort by finish time and keep each compatible interval. Any optimal schedule’s first interval can be exchanged for the earliest-finishing one without losing a later interval. Repeat on the remaining compatible intervals and subtract the kept count from the total.',
  'O(n log n)', 'O(log n) sort stack', 'int removals(vector<vector<int>> ranges)',
  `sort(ranges.begin(), ranges.end(), [](auto& a, auto& b) {
    return a[1] < b[1];
});
int last = INT_MIN, kept = 0;
for (auto& r : ranges) {
    if (r[0] < last) continue;
    ++kept;
    last = r[1];
}
return (int)ranges.size() - kept;`,
  [[[[1,6],[1,2],[2,3],[3,5]],1],[[[1,2],[1,2],[1,2]],2],[[[-4,-1],[-1,3]],0],[[],0]]);

chapter('Bit Manipulation',
  'An unsigned integer is a row of binary switches. A mask selects the positions you want to inspect or change.',
  'AND keeps bits set in both inputs. OR keeps bits set in either input. XOR marks differences. A shift moves bits across positions. Use unsigned operands for masks and keep every shift smaller than the type width. Positions start at zero on the right.',
  `unsigned x = 10;       // 1010
unsigned mask = 1u << 2; // 0100
cout << (x | mask) << ' ';  // 14
cout << (x ^ 2u);      // 8`,
  'OR sets bit 2, changing 1010 to 1110. XOR with 0010 flips bit 1 of the original value, producing 1000. Neither expression assigns back to x.');

q(136, 'Single Number', 'Easy',
  'In a nonempty integer array, exactly one value appears once and every other value appears twice. Return the unpaired value without extra containers.',
  'Each 6 and each 2 has a partner. Only 9 remains.',
  'Which bitwise operation gives zero for two identical inputs?',
  'XOR is associative and commutative. Since x XOR x is zero and x XOR zero is x, all paired values cancel regardless of their locations. The accumulator ends at the single value.',
  'O(n)', 'O(1)', 'int single(vector<int> nums)',
  `int result = 0;
for (int x : nums) result ^= x;
return result;`,
  [[[6,2,9,6,2],9],[[-5],-5],[[-1,0,-1],0],[[2,4,4],2]]);

q('5.6', 'Bit Conversion', 'Easy',
  'How many individual bits must change to turn the unsigned 32-bit integer a into b? Return the minimum count.',
  '10 is 1010 and 7 is 0111. They differ in three positions.',
  'First isolate the positions that differ. What does subtracting one do to the lowest set bit?',
  'XOR creates a mask of exactly the different bits. Subtracting one flips the lowest one and the zeros below it. AND with the original clears just that one. Count iterations until no differences remain. k is the number of differences, at most 32.',
  'O(k)', 'O(1)', 'int bitChanges(uint32_t a, uint32_t b)',
  `uint32_t diff = a ^ b;
int count = 0;
while (diff) {
    diff &= diff - 1;
    ++count;
}
return count;`,
  [[10,7,3],[42,42,0],[0,4294967295,32],[2147483648,0,1]]);

q(338, 'Counting Bits', 'Easy',
  'Return a vector with the number of set bits in each integer from 0 through n, inclusive. Assume 0 ≤ n ≤ 100000.',
  'The last three entries count the ones in 11, 100 and 101.',
  'Shifting right by one produces a smaller integer whose answer you already have.',
  'Removing the lowest bit gives i divided by two, rounded down. Its count is known because the loop runs upward. Add the removed bit, which is i AND 1. The result vector doubles as the DP table.',
  'O(n)', 'O(1) extra', 'vector<int> counts(int n)',
  `vector<int> out(n + 1);
for (int i = 1; i <= n; ++i)
    out[i] = out[i >> 1] + (i & 1);
return out;`,
  [[5,[0,1,1,2,1,2]],[0,[0]],[1,[0,1]],[8,[0,1,1,2,1,2,2,3,1]]]);
