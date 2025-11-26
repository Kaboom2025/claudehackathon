import CharacterCounter from '../CharacterCounter';

export default function CharacterCounterExample() {
  return (
    <div className="space-y-4 p-4">
      <CharacterCounter count={1234} />
      <CharacterCounter count={4567} maxCount={5000} />
      <CharacterCounter count={9800} maxCount={10000} />
    </div>
  );
}
