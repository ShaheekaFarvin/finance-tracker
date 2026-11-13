// Shrinks a picture to a 256x256 square JPEG (centre-cropped) and returns a data URL.
// Small enough (about 20-50 KB) to be stored in the database.
export function compressImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      // white background (PNG transparency becomes white instead of black)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);

      // crop the centre square of the picture
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

      // lower the quality until the result is small enough
      let quality = 0.85;
      let data = canvas.toDataURL('image/jpeg', quality);
      while (data.length > 70000 && quality > 0.3) {
        quality -= 0.1;
        data = canvas.toDataURL('image/jpeg', quality);
      }
      resolve(data);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image'));
    };

    img.src = url;
  });
}