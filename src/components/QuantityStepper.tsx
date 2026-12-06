import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  unit: string;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  unit,
  onChange,
  min = 0,
  max,
  disabled = false,
}) => {
  const clamp = (val: number) => {
    if (!Number.isFinite(val) || val < min) return min;
    if (max !== undefined && val > max) return max;
    return val;
  };

  const handleDecrement = () => {
    if (disabled) return;
    onChange(clamp(value - 1));
  };

  const handleIncrement = () => {
    if (disabled) return;
    onChange(clamp(value + 1));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const raw = e.target.value;
    if (raw === '') {
      onChange(min);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onChange(clamp(parsed));
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0">
      <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          aria-label="Decrease quantity"
          className="min-h-[44px] min-w-[42px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border-r border-slate-200"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step="any"
          value={value}
          disabled={disabled}
          onChange={handleInputChange}
          onFocus={(e) => e.target.select()}
          aria-label="Quantity"
          className="w-12 sm:w-14 text-center font-mono-num text-sm font-semibold text-slate-900 bg-transparent focus:outline-none py-1.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />

        <button
          type="button"
          onClick={handleIncrement}
          disabled={disabled || (max !== undefined && value >= max)}
          aria-label="Increase quantity"
          className="min-h-[44px] min-w-[42px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border-l border-slate-200"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <span className="text-[11px] sm:text-xs font-medium text-slate-500 whitespace-nowrap">{unit}</span>
    </div>
  );
};
