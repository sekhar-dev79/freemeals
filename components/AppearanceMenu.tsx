'use client';

import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import { THEMES, type ThemeName } from '@/lib/themes';
import { setMode, setPalette, useMode, usePalette, type Mode } from './appearance';

const MODES = [['system', 'Device', Monitor], ['light', 'Light', Sun], ['dark', 'Dark', Moon]] as const satisfies readonly (readonly [Mode, string, typeof Sun])[];

/** Colour theme and light or dark mode. The browser's own popover handles Escape and clicking away. */
export function AppearanceMenu() {
  const mode = useMode();
  const palette = usePalette();
  return (
    <>
      <button type="button" className="icon-button" popoverTarget="appearance" aria-label="Colours and dark mode"><Palette /></button>
      <div id="appearance" popover="auto" className="appearance" role="dialog" aria-label="Colours and dark mode">
        <fieldset className="field">
          <legend>Brightness</legend>
          <div className="segments">
            {MODES.map(([value, label, Icon]) => (
              <label key={value}><input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} /><span><Icon size={18} aria-hidden="true" />{label}</span></label>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Colours</legend>
          <div className="swatches">
            {(Object.keys(THEMES) as ThemeName[]).map((name) => (
              <label key={name} data-palette={name}>
                <input type="radio" name="palette" value={name} checked={palette === name} onChange={() => setPalette(name)} />
                <span className="swatch" aria-hidden="true"><i /><i /><i /></span>
                <span>{THEMES[name].name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </>
  );
}
