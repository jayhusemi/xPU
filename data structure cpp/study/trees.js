import {code,discuss} from './items.js';

export default [
  code('4.1', 'Route Between Nodes', 'Easy',
    'Vertices are numbered 0 through n − 1. Each pair [u,v] in edges is a one-way edge from u to v. Can you reach goal from start? Both vertices exist, and a path of length zero counts.',
    'From 0, take 0 → 2 → 1 → 4. The edge back to 0 does not prevent reaching 4.',
    'Mark a vertex when you put it in the queue. What happens if the graph has a cycle?',
    'Build a list of outgoing neighbors for each vertex. Start a breadth-first search at start. Every queued vertex has a path from start, and each contributes its outgoing edges exactly once if the search runs to completion. An empty queue means there is no unexplored route left.',
    'O(n + e) for e edges', 'O(n + e)', 'bool hasRoute(int n, vector<vector<int>> edges, int start, int goal)',
    `vector<vector<int>> out(n);
for (auto& edge : edges) out[edge[0]].push_back(edge[1]);
vector<bool> seen(n);
queue<int> todo;
todo.push(start);
seen[start] = true;
while (!todo.empty()) {
    int u = todo.front();
    todo.pop();
    if (u == goal) return true;
    for (int v : out[u]) {
        if (seen[v]) continue;
        seen[v] = true;
        todo.push(v);
    }
}
return false;`,
    [[5,[[0,2],[2,1],[1,0],[1,4]],0,4,true],[3,[[0,1],[1,2]],2,0,false],
     [4,[[0,1],[1,0],[2,3]],0,3,false],[1,[],0,0,true]]),

  code('4.2', 'Minimal Tree', 'Medium',
    'Build a minimum-height binary search tree from the strictly increasing integers in keys. Return its preorder (root, left, right) instead of pointers. For a unique answer, choose the lower middle key as root of each even-sized range.',
    'The lower middle of [1,4,6,9,12,20] is 6. Visit its left tree (1 then 4), then its right tree (12, 9, 20).',
    'Emit the root before recursing. Can the two children receive nearly equal numbers of keys?',
    'Work on inclusive index ranges to avoid slicing. Emit the middle key, then build from the smaller keys and finally the larger ones. The split halves the remaining count at every level, meeting the lower bound of ceil(log₂(n + 1)) levels. Distinct keys and BST ordering make preorder enough to recover every link.',
    'O(n)', 'O(log n) stack besides output', 'vector<int> minimalTree(vector<int> keys)',
    `vector<int> preorder;
function<void(int, int)> build = [&](int lo, int hi) {
    if (lo > hi) return;
    int mid = lo + (hi - lo) / 2;
    preorder.push_back(keys[mid]);
    build(lo, mid - 1);
    build(mid + 1, hi);
};
build(0, (int)keys.size() - 1);
return preorder;`,
    [[[1,4,6,9,12,20],[6,1,4,12,9,20]],[[-4,0,8],[0,-4,8]],[[5],[5]],[[],[]]]),

  code('4.3', 'List of Depths', 'Medium',
    'Make one linked list per depth of a binary tree, starting at the root. Keep nodes in left-to-right order. Return each list as a vector of its values so the runner can compare the lists. Missing children do not occupy list positions.',
    'The root is 8. At depth one are 3 and 5. The right child of 3 precedes the left child of 5 at depth two, giving [7,2].',
    'At the start of a level, save the queue size before enqueuing any children.',
    'Use a queue for breadth-first traversal. Removing exactly the saved number of nodes leaves only the next level in the queue. Append each node to a temporary linked list and enqueue its children left first. Copy that list into the result before advancing to the next depth.',
    'O(n)', 'O(w) extra for maximum width w', 'vector<vector<int>> depthLists(TreeNode* root)',
    `vector<vector<int>> levels;
queue<TreeNode*> pending;
if (root) pending.push(root);
while (!pending.empty()) {
    list<int> row;
    int count = pending.size();
    while (count-- > 0) {
        TreeNode* node = pending.front();
        pending.pop();
        row.push_back(node->val);
        if (node->left) pending.push(node->left);
        if (node->right) pending.push(node->right);
    }
    levels.emplace_back(row.begin(), row.end());
}
return levels;`,
    [[[8,3,5,null,7,2],[[8],[3,5],[7,2]]],[[4,null,4,null,6],[[4],[4],[6]]],
     [[11],[[11]]],[[],[]]]),

  code('4.4', 'Check Balanced', 'Easy',
    'Return true if, at every node of the binary tree, the heights of the left and right branches differ by at most one. An empty branch has height zero.',
    'Both children of 7 have height two. The missing children farther down cause differences of just one, so every node passes.',
    'Return a special height when a descendant has already failed.',
    'Compute heights on the way back up. A normal height is nonnegative, so −1 can signal a violation anywhere below. Propagate that signal before comparing heights. This avoids scanning the same branch again for each ancestor.',
    'O(n)', 'O(h) stack for height h', 'bool balanced(TreeNode* root)',
    `function<int(TreeNode*)> height = [&](TreeNode* p) {
    if (!p) return 0;
    int left = height(p->left);
    if (left < 0) return -1;
    int right = height(p->right);
    if (right < 0 || abs(left - right) > 1) return -1;
    return 1 + max(left, right);
};
return height(root) >= 0;`,
    [[[7,4,9,2,null,null,11],true],[[7,4,9,2,null,8,11,1],false],
     [[1,null,2,null,3],false],[[],true]]),

  code('4.5', 'Validate BST', 'Medium',
    'Check whether a binary tree is a search tree with distinct keys. For each node, all keys in its left subtree must be smaller and all keys in its right subtree larger. The empty tree is valid.',
    'Although 13 is larger than its parent 5, it is in the left subtree of 10 and must also be smaller than 10.',
    'Which ancestors impose a lower or upper bound on the current key?',
    'Carry an open interval down each path. Going left tightens the upper end to the parent key; going right tightens the lower end. Reject keys on either boundary as duplicates. Start with 64-bit limits so even the smallest and largest int keys fit strictly inside.',
    'O(n)', 'O(h) stack for height h', 'bool validBST(TreeNode* root)',
    `function<bool(TreeNode*, long long, long long)> valid =
    [&](TreeNode* node, long long low, long long high) {
        if (!node) return true;
        int x = node->val;
        if (x <= low || x >= high) return false;
        return valid(node->left, low, x) && valid(node->right, x, high);
    };
return valid(root, LLONG_MIN, LLONG_MAX);`,
    [[[10,5,18,1,13],false],[[9,4,15,null,6,12,22],true],[[3,3],false],
     [[0,-2147483648,2147483647],true],[[],true]]),

  code('4.6', 'Inorder Successor', 'Medium',
    'In a BST with distinct keys, find the key immediately after key in inorder. Return [successor] or [] if key is absent or last. The runner supplies the root and the target value instead of a node with parent links.',
    'The search for 7 turns left at 12 and then right at 4. Node 7 has no right child, so the next visit is 12.',
    'On a left turn, remember which ancestor you would visit after finishing that subtree.',
    'Search for the key and save the most recent ancestor where the search went left. That is the first ancestor an upward walk would reach from its left side. If the target has a right subtree, its leftmost node comes even sooner. Verify the target exists before returning either candidate.',
    'O(h) for height h', 'O(1)', 'vector<int> successor(TreeNode* root, int key)',
    `TreeNode* next = nullptr;
while (root && root->val != key) {
    if (key < root->val) {
        next = root;
        root = root->left;
    } else {
        root = root->right;
    }
}
if (!root) return {};
if (root->right) {
    next = root->right;
    while (next->left) next = next->left;
}
if (!next) return {};
return {next->val};`,
    [[[12,4,20,null,7,16,25],7,[12]],[[12,4,20,null,7,16,25],12,[16]],
     [[12,4,20],20,[]],[[12,4,20],6,[]],[[-3,null,-1],-3,[-1]]]),

  code('4.7', 'Build Order', 'Medium',
    'Schedule projects numbered 0 through n − 1. Each pair [a,b] requires a to finish before b. At every step build the smallest numbered ready project. Return the full order, or [] if dependencies make completion impossible.',
    'Initially 1 and 3 are ready. Building 1 frees 2, which beats 3. Building 3 then frees 0, and finally 4 can run.',
    'Count unfinished prerequisites. Which projects can enter a min-heap immediately?',
    'Record outgoing edges and count incoming edges for each project. Repeatedly remove the smallest ready project, append it, and subtract its completed edges from the counts. Enqueue a dependent exactly when its count reaches zero. If projects remain when the heap empties, following their unmet prerequisites must eventually revisit a project, revealing a cycle.',
    'O(e + n log n) for e dependencies', 'O(n + e)', 'vector<int> buildOrder(int n, vector<vector<int>> dependencies)',
    `vector<vector<int>> dependents(n);
vector<int> needed(n), order;
for (auto& pair : dependencies) {
    dependents[pair[0]].push_back(pair[1]);
    ++needed[pair[1]];
}
priority_queue<int, vector<int>, greater<int>> ready;
for (int i = 0; i < n; ++i)
    if (!needed[i]) ready.push(i);
while (!ready.empty()) {
    int project = ready.top();
    ready.pop();
    order.push_back(project);
    for (int next : dependents[project])
        if (--needed[next] == 0) ready.push(next);
}
if ((int)order.size() != n) return {};
return order;`,
    [[5,[[1,2],[3,0],[0,4],[2,4]],[1,2,3,0,4]],[4,[[1,2],[2,1]],[]],
     [3,[],[0,1,2]],[2,[[0,0]],[]],[3,[[2,1],[2,1],[1,0]],[2,1,0]]]),

  code('4.8', 'First Common Ancestor', 'Medium',
    'Return the value of the deepest node whose subtree contains both a and b in a binary tree, not necessarily a BST. Keys are unique and both targets exist. A node counts as its own ancestor. Use no auxiliary collection of nodes.',
    'The paths to 2 and 8 separate at 11. The root 6 also contains both targets, but 11 is deeper.',
    'Let each branch report a target or a common ancestor it found. What if both branches report something?',
    'Return a target immediately when reached: if the other target is below it, this is already the answer. Otherwise search both branches. Two non-null replies mean the targets split here. With only one reply, forward it unchanged. The guarantee that both values exist makes a separate presence check unnecessary.',
    'O(n)', 'O(h) stack for height h', 'int commonAncestor(TreeNode* root, int a, int b)',
    `function<TreeNode*(TreeNode*)> search = [&](TreeNode* p) -> TreeNode* {
    if (!p || p->val == a || p->val == b) return p;
    TreeNode* left = search(p->left);
    TreeNode* right = search(p->right);
    if (left && right) return p;
    return left ? left : right;
};
return search(root)->val;`,
    [[[6,11,3,2,8,null,4],2,8,11],[[6,11,3,2,8,null,4],11,8,11],
     [[6,11,3,2,8,null,4],2,4,6],[[9],9,9,9]]),

  code('4.9', 'BST Sequences', 'Hard',
    'A BST of at most nine distinct keys was built by ordinary leaf insertion without rebalancing. Return every insertion order that produces exactly this tree, sorted lexicographically by integer values. The empty tree has one order: the empty sequence.',
    '8 must come first. After that 4 must precede its child 6, but 10 can go before 4, between 4 and 6, or after 6.',
    'Which nodes have a parent already in the sequence but have not yet been used?',
    'A key can be inserted as soon as its parent is present: all its ancestors then guide it to the correct empty link. Start with just the root available. Try each available node, replace it with its children, recurse, then restore the choices. Each order appears once. For k orders, at most k·n prefixes are explored; sorting can compare up to n keys per comparison.',
    'O(n·k log(k + 1)) for k orders', 'O(n·k) including output', 'vector<vector<int>> bstSequences(TreeNode* root)',
    `vector<vector<int>> orders;
vector<int> path;
vector<TreeNode*> available;
if (root) available.push_back(root);
function<void()> visit = [&]() {
    int count = available.size();
    if (!count) {
        orders.push_back(path);
        return;
    }
    for (int i = 0; i < count; ++i) {
        TreeNode* choice = available[i];
        path.push_back(choice->val);
        swap(available[i], available.back());
        available.pop_back();
        if (choice->left) available.push_back(choice->left);
        if (choice->right) available.push_back(choice->right);
        visit();
        available.resize(count - 1);
        available.push_back(choice);
        swap(available[i], available.back());
        path.pop_back();
    }
};
visit();
sort(orders.begin(), orders.end());
return orders;`,
    [[[8,4,10,null,6],[[8,4,6,10],[8,4,10,6],[8,10,4,6]]],
     [[9,5,null,1],[[9,5,1]]],[[0,-2,3],[[0,-2,3],[0,3,-2]]],[[],[[]]]]),

  code('4.10', 'Check Subtree', 'Hard',
    'Does a complete branch of root match the smaller tree in both shape and values, with no extra descendants? Keys are nonnegative and may repeat. The smaller tree is supplied as a valid preorder vector (node, left, right), using −1 for each missing child. The empty pattern [−1] matches every tree.',
    'The branch at 5 has no left child and a right leaf 7. Its preorder including missing links is [5,−1,7,−1,−1], exactly the pattern.',
    'Including null links turns a subtree into an unambiguous contiguous run of tokens. Can you search that stream without saving the entire large tree?',
    'Build the KMP prefix table for the pattern: each entry is the longest proper prefix also ending there. Feed preorder tokens from the large tree into a running match. On a mismatch, fall back to the previous matching prefix instead of revisiting tree nodes. Null tokens force matching branches to end in the same places, and integer tokens keep 5 distinct from 15.',
    'O(n + m) for n nodes and m tokens', 'O(h + m) for height h', 'bool checkSubtree(TreeNode* root, vector<int> pattern)',
    `if (pattern[0] == -1) return true;
int m = pattern.size();
vector<int> prefix(m);
for (int i = 1, j = 0; i < m; ++i) {
    while (j && pattern[i] != pattern[j]) j = prefix[j - 1];
    if (pattern[i] == pattern[j]) ++j;
    prefix[i] = j;
}
int matched = 0;
function<bool(TreeNode*)> scan = [&](TreeNode* node) {
    int token = node ? node->val : -1;
    while (matched && pattern[matched] != token)
        matched = prefix[matched - 1];
    if (pattern[matched] == token) ++matched;
    if (matched == m) return true;
    return node && (scan(node->left) || scan(node->right));
};
return scan(root);`,
    [[[9,5,3,null,7],[5,-1,7,-1,-1],true],[[9,5,3,null,7],[5,7,-1,-1,-1],false],
     [[2,2,2,2],[2,-1,-1],true],[[4,1],[4,-1,-1],false],[[],[-1],true],[[],[8,-1,-1],false]]),

  code('4.11', 'Random Node', 'Hard',
    'Start with an empty BST of distinct nonnegative keys. Process [0,x] to insert, [1,x] to erase, [2,x] to test membership (1 or 0), and [3,r] to return the key at zero-based inorder rank r. Ignore duplicate inserts and absent erases. Ranks are valid. Return answers to operations 2 and 3 only. Each r stands in for a uniform random draw from 0 through size − 1. Avoid listing all nodes per draw.',
    'The sorted keys are [3,6,10,14], so rank 2 selects 10. Erasing 6 leaves [3,10,14]; membership of 6 is now 0 and rank 1 selects 10.',
    'Store a subtree size at each node. How many ranks lie to the left of the root?',
    'Each node owns exactly one inorder rank, so a uniform rank samples nodes uniformly, even in a skewed tree. With L nodes on the left, rank L picks this node; larger ranks move right after subtracting L + 1. Search by key for membership and edits. To erase a two-child node, move its successor key up and erase that successor. Recompute sizes on return. Reserve storage for all possible inserts so pointers remain stable.',
    'O(m·(h + 1)) for m operations and maximum height h', 'O(m) storage plus O(h) stack', 'vector<int> randomNode(vector<vector<int>> operations)',
    `struct Node {
    int key, size = 1;
    Node *left = nullptr, *right = nullptr;
};
vector<Node> storage;
storage.reserve(operations.size());
auto sizeOf = [](Node* p) { return p ? p->size : 0; };
function<Node*(Node*, int, bool)> edit =
    [&](Node* p, int x, bool insert) -> Node* {
        if (!p) {
            if (!insert) return nullptr;
            storage.push_back(Node{x});
            return &storage.back();
        }
        if (x < p->key) p->left = edit(p->left, x, insert);
        else if (x > p->key) p->right = edit(p->right, x, insert);
        else if (!insert) {
            if (!p->left) return p->right;
            if (!p->right) return p->left;
            Node* next = p->right;
            while (next->left) next = next->left;
            p->key = next->key;
            p->right = edit(p->right, next->key, false);
        }
        p->size = 1 + sizeOf(p->left) + sizeOf(p->right);
        return p;
    };
Node* root = nullptr;
vector<int> answers;
for (auto& op : operations) {
    int type = op[0], x = op[1];
    if (type < 2) {
        root = edit(root, x, type == 0);
        continue;
    }
    Node* p = root;
    if (type == 2) {
        while (p && p->key != x)
            p = x < p->key ? p->left : p->right;
        answers.push_back(p != nullptr);
    } else {
        while (p) {
            int left = sizeOf(p->left);
            if (x == left) break;
            if (x < left) p = p->left;
            else {
                x -= left + 1;
                p = p->right;
            }
        }
        answers.push_back(p->key);
    }
}
return answers;`,
    [[[[0,6],[0,3],[0,14],[0,10],[3,2],[1,6],[2,6],[3,1]],[10,0,10]],
     [[[0,7],[0,2],[0,5],[0,9],[3,0],[3,1],[3,2],[3,3]],[2,5,7,9]],
     [[[2,1],[0,1],[0,1],[1,8],[2,1],[3,0],[1,1],[2,1]],[0,1,1,0]],
     [[[0,8],[0,5],[0,3],[1,5],[3,1],[1,8],[3,0]],[8,3]]]),

  code('4.12', 'Paths with Sum', 'Medium',
    'Count nonempty downward paths in a binary tree whose values add to target. Each step follows one child link. Any node can be the start or the end, values can be negative, and different paths may overlap. Sums and the count fit in signed 64 bits.',
    'Three paths sum to 5: 4 → 1, 1 → 4 and 7 → −2. The two paths through 1 use different endpoints.',
    'If the running total at a node is s, count earlier prefixes on this same branch equal to s − target.',
    'Keep a frequency table of prefix sums on the active root-to-node path. Seed it with one empty prefix to count paths that start at the root. Look up the difference before adding the current prefix so a target of zero cannot count an empty path. Remove the prefix on return so a sibling never borrows it.',
    'O(n) average', 'O(h) for height h', 'long long countPaths(TreeNode* root, int target)',
    `unordered_map<long long, int> freq{{0, 1}};
long long total = 0;
function<void(TreeNode*, long long)> walk = [&](TreeNode* node, long long sum) {
    if (!node) return;
    sum += node->val;
    auto it = freq.find(sum - target);
    if (it != freq.end()) total += it->second;
    ++freq[sum];
    walk(node->left, sum);
    walk(node->right, sum);
    if (--freq[sum] == 0) freq.erase(sum);
};
walk(root, 0);
return total;`,
    [[[4,1,7,4,null,-2],5,3],[[0,0,0,0],0,8],[[1,2,2],0,0],
     [[-4,1,3],-4,1],[[],8,0]]),

  code('5.1', 'Insertion', 'Easy',
    'Replace bits i through j inclusive of the unsigned 32-bit word n with m, placing the low bit of m at i. Clear unused positions in the field and preserve all other bits. Bit 0 is the least significant. Assume 0 ≤ i ≤ j ≤ 31 and m fits in the field.',
    'The low byte of 243 is 11 1100 11. Replacing the middle four bits with 0101 gives 11 0101 11, or 215.',
    'Build a mask of exactly j − i + 1 ones. Which type lets you handle a full-width field?',
    'Shift a 64-bit one past the field width and subtract one to get consecutive low ones. Move the mask into place, then invert it and AND with n to clear the whole destination. OR in the aligned m. The wider temporary allows a shift by 32 without undefined behavior.',
    'O(1)', 'O(1)', 'uint32_t insertBits(uint32_t n, uint32_t m, int i, int j)',
    `int width = j - i + 1;
uint32_t field = ((1ULL << width) - 1) << i;
uint32_t cleared = n & ~field;
return cleared | (m << i);`,
    [[243,5,2,5,215],[4294967295,0,0,31,0],[7,1,31,31,2147483655],
     [255,1,0,3,241],[0,4294967295,0,31,4294967295]]),

  code('5.2', 'Binary to String', 'Medium',
    'For a double x strictly between 0 and 1, return its shortest exact binary fraction, starting with a point and omitting the leading zero. The point counts toward a limit of 32 characters. Return "ERROR" if the exact value needs more room. Do not round.',
    '0.40625 equals 1/4 + 1/8 + 1/32. The digits for halves through thirty-seconds are 0, 1, 1, 0, 1, so the result is ".01101".',
    'Multiplying a binary fraction by two shifts its next digit to the left of the point.',
    'Double the remaining fraction. If it reaches one, append a 1 and subtract one; otherwise append a 0. Stop as soon as the remainder vanishes. If a remainder survives 31 digits, appending more would exceed the limit. Testing zero exactly is intentional because the input is the stored binary value.',
    'O(b) for at most 31 digits', 'O(b) including the string', 'string binaryFraction(double x)',
    `string bits = ".";
while (x != 0 && bits.size() < 32) {
    x *= 2;
    if (x >= 1) {
        bits += '1';
        x -= 1;
    } else {
        bits += '0';
    }
}
return x == 0 ? bits : "ERROR";`,
    [[0.40625,'.01101'],[0.5,'.1'],[0.1,'ERROR'],
     [2 ** -31,'.0000000000000000000000000000001'],[2 ** -32,'ERROR']]),

  code('5.3', 'Flip Bit to Win', 'Medium',
    'Change one zero to a one in a 32-bit unsigned word. Return the longest consecutive run of ones achievable. Leading zeros are part of the word. If every bit is already one, return 32.',
    '118 ends in 1110110. Changing the zero between the runs of three and two produces 1111110, with six consecutive ones.',
    'A run after a flip can span two original runs only if exactly one zero separates them.',
    'Scan from the low bit. Track the current run and the run immediately before the most recent zero. At every zero, replace the previous run with the current one and reset the current count. Two adjacent zeros therefore discard the older run. Add one for the flip and cap the result at the word width.',
    'O(w) for w = 32 bits', 'O(1)', 'int flipBit(uint32_t word)',
    `int previous = 0, current = 0, best = 0;
for (int i = 0; i < 32; ++i) {
    if (word & 1u) {
        ++current;
    } else {
        previous = current;
        current = 0;
    }
    best = max(best, previous + 1 + current);
    word >>= 1;
}
return min(best, 32);`,
    [[118,6],[0,1],[4294967295,32],[51,3],[2147483647,32],[2147483648,2]]),

  code('5.4', 'Next Number', 'Hard',
    'Given n in 1 through 2³¹ − 1, return [smaller,larger]: the closest strictly smaller and strictly larger integers in that range with the same number of set bits as n. Use −1 for each missing neighbor. Do not scan through candidate integers.',
    '22 is 10110. Its nearest neighbors with three ones are 10101 (21) and 11001 (25). The intervening values have a different number of ones.',
    'For the larger neighbor, find the rightmost 01, change it to 10 and minimize the remaining suffix. How does complementing all 31 bits change order?',
    'Scan adjacent bits from the low end, counting ones below the pair. At the first 01, set its higher bit, clear everything below it and pack the counted ones against the low end. This changes the lowest possible pivot and minimizes the result. If no pair exists, no larger value works. Complementing all 31 bits reverses order and preserves equality of bit counts, so repeat on the complement and invert the answer for the predecessor.',
    'O(w) for w = 31 bits', 'O(1)', 'vector<int> sameBitNeighbors(int n)',
    `auto larger = [](unsigned x) -> int {
    int ones = 0;
    for (int i = 0; i < 30; ++i) {
        if (((x >> i) & 3u) == 1u) {
            unsigned pivot = 1u << (i + 1);
            unsigned prefix = x & ~(pivot - 1);
            unsigned suffix = (1u << ones) - 1;
            return prefix | pivot | suffix;
        }
        ones += (x >> i) & 1u;
    }
    return -1;
};
const int mask = 0x7fffffff;
int reflected = larger(mask ^ n);
int smaller = reflected == -1 ? -1 : (mask ^ reflected);
return {smaller, larger(n)};`,
    [[22,[21,25]],[12,[10,17]],[7,[-1,11]],[1,[-1,2]],
     [1073741824,[536870912,-1]],[2147483647,[-1,-1]]]),

  code('5.5', 'Debugger', 'Easy',
    'A bit test accepts an unsigned 32-bit n when ANDing it with n − 1 gives zero. Debug its use as a power-of-two check. Return [accepted,isPowerOfTwo] as integers (1 for true, 0 for false). Use the bit test and account for unsigned wraparound.',
    'At zero, unsigned subtraction wraps to 32 ones. AND with zero still yields zero, so the test accepts an input that is not a power of two.',
    'Write a nonzero word as a prefix followed by its lowest 1 and a tail of zeros. Which of those bits survive the AND?',
    'Subtracting one turns the lowest set bit off and fills the lower positions with ones. AND with the original clears just that lowest set bit. For positive n the result vanishes exactly when there was one set bit. The raw test also accepts zero, so guard against it in the corrected predicate.',
    'O(1)', 'O(1)', 'vector<int> debugPowerTest(uint32_t n)',
    `uint32_t remaining = n & (n - 1u);
bool accepted = remaining == 0;
bool power = n != 0 && accepted;
return {accepted, power};`,
    [[0,[1,0]],[1,[1,1]],[40,[0,0]],[2147483648,[1,1]],[4294967295,[0,0]]]),

  code('5.6', 'Conversion', 'Easy',
    'How many single-bit changes turn the 32-bit unsigned word a into b? Count all positions, including the most significant bit.',
    '18 ends in 010010 and 45 ends in 101101. Every one of those six positions differs, and the higher bits agree.',
    'Which bitwise operator marks exactly the differing positions? Clear one mark per iteration.',
    'XOR produces a one precisely where a flip is necessary. AND the difference with its predecessor to clear the lowest set bit, counting how often this succeeds. Flipping each marked position once is sufficient, so the count is minimal.',
    'O(k + 1) for k differing bits', 'O(1)', 'int bitChanges(uint32_t a, uint32_t b)',
    `uint32_t diff = a ^ b;
int changes = 0;
while (diff) {
    diff &= diff - 1;
    ++changes;
}
return changes;`,
    [[18,45,6],[91,91,0],[0,4294967295,32],[8,2147483656,1],[13,10,3]]),

  code('5.7', 'Pairwise Swap', 'Easy',
    'Exchange the two bits in each adjacent pair of a 32-bit unsigned word: positions 0 and 1, 2 and 3, and so on through 30 and 31. Bit 0 is the low bit. Use a fixed number of bitwise operations without a loop.',
    '83 ends in 01 01 00 11. Swapping inside each pair gives 10 10 00 11, or 163.',
    'In hexadecimal, which repeated digit selects the low bit of every pair?',
    'The pattern 0101 selects even positions, so repeat hexadecimal 5 across the word and shift those bits left once. Hexadecimal A selects the other positions; shift these right using unsigned arithmetic so zeros enter at the top. OR combines the two disjoint results.',
    'O(1)', 'O(1)', 'uint32_t swapPairs(uint32_t word)',
    `uint32_t even = word & 0x55555555u;
uint32_t odd = word & 0xaaaaaaaau;
return (even << 1) | (odd >> 1);`,
    [[83,163],[0,0],[1,2],[2147483648,1073741824],[1431655765,2863311530],[4294967295,4294967295]]),

  code('5.8', 'Draw Line', 'Medium',
    'A monochrome screen is a row-major vector of byte values (0–255). Width is in pixels and is a positive multiple of eight. The high bit of each byte is its leftmost pixel. Return the screen after setting every pixel from x1 through x2 inclusive on row y, preserving all other bits. Coordinates start at the top left, are zero-based and valid, and x1 ≤ x2.',
    'On row 1, columns 3 through 18 cover the last five bits of the first byte, all of the second and the top three of the third. The new bytes are 31, 255 and 224. Row 0 stays unchanged.',
    'Find the first and last byte offsets in the chosen row. When both endpoints land in the same byte, which pixels pass both endpoint masks?',
    'Start each touched byte with an eight-bit mask of ones. In the first byte, clear positions before x1 by shifting right. In the last byte, keep only positions through x2 with a left-shifted mask. Apply both restrictions if the endpoints share a byte. OR preserves existing pixels and fills interior bytes completely.',
    'O(b) for b touched bytes, excluding the input copy', 'O(1) extra besides the screen', 'vector<int> drawLine(vector<int> screen, int width, int x1, int x2, int y)',
    `int row = y * (width / 8);
int first = x1 / 8, last = x2 / 8;
for (int i = first; i <= last; ++i) {
    int mask = 0xff;
    if (i == first) mask &= 0xff >> (x1 % 8);
    if (i == last) mask &= 0xff << (7 - x2 % 8);
    screen[row + i] |= mask;
}
return screen;`,
    [[[8,1,4,0,0,0],24,3,18,1,[8,1,4,31,255,224]],
     [[129],8,2,5,0,[189]],[[0,0],16,7,8,0,[1,128]],
     [[3,4,5,6],16,0,15,0,[255,255,5,6]],[[0,1],8,0,0,1,[0,129]]]),
];
