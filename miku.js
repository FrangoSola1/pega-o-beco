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
  const pes = [], cabelo = [];

  function junta(nome, controle) {
    const bone = osso(nome);
    const base = bone.quaternion.clone();
    const paraJogo = bone.getWorldQuaternion(new T.Quaternion());
    const paraOsso = paraJogo.clone().invert();
    return () => {

      quaternion.setFromEuler(controle.rotation);
      bone.quaternion.copy(base).multiply(paraOsso).multiply(quaternion).multiply(paraJogo);
    };
  }

  const pose = [junta('Chest', J.t), junta('Head', J.c)];

  ['L', 'R'].forEach((lado, i) => {
    const baixo = new T.Vector3(i ? .14 : -.14, -1, 0);
    orienta('UpperArm' + lado, 'Forearm' + lado, baixo);
    orienta('Forearm' + lado, 'Hand' + lado, baixo);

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

  // Um ciclo completo. A outra perna entra meio ciclo depois.
  // Ângulos em radianos, com o tênis orientado em relação ao chão.
  // Altura do corpo ajustada à sola do tênis durante cada apoio.
  const apoio = [-.022,-.025,-.030,-.024,-.021,-.004,.008,.029,.036,.012];
  const coxa =    [.55, .40, .09, -.36, -.60, -.47, -.04, .61, 1.03, .88];
  const joelho = [-.29,-.59,-.43, -.15, -.25, -.88,-1.55,-1.73,-1.30,-.68];
  const tenis =  [.09, .00, .00, -.27, -.75,-1.18,-1.32,-.89,-.36, .04];
  const braco =  [-1.02,-.75,-.24, .33, .73, .83, .62, .15,-.46,-.95];
  const cotovelo = [.93, .99, 1.08, 1.18, 1.25, 1.34, 1.37, 1.23, 1.08, .98];

  function amostra(chaves, tempo) {
    const n = chaves.length;
    const pos = tempo * n;
    const i = Math.floor(pos);
    const t = pos - i;
    const a = chaves[(i + n - 1) % n], b = chaves[i];
    const c = chaves[(i + 1) % n], d = chaves[(i + 2) % n];
    return b + .5*t*((c-a) + t*((2*a-5*b+4*c-d) + t*(3*(b-c)+d-a)));
  }

  let mistura = 0;
  function corrida(dt, velocidade) {
    const ritmo = Math.min(2.28, 1.55 + velocidade * .018);
    fase = (fase + dt * ritmo) % 1;
    const ciclo = fase * Math.PI * 2;
    const oscilacao = Math.cos(2*ciclo - 1.32);
    mistura = Math.min(1, mistura + dt * 11);
    const k = mistura;
    const altura = amostra(apoio, (fase * 2) % 1);
    modelo.position.y += (altura - modelo.position.y) * k;
    modelo.position.x += (.022 * Math.cos(ciclo - .9) - modelo.position.x) * k;
    aproxima(J.t, 'x', -.25 - .03 * oscilacao, k);
    aproxima(J.t, 'y', .13 * Math.cos(ciclo + .35), k);
    aproxima(J.t, 'z', -.045 * Math.sin(ciclo), k);
    aproxima(J.c, 'x', .19 + .021 * oscilacao, k);
    aproxima(J.c, 'y', -.11 * Math.cos(ciclo + .28), k);
    aproxima(J.c, 'z', .035 * Math.sin(ciclo - .18), k);

    for (const i of [0, 1]) {
      const tempo = (fase + i * .5) % 1;
      const lado = i ? 1 : -1;
      const perna = amostra(coxa, tempo);
      const dobra = amostra(joelho, tempo);
      aproxima(J.p[i], 'x', perna, k);
      aproxima(J.k[i], 'x', dobra, k);
      aproxima(pes[i], 'x', amostra(tenis, tempo) - perna - dobra, k);
      const impulso = amostra(braco, tempo);
      aproxima(J.b[i], 'x', impulso, k);
      aproxima(J.b[i], 'z', lado * (.23 - .09 * impulso), k);
      aproxima(J.f[i], 'x', amostra(cotovelo, tempo), k);
      aproxima(J.f[i], 'z', -lado * .21, k);
      // As pontas acompanham o impacto com atraso em relação aos laços.
      cabelo[i].forEach((mecha, j) => {
        const atraso = .65 * j;
        aproxima(mecha, 'x', -.19 + .067 * Math.sin(2*ciclo - atraso), k);
        aproxima(mecha, 'z', lado * (.022 + .032 * Math.cos(2*ciclo - atraso)) +
          .065 * Math.sin(ciclo - atraso), k);
      });
    }
    posa();
  }
  function foraDaCorrida(k) {
    mistura = 0;
    modelo.position.x *= 1 - k;
    modelo.position.y *= 1 - k;
    aproxima(J.c, 'z', 0, k);
    for (const braco of J.f) aproxima(braco, 'z', 0, k);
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
    mistura = 0;
    modelo.position.set(0, 0, 0);
    for (const controle of controles) controle.rotation.set(0, 0, 0);
    posa();
  }

  return { modelo, J, posa, corrida, foraDaCorrida, repouso };
}
