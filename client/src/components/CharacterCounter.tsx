interface CharacterCounterProps {
  count: number;
  maxCount?: number;
}

export default function CharacterCounter({ count, maxCount }: CharacterCounterProps) {
  const isNearLimit = maxCount && count > maxCount * 0.9;
  const isOverLimit = maxCount && count > maxCount;

  return (
    <div className="text-xs text-muted-foreground text-right mt-1">
      <span className={isOverLimit ? "text-destructive" : isNearLimit ? "text-yellow-600 dark:text-yellow-500" : ""}>
        {count.toLocaleString()}
      </span>
      {maxCount && (
        <span>
          {" / "}
          {maxCount.toLocaleString()}
        </span>
      )}
      {" characters"}
    </div>
  );
}
