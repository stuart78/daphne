/**
 * One of the header's sliders: Speed, and then Depth, Bend or Feedback.
 *
 * Two shapes for one control. Where there is room it is a word, a slider and a
 * reading in a row, which is what it has always been. On a short window those
 * three come to a third of the header between them, for a control that is set
 * and then left, so the slider moves into a panel under a button that goes on
 * showing the reading. The row gets its width back and the slider gets more
 * length in the panel than it had in the row.
 */

import { type JSX } from 'react';

import { usePopover } from './usePopover.js';

export interface BarSliderProps {
  /** The name of the control, shown on the button and spoken for the slider. */
  label: string;
  title: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** The reading, already in words: `1.20x`, `45%`, `120¢`. */
  display: string;
  onChange: (value: number) => void;
  /** Fold into a dropdown rather than sitting in the row. */
  compact: boolean;
}

export const BarSlider = ({
  label,
  title,
  min,
  max,
  step,
  value,
  display,
  onChange,
  compact,
}: BarSliderProps): JSX.Element => {
  const { open, toggle, ref } = usePopover();

  const slider = (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );

  if (!compact) {
    return (
      <label title={title}>
        {label}
        {slider}
        <span className="value">{display}</span>
      </label>
    );
  }

  return (
    <div className="menu-button slider-menu" ref={ref}>
      <button
        className={open ? 'on' : ''}
        aria-haspopup="true"
        aria-expanded={open}
        title={title}
        onClick={toggle}
      >
        {label}
        <span className="value">{display}</span>
        <span className="chev" aria-hidden="true" />
      </button>
      {open && <div className="menu-list slider-panel">{slider}</div>}
    </div>
  );
};
