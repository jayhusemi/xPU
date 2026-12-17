// The same functions feed the book and the numerical regression tests.
function runCircuit(sequence) {
  let v = [1, 0, 0, 0];
  for (const gate of sequence) {
    if (gate === 'CX') {
      [v[2], v[3]] = [v[3], v[2]];
      continue;
    }
    const bit = gate[1] === 'A' ? 2 : 1;
    for (let i = 0; i < 4; i++) {
      if (i & bit) continue;
      const j = i | bit, a = v[i], b = v[j];
      switch (gate[0]) {
        case 'H': v[i] = (a+b)*Math.SQRT1_2; v[j] = (a-b)*Math.SQRT1_2; break;
        case 'X': v[i] = b; v[j] = a; break;
        case 'Z': v[j] = -b; break;
        default: throw Error(gate);
      }
    }
  }
  return v;
}

function simulate(k, x) {
  const swap = Math.sin(x*Math.PI/360)**2;
  const pair = (a,b,p) => [[a,100*(1-p),'%'],[b,100*p,'%']];
  switch (k) {
    case 'circuit': return pair('0','1',swap);
    case 'ion': return pair('00','11',swap);
    case 'atom': return [['Shift / drive',x**-6,'×'],['Drive reference',1,'×']];
    case 'photon': return pair('A','B',swap);
    case 'cv': return [['Spread X',Math.exp(-x),'×'],['Spread P',Math.exp(x),'×']];
    case 'spin': return pair('10','01',swap);
    case 'diamond': return [['Separation',.04*Math.sqrt(x/.2),' noise units']];
    case 'nmr': return [['Useful signal',100*2**(1-x),'%']];
    case 'anneal': return [['00',1,''],['01',0,''],['10',-x,''],['11',1-x,'']];
    case 'cat': return [['Bit weight',Math.exp(-x),''],['Phase weight',.02*x,'']];
    case 'topo': return [['Single read',x,'%'],['Majority error',100*(3*(x/100)**2-2*(x/100)**3),'%']];
    case 'lattice': return pair('Left','Right',Math.sin(x)**2);
    case 'molecule': return pair('10','01',Math.sin(Math.PI/(2*x**3))**2);
    case 'surface': return [['Charge arriving',100*.999**x,'%']];
    default: throw Error(k);
  }
}
if (typeof module !== 'undefined') module.exports = {runCircuit,simulate};
