import {code, discuss} from './items.js';

export default [
  discuss('6.1', 'The Heavy Pill',
    'Each of 20 bottles has at least 20 tablets. All tablets in one bottle weigh 1.1 g apiece; every other tablet weighs 1 g. Identify the odd bottle with a single exact reading of total mass.',
    'Your sample weighs 191.6 g. Can you tell which bottle supplied the extra 1.6 g without weighing any bottle separately?',
    'Make the number of tablets contributed by a bottle identify that bottle. Even zero is a distinct count.',
    'Label the bottles 0 through 19. Take i tablets from bottle i and weigh the combined sample. There are 19 × 20 / 2 = 190 tablets, so if bottle k is heavy the scale must read 190 + 0.1k grams. Subtract 190 and multiply by ten. The example gives k = 16, the seventeenth bottle. A reading of exactly 190 points to the unsampled bottle, since exactly one bottle is heavy.',
    'Could you do this with at most 18 tablets available per bottle? No: counts 0 through 18 give only 19 distinct contributions, so two bottles would produce identical readings.'),

  discuss('6.2', 'Basketball',
    'You can win the same prize either by making a single attempt or by making at least two of three attempts. Each shot succeeds independently with probability p. Which option maximizes your chance of winning for each p in [0,1]?',
    'At p = 0.7, do two required successes make the longer contest harder?',
    'Count the ways to miss once separately from the case of three successes.',
    'The short contest pays with probability p. In the long one, the lone miss can be first, second or third, so the win probability is 3p²(1−p) + p³ = 3p² − 2p³. Subtract p to get p(1−p)(2p−1). Only the last factor changes sign in the interior. Prefer one shot for 0 < p < 1/2 and three for 1/2 < p < 1. At 0, 1/2 and 1 the contests tie. At 0.7 the longer contest wins with probability 0.784.',
    'What if all attempts in a round always have the same outcome? Both games then pay with probability p; knowing only the individual success rates is insufficient without independence.'),

  discuss('6.3', 'Dominoes and Missing Corners',
    'Remove two diagonally opposite corner cells from an 8 by 8 grid. Can 31 nonoverlapping 1 by 2 tiles cover the remaining cells exactly if each tile lies horizontally or vertically? Prove your conclusion.',
    'The remaining area is 62, just enough for the tiles. Try labeling each cell by the parity of its row plus column.',
    'What does every placement consume in equal amounts?',
    'Index from zero and remove (0,0) and (7,7). Both sums are even. Each row originally had four cells of each parity, so 30 even and 32 odd cells remain. Every permitted tile changes one coordinate by one between its ends. It must cover one even and one odd cell. Placing 31 would require 31 of each, which is impossible. The other diagonal just exchanges the colors.',
    'What if both missing corners are on the top edge? Tile the six remaining top cells horizontally in pairs, then do the same across the seven complete rows. Equal counts alone would not have been a construction.'),

  discuss('6.4', 'Ants on a Triangle',
    'Put one ant at every corner of a triangle. All start together at the same speed. Each independently picks clockwise or counterclockwise with equal odds and continues around the perimeter in that direction. Find the chance that at least two meet, then solve for an n-sided polygon, n ≥ 3.',
    'On a pentagon the directions in cyclic order are clockwise, clockwise, counterclockwise, clockwise, counterclockwise. Which edge guarantees a meeting?',
    'In a cyclic list containing both choices, look for a clockwise choice immediately followed clockwise by a counterclockwise choice.',
    'Such a pair walks toward each other on their common edge, meeting halfway. In the example the second and third ants form a pair. Any mixed list has this transition: start at a clockwise ant and continue until the first counterclockwise one. If all agree, distances along the perimeter stay fixed and no one meets. Only two of the 2ⁿ equally likely lists are safe. The collision probability is 1 − 2/2ⁿ, giving 3/4 for a triangle and 15/16 for a pentagon.',
    'If each independently chooses clockwise with probability q, the two safe events have probabilities qⁿ and (1−q)ⁿ. Subtract both from one.'),

  discuss('6.5', 'Jugs of Water',
    'Starting with empty unmarked jugs of capacities five and three quarts, isolate four quarts in one jug. A tap and drain are available. You may fill or empty a jug completely or pour between them until the source empties or the destination fills.',
    'Track the amounts as (large, small). How could you arrange for the small jug to take exactly one quart on the last pour?',
    'First make a two-quart remainder and move it to the small jug.',
    'Fill the large jug: (5,0). Pour into the small one: (2,3). Drain the small one: (2,0). Transfer the remainder: (0,2). Refill the large jug: (5,2). Pour until the small jug is full: (4,3). The large jug now holds four. Every stopping point can be sensed from an empty or full jug; none depends on judging height.',
    'Could six- and three-quart jugs do the same? Starting from zero, all amounts and all available space stay multiples of three under each operation. Four is unreachable.'),

  discuss('6.6', 'Blue-Eyed Island',
    'A public announcement before the first evening flight establishes that at least one islander has blue eyes. Everyone sees all eyes except their own. They cannot communicate, but departures are public. Only those certain they have blue eyes must board the earliest possible nightly flight at 8 pm. All know these rules and that everyone reasons perfectly. If k people have blue eyes, when do they leave?',
    'Three people each see two blue-eyed neighbors. The first two flights leave empty. What possibility did the second empty flight rule out?',
    'Start with someone who sees no blue eyes. Then ask when a pair would expect a lone person to leave.',
    'With k = 1 the lone person sees none and must be the one announced, so boards on night one. Suppose a group of k−1 would all board on night k−1. Each blue-eyed person in a group of k sees k−1 and considers two possibilities: either those are all, or there is also oneself. Both predict empty flights before night k−1. When that flight also leaves empty, the first possibility fails for everyone in the group at once. All k therefore board on night k. Everyone else sees the full k leave as predicted and stays.',
    'Why insist on a public starting signal? The induction needs everyone to know that even a hypothetical lone person would know the lower bound and know which flight counts as the first.'),

  code('6.7', 'The Apocalypse: Family Simulation', 'Medium',
    'Each family has independent, equally likely boy or girl births and stops at its first girl. Derive the limiting ratio across all children. Then simulate 0 to 100,000 families and return [boys, girls]. For repeatable trials use a nonzero unsigned 32-bit seed. For each birth update x in order by x ^= x << 13, x ^= x >> 17, x ^= x << 5 with 32-bit wraparound. A set top bit means girl. Continue the same stream across families.',
    'With seed 17 the first five families have 6, 0, 2, 4 and 1 boys respectively, then one girl each. The sample totals are [13,5], not necessarily the long-run ratio.',
    'To have at least j boys, what must the first j births be? Sum those probabilities for j starting at one.',
    'Each family almost surely ends with one girl: the chance of still waiting after j births is 2⁻ʲ, which tends to zero. The expected boy count is the sum of its tail probabilities, 1/2 + 1/4 + 1/8 + … = 1. Across many independent families the counts per family approach one each, so boys:girls approaches 1:1. Averaging each family’s percentage would give small families too much influence. The seeded generator replaces random draws for the judge; count every clear top bit and end a family on the first set one.',
    'O(f) expected for f families; O(births) per run', 'O(1)',
    'vector<int> simulateFamilies(int families, uint32_t seed)',
    `int boys = 0;
for (int i = 0; i < families; ++i) {
    for (;;) {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        if (seed >> 31) break;
        ++boys;
    }
}
return {boys, families};`,
    [[5,17,[13,5]], [0,8,[0,0]], [1,5,[2,1]], [10,77,[17,10]], [10000,1234,[9863,10000]]]),

  discuss('6.8', 'Two-Egg Drop',
    'Two identical eggs can be reused until they break. A drop from any floor at or above an unknown N breaks an egg; all lower drops are safe. Given floors 1 through 100, find the first breaking floor using as few drops as possible in the worst case.',
    'If the first egg survives floor 14 but breaks at 27, what range remains and how many more tests can you afford in a 14-drop budget?',
    'With one egg left, testing out of order risks losing the only way to distinguish lower floors. Make the gaps between first-egg tests shrink.',
    'With d drops left, jump d floors above the highest known safe floor. A break leaves at most d−1 intervening floors to check upward with the second egg. If safe, jump just d−1 next. Thus d drops can test d + (d−1) + … + 1 floors, or distinguish one more threshold than that including “never breaks.” No larger first gap works: after a break a single egg can distinguish only d outcomes in d−1 drops. Thirteen drops distinguish at most 92 thresholds; fourteen cover 105 floors. The optimum is 14.\nTest 14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, then 100 if needed. In the example test 15 through 26 in order, stopping on a break; if all survive, infer 27. That costs at most 2 + 12 drops.',
    'What if 100 is known to break? Infer it once 99 survives. If survival at 100 is allowed, test it and report no breaking floor if it survives. Neither convention changes the optimum here.'),

  discuss('6.9', '100 Lockers',
    'Lockers numbered 1 through 100 start shut. For each i from 1 through 100, reverse the state of every locker whose number is divisible by i. How many are open after the last pass?',
    'Locker 18 changes on passes 1, 2, 3, 6, 9 and 18. Compare its divisor pairs with those of locker 36.',
    'Pair each divisor d of k with k/d. When are they the same pass?',
    'A locker ends open if it is toggled an odd number of times. Divisors pair off except when d = k/d, or k = d². For 36, the pairs (1,36), (2,18), (3,12), (4,9) contribute eight toggles and 6 contributes one more. Precisely the squares stay open: 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100. There are ten.',
    'For m lockers and m passes the count is floor(√m). Check 120 and 121: adding one last square raises the answer from ten to eleven.'),

  code('6.10', 'Poison: Ten Test Strips', 'Medium',
    'Exactly one of 1,000 bottles is marked. A strip can pool arbitrary samples once a day; seven days later it turns permanently positive if the batch included the marked bottle. Negative strips are reusable. Find the shortest guaranteed identification time with ten strips and simulate the experiment. The argument is the hidden label (1–1000), available only to the simulated test. Return [days, ten results in increasing bit order, decoded label], using bit i of each label to assign it to strip i.',
    'Label 42 has weights 2, 8 and 32. Only strips 1, 3 and 5 report positive after the wait.',
    'How many distinct yes/no patterns can ten tests report at once?',
    'Ten bits distinguish 1,024 outcomes, enough for a distinct pattern for every bottle. On day zero assign each label to all strips corresponding to its set bits. The simulator models a positive as an OR over a strip’s samples. With just one marked label, that label’s bits are exactly the results after seven days. Rebuild the number from those results alone. No result can depend observably on the hidden label before day seven, so a single batch is optimal. This abstracts the contents as a Boolean marker.',
    'O(n × s) for n labels and s strips', 'O(s)',
    'vector<int> stripExperiment(int marked)',
    `vector<int> positive(10);
for (int label = 1; label <= 1000; ++label) {
    for (int i = 0; i < 10; ++i) {
        if (label & (1 << i))
            positive[i] |= (label == marked);
    }
}
vector<int> report{7};
int decoded = 0;
for (int i = 0; i < 10; ++i) {
    report.push_back(positive[i]);
    decoded += positive[i] << i;
}
report.push_back(decoded);
return report;`,
    [[42,[7,0,1,0,1,0,1,0,0,0,0,42]], [1,[7,1,0,0,0,0,0,0,0,0,0,1]],
     [512,[7,0,0,0,0,0,0,0,0,0,1,512]], [1000,[7,0,0,0,1,0,1,1,1,1,1,1000]]]),

  discuss('7.1', 'Deck of Cards',
    'Model a reusable deck, cards and hands for multiple card games. Show how subclasses can add blackjack rules, including the choice of value for an ace, without teaching the deck how to score.',
    'One hand holds two aces and a nine. It then draws a queen. What should the two totals be, and which object changes them?',
    'Separate the printed rank from the points a rank contributes in the context of a hand.',
    'Represent Card by immutable suit and rank. A Deck<CardType> owns a shuffled vector and a next index. Build one card per rank and suit, shuffle uniformly, then deal by advancing next, returning no card at exhaustion. A reset gathers all cards before reshuffling. A Hand<CardType> owns the dealt cards and exposes add and a read-only view. A round controller transfers cards; no player can deal from an independent copy of the deck.\nBlackjackCard extends Card with lowValue (ace 1, face cards 10, otherwise rank). BlackjackHand extends Hand<BlackjackCard> with score, bust and natural. Sum low values, then add 10 if there is an ace and the result stays at most 21. Two upgrades would already exceed 21. The example goes from 11 + 10 = 21 to 21 with both aces low. A natural requires exactly two cards totaling 21. Keep dealer policy in the round, separate from scoring.',
    'How would you support six decks? Build one shoe with six copies of each face. If tracking individual cards, give each copy an identity; equal ranks and suits no longer imply the same physical card.'),

  code('7.2', 'Call Center Dispatch', 'Medium',
    'Implement dispatchCall for three tiers: respondents, managers, directors. counts gives staff per tier; assign employee IDs from 0 in tier order. Replay [event, callId]: 0 starts a new call at the lowest tier, 1 escalates an assigned call above its current employee’s tier, 2 completes an assigned call. Both 1 and 2 release the employee. Directors never escalate. After each event serve queued calls by highest required tier first, oldest first within a tier. Choose the lowest free qualified tier, then smallest staff ID. Leave unmatched calls queued. Return all [callId, employeeId] assignments in order. Events are valid and new IDs unique.',
    'The first three calls occupy all staff. When call 70 escalates, only its former respondent is free, so call 73 gets that slot. Call 70 must wait for the manager and later for the director.',
    'Track the rank actually assigned, not just the requested rank. Returning a worker to the free pool can unblock a different call.',
    'A dispatcher owns three ordered sets of idle IDs, three FIFO queues and an active-call index storing both tier and employee. Release before queuing an escalation. Starting with the most restricted queue ensures a call needing a director cannot lose that seat to a less restricted call. Stop scanning a queue when its front cannot be served: the remaining calls have identical eligibility. If calls leave the queue, each is charged to one arrival or escalation. In a concurrent implementation, serialize this state transition so two calls never acquire the same worker.',
    'O((s + e) log(s + 2)) expected for s staff and e events', 'O(s + e)',
    'vector<vector<int>> dispatchTrace(vector<int> counts, vector<vector<int>> events)',
    `struct Dispatcher {
    array<set<int>, 3> free;
    array<queue<int>, 3> waiting;
    unordered_map<int, pair<int,int>> active;
    vector<vector<int>> assignments;

    void dispatchCall(int id, int event) {
        int need = 0;
        if (event != 0) {
            auto [rank, worker] = active.at(id);
            active.erase(id);
            free[rank].insert(worker);
            need = rank + 1;
        }
        if (event != 2) waiting[need].push(id);
        for (int r = 2; r >= 0; --r) {
            auto& line = waiting[r];
            while (!line.empty()) {
                int rank = r;
                while (rank < 3 && free[rank].empty()) ++rank;
                if (rank == 3) break;
                int worker = *free[rank].begin();
                free[rank].erase(free[rank].begin());
                int call = line.front();
                line.pop();
                active[call] = {rank, worker};
                assignments.push_back({call, worker});
            }
        }
    }
} center;
int next = 0;
for (int r = 0; r < 3; ++r)
    for (int i = 0; i < counts[r]; ++i)
        center.free[r].insert(next++);
for (auto& e : events) center.dispatchCall(e[1], e[0]);
return center.assignments;`,
    [[[1,1,1],[[0,70],[0,71],[0,72],[0,73],[1,70],[2,71],[1,70],[2,72]],[[70,0],[71,1],[72,2],[73,0],[70,1],[70,2]]],
     [[1,0,0],[[0,8],[0,6],[0,2],[2,8],[2,6]],[[8,0],[6,0],[2,0]]],
     [[2,0,1],[[0,9],[1,9],[0,4],[0,5],[2,9]],[[9,0],[9,2],[4,0],[5,1]]],
     [[0,0,0],[[0,3]],[]]]),

  discuss('7.3', 'Jukebox',
    'Design a shared music machine where patrons browse tracks, spend credits to queue selections and hear one track at a time. Specify who owns playback, how order is determined and what happens if playback fails.',
    'Dee queues “Orchard” twice while Sol requests “Tide”. The first request has started when the audio device reports an error twice for the same attempt.',
    'A recording in a catalog and one paid request to play that recording need different identities.',
    'Catalog maps track IDs to title, artist, duration and media location, with a title index for browsing. Jukebox.select(account, track, requestId) checks availability, reserves a credit and enqueues a Request in one transaction. A unique request ID makes button retries harmless but permits deliberate repeats. Order requests by a monotonically assigned sequence. A single PlaybackController owns current and the audio Player; if idle it claims the oldest queued request and starts it.\nPlayer callbacks carry the attempt ID. On completion settle the reservation, mark the request finished and advance. On a terminal error release its reservation, mark failed and advance. Ignore callbacks that no longer match current. In the example only one credit is returned and the second request remains valid. Persist queue state if power loss matters; a purely in-memory queue is cheaper but loses paid requests on restart.',
    'How would you prevent one patron monopolizing playback? Keep a FIFO per patron and rotate among nonempty queues. Explain that this improves fairness while giving up strict global arrival order.'),

  discuss('7.4', 'Parking Lot',
    'Design an object model for a garage with multiple levels, differently sized spaces, simultaneous entry gates and time-based billing. Explain how to allocate and release spaces, avoid duplicate assignments and handle a full garage.',
    'A compact car and a van arrive together. One compact and one large bay remain. Later a payment succeeds but the exit gate does not open on its first attempt.',
    'Treat an active parking stay as an object distinct from both the vehicle and the physical bay.',
    'Garage owns Levels; each Level stores Spaces with ID, size and state. A Vehicle declares its minimum size. Maintain ordered sets of free space IDs per size, ordered by level and walking distance. AllocationPolicy searches the smallest compatible size first, saving the large bay for the van. In a transaction remove the chosen ID, mark occupied and issue a Ticket with vehicle, space, entry time and rate version. Enforce one active ticket per space. If a competing gate claimed it, retry; if none fit, return full without issuing a ticket.\nAt exit, RatePolicy computes the fee from the ticket and a fixed checkout time, for example three started hours for 125 minutes. Record payment once using ticket ID as the payment key. A paid ticket can retry opening the gate without paying again. Only a confirmed departure closes the ticket and restores the space to the free index. Derive signs from that index, not from payment counts.',
    'What changes for a bus requiring adjacent bays? Index free runs per row, claim the entire run atomically and store all allocated IDs on one ticket. A count of free bays cannot prove adjacency.'),

  discuss('7.5', 'Online Book Reader',
    'Design the data model and main operations of a digital library that lets users search, open authorized books, bookmark passages and resume reading on another device. Account for changes in page size.',
    'A reader leaves chapter 4 halfway through a paragraph on a tablet. A phone with a larger font opens the same edition. Another account starts the same book from the beginning.',
    'Which data is shared by everyone, and which is specific to an account and edition?',
    'Catalog indexes title and author to Book IDs. A Book points to immutable Editions, each with a chapter manifest and content locations. Library stores grants keyed by (user, edition), including any expiration. Reader.open verifies the grant, reads Progress for that pair or defaults to the start, fetches the indicated chapter and asks a Renderer to lay it out. Cache chapter content by edition and chapter, but check access before delivery.\nProgress stores a stable paragraph ID and text offset, not a screen page. A bookmark is a separate named anchor so turning pages never deletes it. A session saves with the last progress revision; if another device has advanced the revision, show both positions instead of silently overwriting one. This allows intentional rereading. A new edition needs a mapping of anchors or a fresh position.',
    'Can deleting a title from one account delete the text? Revoke that grant and discard private cached access. Reclaim shared content only when no retained edition still refers to it.'),

  code('7.6', 'Jigsaw Solver', 'Hard',
    'Assemble n² square pieces into an n by n puzzle, 1 ≤ n ≤ 3. Each piece lists top, right, bottom and left edges. For this runnable version, 0 must face the outside; two interior edges fit if their nonzero integer labels sum to zero. Rotate in quarter-turns clockwise, without reflection. Return a row-major list of 4 × pieceIndex + turns, using zero-based indices and 0 to 3 turns. Use each piece once. Choose the lexicographically smallest solution, or [] if none exists.',
    'Piece 0 has right edge 2 and bottom edge 1. Three clockwise turns put piece 1’s −2 on its left, and piece 2 has −1 on top. The first row is encoded [0,7].',
    'Row-major placement fixes two neighboring edges immediately. Check all four border requirements even if the next cell is still empty.',
    'A Piece stores four original labels. To read side s after t clockwise turns, read original side (s−t) modulo four. The fits function stands in for a supplied edge predicate. Keep a board of encoded placements and a used flag per piece. Try unused pieces and orientations in increasing code order, rejecting misplaced flats and conflicts with the top and left neighbors. Undo both state changes on failure: locally matching edges need not determine a unique mate. Every legal assembly survives all prefix checks, so the first completion is the smallest one. For larger sets, index orientations by exposed edges to shrink the search.',
    'O(m × 4ᵐ × m!) upper bound, m = n²', 'O(m)',
    'vector<int> assemble(int n, vector<vector<int>> pieces)',
    `int m = n * n;
vector<int> board(m), used(m);
auto edge = [&](int code, int side) {
    return pieces[code / 4][(side + 4 - code % 4) % 4];
};
auto fits = [](int a, int b) {
    return a != 0 && 1LL * a + b == 0;
};
function<bool(int)> place = [&](int pos) {
    if (pos == m) return true;
    int r = pos / n, c = pos % n;
    bool border[] = {r == 0, c == n-1, r == n-1, c == 0};
    for (int code = 0; code < 4*m; ++code) {
        int id = code / 4;
        if (used[id]) continue;
        bool valid = true;
        for (int s = 0; s < 4; ++s)
            if ((edge(code, s) == 0) != border[s]) valid = false;
        if (!valid) continue;
        if (r && !fits(edge(board[pos-n], 2), edge(code, 0))) continue;
        if (c && !fits(edge(board[pos-1], 1), edge(code, 3))) continue;
        used[id] = 1;
        board[pos] = code;
        if (place(pos + 1)) return true;
        used[id] = 0;
    }
    return false;
};
if (!place(0)) return {};
return board;`,
    [[2,[[0,2,1,0],[-2,0,0,3],[-1,4,0,0],[-3,0,0,-4]],[0,7,8,12]],
     [1,[[0,0,0,0]],[0]], [1,[[1,0,0,0]],[]],
     [2,[[0,2,1,0],[0,0,3,-2],[-1,4,0,0],[-3,0,0,4]],[]]]),

  discuss('7.7', 'Chat Server',
    'Design the backend for direct and small-group messaging with multiple devices per account. Give classes and methods for sending, receiving and catching up after a disconnect. Which correctness and scaling problems matter most?',
    'A sender retries a message after missing an acknowledgment. One recipient has two devices, one online and one reconnecting after seeing conversation sequence 86.',
    'Sending once over a socket and storing exactly one logical message are different guarantees.',
    'Gateway.connect binds a device session to an authenticated account. Presence tracks live sessions with expiring leases. Conversation owns membership and a sequence counter. Route send(conversation, clientId, text) to the conversation’s shard. In one transaction check membership, look up (conversation, sender, clientId), and, for a new request, allocate the next sequence, persist Message and append an outgoing event. Acknowledge after commit. A retry returns the stored sequence, say 87.\nA delivery worker fans events out to subscribed gateways. Each device deduplicates by (conversation, sequence), stores its last contiguous sequence and calls historyAfter(86) for missing messages on reconnect. Recheck access when reading history. Durable messages survive lost notifications; presence can be slightly stale. Ordering per conversation avoids a global bottleneck, but a busy group can saturate one writer. Batch fan-out, bound slow-device buffers and fall back to history instead of blocking sends.',
    'If 89 arrives before 88, should a device save 89 as its cursor? Buffer it and fetch the gap first. Otherwise reconnecting after 89 could skip 88 permanently.'),

  code('7.8', 'Othello: Capture Analysis', 'Hard',
    'Implement a board class to evaluate a move transcript on an n by n grid of B, W and . (empty). B starts. A move [row,col] on an empty cell must bracket one or more consecutive opposing discs between the new disc and an existing friendly one. Flip every such run. Use the exercise variant: horizontal and vertical only, and stop as soon as either side has no legal move. Coordinates are zero-based and in bounds. Illegal moves do not consume a turn. Return the final rows followed by "turn:B" or "turn:W" if play can continue, otherwise "win:B", "win:W" or "tie" by disc count.',
    'B plays at (0,0) in the first row, trapping the W before the B in column 2. W then plays at (2,0), producing two monochrome runs of three with no legal continuation.',
    'Use one read-only capture query for both move validation and detecting the end. Do not flip a run until its far end is known.',
    'The board owns the cells. Its capture query scans a ray until it reaches a blank, boundary or friendly disc. Keep the opposing cells only when the ray ends at a friendly one. Collect all directions against the original board before applying any changes. A controller tracks the turn, uses the same query across empty cells for both colors and scores only a terminal board. The transcript replaces an interactive front end and supplies the initial position. Unlike variants with diagonal captures or passes, this one can finish with many blanks.',
    'O((m + 1)n³) for m moves including end checks', 'O(n) extra beyond the board',
    'vector<string> evaluateDiscs(vector<string> cells, vector<vector<int>> moves)',
    `struct Board {
    vector<string>& a;
    int n;
    bool inside(int r, int c) const {
        return r >= 0 && c >= 0 && r < n && c < n;
    }
    vector<pair<int,int>> captures(int r, int c, char side) const {
        vector<pair<int,int>> out;
        if (a[r][c] != '.') return out;
        char other = side == 'B' ? 'W' : 'B';
        int step[] = {-1, 0, 1, 0, -1};
        for (int d = 0; d < 4; ++d) {
            int dr = step[d], dc = step[d+1];
            int i = r + dr, j = c + dc;
            size_t start = out.size();
            while (inside(i,j) && a[i][j] == other) {
                out.push_back({i,j});
                i += dr;
                j += dc;
            }
            if (!inside(i,j) || a[i][j] != side) out.resize(start);
        }
        return out;
    }
    bool canMove(char side) const {
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < n; ++j)
                if (!captures(i,j,side).empty()) return true;
        return false;
    }
    bool finished() const { return !canMove('B') || !canMove('W'); }
    bool play(int r, int c, char side) {
        auto taken = captures(r,c,side);
        if (taken.empty()) return false;
        a[r][c] = side;
        for (auto [i,j] : taken) a[i][j] = side;
        return true;
    }
} board{cells, (int)cells.size()};
char turn = 'B';
for (auto& move : moves) {
    if (board.finished()) break;
    if (board.play(move[0], move[1], turn))
        turn = turn == 'B' ? 'W' : 'B';
}
if (!board.finished()) {
    cells.push_back(string("turn:") + turn);
} else {
    int score = 0;
    for (auto& row : cells)
        for (char x : row) score += (x == 'B') - (x == 'W');
    cells.push_back(score > 0 ? "win:B" : score < 0 ? "win:W" : "tie");
}
return cells;`,
    [[['.WB.','....','.BW.','....'],[[0,0],[2,0]],['BBB.','....','WWW.','....','tie']],
     [['.WB.','....','.BW.','....'],[[1,1],[0,0]],['BBB.','....','.BW.','....','turn:W']],
     [['.WB','...','...'],[[0,0]],['.WB','...','...','tie']],
     [['.WB..','..W..','BW.WB','..W..','..B..'],[[2,2]],['.WB..','..B..','BBBBB','..B..','..B..','turn:W']],
     [['.WWB.','.....','.BW..','.....','.....'],[[0,0]],['BBBB.','.....','.BW..','.....','.....','turn:W']]]),

  code('7.9', 'Circular Array', 'Medium',
    'Implement a fixed-length circular array with constant-time rotation, indexed access and range-based for iteration. Replay integer operations: [0,k] rotates left by signed k (negative means right), [1,i,x] writes x at logical index i, [2,i] emits that element, and [3] emits one complete traversal in logical order. Return all emitted values concatenated. Indices are valid and zero-based. Rotating or iterating an empty array does nothing.',
    'Rotate [6,9,2,8] left once to get [9,2,8,6]. Write 7 at logical index 2. A traversal now emits [9,2,7,6]. Rotate right twice and index 0 reads 7.',
    'Only the physical index corresponding to logical zero needs to change. Count iterator steps rather than comparing wrapped positions.',
    'Store a head offset and map i to (head + i) modulo length. Normalize negative remainders after widening the addition, and special-case length zero. An iterator holds an owner and a logical index, so end is length, distinct from begin even after wrapping. The runner accepts one function, so a generic factory lambda defines the local class using the supplied container type. It works for other vector element types too; the trace instantiates it with integers. Rotation changes the interpretation of existing iterators, so finish a traversal before rotating.',
    'O(1) per rotation or indexed operation; O(n) per traversal', 'O(n) storage; O(1) extra besides output',
    'vector<int> circularTrace(vector<int> values, vector<vector<int>> ops)',
    `auto makeCircular = [](auto storage) {
    struct CircularArray {
        decltype(storage) data;
        long long head = 0;
        void rotateLeft(int k) {
            long long n = data.size();
            if (n == 0) return;
            head = (head + k) % n;
            if (head < 0) head += n;
        }
        decltype(auto) operator[](size_t i) {
            return data[(head + i) % data.size()];
        }
        struct Iterator {
            CircularArray* owner;
            size_t index;
            decltype(auto) operator*() const { return (*owner)[index]; }
            Iterator& operator++() { ++index; return *this; }
            bool operator!=(const Iterator& b) const {
                return owner != b.owner || index != b.index;
            }
        };
        Iterator begin() { return {this, 0}; }
        Iterator end() { return {this, data.size()}; }
    };
    return CircularArray{std::move(storage)};
};
auto a = makeCircular(std::move(values));
vector<int> out;
for (auto& op : ops) {
    if (op[0] == 0) a.rotateLeft(op[1]);
    else if (op[0] == 1) a[op[1]] = op[2];
    else if (op[0] == 2) out.push_back(a[op[1]]);
    else for (int x : a) out.push_back(x);
}
return out;`,
    [[[6,9,2,8],[[0,1],[1,2,7],[3],[0,-2],[2,0]],[9,2,7,6,7]],
     [[],[[0,-8],[3]],[]], [[3],[[0,5],[3],[1,0,-4],[2,0]],[3,-4]],
     [[1,2,3],[[0,-7],[3],[0,10],[3]],[3,1,2,1,2,3]]]),

  code('7.10', 'Minesweeper: Reveal and Flag', 'Hard',
    'Evaluate a text puzzle transcript on a supplied square field of safe cells (.) and hidden mines (*), with at least one safe cell. Start with every cell covered (?). Commands [0,r,c] reveal and [1,r,c] toggle a flag F on a covered cell. Coordinates are valid and zero-based. Flags block reveals, including automatic ones. A mine reveals * and ends play. A safe cell shows the digit 0–8 counting adjacent mines, including diagonals. A zero also reveals its neighbors, recursively expanding only from zeros. Ignore commands on revealed cells or after the end. Return the visible rows followed by "won" if all safe cells are visible, "lost" on a mine, or "open" otherwise.',
    'With one mine in the upper left, revealing the opposite corner spreads through the zero region and exposes the three bordering ones. No flag is needed to win.',
    'Keep the hidden field separate from the visible board. Mark cells when you enqueue them so overlapping zero regions cannot count a safe cell twice.',
    'The supplied field replaces placement of random mines, and the command list replaces terminal input. Precompute each safe cell’s count from the eight neighboring coordinates. Track the number of safe cells still hidden. Revealing a safe cell immediately writes its digit and decrements that number. Queue only zeros: their neighbors cannot be mines, and numbered cells form a stopping boundary. Flags remain untouched until explicitly toggled. A zero count of remaining safe cells wins even if no mines were flagged. The queue avoids deep recursion on a large empty board.',
    'O(n² + m) for side n and m commands', 'O(n²)',
    'vector<string> revealTrace(vector<string> field, vector<vector<int>> commands)',
    `int n = field.size();
vector<string> view(n, string(n, '?'));
int remaining = 0;
auto neighbors = [n](int r, int c, auto visit) {
    for (int i = max(0,r-1); i <= min(n-1,r+1); ++i)
        for (int j = max(0,c-1); j <= min(n-1,c+1); ++j)
            if (i != r || j != c) visit(i,j);
};
for (int r = 0; r < n; ++r) {
    for (int c = 0; c < n; ++c) {
        if (field[r][c] == '*') continue;
        ++remaining;
        int count = 0;
        neighbors(r,c,[&](int i, int j) { count += field[i][j] == '*'; });
        field[r][c] = '0' + count;
    }
}
queue<pair<int,int>> zeros;
auto expose = [&](int r, int c) {
    if (view[r][c] != '?') return;
    view[r][c] = field[r][c];
    --remaining;
    if (view[r][c] == '0') zeros.push({r,c});
};
bool lost = false;
for (auto& cmd : commands) {
    if (!remaining || lost) break;
    int r = cmd[1], c = cmd[2];
    char& cell = view[r][c];
    if (cmd[0] == 1) {
        if (cell == '?') cell = 'F';
        else if (cell == 'F') cell = '?';
    } else if (cell == '?') {
        if (field[r][c] == '*') {
            cell = '*';
            lost = true;
            continue;
        }
        expose(r,c);
        while (!zeros.empty()) {
            auto [i,j] = zeros.front();
            zeros.pop();
            neighbors(i,j,expose);
        }
    }
}
view.push_back(lost ? "lost" : remaining ? "open" : "won");
return view;`,
    [[['*..','...','...'],[[0,2,2],[0,0,0]],['?10','110','000','won']],
     [['.*','..'],[[1,0,1],[0,0,1],[0,1,0]],['?F','1?','open']],
     [['.*','..'],[[1,0,1],[1,0,1],[0,0,1],[0,1,1]],['?*','??','lost']],
     [['..','..'],[[1,1,1],[0,0,0]],['00','0F','open']],
     [['...','.*.','...'],[[0,0,0],[0,0,0]],['1??','???','???','open']]]),

  code('7.11', 'In-Memory File System', 'Medium',
    'Model an initially empty root directory /. Replay commands on absolute paths: mkdir path creates a new directory, put path word creates or overwrites a file, get path reads a file, ls path lists immediate names in lexicographic order joined by commas, and rm path deletes a file or empty directory except root. Parents must already exist. Paths are canonical, without trailing slash except root; names and contents are nonempty alphanumeric words. Return one string per command: "ok" for successful changes, the requested text for reads ("" for an empty listing), or "error" for missing paths or invalid operations.',
    'After writing /art/z and /art/a, listing /art returns "a,z". Trying to remove /art fails until both entries are deleted.',
    'Give each directory its own name-to-child map. Walk only to the parent for mutations so you can validate the final name before changing anything.',
    'A node is either a file with contents or a directory owning child nodes. A sorted map makes names unique within one directory and listings already ordered. Walk components from the root, failing on a missing parent or a file used as a directory. A lookup must not insert a node. Only mkdir and put may add the final component. Unique ownership frees a removed node without reference bookkeeping. This example omits links and permissions; hard links would require separating directory entries from shared file records.',
    'O(d log(k + 2)) name comparisons per path of depth d, max fan-out k, plus parsing and output', 'O(total stored names and data + output)',
    'vector<string> fileTrace(vector<string> commands)',
    `struct Node {
    bool directory = true;
    string data;
    map<string, unique_ptr<Node>> children;
} root;
auto execute = [&](const string& command) -> string {
    istringstream in(command);
    string op, path, data;
    in >> op >> path >> data;
    Node* node = &root;
    if (path != "/") {
        size_t start = 1, slash;
        while ((slash = path.find('/', start)) != string::npos) {
            auto it = node->children.find(path.substr(start, slash-start));
            if (it == node->children.end() || !it->second->directory)
                return "error";
            node = it->second.get();
            start = slash + 1;
        }
        string name = path.substr(start);
        auto& entries = node->children;
        auto it = entries.find(name);
        if (it == entries.end()) {
            if (op != "mkdir" && op != "put") return "error";
            auto child = make_unique<Node>();
            child->directory = op == "mkdir";
            child->data = data;
            entries.emplace(name, std::move(child));
            return "ok";
        }
        node = it->second.get();
        if (op == "rm" && node->children.empty()) {
            entries.erase(it);
            return "ok";
        }
    }
    if (op == "put" && !node->directory) {
        node->data = data;
        return "ok";
    }
    if (op == "get" && !node->directory) return node->data;
    if (op == "ls" && node->directory) {
        string out;
        for (auto& entry : node->children) {
            if (!out.empty()) out += ',';
            out += entry.first;
        }
        return out;
    }
    return "error";
};
vector<string> results;
for (auto& command : commands) results.push_back(execute(command));
return results;`,
    [[['mkdir /art','put /art/z blue','put /art/a red','ls /art','rm /art','get /art/z'],['ok','ok','ok','a,z','error','blue']],
     [['ls /','get /nil','put /nil/x v','rm /','ls /'],['','error','error','error','']],
     [['put /x t','put /x u','get /x','mkdir /x/y','ls /x','rm /x','ls /'],['ok','ok','u','error','error','ok','']],
     [['mkdir /d','mkdir /d','put /d w','mkdir /d/e','rm /d/e','rm /d'],['ok','error','error','ok','ok','ok']]]),

  code('7.12', 'Hash Table with Chaining', 'Medium',
    'Implement an integer map using an array of linked lists, not a library map. Replay [0,key,value] to insert or overwrite, [1,key] to look up, and [2,key] to erase if present. Return only lookup results, using −1 for a missing key. Keys may be negative; stored values are nonnegative. Start with four buckets and double their count when the entry count exceeds it.',
    'Keys 1, 5 and −3 all belong to bucket 1 with four buckets. Removing 1 must leave both other keys retrievable, including an updated value for 5.',
    'Bucket equality is not key equality. Search the entire selected chain before inserting, and recompute every bucket when capacity changes.',
    'Each bucket is a list of key-value pairs. Normalize signed remainders to a nonnegative index, then compare full keys within that list. An overwrite changes no counts; erasure removes only the matching node. Doubling and redistributing on overflow keeps the average chain length at most one. Rebuilds cost linear time but their sizes grow geometrically, so the cost is amortized. With a poorly distributed hash, all keys can still occupy the same chain.',
    'O(1) expected amortized per operation with well-spread keys; O(n) worst case', 'O(n) for n peak entries, plus output',
    'vector<int> hashTrace(vector<vector<int>> ops)',
    `struct Table {
    using Chain = list<pair<int,int>>;
    vector<Chain> buckets = vector<Chain>(4);
    size_t entries = 0;
    size_t index(int key) const {
        long long n = buckets.size();
        return (key % n + n) % n;
    }
    void grow() {
        auto old = std::move(buckets);
        buckets.resize(old.size() * 2);
        for (auto& chain : old)
            for (auto item : chain)
                buckets[index(item.first)].push_back(item);
    }
    void put(int key, int value) {
        auto& chain = buckets[index(key)];
        for (auto& item : chain) {
            if (item.first == key) {
                item.second = value;
                return;
            }
        }
        chain.push_back({key, value});
        if (++entries > buckets.size()) grow();
    }
    int get(int key) const {
        for (auto item : buckets[index(key)])
            if (item.first == key) return item.second;
        return -1;
    }
    void erase(int key) {
        auto& chain = buckets[index(key)];
        for (auto it = chain.begin(); it != chain.end(); ++it) {
            if (it->first == key) {
                chain.erase(it);
                --entries;
                return;
            }
        }
    }
} table;
vector<int> out;
for (auto& op : ops) {
    if (op[0] == 0) table.put(op[1], op[2]);
    else if (op[0] == 1) out.push_back(table.get(op[1]));
    else table.erase(op[1]);
}
return out;`,
    [[[[0,1,7],[0,5,9],[0,-3,11],[0,5,2],[2,1],[1,1],[1,5],[1,-3]],[-1,2,11]],
     [[[1,0],[2,0],[0,0,0],[1,0],[2,0],[1,0]],[-1,0,-1]],
     [[[0,1,10],[0,5,20],[0,9,30],[0,13,40],[0,17,50],[1,5],[1,9],[2,13],[1,13],[1,17]],[20,30,-1,50]],
     [[],[]]]),

  discuss('9.1', 'End-of-Day Stock Data',
    'You already have each instrument’s daily opening, high, low and closing prices. Design a feed for up to 1,000 client applications. Compare delivery options and describe the client contract, publication, rollout, monitoring and correction process.',
    'An exchange closes at 4 pm. All clients want the entire day within ten minutes of publication. At 5 pm one instrument’s close is corrected. How can clients tell what they downloaded?',
    'Separate the small pointer to the latest release from the much larger immutable data it names.',
    'Assume most clients want a daily snapshot. Publish a compressed file per exchange, trading date and revision through object storage and a CDN. Each row has stable instrument ID, currency, fixed-point OHLC values and an explicit adjustment convention. A versioned manifest contains schema, row count, checksum, file URL and publication time. Clients poll it with conditional requests and jitter, verify a new file, then replace local data atomically. A 3 MB snapshot sent to 1,000 clients over ten minutes averages 5 MB/s at the edge. Per-symbol APIs suit sparse reads but multiply requests for full downloads; a live stream buys little for daily data.\nValidate uniqueness, trading calendar, coverage and price bounds before publishing the file, then atomically update the manifest. Release corrections as new revisions, retaining old ones for replay. Pilot a schema with sample files and a few clients, run both versions during migration and roll back the pointer on failure. Alert on late or missing releases, bad checksums, download failures and unexpected row-count changes. Probe a real download and parse from outside the publisher.',
    'A client missed two days. Can it recover without support? Keep manifests addressable by date and list revisions so it can fetch each gap and recheck prior revisions without replaying the whole history.'),

  discuss('9.2', 'Social Network: Shortest Connection',
    'Design storage for a social network too large for one machine. Given two accounts, describe an algorithm that returns a shortest chain of mutually confirmed connections visible to the requester, or reports that none exists. Each connection costs one hop.',
    'Ira knows Jo and Kit. Jo knows Lou, Lou knows Nia, and Kit knows Nia. If Jo appears first in storage, how do you still return Ira → Kit → Nia?',
    'Keep compact neighbor IDs separate from profiles. Search outwards from both endpoints in whole distance layers.',
    'Give each account an ID. Keep profile records separate from partitioned adjacency lists keyed by account ID. Store each accepted edge in both directions, using a canonical friendship record and consistent snapshot for reads. Page very large lists, batch neighbor reads by owning shard and apply the same visibility rules on both sides. Fetch full profiles only for the final path.\nStart two breadth-first searches with distance zero at the endpoints, each with a visited map and parent links. Return the singleton for equal endpoints. Expand the smaller frontier one complete layer at a time. On intersection choose the meeting vertex with minimum summed distances in that layer, reverse its parent chain toward the start, then append its chain toward the goal without repeating it. Here Kit is one edge from both. Before an intersection the explored balls of radii a and b were disjoint, so no path of length at most a+b existed. The next expansion can certify a path of length a+b+1. Exhaustion without meeting means disconnected. Worst case visits O(V + E) data and keeps O(V) search state.',
    'What if a request runs out of time while paging a celebrity’s neighbors? Return an incomplete status, not “no path.” For directed follows, search backward over incoming edges from the target.'),

  discuss('9.3', 'Web Crawler: Termination',
    'A crawler indexes a permitted collection of linked pages. Design its work queue so cycles, duplicate links, redirects and indefinitely generated URLs cannot keep one crawl running forever, even with several workers.',
    'The start page links to a guide that links back using a fragment. A calendar page also links to the following month with no final month.',
    'A visited set handles a finite cycle. What bounds the number of distinct URLs admitted in the calendar case?',
    'Resolve each link relative to its source, drop fragments for ordinary documents, lowercase scheme and host, remove default ports and normalize dot segments. Keep case-sensitive paths and meaningful query values. Scope keys to one crawl. Atomically insert (crawl, normalized URL) into a unique work table in queued state; only the first insert creates work. Workers lease rows, enforce time and size limits, and mark them done or retry a bounded number of times. Pass redirects through the same admission rules and cap redirect hops. The guide’s return link maps to the already admitted start page.\nA calendar can generate infinitely many different keys. Reserve a slot from a finite admission budget on each new insert, cap depth and per-site work, and enforce a deadline. With N admitted pages and at most R retries, at most N(R + 1) fetch attempts occur. Finish when no queued or leased work remains. Record whether a budget truncated coverage. A fresh crawl can revisit content without undoing deduplication in the current one.',
    'Why not compare only page contents? That detects repetitions after fetching, cannot prevent two workers scheduling the same link and misses a calendar that varies one date on every page.'),

  discuss('9.4', 'Duplicate URLs at Scale',
    'Ten billion URL records exceed memory. Identify each URL occurring more than once and report its count. Equality means identical original bytes, not equal page contents or equivalent normalized addresses. Describe an exact disk-based solution.',
    'At 120 bytes per record the input is about 1.2 TB. Two records differ only in the capitalization of one path segment. A third exactly repeats the first.',
    'Partition by a stable hash to bring all copies together, but never use the hash as the final identity.',
    'Stream the records into temporary partitions chosen by hash(raw bytes) modulo 4096. Use buffered writes, with multiple partitioning passes if open files are limited. Each partition averages about 293 MB before table overhead. Process partitions independently: count full byte strings in a dictionary with 64-bit counts, then emit each key with count above one once. In the example only the first spelling has count two. Identical strings necessarily share a partition; different strings sharing a bucket are still compared byte for byte.\nSize partitions with headroom for dictionary overhead. For an oversized partition, sort memory-sized runs on disk, then merge by the original bytes and count adjacent equals across run boundaries. This handles skew without endless repartitioning. The normal partition path takes expected linear work in input bytes and temporary storage roughly equal to the input. Sorting trades extra I/O for bounded memory.',
    'Could a Bloom filter replace the dictionary? A positive can be a false positive and carries no exact count. Use it only as an optional candidate filter followed by exact verification.'),

  discuss('9.5', 'Shared Search Cache',
    'One hundred interchangeable web servers receive queries at random. A miss calls an expensive processSearch service on another cluster. Design a cache for recent requests that works across servers, prevents redundant work and handles changes to the indexed data.',
    'A popular query reaches servers 12 and 80 simultaneously. While its result is being calculated, the search cluster publishes index version 46 in place of 45.',
    'Route by query identity rather than by the random web server. Include the version of the data actually searched in that identity.',
    'Use a shared cache sharded by a consistent hash of a canonical request key. Include query, filters, page, language, visibility scope, ranking model and index generation; normalize only distinctions the search engine ignores. Each shard uses a hash map pointing into a doubly linked recency list. A hit moves the node to the front; inserts evict from the back until the byte budget fits. This gives expected constant-time lookup and recency updates with approximate global recency across shards.\nOn a miss, one worker claims a short lease for that key and requests the pinned index version. Others wait briefly and recheck; expiry permits recovery if the worker dies. Publish the new generation only once searchable. New requests use 46, so a slow result tagged 45 can populate only the old key. Expire obsolete entries with a TTL and jitter. If the backend cannot pin a snapshot, verify its returned version before caching. Bound fallback concurrency during cache outages so the search cluster survives.',
    'Why is deleting a cached key on update insufficient? An old calculation can finish after the deletion and refill it with stale data. Versioned keys isolate that write even if a notification arrives late.'),

  discuss('9.6', 'Sales Rank',
    'Design a marketplace ranking service that reports best sellers and a given product’s exact position both globally and within each of its categories. Define the scoring window, tie rules, update latency and treatment of refunds.',
    'A lamp sells 14 units, has two refunded and belongs to Lighting and Home Office. Another lamp also scores 12. How many times does the first lamp affect global sales, and who ranks first?',
    'Store product scores separately from ordered indexes. A top-ten heap alone cannot tell you the position of an arbitrary product.',
    'Define score as net units on orders placed in the last 30 days, using UTC day buckets and ascending product ID to break ties. Ingest order-line changes with unique event IDs. Apply each change once to its original day and product, so a refund after expiry does not subtract from current sales. Subtract a day’s remaining totals when it leaves the window. The lamp scores 12 once globally and 12 in each distinct category; the smaller ID wins a tie.\nFor each scope maintain a balanced tree keyed by (−score, product ID) with subtree sizes, plus a map from product to its old key. Delete the old key and insert the new one on a change. Rank is one plus the number of preceding keys, computed by adding skipped subtree sizes in O(log P); the first K keys cost O(log P + K). Update one global and all affected category indexes. Partition by scope; for a hot global tree, split by key ranges and maintain range counts. Publish consistent minute snapshots after all partitions reach the same event watermark. This trades up to a minute of lag for coherent reads.',
    'How does a category change affect a product with no new sales? Remove the old membership’s key and insert its current score into the new scope. Its global key need not move.'),

  discuss('9.7', 'Personal Financial Manager',
    'Design a personal finance service that imports transactions from accounts linked with user consent, analyzes spending and makes explainable recommendations. Handle duplicate updates, transfers and incomplete data.',
    'A user sees a pending café charge of $18 replaced by a posted $21 charge including a tip. A $300 checking withdrawal matches a $300 deposit into their own savings. Their monthly dining budget is $200.',
    'Preserve source records and their revisions separately from the derived ledger. A balance movement is not always spending.',
    'Use a read-only bank connector with explicit account grants and revocation. Track a sync cursor per connection. A worker fetches pages of changes, records source IDs and revisions, and advances the cursor in the same transaction as the import. Replaying a page then has no effect. Normalize to signed integer minor units, currency, account, posting date, merchant and status. Replace a linked pending item when it posts; put uncertain matches up for review. Count only posted spending in final totals. Match opposite transfers between owned accounts by reference, amount and dates, excluding both from expenses but retaining both for balances.\nApply user category overrides before merchant rules. Update per-user monthly category totals by reversing an old contribution and adding its replacement. The café contributes $21, not $39; the transfer contributes zero. If prior dining was $164, show $185 spent and $15 left, with a link to the included transactions. Mark stale accounts and suppress projections when coverage is poor. Isolate users, encrypt stored financial records and stop syncing immediately on revocation.',
    'How should a correction from dining to travel propagate? Subtract $21 from dining, add it to travel and recompute both recommendations. Keep the user’s explicit correction through subsequent imports.'),

  discuss('9.8', 'Pastebin: Random Text Links',
    'Design a service where someone submits a text snippet and receives a random URL that retrieves it. Address uniqueness, storage, heavy reads, deletion and optional expiration. Assume a 256 KiB maximum snippet and unlisted links by default.',
    'A paste expires at noon. It becomes popular at 11:59, and a cache would normally retain it for ten minutes. What should a reader see at 12:01?',
    'Separate the random public identifier from content storage. Enforce lifetime at read time rather than waiting for a cleanup job.',
    'POST /pastes validates size and lifetime, draws 128 random bits from the system generator and encodes them as 22 unpadded URL-safe Base64 characters. Insert a record keyed by that ID only if absent, retrying a collision. Even at a billion pastes the approximate collision probability is 10¹⁸/(2 × 2¹²⁸), about 1.5 × 10⁻²¹; the unique insert still guarantees no overwrite. Store small bodies inline or write larger ones to immutable object storage before publishing metadata. Return the URL only after durable commit. Partition metadata by ID and replicate it.\nGET looks up the record, checks access, deletion and expiration, and serves plain text rather than active markup. Cache popular bodies by ID but cap freshness at the remaining lifetime and check the deadline on every serving path. At 12:01 return unavailable even if cleanup is delayed. On owner deletion mark a tombstone and invalidate cached copies; enforce immediate deletion through a fresh metadata check if required. Reclaim expired and orphaned blobs asynchronously. Random links are shareable, not proof of identity; private pastes need authorization.',
    'Should identical text always get the same link? No. Separate IDs permit independent expiration, ownership and deletion. Storage may deduplicate bodies internally only if it keeps track of all remaining references.'),
];
