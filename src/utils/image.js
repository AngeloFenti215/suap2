/**
 * Redimensiona e compacta um arquivo de imagem para Base64.
 * Reduz a carga e garante persistência rápida mesmo sem Firebase Storage configurado.
 * 
 * @param {File} file Arquivo de imagem a ser compactado
 * @param {number} maxWidth Largura máxima da imagem redimensionada
 * @param {number} maxHeight Altura máxima da imagem redimensionada
 * @returns {Promise<string>} String dataURL formatada em Base64 (image/jpeg)
 */
export function compressImage(file, maxWidth = 250, maxHeight = 250) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calcula as novas dimensões mantendo o aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Exporta como JPEG compacto (qualidade 0.7)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(new Error('Falha ao processar a imagem do aluno: ' + err.message));
    };
    reader.onerror = (err) => reject(new Error('Falha ao ler o arquivo selecionado: ' + err.message));
  });
}
