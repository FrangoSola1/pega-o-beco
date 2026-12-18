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
  const pes = [], cabelo = [], maos = [];
  const quadril = new T.Group(), coluna = new T.Group();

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

  const pose = [junta('Hips', quadril), junta('Spine', coluna), junta('Chest', J.t), junta('Head', J.c)];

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
    maos.push(new T.Group());
    pose.push(junta('Hand' + lado, maos[i]));
    const mechas = ['TailTop', 'TailMid', 'TailEnd'].map(nome => {
      const giro = new T.Group();
      pose.push(junta(nome + lado, giro));
      return giro;
    });
    cabelo.push(mechas);
  });

  const mechas = cabelo.flat();
  const controles = [quadril, coluna, J.t, J.c, ...J.b, ...J.f, ...J.p, ...J.k, ...pes, ...maos, ...mechas];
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
  const braco =  [-.94,-.78,-.38, .12, .55, .69, .56, .19,-.31,-.76];
  const cotovelo = [1.18, 1.03, .94, 1.03, 1.25, 1.45, 1.51, 1.43, 1.36, 1.28];

  function amostra(chaves, tempo) {
    const n = chaves.length;
    const pos = tempo * n;
    const i = Math.floor(pos);
    const t = pos - i;
    const a = chaves[(i + n - 1) % n], b = chaves[i];
    const c = chaves[(i + 1) % n], d = chaves[(i + 2) % n];
    return b + .5*t*((c-a) + t*((2*a-5*b+4*c-d) + t*(3*(b-c)+d-a)));
  }

  let mistura = 0, frente = -1, giro = 0;
  function balancaCabelo(dt, ciclo, lateral, vento, salto) {
    giro += (Math.max(-1, Math.min(1, lateral / 14)) - giro) * (1 - Math.exp(-12 * dt));
    cabelo.forEach((partes, i) => {
      const lado = i ? 1 : -1;
      partes.forEach((mecha, j) => {
        // A raiz acompanha a cabeça. Cada segmento tem mais inércia que o anterior.
        const k = 1 - Math.exp(-dt * (34 - 9 * j));
        const impulso = Math.sin(2 * ciclo - .53 * j + lado * .09);
        const onda = Math.sin(ciclo - .64 * j);
        aproxima(mecha, 'x', -vento + .058 * impulso - salto * (.06 + .025 * j), k);
        aproxima(mecha, 'z', lado * (.032 + .019 * impulso) + .057 * onda - .12 * giro, k);
      });
    });
  }

  function corrida(dt, velocidade, lateral = 0) {
    const ritmo = Math.min(2.18, 1.55 + velocidade * .016);
    if (frente !== -1) {
      fase = frente * .5;
      frente = -1;
    }
    fase = (fase + dt * ritmo) % 1;
    const ciclo = fase * Math.PI * 2;
    const oscilacao = Math.cos(2*ciclo - 1.32);
    mistura = Math.min(1, mistura + dt * 8);
    const k = mistura === 1 ? 1 : 1 - Math.exp(-dt * (17 + 28 * mistura));
    const altura = amostra(apoio, (fase * 2) % 1);
    modelo.position.y += (altura - modelo.position.y) * k;
    modelo.position.x += (-.023 * Math.cos(ciclo - .82) - modelo.position.x) * k;
    const velocidadeRelativa = Math.min(1, velocidade / 40);
    const torcao = .096 * Math.cos(ciclo + .32);
    aproxima(quadril, 'y', -torcao, k);
    aproxima(coluna, 'y', torcao, k);
    aproxima(coluna, 'x', -.07 - .045 * velocidadeRelativa, k);
    aproxima(J.t, 'x', -.124 - .026 * oscilacao, k);
    aproxima(J.t, 'y', .15 * Math.cos(ciclo + .1), k);
    aproxima(J.t, 'z', -.045 * Math.sin(ciclo), k);
    aproxima(J.c, 'x', .15 + .04 * velocidadeRelativa + .019 * oscilacao, k);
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
      aproxima(J.b[i], 'z', lado * (.19 - .095 * impulso), k);
      aproxima(J.f[i], 'x', amostra(cotovelo, tempo), k);
      aproxima(J.f[i], 'z', -lado * .29, k);
      aproxima(maos[i], 'x', -.14 + .12 * Math.sin(tempo * 2 * Math.PI - .5), k);
      aproxima(maos[i], 'y', lado * .36, k);
    }
    balancaCabelo(dt, ciclo, lateral, .14 + .072 * velocidadeRelativa, 0);
    posa();
  }

  function pulo(dt, vertical, lateral) {
    // Mantém a perna que já vinha à frente e prepara o pé para o próximo apoio.
    if (frente === -1) frente = J.p[0].rotation.x > J.p[1].rotation.x ? 0 : 1;
    mistura = 0;
    const k = 1 - Math.exp(-dt * 19);
    const altura = Math.max(-1, Math.min(1, vertical / 11.5));
    const descida = Math.max(0, -altura);
    const topo = 1 - altura * altura;
    modelo.position.multiplyScalar(1 - k);
    aproxima(quadril, 'y', frente ? .09 : -.09, k);
    aproxima(coluna, 'y', -quadril.rotation.y, k);
    aproxima(coluna, 'x', -.08, k);
    aproxima(J.t, 'x', -.07 - .13 * descida, k);
    aproxima(J.t, 'y', frente ? -.15 : .15, k);
    aproxima(J.t, 'z', 0, k);
    aproxima(J.c, 'x', .07 + .08 * descida, k);
    aproxima(J.c, 'y', -J.t.rotation.y * .7, k);
    aproxima(J.c, 'z', 0, k);
    for (const i of [0, 1]) {
      const guia = i === frente;
      const lado = i ? 1 : -1;
      const perna = guia ? .88 + .34 * topo - .38 * descida : -.48 + .45 * topo;
      const dobra = guia ? -.7 - .51 * topo + .38 * descida : -1.27 - .25 * topo + .44 * descida;
      aproxima(J.p[i], 'x', perna, k);
      aproxima(J.k[i], 'x', dobra, k);
      aproxima(pes[i], 'x', (guia ? -.18 + .23 * descida : -1.05) - perna - dobra, k);
      aproxima(J.b[i], 'x', guia ? -.84 : .89 - .25 * descida, k);
      aproxima(J.b[i], 'z', lado * (.28 + .47 * topo), k);
      aproxima(J.f[i], 'x', guia ? .54 : 1.21 - .43 * topo, k);
      aproxima(J.f[i], 'z', -lado * .15, k);
    }
    balancaCabelo(dt, fase * 2 * Math.PI, lateral, .21, -altura);
    posa();
  }
  function foraDaCorrida(k) {
    mistura = 0;
    frente = -1;
    giro *= 1 - k;
    aproxima(quadril, 'y', 0, k);
    aproxima(coluna, 'x', 0, k);
    aproxima(coluna, 'y', 0, k);
    for (const mao of maos) {
      aproxima(mao, 'x', 0, k);
      aproxima(mao, 'y', 0, k);
    }
    modelo.position.x *= 1 - k;
    modelo.position.y *= 1 - k;
    aproxima(J.c, 'z', 0, k);
    for (const braco of J.f) aproxima(braco, 'z', 0, k);
    aproxima(J.t, 'z', 0, k);
    for (const pe of pes) aproxima(pe, 'x', 0, k);
    for (const mecha of mechas) {
      aproxima(mecha, 'x', 0, k);
      aproxima(mecha, 'z', 0, k);
    }
    posa();
  }

  function repouso() {
    fase = 0;
    giro = 0;
    frente = -1;
    mistura = 0;
    modelo.position.set(0, 0, 0);
    for (const controle of controles) controle.rotation.set(0, 0, 0);
    posa();
  }

  return { modelo, J, posa, corrida, pulo, foraDaCorrida, repouso };
}
