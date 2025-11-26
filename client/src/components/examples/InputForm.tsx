import InputForm from '../../pages/InputForm';

export default function InputFormExample() {
  return (
    <InputForm
      onOptimize={(data) => {
        console.log('Optimize clicked with data:', data);
      }}
    />
  );
}
