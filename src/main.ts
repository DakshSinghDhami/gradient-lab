import './style.css';
import { GradientEditor } from './editor';
import {
  GradientConfig, GradientType, BUILTIN_PRESETS,
  loadSavedPresets, savePreset, deleteSavedPreset, clearSavedPresets
} from './presets';
import { renderGradientPreview, renderAngleDial } from './preview';
import { generateCSS, copyToClipboard } from './export';

class App {
  private editor: GradientEditor;
  private canvas: HTMLCanvasElement;
  private angleDial: HTMLCanvasElement;
  private angleSlider: HTMLInputElement;
  private angleValue: HTMLElement;
  private cssCode: HTMLElement;
  private stopsList: HTMLElement;
  private presetGallery: HTMLElement;
  private savedList: HTMLElement;
  private mockCardBg: HTMLElement;
  private copyBtn: HTMLElement;
  private saveBtn: HTMLElement;
  private clearSavedBtn: HTMLElement;
  private addStopBtn: HTMLElement;
  private typeBtns: NodeListOf<HTMLButtonElement>;

  private isDragging = false;
  private dragIndex = -1;

  constructor() {
    this.editor = new GradientEditor();

    // DOM refs
    this.canvas = document.getElementById('gradient-canvas') as HTMLCanvasElement;
    this.angleDial = document.getElementById('angle-dial') as HTMLCanvasElement;
    this.angleSlider = document.getElementById('angle-slider') as HTMLInputElement;
    this.angleValue = document.getElementById('angle-value') as HTMLElement;
    this.cssCode = document.getElementById('css-code') as HTMLElement;
    this.stopsList = document.getElementById('color-stops-list') as HTMLElement;
    this.presetGallery = document.getElementById('preset-gallery') as HTMLElement;
    this.savedList = document.getElementById('saved-presets-list') as HTMLElement;
    this.mockCardBg = document.getElementById('mock-card-bg') as HTMLElement;
    this.copyBtn = document.getElementById('copy-css-btn') as HTMLElement;
    this.saveBtn = document.getElementById('save-preset-btn') as HTMLElement;
    this.clearSavedBtn = document.getElementById('clear-saved-btn') as HTMLElement;
    this.addStopBtn = document.getElementById('add-stop-btn') as HTMLElement;
    this.typeBtns = document.querySelectorAll('.type-btn');

    this.setupCanvas();
    this.setupEvents();
    this.renderBuiltinPresets();
    this.renderSavedPresets();

    // Listen for changes
    this.editor.onChange(() => this.renderAll());

    // Initial render
    this.renderAll();
  }

  private setupCanvas() {
    const resize = () => {
      const rect = this.canvas.parentElement!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(200 * dpr);
      this.canvas.style.width = rect.width + 'px';
      this.canvas.style.height = '200px';
      this.renderAll();
    };
    resize();
    window.addEventListener('resize', resize);
  }

  private setupEvents() {
    // Type buttons
    this.typeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type as GradientType;
        this.editor.setType(type);
        this.typeBtns.forEach(b => b.classList.toggle('active', b.dataset.type === type));
        this.updateAngleVisibility();
      });
    });

    // Angle slider
    this.angleSlider.addEventListener('input', () => {
      this.editor.setAngle(parseInt(this.angleSlider.value));
    });

    // Angle dial click/drag
    this.angleDial.addEventListener('mousedown', (e) => this.handleAngleDial(e));
    document.addEventListener('mousemove', (e) => {
      if (e.buttons === 1) this.handleAngleDial(e);
    });

    // Add stop
    this.addStopBtn.addEventListener('click', () => this.editor.addStop());

    // Copy CSS
    this.copyBtn.addEventListener('click', async () => {
      const css = generateCSS(this.editor.config);
      await copyToClipboard(css);
      this.copyBtn.textContent = '✅ Copied!';
      setTimeout(() => { this.copyBtn.textContent = '📋 Copy'; }, 1500);
    });

    // Save preset
    this.saveBtn.addEventListener('click', () => {
      const name = prompt('Preset name:', `Custom ${loadSavedPresets().length + 1}`);
      if (name) {
        savePreset({
          name,
          config: JSON.parse(JSON.stringify(this.editor.config)),
        });
        this.renderSavedPresets();
      }
    });

    // Clear saved
    this.clearSavedBtn.addEventListener('click', () => {
      if (confirm('Clear all saved presets?')) {
        clearSavedPresets();
        this.renderSavedPresets();
      }
    });
  }

  private handleAngleDial(e: MouseEvent) {
    const rect = this.angleDial.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;
    this.editor.setAngle(Math.round(angle));
  }

  private updateAngleVisibility() {
    const showAngle = this.editor.config.type !== 'radial';
    document.getElementById('angle-group')!.style.display = showAngle ? 'flex' : 'none';
  }

  private renderAll() {
    const config = this.editor.config;

    // Canvas preview
    renderGradientPreview(this.canvas, config);

    // Angle
    this.angleSlider.value = config.angle.toString();
    this.angleValue.textContent = `${Math.round(config.angle)}°`;
    renderAngleDial(this.angleDial, config.angle, config.stops);

    // CSS code
    this.cssCode.textContent = generateCSS(config);

    // Mock card
    this.mockCardBg.style.background = generateCSS(config).replace('background: ', '').replace(';', '');

    // Color stops UI
    this.renderStops();

    // Update active type
    this.typeBtns.forEach(b => b.classList.toggle('active', b.dataset.type === config.type));
    this.updateAngleVisibility();
  }

  private renderStops() {
    this.stopsList.innerHTML = '';
    this.editor.config.stops.forEach((stop, index) => {
      const el = document.createElement('div');
      el.className = 'color-stop-item';
      el.draggable = true;
      el.dataset.index = index.toString();

      el.innerHTML = `
        <span class="drag-handle">⠿</span>
        <div class="color-picker-wrap">
          <input type="color" value="${stop.color}" data-index="${index}" />
        </div>
        <input type="range" class="stop-position-slider" min="0" max="100" value="${stop.position}" data-index="${index}" />
        <span class="stop-position-value">${stop.position}%</span>
        <button class="remove-stop-btn" data-index="${index}">✕</button>
      `;

      // Color picker
      const colorInput = el.querySelector('input[type="color"]') as HTMLInputElement;
      colorInput.addEventListener('input', () => {
        this.editor.updateStop(index, { color: colorInput.value });
      });

      // Position slider
      const posSlider = el.querySelector('.stop-position-slider') as HTMLInputElement;
      posSlider.addEventListener('input', () => {
        this.editor.updateStop(index, { position: parseInt(posSlider.value) });
      });

      // Remove
      const removeBtn = el.querySelector('.remove-stop-btn') as HTMLButtonElement;
      removeBtn.addEventListener('click', () => {
        this.editor.removeStop(index);
      });

      // Drag events
      el.addEventListener('dragstart', (e) => {
        this.isDragging = true;
        this.dragIndex = index;
        el.classList.add('dragging');
        e.dataTransfer?.setData('text/plain', index.toString());
        e.dataTransfer!.effectAllowed = 'move';
      });

      el.addEventListener('dragend', () => {
        this.isDragging = false;
        el.classList.remove('dragging');
        document.querySelectorAll('.color-stop-item').forEach(i => i.classList.remove('dragging'));
      });

      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer!.dropEffect = 'move';
        document.querySelectorAll('.color-stop-item').forEach(i => i.classList.remove('drag-over'));
        el.classList.add('drag-over');
      });

      el.addEventListener('dragleave', () => {
        el.classList.remove('drag-over');
      });

      el.addEventListener('drop', (e) => {
        e.preventDefault();
        const fromIdx = parseInt(e.dataTransfer!.getData('text/plain'));
        if (fromIdx !== index) {
          this.editor.reorderStop(fromIdx, index);
        }
      });

      this.stopsList.appendChild(el);
    });
  }

  private renderBuiltinPresets() {
    this.presetGallery.innerHTML = '';
    BUILTIN_PRESETS.forEach((preset) => {
      const el = document.createElement('div');
      el.className = 'preset-item';
      el.title = preset.name;

      const miniCanvas = document.createElement('canvas');
      miniCanvas.width = 120;
      miniCanvas.height = 120;
      // Render on next frame
      requestAnimationFrame(() => {
        renderGradientPreview(miniCanvas, preset.config);
      });
      el.appendChild(miniCanvas);

      el.addEventListener('click', () => {
        this.editor.loadConfig(preset.config);
        // Highlight
        this.presetGallery.querySelectorAll('.preset-item').forEach(i => i.classList.remove('active'));
        el.classList.add('active');
      });

      this.presetGallery.appendChild(el);
    });
  }

  private renderSavedPresets() {
    this.savedList.innerHTML = '';
    const saved = loadSavedPresets();

    if (saved.length === 0) {
      this.savedList.innerHTML = '<div style="grid-column:span 3;text-align:center;color:var(--text-secondary);font-size:12px;padding:16px;">No saved presets yet</div>';
      return;
    }

    saved.forEach((preset, index) => {
      const el = document.createElement('div');
      el.className = 'saved-preset-item';
      el.title = preset.name;

      const miniCanvas = document.createElement('canvas');
      miniCanvas.width = 120;
      miniCanvas.height = 120;
      requestAnimationFrame(() => {
        renderGradientPreview(miniCanvas, preset.config);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-preset';
      deleteBtn.textContent = '✕';
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSavedPreset(index);
        this.renderSavedPresets();
      });

      el.appendChild(miniCanvas);
      el.appendChild(deleteBtn);

      el.addEventListener('click', () => {
        this.editor.loadConfig(preset.config);
      });

      this.savedList.appendChild(el);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
