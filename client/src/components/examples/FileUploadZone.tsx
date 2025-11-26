import FileUploadZone from '../FileUploadZone';

export default function FileUploadZoneExample() {
  return (
    <div className="p-4 max-w-md">
      <FileUploadZone 
        onFileSelect={(content) => console.log('File selected:', content.substring(0, 100))}
      />
    </div>
  );
}
