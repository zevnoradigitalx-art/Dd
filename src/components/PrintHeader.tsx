import React from 'react';

interface PrintHeaderProps {
  businessName: string;
  reportTitle: string;
  dateRangeLabel: string;
  subtitle?: string;
}

export const PrintHeader: React.FC<PrintHeaderProps> = ({
  businessName,
  reportTitle,
  dateRangeLabel,
  subtitle,
}) => {
  return (
    <div className="print-only mb-5 border-b-2 border-slate-900 pb-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-600">{businessName}</p>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">{reportTitle}</h1>
          {subtitle && <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>}
        </div>
        <div className="text-right text-xs text-slate-600 font-mono-num">
          <p className="font-semibold text-slate-900">{dateRangeLabel}</p>
          <p>Printed: {new Date().toLocaleString()}</p>
          <p>Stock Master Pro</p>
        </div>
      </div>
    </div>
  );
};
