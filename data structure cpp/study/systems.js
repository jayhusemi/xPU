import {code, discuss} from './items.js';

export default [
  discuss('11.1', 'Unsigned countdown',
    'A C loop starts an unsigned int at 12, prints it with printf("%d", counter), and decrements it while counter >= 0. What is wrong? Show a corrected inclusive countdown.',
    'The display reaches 0 and keeps going. On a machine with 32-bit unsigned int, the next stored value is 4294967295.',
    'Check both the value after decrementing zero and the type required by the format string.',
    `Unsigned arithmetic wraps modulo UINT_MAX + 1. The comparison is always true, and %d expects a signed int, so it is also the wrong conversion. Use a signed int with %d for this small range, or stop before subtracting from zero:
~~~
for (unsigned counter = 12; ; --counter) {
    printf("%u\\n", counter);
    if (counter == 0) break;
}
~~~
The break runs before the loop update, so zero is printed exactly once.`,
    'Try a starting value of 0. The body must still run once. Replacing >= with > alone would skip that line.'),

  discuss('11.2', 'Crashes that move',
    'A single-threaded C application uses only the standard library. In ten debugger runs it stops at different instructions. Given the source, which mistakes would you investigate, and how would you test each hypothesis?',
    'A report generator sometimes fails while sorting records and sometimes while freeing the page buffer, even for the same input.',
    'The first incorrect operation can precede the visible failure by thousands of instructions.',
    `Save the exact input, arguments, build and random seed. Run a debug build with address and undefined-behavior sanitizers: check array lengths for out-of-bounds writes, and compare allocation and release traces for stale pointers or double frees. A damaged allocation may only be noticed at the next free. Separately use a tool that tracks uninitialized reads, such as MemorySanitizer, to catch a branch using a count never assigned on an error path. Force allocation and file-open failures in a test build to check for unchecked null results. For recursion, record maximum depth and repeat with successively deeper inputs to test stack exhaustion. Fix the earliest reported fault and replay the saved case repeatedly; changing memory layout can hide the symptom.`,
    'Would ten successful runs after adding logging prove the fix? No. Logging can change layout and timing. Keep a regression input and verify the failing operation itself.'),

  discuss('11.3', 'Chess move tests',
    'Design tests for a chess piece’s canMoveTo(x, y) predicate. Assume a standard board, the piece’s turn, full move legality and no change to game state.',
    'With a white king on e1, a white rook on e2 and an opposing rook on e8, the file is otherwise empty. Moving the white rook to d2 exposes the king.',
    'Separate the piece’s movement pattern, occupancy, and the safety of its own king.',
    `Build a table of (position, piece, target, expected). On sparse boards test each color and type: rook on a file versus diagonal, bishop on a diagonal versus rank, queen on both, knight over a blocker versus an invalid offset, king one step versus two, and pawns moving in opposite directions. Repeat with a friendly target, enemy target and intervening blocker. Reject the current square and off-board coordinates. For pawns test the initial double step with either square blocked, diagonal captures, promotion and the one-turn en passant window. For castling vary movement history, clear path and attacks on the king’s start, transit and destination. The pinned rook must reject d2 but may move to e3. For every case compare a board and history snapshot before and after the call.`,
    'How can you discover missing negative cases? For a curated position compare the complete set of accepted board squares to a separately prepared legal move list.'),

  discuss('11.4', 'Load without a test suite',
    'How would you estimate the load a web page can handle without dedicated load-testing tools? Specify how to generate demand, measure results and avoid misleading conclusions.',
    'A team wants to know if 30 staff can open a staging dashboard during the same minute, with at least 95% of visits ready in two seconds.',
    'Define “ready” for the user. A successful HTML response can precede the actual data by seconds.',
    `Use an authorized staging copy with representative data and agreed stop limits. Have staff on separate machines record start time, time to a filled dashboard, and failures. Establish a single-user baseline. Repeat with groups of 5, 15 and 30 on a shared schedule; run both a simultaneous start and staggered visits. Separate cold and warm caches and repeat batches. Sort the durations to find the 95th percentile and count failures separately. Compare with ordinary server logs to confirm requests actually arrived and compute completed visits per minute. Stop at the agreed error or latency limit. Report the highest measured load that met both targets, not an extrapolated maximum.`,
    'If thirty tabs on one laptop appear fast but the logs show two requests, check browser caching and request coalescing. The server did not see thirty independent visits.'),

  discuss('11.5', 'Test a pen',
    'Propose a repeatable test plan for a pen. Define who uses it, measurable pass criteria, boundary conditions and what to inspect after failure.',
    'A school buys retractable black pens for left- and right-handed students. Notes should remain legible when a hand passes over the line after three seconds.',
    'Turn “writes well” into distinct measurements for starting, continuity, drying and endurance.',
    `Agree on the paper, writing angles, pressure range and claimed ink distance. Sample pens across lots. After a day idle, measure the blank distance before the first mark. Draw ruled strokes at controlled speed and pressure; count gaps and compare width to a reference. Drag clean paper over each line after one, three and five seconds with the same weight; require no legibility loss at three seconds. Repeat near ink exhaustion and at the rated temperature limits. Cycle the button through the claimed lifetime and inspect for sticking or leaks after ordinary drops and pocket storage. Have writers of both handedness score grip and fatigue separately from the machine tests.`,
    'What if a pen passes on notebook paper but smears on coated stock? Report results by surface and compare each to the promised use, rather than averaging them together.'),

  discuss('11.6', 'Distributed ATM tests',
    'Design tests for an ATM connected to a shared banking service. Cover local hardware, customer workflows, concurrent account access and failures during a transaction.',
    'An account has $90 available and no overdraft. Two terminals each request $60 before either displays a result.',
    'Check physical cash and the ledger independently. A missing reply does not tell you whether a debit committed.',
    `Use test accounts and a simulated dispenser, then verify the same flows on test hardware. Cover accepted and rejected sign-in, balance, deposit, cancellation, timeout, withdrawal limits, unavailable denominations and receipt failure. Compare starting and ending balances, cash counters and journal entries by transaction ID. For the two concurrent requests, at most one may dispense: one success leaves $30. Interrupt the connection or power before approval, after reservation, and after cash delivery but before acknowledgement. Replay the same ID and verify one financial effect and no second dispense. A confirmed jam before delivery must release the hold; an uncertain delivery needs a pending record reconciled against dispenser evidence. Check that restart resumes reconciliation and the next customer sees no prior session.`,
    'What if the printer fails after cash is delivered? Report the receipt problem separately. The completed withdrawal still needs exactly one debit.'),

  code('12.1', 'Last K lines', 'Easy',
    'Read a file in one forward pass and return its last k lines in file order. The runner supplies the file contents as text instead of a path and collects lines instead of printing them. Lines use LF; a final LF adds no extra line. Return no lines for k <= 0.',
    'The final two lines are an empty line and “end”. The newline after “end” terminates it.',
    'When the next line arrives and you already have k, which one can never be part of the answer?',
    'Use getline on an istringstream here; in a file utility use an open ifstream and print the deque in order. Evict the oldest line whenever the deque is full. After each read it holds precisely the last min(k, lines read) lines. This also works when the stream cannot seek.',
    'O(bytes read)', 'O(k + characters in the largest k-line window), plus the runner’s input stream copy',
    'vector<string> lastLines(const string& text, int k)',
    `if (k <= 0) return {};
istringstream input(text);
deque<string> lines;
string line;
while (getline(input, line)) {
    if (lines.size() == size_t(k)) lines.pop_front();
    lines.push_back(move(line));
}
return vector<string>(lines.begin(), lines.end());`,
    [['intro\n\nend\n',2,['','end']],['red\nblue',5,['red','blue']],['',4,[]],['\n',1,['']],['a\nb',0,[]],['x\ny\nz',1,['z']]]),

  code('12.2', 'Reverse a C string', 'Easy',
    'Reverse the bytes of a writable, null-terminated ASCII string in place, preserving its terminator. For the runner, take a string with no embedded nulls, pass its writable data to a void helper taking char*, and return the modified string.',
    'The four bytes of “task” become “ksat”; the null byte stays just beyond them.',
    'Use the terminator as an exclusive end. Move left from it only if a byte remains.',
    'Walk to the terminating zero once. Each swap fixes two endpoints of the unprocessed half-open range. The guard avoids forming a pointer before the beginning for an empty string. C++17 permits modifying the character data of a non-const string.',
    'O(n)', 'O(1) extra', 'string reverseCString(string text)',
    `auto reverseChars = [](char* begin) {
    char* end = begin;
    while (*end) ++end;
    while (begin < end) {
        --end;
        if (begin == end) break;
        swap(*begin, *end);
        ++begin;
    }
};
reverseChars(text.data());
return text;`,
    [['task','ksat'],['',''],['q','q'],['a b!c','c!b a'],['noon','noon']]),

  discuss('12.3', 'Hash table or map?',
    'Compare implementing a dictionary with a hash table and with std::map. How would you build the hash table, and what alternatives work well for very few keys?',
    'A device has six configuration names. A second service keeps a large directory and frequently lists every key between two given keys.',
    'Exact lookup and a range scan need different guarantees. Also account for allocation and cache costs.',
    `For a chained hash table choose bucket = hash(key) % bucketCount. Search that bucket by equality, replacing an existing value or appending a new pair. On growth allocate more buckets and redistribute entries using the new modulus. Equal keys must hash alike. With good distribution and bounded load, std::unordered_map gives average constant-time lookup and amortized average constant-time insertion, but collisions can force a linear scan. Iteration is not sorted. std::map typically uses a balanced search tree with logarithmic lookup and updates; start at lower_bound(lo) and iterate to hi in O(log n + matches). For six names scan a compact array of pairs; for rarely changed keys, sort a vector and binary search it. Dense small integer keys can index an array directly.`,
    'Which structure finds the least key at least 70 without scanning the whole collection? A map or sorted vector has lower_bound; a hash table does not encode that order.'),

  discuss('12.4', 'Virtual dispatch',
    'How does a C++ call through a base reference reach a derived implementation of a virtual function? Contrast nonvirtual calls and explain a common implementation.',
    'A renderer receives a Brush reference bound to a Marker and calls width().',
    'Separate the method signature selected by the compiler from the override selected for the receiver.',
    `~~~
struct Brush { virtual int width() const { return 1; } };
struct Marker : Brush { int width() const override { return 4; } };
Marker m; Brush& b = m;
int w = b.width();  // 4
~~~
Overload resolution uses the static type Brush. For a virtual call, the final override for the dynamic object Marker runs. A common implementation stores a pointer in the object to a table of function addresses and selects a known slot for width. The standard does not mandate tables, and an optimizer can replace a known target with a direct call. Without virtual (and removing override), b.width() selects Brush::width at compile time.`,
    'What does Brush copy = m; copy.width(); produce? Copying by value slices off the derived part. The new object is a Brush and returns 1.'),

  discuss('12.5', 'Shallow and deep copies',
    'Distinguish a shallow copy from a deep copy of an object with indirect data. When is each appropriate, and how does ownership affect the choice?',
    'Two image previews can share immutable pixels. Editing an undo snapshot must not change the current image.',
    'After copying, ask whether a write through the new object can be seen through the old one.',
    `~~~
auto a = make_shared<vector<int>>(3, 0);
auto view = a;
auto snapshot = make_shared<vector<int>>(*a);
(*a)[1] = 7;
~~~
The shallow copy view shares the allocation and observes 7; snapshot owns a separate vector and still reads 0. Sharing is cheap for read-only data, while a deep copy buys independent edits at a cost proportional to the copied data. Copying an owning raw pointer member by default can lead to two deletes. Prefer value members such as vector<int>, explicit shared ownership, or a custom clone if the representation is a graph.`,
    'Is copying vector<shared_ptr<Page>> a deep copy of the pages? Only the vector storage is independent. Clone the pointed-to pages too if they must be editable in isolation.'),

  discuss('12.6', 'Volatile in C',
    'What does volatile tell a C compiler? Give a valid use and explain what it cannot guarantee for shared state.',
    'An interrupt-like signal handler sets a stop flag while the main routine repeatedly checks it.',
    'An observable access is different from an indivisible operation or an ordering guarantee between threads.',
    `~~~
#include <signal.h>
static volatile sig_atomic_t stop = 0;
static void request_stop(int sig) { (void)sig; stop = 1; }
~~~
After installing the handler, the main routine can poll while (!stop) { do_chunk(); }. Access through a volatile-qualified lvalue is observable, so the compiler cannot simply read the flag once and reuse that value throughout the loop. sig_atomic_t supplies the signal-safe scalar access here. Volatile is also used for device registers under platform rules. It does not make ++ atomic, publish unrelated data, or prevent thread data races; use C11 atomics or a mutex for threads.`,
    'Could two workers safely update a volatile int with ++? No. They can both read the old value, and the unsynchronized conflicting accesses constitute a data race.'),

  discuss('12.7', 'Virtual base destructor',
    'When must a C++ base class have a virtual destructor? Explain deleting a derived instance through a base pointer and an alternative when such deletion should be forbidden.',
    'A queue owns jobs as unique_ptr<Job>. A FileJob contains an output stream whose destructor closes the file.',
    'The type at the delete expression may not be the type originally allocated.',
    `~~~
struct Job { virtual ~Job() = default; };
struct FileJob : Job { /* owns a stream */ };
unique_ptr<Job> p = make_unique<FileJob>();
~~~
When p is destroyed, the default deleter deletes a Job pointer. The virtual destructor starts destruction at FileJob, releases its members, then destroys the Job base. In C++17 deleting a derived object through a base pointer with a nonvirtual destructor has undefined behavior, even if other methods are virtual. If clients must never delete through the base, a protected nonvirtual destructor can make that operation ill-formed instead.`,
    'Does adding virtual to run() fix the destructor? No. Destruction needs its own virtual declaration in the base that clients delete through.'),

  code('12.8', 'Clone a two-link graph', 'Hard',
    'Deep-copy every node reachable from a root pointer. Nodes have an integer and two ordered links; preserve sharing and cycles. For the runner, each row is [value, linkA, linkB] with zero-based indices or -1 for null. Row 0 is the root; [] is null. Return the copy in breadth-first discovery order (A before B), renumbering links. Inputs are valid.',
    'Both links of node 0 point to node 2, which points back to 0. Only those two nodes are reachable, and both copied links must refer to the same new node.',
    'Register a new node in a pointer-to-pointer map before exploring either of its links.',
    'The wrapper builds real pointers from the input. The clone helper creates exactly one destination per source address and queues each new source once. A back edge finds the existing destination even if it is unfinished. A vector of unique_ptr owns the copies independently of the links, so cycles require no recursive cleanup. Allocation order is breadth-first, which also provides the output IDs.',
    'O(n) expected including conversion', 'O(n)', 'vector<vector<int>> copyGraph(const vector<vector<int>>& rows)',
    `struct Node {
    int value;
    Node *a = nullptr, *b = nullptr;
};
vector<Node> original(rows.size());
auto at = [&](int i) -> Node* { return i < 0 ? nullptr : &original[i]; };
for (size_t i = 0; i < rows.size(); ++i)
    original[i] = {rows[i][0], at(rows[i][1]), at(rows[i][2])};

vector<unique_ptr<Node>> owned;
auto clone = [&](Node* root) -> Node* {
    unordered_map<Node*, Node*> copies;
    queue<Node*> work;
    auto discover = [&](Node* src) -> Node* {
        if (!src) return nullptr;
        auto [it, fresh] = copies.emplace(src, nullptr);
        if (fresh) {
            owned.push_back(make_unique<Node>());
            it->second = owned.back().get();
            it->second->value = src->value;
            work.push(src);
        }
        return it->second;
    };
    Node* result = discover(root);
    while (!work.empty()) {
        Node* src = work.front();
        work.pop();
        Node* dst = copies.at(src);
        dst->a = discover(src->a);
        dst->b = discover(src->b);
    }
    return result;
};
Node* root = clone(rows.empty() ? nullptr : &original[0]);
if (!root) return {};
unordered_map<Node*, int> id{{nullptr, -1}};
for (int i = 0; i < (int)owned.size(); ++i) id[owned[i].get()] = i;
vector<vector<int>> result;
for (auto& p : owned)
    result.push_back({p->value, id.at(p->a), id.at(p->b)});
return result;`,
    [
      [[[6,2,2],[3,-1,-1],[9,0,-1]],[[6,1,1],[9,0,-1]]],
      [[],[]],
      [[[4,0,0]],[[4,0,0]]],
      [[[8,2,1],[5,-1,-1],[5,1,-1]],[[8,1,2],[5,2,-1],[5,-1,-1]]],
    ]),

  code('12.9', 'Reference-counted pointer', 'Hard',
    'Implement a single-threaded owning smart pointer with copying, assignment, dereference and last-owner deletion. The runner specializes the class to int. Two handles start with distinct allocations holding 7 and 9. Each [destination, source] copies slot 0 or 1 into the destination; source -1 clears it. After each operation return a row [value0, value1, owners0, owners1, totalObjectsDeleted]. Empty handles report 0 for value and count.',
    'Assigning slot 0 from slot 1 destroys the old 7. Both now see 9 with two owners. Clearing slot 1 leaves 9 alive until slot 0 is cleared.',
    'Store the count with the allocation, not separately in each handle. Acquire the incoming reference before releasing the old one.',
    'A control block owns one object. Copy construction increments its count; assignment takes a copy by value and swaps, so the temporary releases the previous ownership even for self-assignment. The final destructor deletes the object and block exactly once. A counter in the wrapper records deletions during the trace. To generalize, move the local class to namespace scope and replace the int alias with a template parameter T. Real shared ownership also needs a policy for cycles and thread safety.',
    'O(m) for m operations', 'O(1) excluding output',
    'vector<vector<int>> traceOwners(const vector<vector<int>>& operations)',
    `using T = int;
struct Handle {
    struct Block { T* ptr; int owners; int* deleted; };
    Block* block = nullptr;

    Handle() = default;
    Handle(T value, int& deleted)
        : block(new Block{new T(value), 1, &deleted}) {}
    Handle(const Handle& other) : block(other.block) {
        if (block) ++block->owners;
    }
    Handle& operator=(Handle other) {
        swap(block, other.block);
        return *this;
    }
    ~Handle() {
        if (block && --block->owners == 0) {
            delete block->ptr;
            ++*block->deleted;
            delete block;
        }
    }
    int count() const { return block ? block->owners : 0; }
    T& operator*() const { return *block->ptr; }
    T* operator->() const { return block->ptr; }
};
int deleted = 0;
Handle slots[] = {Handle(7, deleted), Handle(9, deleted)};
vector<vector<int>> trace;
for (const auto& op : operations) {
    if (op[1] == -1) slots[op[0]] = Handle();
    else slots[op[0]] = slots[op[1]];
    int a = slots[0].count(), b = slots[1].count();
    trace.push_back({a ? *slots[0] : 0, b ? *slots[1] : 0, a, b, deleted});
}
return trace;`,
    [
      [[[0,1],[1,-1],[0,-1]],[[9,9,2,2,1],[9,0,1,0,1],[0,0,0,0,2]]],
      [[[1,1],[1,0],[0,1]],[[7,9,1,1,0],[7,7,2,2,1],[7,7,2,2,1]]],
      [[[0,-1],[0,-1],[1,0]],[[0,9,0,1,1],[0,9,0,1,1],[0,0,0,0,2]]],
      [[],[]],
    ]),

  code('12.10', 'Aligned allocation', 'Hard',
    'Implement paired aligned allocation and release helpers. Allocate a writable buffer of the requested byte count at an address divisible by alignment, a supported power of two. For the runner check the address, write and read the buffer, release the block and return whether both checks passed. Return false for nonpositive sizes, invalid alignment or allocation failure. Tests use small buffers and alignments up to 256.',
    'A 23-byte payload with alignment 64 may need up to 63 padding bytes in addition to space for the original pointer.',
    'The address returned to the caller may lie inside the allocation. Which address must go back to free?',
    'Allocate one block with room for a pointer and worst-case padding. Start the search after the pointer-sized prefix and use std::align to find a valid payload. Store the original pointer just before it with memcpy, since that slot need not be pointer-aligned. The paired release recovers that exact pointer. Only pass null or a live result of this allocator to the release helper.',
    'O(1) alignment work; O(bytes) verification', 'O(alignment) extra padding and metadata',
    'bool checkAligned(int bytes, int alignment)',
    `auto allocate = [](size_t n, size_t a) -> void* {
    if (!n || !a || (a & (a - 1))) return nullptr;
    const size_t overhead = sizeof(void*) + (a - 1);
    if (n > numeric_limits<size_t>::max() - overhead) return nullptr;
    void* raw = malloc(n + overhead);
    if (!raw) return nullptr;
    void* p = static_cast<unsigned char*>(raw) + sizeof(raw);
    size_t space = n + a - 1;
    if (!std::align(a, n, p, space)) {
        free(raw);
        return nullptr;
    }
    memcpy(static_cast<unsigned char*>(p) - sizeof(raw), &raw, sizeof(raw));
    return p;
};
auto release = [](void* p) {
    if (!p) return;
    void* raw;
    memcpy(&raw, static_cast<unsigned char*>(p) - sizeof(raw), sizeof(raw));
    free(raw);
};
if (bytes <= 0 || alignment <= 0) return false;
auto p = static_cast<unsigned char*>(allocate(bytes, alignment));
if (!p) return false;
bool ok = reinterpret_cast<uintptr_t>(p) % alignment == 0;
for (int i = 0; i < bytes; ++i) p[i] = static_cast<unsigned char>(i);
for (int i = 0; i < bytes; ++i) ok &= p[i] == static_cast<unsigned char>(i);
release(p);
return ok;`,
    [[23,64,true],[1,1,true],[515,256,true],[7,2,true],[8,12,false],[4,0,false],[0,4,false]]),

  code('12.11', 'One-block 2D array', 'Hard',
    'Allocate a rectangular int matrix using one malloc and support grid[i][j]. This C++17 adaptation of the C allocator uses a wrapper that fills cells with 1 through rows × cols in row order, returns the values as nested vectors and frees the block once. Return [] for nonpositive dimensions or failed allocation. Tests use at most 1,000 cells.',
    'A 2 × 3 matrix needs two row pointers, followed by space for six ints. The second pointer skips three cells.',
    'Put the row-pointer table and a contiguous payload in the same allocation. Account for alignment between them.',
    'Check the size arithmetic before multiplying. Round the table size up to an int boundary, then set each row pointer to data + row × cols. In C, cast the block to int** and the payload to int*; in this C++17 version placement new starts the array lifetimes in the existing storage without a second allocation. Only the base pointer is freed. The nested vectors are the runner’s copy, not part of the allocator.',
    'O(rows) setup; O(rows × cols) with verification', 'O(rows) metadata beyond the cells',
    'vector<vector<int>> allocateGrid(int rows, int cols)',
    `auto allocate = [](size_t r, size_t c) -> int** {
    const size_t limit = numeric_limits<size_t>::max();
    if (!r || !c || r > limit / sizeof(int*)) return nullptr;
    size_t header = r * sizeof(int*);
    size_t pad = (alignof(int) - header % alignof(int)) % alignof(int);
    if (pad > limit - header) return nullptr;
    header += pad;
    if (c > (limit - header) / sizeof(int) / r) return nullptr;
    auto raw = static_cast<unsigned char*>(malloc(header + r*c*sizeof(int)));
    if (!raw) return nullptr;
    int** table = new (raw) int*[r];
    int* data = new (raw + header) int[r*c];
    for (size_t i = 0; i < r; ++i) table[i] = data + i*c;
    return table;
};
if (rows <= 0 || cols <= 0) return {};
int** grid = allocate(rows, cols);
if (!grid) return {};
unique_ptr<void, decltype(&free)> storage(grid, &free);
for (int i = 0; i < rows; ++i)
    for (int j = 0; j < cols; ++j)
        grid[i][j] = i*cols + j + 1;
vector<vector<int>> result;
for (int i = 0; i < rows; ++i)
    result.emplace_back(grid[i], grid[i] + cols);
return result;`,
    [[2,3,[[1,2,3],[4,5,6]]],[3,1,[[1],[2],[3]]],[1,2,[[1,2]]],[0,5,[]],[2,-1,[]]]),

  discuss('13.1', 'Private constructors',
    'What effect does a private Java constructor have on subclassing? Consider a class with only private constructors and one that also offers a protected constructor.',
    'A Token class exposes a factory but gives its only constructor private access. Can a different top-level class extend Token?',
    'Every constructor chain must eventually invoke an accessible superclass constructor.',
    `~~~
class Token {
    private Token() {}
    static Token issue() { return new Token(); }
}
~~~
An unrelated subclass cannot use super() here, even in the same package. Omitting the call just makes Java insert it. The factory can construct Token but cannot replace a superclass constructor call. If Token also declared protected Token(int id) {}, an external subclass could call super(42). A nested class within Token can access its private constructor, so private construction is not quite the same as declaring the class final.`,
    'Does a private constructor force a singleton? No. Each call to issue() above returns a fresh instance.'),

  discuss('13.2', 'Return through finally',
    'In Java, does a return inside try bypass finally? Explain when the return expression is evaluated and what happens if finally throws.',
    'A method returns a local int that is 6 at the return statement. Its finally block sets that local to 20.',
    'Treat the computed return value as pending while cleanup runs.',
    `~~~
int read() {
    int n = 6;
    try { return n; }
    finally { n = 20; }
}
~~~
Java evaluates n first, saves the value 6, runs finally, and then returns 6. A return is not an exception, so it does not enter catch. If finally throws, that exception replaces the pending return. A return in finally can likewise suppress an earlier exception, so avoid it. This describes normal language-level control flow, not abrupt termination of the JVM.`,
    'What if the method returns a list and finally clears it? The saved value is a reference. The caller receives the same list, now empty.'),

  discuss('13.3', 'Final, finally, finalize',
    'Distinguish Java’s final modifier, finally block and finalize() method. Which should you use to release a resource reliably?',
    'A file importer must keep a stable reference to its settings and close each reader even if parsing fails.',
    'One restricts declarations, one is control flow, and one is a legacy callback.',
    `~~~
final List<String> names = new ArrayList<>();
names.add("Ari");  // allowed: the reference does not change
~~~
final prevents reassignment of a variable, overriding of a method or subclassing of a class. A finally block runs on exit from its try/catch, including most exceptional exits. Object.finalize() was an unreliable garbage-collection callback; it is deprecated for removal and may never run. For AutoCloseable resources, use try-with-resources:
~~~
try (BufferedReader in = Files.newBufferedReader(path)) {
    parse(in);
}
~~~
This closes the reader on normal or exceptional exit and preserves a parsing exception if close also fails.`,
    'Can you reset names to a new empty list? Reassignment is forbidden; names.clear() changes the existing mutable object and is allowed.'),

  discuss('13.4', 'Generics and templates',
    'Compare Java generics and C++ templates in type checking, generated code, primitive types and what is known at runtime.',
    'A library author wants one container for integers and strings, then wants a different implementation for one element type.',
    'Compare the runtime class of two Java lists with the distinct C++ types vector<int> and vector<string>.',
    `Java checks source types and generally erases a type parameter to Object or its first bound. List<Integer> and List<String> can use the same ArrayList runtime class. The compiler inserts casts as needed. Use Integer rather than int, and a bound such as <T extends Comparable<T>> to call compareTo. You cannot test instanceof List<String> on an arbitrary Object.
C++ instantiates templates for concrete arguments. vector<int> stores actual ints, vector<string> is a different type, and specialization can replace an implementation. A function such as template<class T> T twice(T x) { return x + x; } requires a suitable + when instantiated. This flexibility can cost compilation time and code size.`,
    'Can Java overload show(List<Integer>) and show(List<String>) in one class? No, their erased parameter types coincide. C++ overloads taking the corresponding vector types can coexist.'),

  discuss('13.5', 'Choosing a Java map',
    'How do HashMap, LinkedHashMap and TreeMap differ in traversal order, operation costs and best uses? Give a concrete workload for each.',
    'A log viewer needs counts by tag, tabs in the order first opened, and the next event at or after a given timestamp.',
    'Does the caller need no order, encounter order, or sorted order by key?',
    `Use HashMap<String,Integer> for tag counts: counts.merge(tag, 1, Integer::sum). Hashing gives expected constant-time lookup and updates, but traversal order is unspecified. A LinkedHashMap adds links between entries, retaining insertion order by default with similar expected lookup cost and extra memory. Use it for tabs; putting an existing key does not move it in insertion-order mode. A TreeMap<Long,Event> keeps keys in natural or comparator order; events.ceilingEntry(t) finds the earliest timestamp >= t in logarithmic time, as are basic lookups and updates. Use a list per timestamp if events can coincide.`,
    'Which one can track recent use? new LinkedHashMap<>(16, 0.75f, true) orders entries by access. Add an eviction rule if it must be a bounded cache.'),

  discuss('13.6', 'Object reflection',
    'What can Java reflection discover or invoke at runtime? Demonstrate a practical use and explain a trade-off compared with an ordinary method call.',
    'A plug-in viewer receives an object whose concrete class was unknown when the viewer was built. It wants to show a public, zero-argument label if available.',
    'Start with the Class object. Distinguish discovering a method from calling it on an instance.',
    `~~~
String label(Object plugin) throws ReflectiveOperationException {
    Method m = plugin.getClass().getMethod("label");
    return String.valueOf(m.invoke(plugin));
}
~~~
java.lang.reflect.Method describes a method. getMethod finds a public method with the specified name and parameter types, including inherited ones. invoke runs it on the receiver. Frameworks can also inspect constructors, fields and annotations, for example to bind form fields at runtime. A missing label is now a runtime NoSuchMethodException instead of a compile-time error. Access restrictions still apply, and exceptions from the invoked method are wrapped in InvocationTargetException.`,
    'When would an interface be preferable? If every plug-in must supply label(), require a Labelled interface so the compiler checks the contract.'),

  discuss('13.7', 'Population by continent',
    'Implement Java int getPopulation(List<Country> countries, String continent) using lambdas. Each Country exposes getContinent() and an int getPopulation(). Sum exact, case-sensitive continent matches, assuming non-null inputs and one row per country.',
    'Two matching rows contain 800 and 125 residents. A row with 600 residents on another continent contributes nothing, so the total is 925.',
    'Filter objects before mapping them to numbers. Consider whether the total can exceed the result type.',
    `~~~
int getPopulation(List<Country> countries, String continent) {
    long total = countries.stream()
        .filter(c -> continent.equals(c.getContinent()))
        .mapToLong(c -> c.getPopulation())
        .sum();
    return Math.toIntExact(total);
}
~~~
equals compares string contents rather than object identity. The primitive long stream avoids boxing each population and widens before addition. An empty stream sums to zero. The requested int signature cannot represent every real total, so toIntExact signals overflow instead of wrapping. Prefer a long return type if the API can change. This takes one pass and constant auxiliary space for a sequential stream.`,
    'Try matching rows of 1,500,000,000 and 900,000,000. A long result would be 2,400,000,000; this int version throws ArithmeticException.'),

  discuss('13.8', 'Uniform random subset',
    'Write Java List<Integer> getRandomSubset(List<Integer> list) with lambdas. Every subset of input positions, including none and all, must have equal probability. Retain the original order of selected elements.',
    'For [4, 8, 9], each of the eight subsets must have probability 1/8. In particular, a one-element result as a group should occur 3/8 of the time.',
    'Each subset corresponds to exactly one pattern of independent yes/no choices.',
    `~~~
List<Integer> getRandomSubset(List<Integer> list) {
    Random rng = new Random();
    return list.stream()
        .filter(x -> rng.nextBoolean())
        .collect(Collectors.toList());
}
~~~
The sequential stream takes one fair coin flip per position. Under the independent fair-bit model, a specified inclusion pattern requires n specified outcomes, with probability (1/2)^n. Choosing a size uniformly first would overweight rare sizes such as 0. Runtime is linear; the collected list uses space proportional to the number selected. To reproduce tests, pass in a seeded generator.`,
    'For [5, 5], why is [5] twice as likely as []? Either position can supply the single 5. If the desired universe is distinct values, deduplicate before sampling.'),

  discuss('14.1', 'Tenants with multiple apartments',
    'Given Tenants(TenantID, TenantName) and current rentals AptTenants(TenantID, AptID), write SQL returning the ID and name of every tenant renting at least two distinct apartments. Apartments may have roommates.',
    'Tenants 31 and 52 both use the name Kim. Only 31 rents units 7 and 19; 52 shares unit 7.',
    'Group by identity, not display name. Count units, not the people in a unit.',
    `~~~
SELECT t.TenantID, t.TenantName
FROM Tenants AS t
JOIN AptTenants AS a ON a.TenantID = t.TenantID
GROUP BY t.TenantID, t.TenantName
HAVING COUNT(DISTINCT a.AptID) >= 2;
~~~
The join associates each rental with its tenant. Grouping by ID keeps the two Kims separate. HAVING runs after grouping, so only tenant 31 qualifies. DISTINCT prevents repeated rows for the same unit from inflating the count.`,
    'Could COUNT(*) replace COUNT(DISTINCT a.AptID)? Yes, if a unique key enforces one non-null row per current (TenantID, AptID) pair and no other join duplicates it.'),

  discuss('14.2', 'Open requests per building',
    'Write SQL showing every building and its count of requests with Status = \'Open\', including zeros. Use Buildings(BuildingID, BuildingName), Apartments(AptID, BuildingID) and Requests(RequestID, AptID, Status). IDs are non-null primary keys in their own tables.',
    'Elm has two open and one closed ticket in one unit. Ash has only closed tickets. Bay has no apartments. Expect Elm 2, Ash 0 and Bay 0.',
    'Keep the building even when there is no matching ticket. Which column will be null in the placeholder row?',
    `~~~
SELECT b.BuildingID, b.BuildingName, COUNT(r.RequestID) AS OpenCount
FROM Buildings AS b
LEFT JOIN Apartments AS a ON a.BuildingID = b.BuildingID
LEFT JOIN Requests AS r ON r.AptID = a.AptID AND r.Status = 'Open'
GROUP BY b.BuildingID, b.BuildingName;
~~~
The first outer join preserves buildings without units. Filtering the second join in ON preserves units without open tickets. COUNT(r.RequestID) ignores the null placeholders; COUNT(*) would count them.`,
    "Why not WHERE r.Status = 'Open'? That condition eliminates the null placeholders and removes buildings with no open requests."),

  discuss('14.3', 'Close building requests',
    'Building 11 is being renovated. Using Apartments(AptID, BuildingID) and Requests(RequestID, AptID, Status), write SQL to set every request for its apartments to Closed. Leave all other buildings unchanged.',
    'Apartment 81 belongs to building 11. Apartment 11 belongs to building 6. A ticket for 81 should close; one for 11 should stay as it was.',
    'The building number is not an apartment number. Select the apartment IDs before updating requests.',
    `~~~
UPDATE Requests
SET Status = 'Closed'
WHERE AptID IN (
    SELECT AptID FROM Apartments WHERE BuildingID = 11
)
AND (Status <> 'Closed' OR Status IS NULL);
~~~
The subquery limits the update to the correct building. The final predicate avoids rewriting already closed tickets while including unknown statuses. Preview the same predicate with SELECT RequestID, Status FROM Requests, and compare the affected count inside a transaction before committing.`,
    'What happens if the update runs twice without intervening changes? The second run matches zero rows. Filtering only on Open would miss other unfinished statuses.'),

  discuss('14.4', 'Join semantics',
    'Explain inner, left, right, full outer and cross joins. Show when to use each, how duplicate matches affect row counts, and what a self-join means.',
    'A has keys 1 and 2. B has keys 2, 2 and 3. Join on matching keys and assume there are no null input keys.',
    'Count matching pairs first. Then decide which unmatched rows the report needs to retain.',
    `~~~
SELECT a.k, b.k FROM A AS a INNER JOIN B AS b ON a.k = b.k;
~~~
An inner join returns two (2, 2) pairs, useful when only linked records matter. LEFT JOIN adds (1, NULL), keeping every A row, for example all customers even without orders. RIGHT JOIN instead adds (NULL, 3) to the inner result, keeping every B row; swap the tables to express it as a left join. FULL OUTER JOIN keeps both unmatched sides, giving four rows for a reconciliation report. CROSS JOIN omits ON and makes all six combinations, useful for a size-by-color catalog. A self-join simply aliases one table twice, as in Staff s LEFT JOIN Staff m ON s.manager_id = m.id.`,
    'If A also has two rows with key 2, how many matched pairs have that key? Two times two equals four. Aggregate first if the desired result is one row per key.'),

  discuss('14.5', 'Denormalization',
    'What is database denormalization? Show a case where it improves reads, the cost to writes and consistency, and how to decide whether the trade-off is justified.',
    'A dashboard displays an open-ticket count for each project on every refresh. Tickets change much less frequently than the dashboard is read.',
    'Compare recomputing an aggregate with maintaining a second copy of the same fact.',
    `Denormalization stores a deliberate redundancy, such as Projects.open_count derived from Tickets. The dashboard can read one row per project without repeatedly grouping tickets. In exchange, inserts, reopens, closures, moves and deletions must update the count. For a closure, conditionally change the ticket from open to closed and decrement the project only if that change affected one row, in the same transaction. Use SET open_count = open_count - 1 rather than a stale application value. A busy project can become a write bottleneck. Compare measured read and write costs with an indexed normalized query first. A periodically refreshed summary is another option if stale counts are acceptable.`,
    'How would you detect drift? Recompute counts from tickets, including zero-ticket projects with an outer join, and compare with the stored counts at the same snapshot.'),

  discuss('14.6', 'People, companies and professionals',
    'Model people, companies and professionals in an entity–relationship design. A professional is a person employed by a company. Allow people with no employer, companies with no staff and simultaneous jobs.',
    'Noor works for two studios. Alex is between jobs. A newly registered studio has not hired anyone yet.',
    'If a job title changes from company to company, which entity should own it?',
    `~~~
Person (1) —— (0..*) Employment (0..*) —— (1) Company
Person(person_id PK, name)
Company(company_id PK, name)
Employment(person_id FK → Person, company_id FK → Company, title,
           PRIMARY KEY (person_id, company_id))
~~~
Each employment links exactly one person and one company. Assume one current role per pair. Noor has one person row and two employment rows, while Alex needs no employment row. A professional is the subset of people with at least one such link, so there is no separate copy of a person’s name:
~~~
CREATE VIEW Professional AS
SELECT p.* FROM Person p
WHERE EXISTS (SELECT 1 FROM Employment e WHERE e.person_id = p.person_id);
~~~`,
    'How would you record a return to the same employer? Give each employment period its own key and start/end dates, and restrict the view to currently active periods.'),

  discuss('14.7', 'Honor roll by GPA',
    'Design tables for student grades and write SQL to list the top 10% of graded students by descending GPA. State how to handle course weights, missing grades, a fractional cutoff and ties.',
    'There are 13 students with completed grades and two with none. Select two students. A grade of 4.0 in a three-credit course and 2.0 in a one-credit course gives a GPA of 3.5.',
    'Compute one row per graded student before ranking. Count those rows, not enrollments.',
    `Use Students(id PK, name), Offerings(id PK, course, term, credits) and Grades(student_id FK, offering_id FK, points, PRIMARY KEY(student_id, offering_id)). Require positive credits and decimal points between 0 and 4, or NULL for unfinished work. Count each graded offering once. Round the quota up and break ties by student ID.
~~~
WITH averages AS (
    SELECT g.student_id, SUM(g.points * o.credits) / SUM(o.credits) AS gpa
    FROM Grades g JOIN Offerings o ON o.id = g.offering_id
    WHERE g.points IS NOT NULL
    GROUP BY g.student_id
), ranked AS (
    SELECT student_id, gpa, COUNT(*) OVER () AS n,
           ROW_NUMBER() OVER (ORDER BY gpa DESC, student_id) AS pos
    FROM averages
)
SELECT s.id, s.name, r.gpa
FROM ranked r JOIN Students s ON s.id = r.student_id
WHERE r.pos <= CEILING(r.n / 10.0)
ORDER BY r.gpa DESC, s.id;
~~~
Filtering before aggregation keeps unfinished credits out of the denominator. Rank the unrounded GPA so display rounding cannot change the winners.`,
    'If everyone tied with the last winner must qualify, replace ROW_NUMBER with RANK() OVER (ORDER BY gpa DESC), without the ID tie-breaker. That may admit more than 10%.'),

  discuss('15.1', 'Threads and processes',
    'Compare a process and a thread in terms of resources, execution state, communication and isolation.',
    'A photo editor runs a preview worker. What changes if it is a thread inside the editor rather than a separate helper process?',
    'Separate what owns an address space from what the scheduler runs.',
    `A process groups an address space and resources such as open files. Its threads are execution paths that can be scheduled independently. Each has its own program counter, register state, stack and thread-local data. Threads in the editor can pass a pointer to a shared image, but must synchronize writes. A bad write by one thread can damage the whole editor. A separate process normally has its own virtual address space, so a pointer alone is not a way to share the image. Send bytes through a pipe or map shared storage explicitly. That adds coordination costs but a helper crash can leave the editor alive.`,
    'Are separate thread stacks an isolation boundary? No. A pointer to a live stack object can be shared within a process. Its lifetime and concurrent access still need care.'),

  discuss('15.2', 'Measuring a context switch',
    'Design an experiment to estimate the time needed to switch between two runnable contexts. Explain what you time and what else the measurement includes.',
    'After warm-up, 100,000 forced round trips take 460 ms. A comparable no-handoff baseline takes 100 ms.',
    'Two workers on different cores could run simultaneously. Also count the handoffs in a complete round trip.',
    `Pin two workers to one logical CPU. Connect them with two blocking pipes and allow only one token in flight. A sends one byte, then reads the reply; B reads one byte and sends it back. Warm up first. Time N complete exchanges in A with a monotonic clock, then repeat and report the median and spread. Count actual switches with scheduler counters or a trace to check the expected two per round trip. Run the same byte transfers in one worker, reading after each write without blocking, to estimate transfer and syscall costs.
Estimated cost = (460 − 100) ms / 200,000 = 1.8 microseconds per handoff. This includes residual blocking, wakeup and cache costs, not just saving registers. Repeat with threads and with processes to measure different address-space effects.`,
    'What if the measured switch count is much larger than 2N? Other tasks or preemptions contaminated the estimate. Reduce background work and report the variation rather than treating 2N as exact.'),

  discuss('15.3', 'Dining philosophers',
    'Simulate n >= 2 philosophers in a ring. Each needs two shared chopsticks and takes the left one before the right. Use threads and locks to let everyone attempt several meals without deadlock.',
    'With four seats, a simultaneous grab for all four left chopsticks would leave nobody able to acquire a right one.',
    'Can you prevent the entire ring from holding one chopstick each without changing anyone’s pickup order?',
    `Use one monitor per chopstick and a semaphore that admits at most n − 1 diners. This Java method uses a meal count as the simulated eating action:
~~~
int[] dine(int n, int rounds) throws InterruptedException {
    Object[] sticks = new Object[n];
    for (int i = 0; i < n; i++) sticks[i] = new Object();
    Semaphore room = new Semaphore(n - 1, true);
    int[] meals = new int[n];
    Thread[] diners = new Thread[n];
    for (int i = 0; i < n; i++) {
        final int seat = i;
        diners[i] = new Thread(() -> {
            for (int turn = 0; turn < rounds; turn++) {
                room.acquireUninterruptibly();
                try {
                    synchronized (sticks[seat]) {
                        synchronized (sticks[(seat + 1) % n]) {
                            meals[seat]++;
                        }
                    }
                } finally { room.release(); }
            }
        });
        diners[i].start();
    }
    for (Thread t : diners) t.join();
    return meals;
}
~~~
A diner waiting for admission holds no stick. A cycle among admitted diners would have to go all the way around the ring, but at least one seat is outside it. Each worker writes only its own count and join makes the results visible.`,
    'Would this prove bounded waiting? No. Deadlock freedom rules out a closed wait cycle, but a fair admission semaphore does not guarantee fair monitor scheduling.'),

  discuss('15.4', 'Deadlock-free lock manager',
    'Design a lock manager that refuses acquisitions that could create a deadlock. State what callers must do and what the guarantee covers.',
    'A worker holds resource 20 and requests 8. Another holds 8 and asks for 20. The manager must prevent a circular wait before either order becomes a problem.',
    'If every step along a possible wait cycle strictly increased a number, could that cycle close?',
    `Assign a unique immutable rank to each managed resource. Keep the actual nonrecursive locks private and a per-thread stack of held resources. Use a scoped API:
~~~
withLock(resource, action):
    if held not empty and resource.rank <= held.top.rank:
        reject before waiting
    resource.mutex.lock()
    held.push(resource)
    try: return action()
    finally:
        held.pop()
        resource.mutex.unlock()
~~~
The request for 8 while holding 20 is refused even if 8 is free. The caller can unwind and retry with resources sorted by rank. Along every chain of threads waiting for managed locks the requested ranks must strictly increase, so returning to the first lock is impossible. This guarantee requires all participating acquisitions to use the manager and excludes unrelated blocking operations such as joining another worker while holding a lock.`,
    'How could you support declared orders without fixed ranks? Under one metadata mutex, tentatively add edges for each proposed order and reject the whole plan if cycle detection fails. Enforce the accepted sequence, and never block on a resource while holding that metadata mutex.'),

  discuss('15.5', 'Call in order',
    'Three threads share one Foo. Each makes exactly one call: first(), second() or third(). Ensure first finishes before second starts and second finishes before third starts, regardless of launch order. Assume all three operations complete normally.',
    'The scheduler runs the third worker first, then the second, then the first. The observable work must still occur in order 1, 2, 3.',
    'A lock can serialize calls without choosing the right winner. Store two completion events instead.',
    `~~~
CountDownLatch oneDone = new CountDownLatch(1);
CountDownLatch twoDone = new CountDownLatch(1);
// Worker A
foo.first();
oneDone.countDown();
// Worker B
oneDone.await();
foo.second();
twoDone.countDown();
// Worker C
twoDone.await();
foo.third();
~~~
Run each labeled section on its own thread, sharing both latches. Have the waiting workers propagate InterruptedException or cancel the sequence on interruption. A latch stays open after its count reaches zero, so a late waiter cannot miss a signal. Work before countDown is visible to a thread after its successful await. No worker holds a monitor needed by its predecessor while waiting.`,
    'Can the same two latches enforce a second round? No. They remain open. Use a fresh pair per round or a condition guarded by a phase counter for repeating work.'),

  discuss('15.6', 'Synchronized method overlap',
    'A Java class has a synchronized instance method A and an ordinary instance method B. Can two threads execute A concurrently? Can A and B overlap? Explain when the receiver matters.',
    'The first worker is inside x.A(). A second worker may call x.A(), y.A() with y distinct from x, or x.B().',
    'Identify the actual monitor acquired at each method entry.',
    `~~~
class Meter {
    synchronized void A() { /* holds this */ }
    void B() { /* no implicit lock */ }
}
~~~
While the first worker holds x’s monitor, a second x.A() must wait. A call to y.A() locks a different object and may proceed. A call to x.B() can overlap x.A() even on the same receiver because B does not acquire the monitor on entry. If both access mutable data and either writes, protection in A alone is insufficient. Guard those accesses with the same monitor in both methods. If A calls wait(), it releases its monitor while suspended and must reacquire it before resuming.`,
    'What if A is static synchronized? It locks Meter.class, so calls through different instances of that class still contend. An instance synchronized method normally locks a different object.'),

  discuss('15.7', 'Four-thread FizzBuzz',
    'Print one line for each integer from 1 through n in order, using four threads. Assign separate workers to multiples of 3 only (Fizz), 5 only (Buzz), both (FizzBuzz), and neither (the number itself).',
    'At 14, the number worker prints 14. At 15, only the combined worker prints FizzBuzz. At 16, the number worker resumes.',
    'Classify the current number into exactly one of four roles. A worker must recheck its turn after waking.',
    `Use a single shared Java monitor. The two divisibility tests produce a role from 0 to 3:
~~~
class Sequence {
    private long next = 1;
    private final int n;
    private final String[] words = {"", "Fizz", "Buzz", "FizzBuzz"};
    Sequence(int n) { this.n = n; }
    int role() {
        return (next % 3 == 0 ? 1 : 0) + (next % 5 == 0 ? 2 : 0);
    }
    synchronized void work(int id) {
        while (next <= n) {
            while (next <= n && role() != id) {
                try { wait(); }
                catch (InterruptedException ex) {
                    next = (long)n + 1;
                    notifyAll();
                    Thread.currentThread().interrupt();
                    return;
                }
            }
            if (next > n) return;
            System.out.println(id == 0 ? Long.toString(next) : words[id]);
            next++;
            notifyAll();
        }
    }
}
Sequence sequence = new Sequence(n);
for (int i = 0; i < 4; i++) {
    final int id = i;
    new Thread(() -> sequence.work(id)).start();
}
~~~
wait releases the monitor. Printing and advancing happen under the same lock, so output cannot overtake the counter. notifyAll wakes the eligible worker and lets everyone exit after the final line. An interrupted wait cancels this run and releases the other waiters.`,
    'Why is notify() alone risky? It might wake only an ineligible worker, which goes back to sleep with nobody left to advance the number. Test n = 0, 1, 15 and 16 for termination and boundaries.'),
];
