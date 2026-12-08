const form = document.querySelector('#submission');
const photos = form.elements.namedItem('photos');
const photoDetails = document.querySelector('#photo-details');
const statusText = document.querySelector('#submission-status');
const maxYear = new Date().getFullYear();
form.elements.namedItem('year').max = maxYear;

photos.addEventListener('change', () => {
  photoDetails.replaceChildren();
  photos.setCustomValidity(photos.files.length > 4 ? 'Escolha até quatro fotos.' : '');
  if (!photos.validity.valid) {
    photos.reportValidity();
    return;
  }
  [...photos.files].forEach((file, index) => {
    const heading = document.createElement('p');
    heading.textContent = (index === 0 ? 'Capa: ' : 'Foto: ') + file.name;
    photoDetails.append(heading);
    for (const [key, text] of [['credit', 'Crédito fotográfico'], ['alt', 'Descrição da imagem']]) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.name = key + index;
      input.required = true;
      input.maxLength = 180;
      label.append(text, input);
      photoDetails.append(label);
    }
  });
});

async function preparePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
    throw new Error('Use fotos JPG, PNG ou WebP de até 20 MB cada.');
  }
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/webp', .82);
    if (!data.startsWith('data:image/webp;base64,')) throw new Error('Use um navegador com suporte a WebP.');
    return data;
  } finally {
    image.close();
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = event.submitter;
  submit.disabled = true;
  statusText.textContent = 'Preparando a ficha…';
  try {
    const entries = new FormData(form);
    const fields = ['name', 'architect', 'studio', 'type', 'location', 'context', 'decisions', 'learning', 'tags'];
    const project = Object.fromEntries(fields.map(key => [key, String(entries.get(key)).trim()]));
    const required = fields.filter(key => !['learning', 'tags'].includes(key));
    if (required.some(key => !project[key])) throw new Error('Preencha os campos obrigatórios.');
    project.year = Number(entries.get('year'));
    project.built = true;
    project.authorized = true;
    project.photos = [];
    const files = entries.getAll('photos');
    if (files.length < 1 || files.length > 4) throw new Error('Escolha de uma a quatro fotos.');
    for (const [index, file] of files.entries()) {
      const credit = String(entries.get('credit' + index)).trim();
      const alt = String(entries.get('alt' + index)).trim();
      if (!credit || !alt) throw new Error('Preencha o crédito e a descrição de cada foto.');
      project.photos.push({credit, alt, data: await preparePhoto(file)});
    }
    const blob = new Blob([JSON.stringify({version: 1, project}, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'atlas-ficha.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
    statusText.textContent = 'Ficha baixada. Envie o arquivo à equipe responsável pela revisão.';
  } catch (error) {
    statusText.textContent = error.message || 'Não foi possível preparar a ficha.';
  } finally {
    submit.disabled = false;
  }
});
