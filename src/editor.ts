import { GradientConfig, ColorStop, GradientType } from './presets';

export class GradientEditor {
  config: GradientConfig = {
    type: 'linear',
    angle: 135,
    stops: [
      { color: '#6c63ff', position: 0 },
      { color: '#ff6b9d', position: 100 },
    ],
  };

  private listeners: Array<() => void> = [];

  onChange(fn: () => void) {
    this.listeners.push(fn);
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  getCSS(): string {
    const stopStr = this.config.stops
      .map(s => `${s.color} ${s.position}%`)
      .join(', ');

    switch (this.config.type) {
      case 'linear':
        return `background: linear-gradient(${this.config.angle}deg, ${stopStr});`;
      case 'radial':
        return `background: radial-gradient(circle at center, ${stopStr});`;
      case 'conic':
        return `background: conic-gradient(from ${this.config.angle}deg at center, ${stopStr});`;
    }
  }

  setType(type: GradientType) {
    this.config.type = type;
    this.notify();
  }

  setAngle(angle: number) {
    this.config.angle = ((angle % 360) + 360) % 360;
    this.notify();
  }

  addStop() {
    const stops = this.config.stops;
    // Insert at a midpoint
    let pos = 50;
    if (stops.length >= 2) {
      // Find the largest gap
      let maxGap = 0;
      let insertIdx = stops.length - 1;
      for (let i = 0; i < stops.length - 1; i++) {
        const gap = stops[i + 1].position - stops[i].position;
        if (gap > maxGap) {
          maxGap = gap;
          insertIdx = i;
        }
      }
      pos = stops[insertIdx].position + maxGap / 2;
    }

    const color = this.randomColor();
    stops.push({ color, position: Math.round(pos) });
    stops.sort((a, b) => a.position - b.position);
    this.notify();
  }

  removeStop(index: number) {
    if (this.config.stops.length <= 2) return; // minimum 2
    this.config.stops.splice(index, 1);
    this.notify();
  }

  updateStop(index: number, updates: Partial<ColorStop>) {
    const stop = this.config.stops[index];
    if (!stop) return;
    if (updates.color !== undefined) stop.color = updates.color;
    if (updates.position !== undefined) {
      stop.position = Math.max(0, Math.min(100, updates.position));
    }
    this.config.stops.sort((a, b) => a.position - b.position);
    this.notify();
  }

  reorderStop(fromIndex: number, toIndex: number) {
    const stops = this.config.stops;
    const [moved] = stops.splice(fromIndex, 1);
    stops.splice(toIndex, 0, moved);
    // Re-assign positions evenly
    stops.forEach((s, i) => {
      s.position = Math.round((i / (stops.length - 1)) * 100);
    });
    this.notify();
  }

  loadConfig(config: GradientConfig) {
    this.config = {
      type: config.type,
      angle: config.angle,
      stops: config.stops.map(s => ({ ...s })),
    };
    this.notify();
  }

  private randomColor(): string {
    const colors = [
      '#6c63ff', '#ff6b9d', '#51cf66', '#ffd43b',
      '#ff6b6b', '#339af0', '#cc5de8', '#20c997',
      '#ff922b', '#f06595', '#748ffc', '#38d9a9',
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}
