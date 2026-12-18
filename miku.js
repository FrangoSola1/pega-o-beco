/* Rig da Miku em pose T, controlado pelos mesmos movimentos dos corredores. */
function preparaMiku(modelo, T) {
  modelo.rotation.y = Math.PI;
  modelo.scale.setScalar(1.48);
  modelo.updateMatrixWorld(true);
  const J = { t: new T.Group(), c: new T.Group(), b: [], f: [], p: [], k: [] };
  const junta = (nome, controle, descanso = 0) => {
    const osso = modelo.getObjectByName(nome);
    const base = osso.quaternion.clone();
    const paraOsso = osso.getWorldQuaternion(new T.Quaternion()).invert();
    const paraJogo = paraOsso.clone().invert();
    const movimento = new T.Quaternion();
    const angulo = new T.Euler();
    return () => {
      angulo.set(controle.rotation.x, controle.rotation.y, controle.rotation.z + descanso);
      movimento.setFromEuler(angulo);
      osso.quaternion.copy(base).multiply(paraOsso).multiply(movimento).multiply(paraJogo);
    };
  };
  const pose = [junta('Chest', J.t), junta('Head', J.c)];
  ['L', 'R'].forEach((lado, i) => {
    for (const [controle, osso] of [['b', 'UpperArm'], ['f', 'Forearm'], ['p', 'Thigh'], ['k', 'Shin']]) {
      const giro = new T.Group();
      J[controle].push(giro);
      pose.push(junta(osso + lado, giro, controle === 'b' ? (i ? -1 : 1) * 1.57 : 0));
    }
  });
  return { modelo, J, posa: () => pose.forEach(aplica => aplica()) };
}
