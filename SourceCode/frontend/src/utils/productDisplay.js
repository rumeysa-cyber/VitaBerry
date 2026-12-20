import fallbackImage from '../assets/images/hero.png';

const productImages = import.meta.glob(
  '../assets/images/blueberry-*.{png,jpg,jpeg,webp}',
  { eager: true, import: 'default' }
);

export function formatProductQuantity(weight, unit = 'g') {
  if (weight == null || weight === '') return '';

  if (unit === 'set') {
    return `${weight} set`;
  }

  if (unit === 'ml') {
    return weight >= 1000
      ? `${weight / 1000} L`
      : `${weight} ml`;
  }

  return weight >= 1000
    ? `${weight / 1000} kg`
    : `${weight} g`;
}

export function getProductImage(filename) {
  if (!filename) return fallbackImage;
  return productImages[`../assets/images/${filename}`] || fallbackImage;
}