import TrendBarChart from './TrendBarChart';

export type Chart = { title: string; unit: string; source: string; labels: string[]; values: number[] };

function growth({ labels, values }: Chart) {
  const first = values.findIndex(v => v > 0);
  const last = values.length - 1 - [...values].reverse().findIndex(v => v > 0);
  const years = parseInt(labels[last]) - parseInt(labels[first]);
  if (first < 0 || !(years > 0)) return '';
  return '연평균 성장률 ' + (100 * ((values[last] / values[first]) ** (1 / years) - 1)).toFixed(1) + '%';
}

export default function IndustryCharts({ charts }: { charts: Chart[] }) {
  const valid = charts.filter(c => c.title && c.labels?.length && c.values?.some(v => v > 0));
  if (!valid.length) return null;
  return <div className="report-charts">
    {valid.map((chart, index) => <figure key={index}>
      <figcaption><b>{chart.title}</b><small>{growth(chart)} {chart.unit && ' · 단위 ' + chart.unit}</small></figcaption>
      <TrendBarChart labels={chart.labels} values={chart.values} color={index % 2 ? '#007982' : '#B48000'}/>
      <table className="sr-only"><caption>{chart.title}</caption><tbody>
        {chart.labels.map((label,i) => <tr key={i}><th>{label}</th><td>{chart.values[i]} {chart.unit}</td></tr>)}
      </tbody></table>
      {chart.source && <small>출처 {chart.source}</small>}
    </figure>)}
  </div>;
}
