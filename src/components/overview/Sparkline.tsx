type SparklineProps = {
  values: number[];
};

const WIDTH = 100;
const HEIGHT = 32;
const PAD = 3;

/** Tiny decorative trend line. Hidden when there are fewer than 2 points. */
export default function Sparkline({ values }: SparklineProps) {
  if (values.length < 2) {
    return null;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;

  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * WIDTH;
    const y =
      span === 0
        ? HEIGHT - PAD
        : HEIGHT - PAD - ((value - min) / span) * (HEIGHT - PAD * 2);

    return [x, y] as const;
  });

  const line = points
    .map(([x, y], index) =>
      `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`,
    )
    .join(" ");

  const area = `${line} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`;

  return (
    <svg
      className="spark"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="spark__area" d={area} />
      <path className="spark__line" d={line} />
    </svg>
  );
}
