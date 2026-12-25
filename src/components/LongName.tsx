import { useState } from "react";

import { isLongName } from "../lib/names";

/*
 * A food, drink or room name. Very long ones are cut to two lines with "…";
 * a tap (or Enter) shows the full name and a second tap shortens it again.
 */
export default function LongName({ name }: { name: string }) {
  const [open, setOpen] = useState(false);

  if (!isLongName(name)) {
    return <>{name}</>;
  }

  return (
    <button
      type="button"
      className={open ? "long-name is-open" : "long-name"}
      aria-expanded={open}
      title={open ? undefined : name}
      onClick={() => setOpen((value) => !value)}
    >
      <span className="long-name__text">{name}</span>
    </button>
  );
}
