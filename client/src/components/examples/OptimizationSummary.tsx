import OptimizationSummary from '../OptimizationSummary';

export default function OptimizationSummaryExample() {
  const selectedItems = [
    {
      name: 'Backend API Project',
      type: 'project' as const,
      reason: 'Directly matches required Python and REST API experience'
    },
    {
      name: 'React Dashboard',
      type: 'project' as const,
      reason: 'Demonstrates frontend skills mentioned in job requirements'
    },
    {
      name: 'Team Lead Experience',
      type: 'experience' as const,
      reason: 'Shows leadership qualities sought by employer'
    },
  ];

  const keywords = [
    'Python',
    'REST APIs',
    'PostgreSQL',
    'React',
    'Team Collaboration',
    'Scalability',
    'Cloud Infrastructure',
    'CI/CD',
  ];

  return (
    <div className="p-4 max-w-3xl">
      <OptimizationSummary selectedItems={selectedItems} keywords={keywords} />
    </div>
  );
}
