import ErrorState from '../ErrorState';

export default function ErrorStateExample() {
  return (
    <div className="p-4 max-w-3xl">
      <ErrorState
        errorMessage="LaTeX compilation error"
        errorDetails="Undefined control sequence \mycommand on line 45"
        retryAttempts={5}
        suggestions={[
          'Check if all required LaTeX packages are included',
          'Verify custom commands are properly defined',
          'Ensure special characters are properly escaped',
          'Try simplifying complex formatting'
        ]}
        onTryAgain={() => console.log('Try again clicked')}
        onEditInput={() => console.log('Edit input clicked')}
        onDownloadBestAttempt={() => console.log('Download best attempt clicked')}
      />
    </div>
  );
}
