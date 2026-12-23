import Image from "next/image";

export function VehicleBlueprint({ className }: { className?: string }) {
  return (
    <Image
      src="/images/pessoauto/veiculo.png"
      alt="Ilustração técnica em linha de um veículo"
      width={2172}
      height={724}
      className={className}
    />
  );
}
