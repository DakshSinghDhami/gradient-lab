export interface ColorStop {
  color: string;
  position: number; // 0-100
}

export type GradientType = 'linear' | 'radial' | 'conic';

export interface GradientConfig {
  type: GradientType;
  angle: number;
  stops: ColorStop[];
}

export interface GradientPreset {
  name: string;
  config: GradientConfig;
}

export const BUILTIN_PRESETS: GradientPreset[] = [
  {
    name: 'Sunset',
    config: { type: 'linear', angle: 135, stops: [
      { color: '#ff6b6b', position: 0 }, { color: '#ffa94d', position: 50 }, { color: '#ffd43b', position: 100 }
    ]}
  },
  {
    name: 'Ocean Blue',
    config: { type: 'linear', angle: 135, stops: [
      { color: '#4facfe', position: 0 }, { color: '#00f2fe', position: 100 }
    ]}
  },
  {
    name: 'Purple Haze',
    config: { type: 'linear', angle: 45, stops: [
      { color: '#6c63ff', position: 0 }, { color: '#a855f7', position: 50 }, { color: '#d946ef', position: 100 }
    ]}
  },
  {
    name: 'Minty Fresh',
    config: { type: 'linear', angle: 180, stops: [
      { color: '#11998e', position: 0 }, { color: '#38ef7d', position: 100 }
    ]}
  },
  {
    name: 'Fire & Ice',
    config: { type: 'linear', angle: 90, stops: [
      { color: '#ff0844', position: 0 }, { color: '#ffb199', position: 50 }, { color: '#00d2ff', position: 100 }
    ]}
  },
  {
    name: 'Midnight',
    config: { type: 'linear', angle: 135, stops: [
      { color: '#0f0c29', position: 0 }, { color: '#302b63', position: 50 }, { color: '#24243e', position: 100 }
    ]}
  },
  {
    name: 'Cotton Candy',
    config: { type: 'linear', angle: 315, stops: [
      { color: '#fbc2eb', position: 0 }, { color: '#a6c1ee', position: 100 }
    ]}
  },
  {
    name: 'Radial Sun',
    config: { type: 'radial', angle: 0, stops: [
      { color: '#ffd43b', position: 0 }, { color: '#ff6b6b', position: 60 }, { color: '#6c63ff', position: 100 }
    ]}
  },
  {
    name: 'Mojito',
    config: { type: 'linear', angle: 45, stops: [
      { color: '#1d976c', position: 0 }, { color: '#93f9b9', position: 100 }
    ]}
  },
  {
    name: 'Aurora',
    config: { type: 'linear', angle: 135, stops: [
      { color: '#667eea', position: 0 }, { color: '#764ba2', position: 50 }, { color: '#f093fb', position: 100 }
    ]}
  },
  {
    name: 'Conic Rainbow',
    config: { type: 'conic', angle: 0, stops: [
      { color: '#ff0000', position: 0 }, { color: '#ff8800', position: 20 },
      { color: '#ffff00', position: 40 }, { color: '#00ff00', position: 60 },
      { color: '#0088ff', position: 80 }, { color: '#ff00ff', position: 100 }
    ]}
  },
  {
    name: 'Warm Glow',
    config: { type: 'radial', angle: 0, stops: [
      { color: '#fff5e6', position: 0 }, { color: '#ffa94d', position: 50 }, { color: '#ff6b6b', position: 100 }
    ]}
  },
  {
    name: 'Nordic',
    config: { type: 'linear', angle: 180, stops: [
      { color: '#2c3e50', position: 0 }, { color: '#3498db', position: 50 }, { color: '#ecf0f1', position: 100 }
    ]}
  },
  {
    name: 'Lavender',
    config: { type: 'linear', angle: 90, stops: [
      { color: '#c471ed', position: 0 }, { color: '#f64f59', position: 100 }
    ]}
  },
  {
    name: 'Deep Space',
    config: { type: 'radial', angle: 0, stops: [
      { color: '#000428', position: 0 }, { color: '#004e92', position: 100 }
    ]}
  },
  {
    name: 'Sakura',
    config: { type: 'linear', angle: 45, stops: [
      { color: '#fdddf2', position: 0 }, { color: '#f8a5c2', position: 50 }, { color: '#e77f9f', position: 100 }
    ]}
  },
  {
    name: 'Cyberpunk',
    config: { type: 'linear', angle: 315, stops: [
      { color: '#ff00cc', position: 0 }, { color: '#333399', position: 50 }, { color: '#00ffff', position: 100 }
    ]}
  },
  {
    name: 'Forest Walk',
    config: { type: 'linear', angle: 90, stops: [
      { color: '#134e5e', position: 0 }, { color: '#71b280', position: 100 }
    ]}
  },
  {
    name: 'Blood Moon',
    config: { type: 'linear', angle: 135, stops: [
      { color: '#200122', position: 0 }, { color: '#6f0000', position: 100 }
    ]}
  },
  {
    name: 'Lemonade',
    config: { type: 'linear', angle: 45, stops: [
      { color: '#f7971e', position: 0 }, { color: '#ffd200', position: 100 }
    ]}
  },
  {
    name: 'Conic Nebula',
    config: { type: 'conic', angle: 45, stops: [
      { color: '#1a1a2e', position: 0 }, { color: '#16213e', position: 33 },
      { color: '#0f3460', position: 66 }, { color: '#e94560', position: 100 }
    ]}
  },
  {
    name: 'Neon',
    config: { type: 'linear', angle: 135, stops: [
      { color: '#00f260', position: 0 }, { color: '#0575e6', position: 50 }, { color: '#f64f59', position: 100 }
    ]}
  },
];

export const STORAGE_KEY = 'gradient-lab-saved';

export function loadSavedPresets(): GradientPreset[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function savePreset(preset: GradientPreset) {
  const saved = loadSavedPresets();
  saved.unshift(preset);
  if (saved.length > 24) saved.pop();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

export function deleteSavedPreset(index: number) {
  const saved = loadSavedPresets();
  saved.splice(index, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

export function clearSavedPresets() {
  localStorage.removeItem(STORAGE_KEY);
}
