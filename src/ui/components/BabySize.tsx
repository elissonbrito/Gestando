import type { WeekContent } from '@/content/weeks';

const formatWeight = (g: number) => (g >= 1000 ? `${(g / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg` : `${g} g`);
const formatLength = (cm: number) => (cm < 1 ? `${(cm * 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mm` : `${cm.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`);

export function BabySize({ week }: { week: WeekContent }) {
  if (!week.lengthCm) return null;
  return (
    <div className="stat">
      <strong>
        ~{formatLength(week.lengthCm)}
        {week.weightG ? ` · ${formatWeight(week.weightG)}` : ''}
      </strong>
      tamanho aproximado
    </div>
  );
}
