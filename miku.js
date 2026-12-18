/* O GLB está em pose T. Primeiro baixa os braços, depois calibra os eixos locais. */
function preparaMiku(modelo, T) {
  modelo.rotation.y = Math.PI;
  modelo.scale.setScalar(1.48);
  modelo.updateMatrixWorld(true);
  const osso = nome => modelo.getObjectByName(nome);
  const posicao = nome => osso(nome).getWorldPosition(new T.Vector3());
  const quaternion = new T.Quaternion();

  function orienta(nome, proximo, direcao) {
    const atual = posicao(proximo).sub(posicao(nome)).normalize();
    const junta = osso(nome);
    const mundial = junta.getWorldQuaternion(new T.Quaternion());
    const ajuste = new T.Quaternion().setFromUnitVectors(atual, direcao.normalize());
    junta.quaternion.multiply(mundial.clone().invert()).multiply(ajuste).multiply(mundial);
    modelo.updateMatrixWorld(true);
  }

  const J = { t: new T.Group(), c: new T.Group(), b: [], f: [], p: [], k: [] };
  const pes = [], cabelo = [], pernas = [];
  const euler = new T.Euler();
  function junta(nome, controle) {
    const bone = osso(nome);
    const base = bone.quaternion.clone();
    const paraJogo = bone.getWorldQuaternion(new T.Quaternion());
    const paraOsso = paraJogo.clone().invert();
    return () => {
      euler.copy(controle.rotation);
      quaternion.setFromEuler(euler);
      bone.quaternion.copy(base).multiply(paraOsso).multiply(quaternion).multiply(paraJogo);
    };
  }

  const pose = [junta('Chest', J.t), junta('Head', J.c)];
  const anguloPerna = v => Math.atan2(-v.z, -v.y);
  ['L', 'R'].forEach((lado, i) => {
    const baixo = new T.Vector3(i ? .14 : -.14, -1, 0);
    orienta('UpperArm' + lado, 'Forearm' + lado, baixo);
    orienta('Forearm' + lado, 'Hand' + lado, baixo);

    const coxa = posicao('Thigh' + lado), joelho = posicao('Shin' + lado), pe = posicao('Foot' + lado);
    const superior = joelho.sub(coxa), inferior = pe.clone().sub(posicao('Shin' + lado));
    pernas.push({
      altura: coxa.y - pe.y,
      superior: Math.hypot(superior.y, superior.z),
      inferior: Math.hypot(inferior.y, inferior.z),
      anguloCoxa: anguloPerna(superior),
      anguloCanela: anguloPerna(inferior)
    });
    for (const [controle, nome] of [['b', 'UpperArm'], ['f', 'Forearm'], ['p', 'Thigh'], ['k', 'Shin']]) {
      const giro = new T.Group();
      J[controle].push(giro);
      pose.push(junta(nome + lado, giro));
    }
    pes.push(new T.Group());
    pose.push(junta('Foot' + lado, pes[i]));
    const mechas = ['TailTop', 'TailMid', 'TailEnd'].map(nome => {
      const giro = new T.Group();
      pose.push(junta(nome + lado, giro));
      return giro;
    });
    cabelo.push(mechas);
  });

  const controles = [J.t, J.c, ...J.b, ...J.f, ...J.p, ...J.k, ...pes, ...cabelo.flat()];
  const posa = () => pose.forEach(aplica => aplica());
  let fase = 0;
  const aproxima = (obj, eixo, alvo, k) => {
    obj.rotation[eixo] += (alvo - obj.rotation[eixo]) * k;
  };

  function corrida(dt, velocidade) {
    const ritmo = Math.min(3.25, 2.05 + velocidade * .023);
    fase = (fase + dt * ritmo) % 1;
    const ciclo = fase * Math.PI * 2;
    const transicao = 1 - Math.exp(-dt * 28);
    const passo = .18 + Math.min(.048, velocidade * .001);
    const altura = -.082 - .021 * Math.cos(ciclo * 2);
    modelo.position.y += (altura - modelo.position.y) * transicao;
    aproxima(J.t, 'x', -.19 + .024 * Math.cos(ciclo * 2), transicao);
    aproxima(J.t, 'y', .14 * Math.sin(ciclo), transicao);
    aproxima(J.t, 'z', .04 * Math.cos(ciclo), transicao);
    aproxima(J.c, 'x', .14, transicao);
    aproxima(J.c, 'y', -.10 * Math.sin(ciclo), transicao);

    for (const i of [0, 1]) {
      const perna = pernas[i];
      const tempo = (fase + i * .5) % 1;
      const apoio = .44;
      const retorno = Math.max(0, (tempo - apoio) / (1 - apoio));
      // O pé recua rente ao chão no apoio e faz um arco na recuperação.
      const frente = tempo < apoio
        ? passo * (1 - 2 * tempo / apoio)
        : -passo * Math.cos(retorno * Math.PI);
      const sobe = .255 * Math.pow(Math.sin(retorno * Math.PI), 1.35);
      const baixo = perna.altura + modelo.position.y - sobe + .009;
      const alcance = Math.min(Math.hypot(frente, baixo), perna.superior + perna.inferior - .0001);
      const { superior: a, inferior: b } = perna;
      const arco = n => Math.acos(Math.max(-1, Math.min(1, n)));
      const coxa = Math.atan2(frente, baixo) + arco((a*a + alcance*alcance - b*b) / (2*a*alcance));
      const joelho = arco((alcance*alcance - a*a - b*b) / (2*a*b));
      const anguloCoxa = coxa - perna.anguloCoxa;
      const anguloJoelho = -joelho + perna.anguloCoxa - perna.anguloCanela;
      aproxima(J.p[i], 'x', anguloCoxa, transicao);
      aproxima(J.k[i], 'x', anguloJoelho, transicao);
      aproxima(pes[i], 'x', -anguloCoxa - anguloJoelho - .27 * Math.sin(retorno * Math.PI), transicao);

      const braco = -Math.cos(tempo * Math.PI * 2);
      aproxima(J.b[i], 'x', -.20 + .64 * braco, transicao);
      aproxima(J.b[i], 'z', i ? .06 : -.06, transicao);
      aproxima(J.f[i], 'x', 1.19 + .22 * braco, transicao);
      cabelo[i].forEach((mecha, j) => {
        const atraso = j * .62;
        aproxima(mecha, 'x', -.15 - .07 * Math.cos(ciclo * 2 - atraso), transicao);
        aproxima(mecha, 'z', .07 * Math.sin(ciclo - atraso + i * Math.PI), transicao);
      });
    }
    posa();
  }

  function foraDaCorrida(k) {
    modelo.position.y *= 1 - k;
    aproxima(J.t, 'z', 0, k);
    for (const pe of pes) aproxima(pe, 'x', 0, k);
    for (const mecha of cabelo.flat()) {
      aproxima(mecha, 'x', 0, k);
      aproxima(mecha, 'z', 0, k);
    }
    posa();
  }

  function repouso() {
    fase = 0;
    modelo.position.y = 0;
    for (const controle of controles) controle.rotation.set(0, 0, 0);
    posa();
  }

  return { modelo, J, posa, corrida, foraDaCorrida, repouso };
}
