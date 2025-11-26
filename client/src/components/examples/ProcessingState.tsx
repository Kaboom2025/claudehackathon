import ProcessingState from '../ProcessingState';

export default function ProcessingStateExample() {
  const steps = [
    { label: 'Parsing resume sections...', status: 'completed' as const },
    { label: 'Selecting best experiences...', status: 'in-progress' as const },
    { label: 'Optimizing keywords...', status: 'pending' as const },
    { label: 'Generating LaTeX...', status: 'pending' as const },
    { label: 'Compiling & validating...', status: 'pending' as const },
  ];

  return (
    <ProcessingState 
      steps={steps}
      estimatedTime={45}
      onCancel={() => console.log('Cancelled')}
    />
  );
}
