interface StepListProps {
  steps: string[];
  title?: string;
}

export function StepList({ steps, title = 'Hướng dẫn từng bước' }: StepListProps) {
  if (!steps.length) {
    return <p className="empty-note">Chưa có hướng dẫn tiếng Việt cho bài tập này.</p>;
  }

  return (
    <section className="step-list">
      <h2>{title}</h2>
      <ol>
        {steps.map((step, index) => (
          <li key={`${index}-${step.slice(0, 24)}`}>{step}</li>
        ))}
      </ol>
    </section>
  );
}
