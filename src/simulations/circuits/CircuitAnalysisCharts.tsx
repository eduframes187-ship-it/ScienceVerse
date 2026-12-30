import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PlacedCircuitComponent } from './freeCircuitSolver';
import { buildCircuitAnalysisSeries } from './circuitBuilderTypes';

interface CircuitAnalysisChartsProps {
  components: PlacedCircuitComponent[];
  totalSourceCurrentA: number;
}

export function CircuitAnalysisCharts({
  components,
  totalSourceCurrentA,
}: CircuitAnalysisChartsProps) {
  const chartData = useMemo(
    () => buildCircuitAnalysisSeries(components, totalSourceCurrentA),
    [components, totalSourceCurrentA],
  );

  return (
    <div className="h-44 w-full min-w-0 overflow-hidden" data-testid="circuit-analysis-charts">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D4CEC2" />
          <XAxis dataKey="t" tick={{ fontSize: 10 }} unit="s" />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="vC"
            name="Voltage (V)"
            stroke="#718C9B"
            strokeWidth={2.2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="pW"
            name="Power (W)"
            stroke="#B58261"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
