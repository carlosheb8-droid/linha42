/* provas com data publicada por quem organiza, conferidas em 23/dez/2026 */
const PROVAS = [
  ['2027-01-24', 'Meia Internacional de São Paulo', 'São Paulo', [21.0975, 10, 5], 'https://www.yescom.com.br/site/calendarioYescomnovo2027.html'],
  ['2027-04-04', 'Maratona Internacional de São Paulo', 'São Paulo', [42.195, 21.0975], 'https://www.yescom.com.br/site/calendarioYescomnovo2027.html'],
  ['2027-05-02', 'Meia Internacional de Florianópolis', 'Florianópolis', [21.0975, 10, 5]],
  ['2027-05-16', 'ASICS Golden Run São Paulo', 'São Paulo', [42.195, 21.0975, 10], 'https://asicsgoldenrun.com.br/'],
  ['2027-05-29', 'Meia da Maratona do Rio', 'Rio de Janeiro', [21.0975]],
  ['2027-05-30', 'Maratona do Rio', 'Rio de Janeiro', [42.195]],
  ['2027-06-05', 'Meia de Porto Alegre', 'Porto Alegre', [21.0975, 10, 5]],
  ['2027-06-06', 'Maratona de Porto Alegre', 'Porto Alegre', [42.195]],
  ['2027-07-11', 'ASICS Golden Run Rio', 'Rio de Janeiro', [21.0975, 10], 'https://asicsgoldenrun.com.br/'],
  ['2027-07-25', 'SP City', 'São Paulo', [42.195, 21.0975], 'https://iguanasports.com.br/blogs/materias/nike-sp-city-marathon-abre-inscricoes-para-edicao-de-2027'],
  ['2027-08-15', 'Meia Internacional do Rio', 'Rio de Janeiro', [21.0975, 10, 5], 'https://www.yescom.com.br/meiadorio/2027/index.html'],
  ['2027-08-22', '21K de Buenos Aires', 'Buenos Aires', [21.0975], 'https://www.maratondebuenosaires.com/medio-maraton-de-buenos-aires-21k.html'],
  ['2027-08-29', 'Maratona de Floripa', 'Florianópolis', [42.195]],
  ['2027-09-19', 'Maratona de Buenos Aires', 'Buenos Aires', [42.195], 'https://www.maratondebuenosaires.com']
].map(([data, nome, cidade, kms, site]) => ({data, nome, cidade, kms, site}));
const nomeDaProva = (p, km) => p.kms.length > 1 && !/^(Meia|21K)/.test(p.nome) ? `${p.nome}, ${km > 42 ? '42 km' : km > 21 ? '21 km' : `${km} km`}` : km < 21 && /^Meia/.test(p.nome) ? `${km} km da ${p.nome}` : p.nome;
if (typeof module !== 'undefined') module.exports = {PROVAS, nomeDaProva};
