// source is the printed question number, independent of position in navigation.
export function code(source, title, level, prompt, why, hint, method, time, space, signature, body, cases) {
  const solution = `${signature} {\n${body.trim().split('\n').map(line => '    '+line).join('\n')}\n}`;
  const starter = `${signature} {\n    // Write your solution here\n    \n    return {};\n}`;
  return {id:`ctci-${source}`, source, title, level, prompt, why, hint, method, time, space, signature, solution, starter, cases};
}

export function discuss(source, title, prompt, scenario, hint, method, review) {
  return {id:`ctci-${source}`, source, title, level:'Discussion', discussion:true, prompt, scenario, hint, method, review};
}
