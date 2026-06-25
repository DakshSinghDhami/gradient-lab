import { GradientConfig, GradientType } from './presets';

export function generateCSS(config: GradientConfig): string {
  const stopStr = config.stops
    .map(s => `${s.color} ${s.position}%`)
    .join(', ');

  switch (config.type) {
    case 'linear':
      return `background: linear-gradient(${config.angle}deg, ${stopStr});`;
    case 'radial':
      return `background: radial-gradient(circle at center, ${stopStr});`;
    case 'conic':
      return `background: conic-gradient(from ${config.angle}deg at center, ${stopStr});`;
  }
}

export function generateCSSWithVendor(config: GradientConfig): string {
  const css = generateCSS(config);
  const type = config.type;
  const stopStr = config.stops
    .map(s => `${s.color} ${s.position}%`)
    .join(', ');

  let webkit = '';
  if (type === 'linear') {
    webkit = `background: -webkit-linear-gradient(${config.angle}deg, ${stopStr});\n`;
  } else if (type === 'radial') {
    webkit = `background: -webkit-radial-gradient(circle at center, ${stopStr});\n`;
  }

  return webkit ? `${webkit}${css}` : css;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  }
}
