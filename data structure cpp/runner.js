export const headers = `#include <algorithm>
#include <array>
#include <bitset>
#include <cctype>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <optional>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;
`;
export function nodes(q) {
  if (q.signature.includes('ListNode')) return 'struct ListNode { int val; ListNode* next; };\n';
  if (q.signature.includes('TreeNode')) return 'struct TreeNode { int val; TreeNode *left, *right; };\n';
  return '';
}

// Turn the short teaching snippets into complete, independently editable programs.
export function exampleProgram(chapter, i) {
  const includes = [
    'vector unordered_map', 'string', '', 'queue stack', 'vector algorithm', '',
    'vector queue functional', 'queue vector', 'string', 'vector algorithm',
    'vector utility algorithm', '',
  ][i];
  const preamble = ['iostream', ...includes.split(' ').filter(Boolean)]
    .map(name => `#include <${name}>`).join('\n') + '\nusing namespace std;\n\n';
  let top = nodes(chapter.questions[0]);
  let body = chapter.snippet;
  switch (i) {
    case 2:
      body = `ListNode c{2, nullptr}, b{8, &c}, a{4, &b};
ListNode* head = &a;
${body}
cout << length;`;
      break;
    case 5:
      top += body;
      body = `TreeNode six{6}, ten{10};
TreeNode three{3, nullptr, &six};
TreeNode root{8, &three, &ten};
cout << sizeOfTree(&root);`;
      break;
    case 7: body += "\nfor (int d : dist) cout << d << ' ';"; break;
    case 8: top = body; body = 'string path;\nbinary(path, 2);'; break;
    case 9: body += "\nfor (int x : dp) cout << x << ' ';"; break;
    case 10: body += `\nfor (auto [a,b] : jobs) cout << a << ' ' << b << endl;`; break;
  }
  return preamble + (top ? top+'\n\n':'') + 'int main() {\n'
    + body.split('\n').map(line=>'    '+line).join('\n') + '\n}';
}

// Materialize fixtures inside each case so node addresses stay valid through serialization.
function fixture(q, args) {
  if (!nodes(q)) return '';
  const values = args.shift();
  const list = q.signature.includes('ListNode');
  const cycle = q.source === 141 ? args.shift() : -1;
  const ref = i => values[i] == null ? 'nullptr' : `&node[${i}]`;
  let init = `${list ? 'List' : 'Tree'}Node node[${values.length || 1}]{};\n`;
  let child = 1;
  values.forEach((x, i) => {
    if (x == null) return;
    const links = list ? ref(i + 1 === values.length ? cycle : i + 1)
                       : `${ref(child++)}, ${ref(child++)}`;
    init += `node[${i}] = {${x}, ${links}};\n`;
  });
  args.unshift(ref(0));
  return init;
}

const printer = String.raw`
namespace judge {
template<class T> void write(const T& x) { cout << x; }
void write(const string& s) {
    cout << '"';
    for (char c : s) {
        if (c == '"' || c == '\\') cout << '\\';
        cout << c;
    }
    cout << '"';
}
template<class T> void write(const vector<T>& a) {
    cout << '[';
    for (size_t i = 0; i < a.size(); ++i) {
        if (i) cout << ',';
        write(a[i]);
    }
    cout << ']';
}
}
`;
function literal(value) {
  return Array.isArray(value) ? `{${value.map(literal).join(',')}}` : JSON.stringify(value);
}
export function program(q, code) {
  const fn = q.signature.split('(')[0].split(' ').at(-1);
  const blocks = q.cases.map((test, i) => {
    const args = test.slice(0, -1);
    const init = fixture(q, args);
    const inputs = args.map((a, j) => init && !j ? a : literal(a));
    const result = q.source === 206 ? `
      vector<int> values;
      while (result && values.size() <= ${test[0].length}) {
          values.push_back(result->val);
          result = result->next;
      }
      judge::write(values);` : 'judge::write(result);';
    return `{
      ${init}
      auto result = ${fn}(${inputs.join(', ')});
      cout << "\\n@case:${i}:" << boolalpha;
      cout.precision(17);
      ${result}
      cout << endl;
    }`;
  });
  return `${headers}${nodes(q)}
#line 1 "solution.cpp"
${code}
#line 1 "tests.cpp"
${printer}
int main() {
    ${blocks.join('\n    ')}
    return 0;
}`;
}
export function check(q, result) {
  if (result.errors?.length) throw Error(result.errors.join('\n'));
  if (result.exitCode !== 0) throw Error(`Program stopped (exit ${result.exitCode}).\n${result.output}`);
  const actual = [];
  const log = result.output.replace(/^@case:(\d+):(.*)$/gm, (_, i, raw) => {
    actual[Number(i)] = raw;
    return '';
  }).trim();
  const canonical = v => JSON.stringify([78,22].includes(q.source) && Array.isArray(v)
    ? v.map(x => JSON.stringify(x)).sort() : v);
  const tests = q.cases.map((c, i) => {
    let value;
    try { value = JSON.parse(actual[i]); } catch { return {ok:false, value:actual[i] ?? 'No result'}; }
    return { ok: canonical(value) === canonical(c.at(-1)), value };
  });
  return { tests, log };
}
