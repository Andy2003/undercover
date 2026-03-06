type RoleControlProps = {
  label: string;
  value: number;
  onMinus: () => void;
  onPlus: () => void;
  disableMinus?: boolean;
  disablePlus?: boolean;
};

export function RoleControl({
  label,
  value,
  onMinus,
  onPlus,
  disableMinus = false,
  disablePlus = false
}: RoleControlProps) {
  return (
    <div className="role-control">
      <button onClick={onMinus} disabled={disableMinus}>
        -
      </button>
      <span>
        {value} {label}
      </span>
      <button onClick={onPlus} disabled={disablePlus}>
        +
      </button>
    </div>
  );
}
