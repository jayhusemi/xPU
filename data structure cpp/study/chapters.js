import linear from './linear.js';
import trees from './trees.js';
import design from './design.js';
import algorithms from './algorithms.js';
import systems from './systems.js';
import moderate from './moderate.js';
import hard from './hard.js';
import {chapters as classics} from '../book.js';
import {exampleProgram} from '../runner.js';

export const pdf = 'Cracking-the-Coding-Interview-6th-Edition-189-Programming-Questions-and-Solutions.pdf';
// [first physical PDF page, number of question starts on each consecutive page]
const pageRuns = [
  [102,3,6], [106,4,4], [110,2,4], [121,3,6,3], [127,1,7],
  [134,1,6,3], [139,5,4,3], [146,1,7,6], [156,1,7], [161,1,6,4],
  [169,6], [175,3,8], [179,5,3], [184,1,6], [191,2,5],
  [193,7,6,5,3,5], [198,6,5,5,6,4],
];
const byNumber = new Map([...linear,...trees,...design,...algorithms,...systems,...moderate,...hard]
  .map(item=>[item.source,item]));
export function pageFor(source) {
  const [chapter, number] = source.split('.').map(Number);
  const [first,...runs] = pageRuns[chapter-1];
  return runs.flatMap((n,i)=>Array(n).fill(first+i))[number-1];
}

export const chapters = [];
function add(lesson) {
  const n = chapters.length+1;
  const questions = [...byNumber.values()].filter(item=>item.source.startsWith(n+'.'));
  chapters.push({...lesson,questions});
}
function reuse(i, title, expected, extra='') {
  const c = classics[i];
  add({...c,title,lesson:c.lesson+extra,diagram:i,program:exampleProgram(c,i),expected});
}
function cpp(title, diagram, intro, lesson, snippet, trace, expected, includes='', definitions='') {
  const imports = ['iostream', ...includes.split(' ').filter(Boolean)].map(h=>`#include <${h}>`).join('\n');
  const program = `${imports}\nusing namespace std;\n\n${definitions}int main() {\n${snippet.split('\n').map(line=>'    '+line).join('\n')}\n}`;
  add({title,diagram,intro,lesson,snippet:definitions+snippet,trace,expected,program});
}
function concept(title, diagram, intro, lesson, snippet, trace, language) {
  add({title,diagram,intro,lesson,snippet,trace,language});
}

reuse(0,'Arrays & Strings','2',
  ' A C++ string is also an indexed sequence. For ASCII, a fixed array indexed by character code can replace the map. For text with multibyte encodings, decide whether you need bytes or whole characters before counting.');
reuse(2,'Linked Lists','3');
reuse(3,'Stacks & Queues','2 4');
reuse(7,'Trees & Graphs','0 1 1',
  ' A rooted tree has exactly one path from the root to each node. Recursion can therefore visit each child without a visited set. A binary search tree adds a strict ordering across entire subtrees. Binary tree fixtures use breadth-first order, with null for a missing child.');
reuse(11,'Bit Manipulation','14 8');

cpp('Math & Logic Puzzles', 12,
  'Find a quantity that cannot change, or count the outcomes a measurement can distinguish. Both let you rule out impossible strategies.',
  'An invariant survives every legal move. An information bound limits what any sequence of observations can reveal. If a test has two outcomes, d tests can distinguish at most 2ᵈ possibilities. This is a lower bound: you still need to construct tests that achieve it.',
  `int choices = 17;
int capacity = 1, tests = 0;
while (capacity < choices) {
    capacity *= 2;
    ++tests;
}
cout << tests;`,
  'Four yes/no answers encode 16 possibilities. With 17 candidates you need at least five answers. Number the candidates and ask about one binary digit at a time to achieve five when arbitrary groups can be tested.', '5');

cpp('Object-Oriented Design', 13,
  'Start with the operations a client needs. Give each object responsibility for keeping its state valid after every operation.',
  'An interface describes what clients may request. Encapsulation lets the implementation enforce rules without trusting its callers. Prefer composition when one object uses another, and inheritance when every subtype can honor the same contract. Sketch a normal interaction and a failed interaction.',
  `Seat seat;
cout << boolalpha << seat.reserve() << ' ';
cout << seat.reserve();`,
  'The first reservation succeeds and the second fails. Both callers use the same method. Making the flag private prevents a caller from silently overwriting a prior booking.', 'true false', '',
  `class Seat {
    bool taken = false;
public:
    bool reserve() {
        if (taken) return false;
        taken = true;
        return true;
    }
};

`);

reuse(9,'Recursion & Dynamic Programming','0 2 7 5',
  ' When different paths represent distinct outputs, explore them with backtracking instead. Change one decision, recurse, then undo the change before visiting a sibling branch.');

cpp('System Design & Scalability', 14,
  'Define who reads and writes the data, which guarantees they need, and how much traffic the system must handle.',
  'Throughput measures work per unit time; latency measures the time one operation takes. Estimate peak demand first. Replicas copy data to improve availability or serve reads. Shards divide data to spread load. Consider skew, stale reads, retries and what happens if one machine fails.',
  `int peak = 1200, perNode = 500;
int active = (peak + perNode - 1) / perNode;
cout << active + 1;`,
  'At 500 requests per second per node, three healthy nodes can handle 1,200 requests per second. Provisioning a fourth allows any one to fail. This estimate assumes evenly distributed work and no shared bottleneck.', '4');
reuse(4,'Sorting & Searching','1');

cpp('Testing', 15,
  'A useful test pairs a concrete input with a reason to expect a particular result. Choose cases that distinguish correct behavior from a plausible mistake.',
  'Partition inputs into groups with the same expected behavior. Test boundaries on both sides and include empty or invalid inputs when the contract allows them. An oracle is the rule or independent implementation you use to decide whether output is correct. Reproduce a bug with a failing test before changing the code.',
  `for (int age : {17, 18, 19})
    if (eligible(age) != (age != 17))
        cout << "Mismatch at " << age;`,
  'This deliberately faulty check rejects people who are exactly 18. The contract is “at least 18”. Change > to >= and rerun: the three checks produce no mismatches.', 'Mismatch at 18', '',
  `bool eligible(int age) {
    return age > 18;
}

`);

cpp('C & C++', 16,
  'A pointer tells you where an object is. Its type alone does not tell you who must release it or how long it remains valid.',
  'Separate ownership from observation. A unique_ptr releases its object when the owner is destroyed. Moving it transfers that obligation. An ordinary pointer or reference may observe the same object but must not outlive it. When objects manage resources, define how copying, moving and destruction preserve those guarantees.',
  `auto a = make_unique<int>(42);
int* view = a.get();
auto b = move(a);
cout << boolalpha << (a == nullptr)
     << ' ' << *view;`,
  'The allocation stays put. Only the owner changes, from a to b. The observer still reads 42, but would dangle after b releases the allocation.', 'true 42', 'memory utility');

concept('Java', 17,
  'Keep the type of a variable separate from the runtime class of its object. The distinction explains many questions about dispatch and generic collections.',
  'Overloading chooses a signature at compile time using declared argument types. Overriding supplies a new implementation of an inherited instance method, selected at runtime. A reference can have a general declared type and point to a more specific object. A final reference prevents reassignment, not mutation of the referenced object.',
  `class Label {
    String text() { return "base"; }
}
class Badge extends Label {
    @Override String text() { return "badge"; }
}
// Inside a method:
final Label label = new Badge();
System.out.println(label.text());`,
  'The compiler confirms Label declares text(). The actual object is a Badge, so the call prints “badge”. Removing final would let you reassign label but would not change dispatch.', 'Java');

concept('Databases', 18,
  'Decide what one row represents before writing a query. Then identify its key and how rows in different tables relate.',
  'A primary key identifies one row; a foreign key refers to another table. A join returns matching pairs, which can multiply rows. A left join also preserves rows on the left without a match. To count real matches, count a non-null key from the right-hand table rather than every output row.',
  `SELECT p.id, COUNT(t.id) AS open_count
FROM projects AS p
LEFT JOIN tickets AS t
  ON t.project_id = p.id
 AND t.status = 'open'
GROUP BY p.id;`,
  'If a project has only closed tickets, the join keeps one row with null ticket fields. COUNT(t.id) returns zero. Moving the status test into WHERE would drop this project entirely.', 'SQL');

concept('Threads & Locks', 19,
  'Identify the shared state and the operations that must appear indivisible. A correct concurrent design also needs a reason that waiting threads can eventually proceed.',
  'A mutex gives one thread at a time access to a critical section. A condition variable lets a thread sleep until the protected state may have changed. Waiting releases the mutex and reacquires it before returning. Recheck the predicate on every wakeup: another consumer may already have taken the item.',
  `// Consumer; all queue access uses mu.
std::unique_lock<std::mutex> lock(mu);
ready.wait(lock, [&] { return !jobs.empty(); });
auto task = jobs.front();
jobs.pop();
lock.unlock();
task();`,
  'The producer pushes under the same mutex and then notifies a waiter. The consumer removes one task while holding the lock, but runs it after unlocking so other consumers can make progress. A real queue also needs a shutdown condition.', 'C++ · threaded example');

cpp('Moderate', 10,
  'Turn a problem with many moving parts into a short rule you can maintain while scanning the input.',
  'A scan invariant states exactly what your variables mean after a prefix. Sorting often makes a useful invariant possible. For example, when intervals arrive in start order, the next interval either overlaps the current group or starts a new one. Specify how to treat touching endpoints.',
  `vector<pair<int,int>> spans{{1,7},{2,3},{8,9}};
int groups = 0, end = -1;
for (auto [a,b] : spans) {
    if (a > end) ++groups;
    end = max(end, b);
}
cout << groups;`,
  'Assume nonnegative starts and closed intervals. The nested interval [2, 3] cannot shorten the first group, whose end remains 7. The interval starting at 8 opens group two.', '2','algorithm utility vector');

cpp('Hard', 6,
  'Look for work you repeat across many candidates. An index, a running summary or a bound on the best possible result can eliminate that repetition.',
  'First state a correct baseline. Identify the expensive inner loop, then ask what must be preserved to replace it. A bounded heap retains only the best k candidates. With a min-heap, the weakest retained score is always visible. For k much smaller than n, this takes O(n log(k + 1)) time and O(k) space.',
  `priority_queue<int, vector<int>, greater<int>> top;
for (int score : {4, 9, 2, 8}) {
    top.push(score);
    if (top.size() > 2) top.pop();
}
cout << top.top();`,
  'After 4 and 9, inserting 2 immediately evicts 2. Inserting 8 then evicts 4. The survivors are 8 and 9, so the smaller of them is the second-largest score.', '8', 'queue functional vector');
