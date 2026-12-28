import salmon from "@/assets/salmon-emblem.png";

export function TribalDivider({ emblem = false }: { emblem?: boolean }) {
  return (
    <div className="tribal-divider" aria-hidden="true">
      <span className="tribal-divider-line" />
      {emblem ? (
        <span className="tribal-divider-emblem">
          <img src={salmon} alt="" className="h-8 w-8 object-contain" />
        </span>
      ) : (
        <span className="tribal-divider-diamond" />
      )}
      <span className="tribal-divider-line tribal-divider-line-reverse" />
    </div>
  );
}