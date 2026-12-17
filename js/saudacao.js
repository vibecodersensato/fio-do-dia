export function obterSaudacao(data = new Date(), modo = 'normal') {
  const hora = data instanceof Date && !Number.isNaN(data.getTime()) ? data.getHours() : 9;
  const ehDev = modo === 'dev';

  if (hora >= 5 && hora <= 11) {
    return {
      periodo: 'manha',
      titulo: 'Bom dia',
      subtitulo: ehDev
        ? 'Compilando a primeira ideia do dia.'
        : 'Um fio novo para começar o dia com leveza.',
    };
  }

  if (hora >= 12 && hora <= 17) {
    return {
      periodo: 'tarde',
      titulo: 'Boa tarde',
      subtitulo: ehDev
        ? 'Pausa rápida entre um commit e outro.'
        : 'Uma pausa curta para respirar e sorrir.',
    };
  }

  if (hora >= 18 && hora <= 23) {
    return {
      periodo: 'noite',
      titulo: 'Boa noite',
      subtitulo: ehDev
        ? 'Encerrando o expediente sem subir bug em produção.'
        : 'Um fio calmo para fechar bem o dia.',
    };
  }

  return {
    periodo: 'madrugada',
    titulo: ehDev ? 'Dev acordado detectado' : 'Boa madrugada',
    subtitulo: ehDev
      ? 'Café quente, tela escura e um fio para a madrugada.'
      : 'Um fio tranquilo para fazer companhia na madrugada.',
  };
}
