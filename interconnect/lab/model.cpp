// Freestanding C++20. All rates in decimal GB/s (bytes/ns), time in ns.
// One deterministic simulation per instance. No browser or host imports.
namespace {
constexpr int N = 384, C = 32, H = N, links = N*N+4;
enum Graph { Direct, Switch, Shared, Split, Ring, Mesh, Torus, Tree, Torus3, Dual };
enum Op { Copy, Incast, Fanout, Broadcast, Exchange, Reduce, Read, Shuffle };
struct Config {
    int graph, op, n, chunks, window;
    double bytes, rate, trunk, delay, launch, distance, efficiency;
} cfg;

double max(double a, double b) { return a > b ? a : b; }
int min(int a, int b) { return a < b ? a : b; }
int span(int n, int dimensions) {
    int side = 1;
    while (side*side*(dimensions == 3 ? side : 1) < n) ++side;
    return side;
}
struct Path {
    int src, dst, length, edge[H], parts;
    double bytes, flight, delivered;
    void add(int id) { edge[length++] = id; }
    void grid(int dim, bool wrap, int sign) {
        const int side = span(cfg.n, dim);
        int v = src;
        for (int axis = 0, stride = 1; axis < dim; ++axis, stride *= side) {
            int x = v/stride%side, y = dst/stride%side;
            int dir = sign ? sign : (y > x ? 1 : -1);
            if (!sign && wrap && (y-x)*dir*2 > side) dir = -dir;
            while (x != y) {
                add(6*v + 2*axis + (dir < 0));
                int next = (x+dir+side)%side;
                v += (next-x)*stride;
                x = next;
            }
        }
    }
    void route(int s, int d, double size) {
        src = s; dst = d; length = 0; bytes = size;
        delivered = 0;
        parts = size < cfg.chunks ? int(size) : cfg.chunks;
        switch (cfg.graph) {
        case Direct: add(s*cfg.n+d); break;
        case Shared: add(0); break;
        case Switch:
        case Split:
            add(2*s);
            if (cfg.graph == Split && ((s < cfg.n/2) != (d < cfg.n/2)))
                add(2*cfg.n+(s >= cfg.n/2));
            add(2*d+1);
            break;
        case Ring:
            for (int v = s; v != d; v = (v+1)%cfg.n) add(v);
            break;
        case Mesh: grid(2,false,0); break;
        case Torus: grid(2,true,0); break;
        case Torus3: grid(3,true,0); break;
        case Dual: {
            // Two directed planes: choose the shorter wrap route, then XY.
            int w = span(cfg.n,2);
            int dx = (d%w-s%w+w)%w, dy = (d/w-s/w+w)%w;
            grid(2,true, dx+dy <= (w-dx)%w+(w-dy)%w ? 1 : -1);
            break;
        }
        case Tree: {
            int base = 1;
            while (base < cfg.n) base *= 2;
            int down[10], k = 0;
            for (int a=base+s,b=base+d; a!=b; a/=2,b/=2) {
                add(2*a); down[k++] = 2*b+1;
            }
            while (k) add(down[--k]);
            break;
        }
        }
        flight = cfg.distance*5000 + length*cfg.delay;
    }
    double part(int i) const {
        auto total = static_cast<unsigned long long>(bytes);
        return double(total/parts + (static_cast<unsigned>(i) < total%parts));
    }
};

struct Resource {
    double free, round, total;
    int epoch;
};
Resource resource[links];
Path paths[N];
int count, epoch;
double rate(int id) {
    return cfg.efficiency * (cfg.graph==Split && id>=2*cfg.n ? cfg.trunk : cfg.rate);
}
// Metrics exposed to the reader. The trace stores per-round wall time.
enum Metric { Messages, Payload, HopBytes, Rounds, Bound, Elapsed, Busy,
              Hot, MaxWait, Events, Verified, MaxHops, ActiveLinks, Metrics };
double result[Metrics], trace[2*N];
int touched[links], used;

struct Event {
    double at;
    int flow, part, hop;
    bool before(const Event& e) const {
        if (at != e.at) return at < e.at;
        if (part != e.part) return part < e.part;
        if (flow != e.flow) return flow < e.flow;
        return hop < e.hop;
    }
};
Event heap[N*C+1];
int pending;
void push(Event e) {
    int p = ++pending;
    while (p>1 && e.before(heap[p/2])) {
        heap[p]=heap[p/2]; p/=2;
    }
    heap[p]=e;
}
Event pop() {
    Event e=heap[1], last=heap[pending--];
    int p=1;
    while (2*p<=pending) {
        int q=2*p;
        if (q<pending && heap[q+1].before(heap[q])) ++q;
        if (!heap[q].before(last)) break;
        heap[p]=heap[q]; p=q;
    }
    heap[p]=last;
    return e;
}

bool timed;
unsigned long long payload;
void send(int s, int d, double bytes) { paths[count++].route(s,d,bytes); }
bool round() {
    double lower=0, end=0;
    ++epoch;
    for (int f=0; f<count; ++f) {
        auto& path=paths[f];
        result[Messages]++;
        payload+=static_cast<unsigned long long>(path.bytes);
        result[HopBytes]+=path.bytes*path.length;
        result[MaxHops]=max(result[MaxHops],path.length);
        double first=path.flight;
        for (int j=0; j<path.length; ++j) {
            int id=path.edge[j];
            auto& r=resource[id];
            if (!r.epoch) touched[used++]=id;
            if (r.epoch!=epoch) { r.epoch=epoch; r.round=r.free=0; }
            if (!timed) continue;
            double service=path.bytes/rate(id);
            r.total+=service;
            r.round+=service;
            if (r.total>result[Busy]) { result[Busy]=r.total; result[Hot]=id; }
            lower=max(lower,r.round);
            lower=max(lower,service+path.flight);
            first+=path.part(0)/rate(id);
        }
        lower=max(lower,first);
        if (timed) {
            for (int p=0;p<min(path.parts,cfg.window);++p) push({0,f,p,0});
        } else {
            for (int p=0; p<path.parts; ++p) path.delivered+=path.part(p);
        }
    }
    // A chunk occupies exactly one queue at a time. Propagation never
    // reserves the serializer. Window credits return after a reverse flight.
    while (pending) {
        if (++result[Events]>5000000) return false;
        Event e=pop();
        auto& path=paths[e.flow];
        int id=path.edge[e.hop];
        auto& r=resource[id];
        double start=max(e.at,r.free);
        result[MaxWait]=max(result[MaxWait],start-e.at);
        r.free=start+path.part(e.part)/rate(id);
        double next=r.free+cfg.delay;
        if (e.hop+1<path.length) push({next,e.flow,e.part,e.hop+1});
        else {
            double arrival=next+cfg.distance*5000;
            path.delivered+=path.part(e.part);
            end=max(end,arrival);
            if (e.part+cfg.window<path.parts)
                push({arrival+path.flight,e.flow,e.part+cfg.window,0});
        }
    }
    for (int f=0;f<count;++f)
        if (paths[f].delivered!=paths[f].bytes) return false;
    result[Payload]=double(payload);
    trace[epoch-1]=timed ? end+cfg.launch : 0;
    result[Elapsed]+=trace[epoch-1];
    result[Bound]+=lower+cfg.launch;
    result[Rounds]=epoch;
    count=0;
    return true;
}

// Reference data: one integer per logical shard, not an allocated tensor.
int value[N][N];
bool execute() {
    const int n=cfg.n;
    const double b=cfg.bytes;
    switch (cfg.op) {
    case Copy:
        send(0,n-1,b); return round();
    case Read:
        send(0,n-1,16);
        if (!round()) return false;
        send(n-1,0,b); return round();
    case Incast:
    case Fanout:
        for (int i=1;i<n;++i) {
            if (cfg.op==Incast) send(i,0,b);
            else send(0,i,b);
        }
        return round() && result[Payload]==b*(n-1);
    case Broadcast:
        for (int i=0;i<n;++i) value[i][0]=(i==0);
        for (int step=1;step<n;step*=2) {
            for (int i=0;i<step && i+step<n;++i) send(i,i+step,b);
            if (!round()) return false;
            for (int i=0;i<step && i+step<n;++i) value[i+step][0]=value[i][0];
        }
        for (int i=0;i<n;++i) if (value[i][0]!=1) return false;
        return true;
    case Exchange:
    case Shuffle:
        for (int step=1;step<(cfg.op==Shuffle?n:2);++step) {
            for (int i=0;i<n;++i) send(i,(i+step)%n,b);
            if (!round()) return false;
        }
        return result[Messages]==n*(cfg.op==Shuffle?n-1:1);
    case Reduce: {
        for (int i=0;i<n;++i) for (int s=0;s<n;++s) value[i][s]=i+1;
        auto total=static_cast<unsigned long long>(b);
        for (int step=0;step<2*(n-1);++step) {
            for (int i=0;i<n;++i) {
                unsigned shard=(i+2*n-step)%n;
                send(i,(i+1)%n,double(total/n+(shard<total%n)));
            }
            if (!round()) return false;
            // Each rank sends a distinct shard; commit only at the barrier.
            for (int i=0;i<n;++i) {
                int s=(i+2*n-step)%n;
                int& dst=value[(i+1)%n][s];
                if (step<n-1) dst+=value[i][s]; else dst=value[i][s];
            }
        }
        for (int i=0;i<n;++i) for (int s=0;s<n;++s)
            if (value[i][s]!=n*(n+1)/2) return false;
        return result[Payload]==2*(n-1)*b;
    }
    }
    return false;
}
} // namespace

extern "C" int simulate(int timing, int graph, int op, int n, int chunks, int window,
                        double bytes, double gbps, double trunk, double delay,
                        double launch, double km, double efficiency) {
    if (graph<Direct || graph>Dual || op<Copy || op>Shuffle || n<2 || n>N ||
        chunks<1 || chunks>C || window<1 || window>chunks ||
        !(bytes>=1 && bytes<=1e12) || bytes!=double(static_cast<unsigned long long>(bytes)) ||
        (op==Reduce && bytes<n) || !(gbps>=0.001 && gbps<=1e6) ||
        !(trunk>=0.001 && trunk<=1e6) || !(delay>=0 && delay<=1e9) ||
        !(launch>=0 && launch<=1e9) || !(km>=0 && km<=50000) ||
        !(efficiency>=1 && efficiency<=100)) return 1;
    cfg={graph,op,n,chunks,window,bytes,gbps,trunk,delay,launch,km,efficiency/100};
    timed=timing!=0;
    while (used) resource[touched[--used]]={};
    for (double& x:result) x=0;
    payload=0;
    epoch=count=pending=0;
    if (!execute()) return result[Events]>5000000 ? 2 : 3;
    result[ActiveLinks]=used;
    result[Verified]=1;
    return 0;
}
extern "C" double metric(int i) { return i>=0 && i<Metrics ? result[i] : -1; }
extern "C" double duration(int i) { return i>=0 && i<epoch ? trace[i] : -1; }
